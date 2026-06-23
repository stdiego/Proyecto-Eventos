import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import Navbar from '../components/Navbar';
import { useToast } from '../context/ToastContext';
import {
  CalendarDays,
  Users,
  CheckCircle,
  TrendingUp,
  ClipboardList,
  Pencil,
  Trash2,
  BarChart3,
  Plus,
} from "lucide-react";

const CATEGORIES = ['Seminario', 'Taller', 'Conferencia', 'Congreso'];
const CAT_STYLE = {
  Conferencia: { color: '#7C3AED', bg: '#EDE9FF' },
  Taller:      { color: '#D97706', bg: '#FEF3C7' },
  Seminario:   { color: '#0369A1', bg: '#E0F2FE' },
  Congreso:    { color: '#059669', bg: '#D1FAE5' },
};
const emptyForm = { title: '', description: '', date: '', time: '09:00', location: '', speaker: '', category: 'Seminario', capacity: '' };

function validate(form) {
  const e = {};
  if (!form.title.trim())       e.title       = 'El título es requerido';
  if (!form.description.trim()) e.description = 'La descripción es requerida';
  if (!form.date)               e.date        = 'La fecha es requerida';
  if (!form.time)               e.time        = 'La hora es requerida';
  if (!form.location.trim())    e.location    = 'El lugar es requerido';
  if (!form.speaker.trim())     e.speaker     = 'El ponente es requerido';
  if (!form.capacity || form.capacity < 1) e.capacity = 'La capacidad debe ser al menos 1';
  return e;
}

function Input({ label, field, type = 'text', placeholder, form, errors, onChange, min }) {
  return (
      <div>
        <label className="block text-xs font-semibold mb-1.5 text-brand-muted">{label}</label>
        <input type={type} value={form[field]} onChange={onChange(field)} placeholder={placeholder} min={min}
               className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all bg-brand-input"
               style={{ border: `1.5px solid ${errors[field] ? '#E53E3E' : 'rgba(26,32,51,0.1)'}` }} />
        {errors[field] && <p className="text-xs mt-1 text-brand-danger">{errors[field]}</p>}
      </div>
  );
}

function EventForm({ form, errors, loading, onChange, onSubmit, editMode }) {
  return (
      <div className="bg-white rounded-2xl border border-brand-border p-6 space-y-4" style={{ boxShadow: '0 2px 8px rgba(26,32,51,0.04)' }}>
        <Input label="Título"       field="title"       placeholder="Nombre del evento"        form={form} errors={errors} onChange={onChange} />
        <Input label="Descripción"  field="description" placeholder="Descripción breve"        form={form} errors={errors} onChange={onChange} />

        <div>
          <label className="block text-xs font-semibold mb-1.5 text-brand-muted">Categoría</label>
          <div className="grid grid-cols-4 gap-2">
            {CATEGORIES.map((cat) => {
              const active = form.category === cat;
              const s = CAT_STYLE[cat];
              return (
                  <button key={cat} type="button" onClick={() => onChange('category')({ target: { value: cat } })}
                          className="py-2 rounded-xl text-[11px] font-bold border transition-all"
                          style={active ? { background: s.bg, color: s.color, borderColor: `${s.color}40` }
                              : { background: 'transparent', color: '#6B7A99', borderColor: 'rgba(26,32,51,0.1)' }}>
                    {cat}
                  </button>
              );
            })}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Fecha" field="date" type="date" placeholder="" form={form} errors={errors} onChange={onChange} />
          <Input label="Hora"  field="time" type="time" placeholder="" form={form} errors={errors} onChange={onChange} />
        </div>

        <Input label="Lugar"   field="location" placeholder="Ej: Auditorio Principal, Bloque A" form={form} errors={errors} onChange={onChange} />
        <Input label="Ponente" field="speaker"  placeholder="Ej: Dr. Andrés Martínez"           form={form} errors={errors} onChange={onChange} />
        <Input label="Capacidad (cupos)" field="capacity" type="number" placeholder="50" min={1} form={form} errors={errors} onChange={onChange} />

        <button onClick={onSubmit} disabled={loading}
                className="w-full py-3.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 disabled:opacity-60"
                style={{ background: '#0DBF7E', boxShadow: '0 6px 20px #0DBF7E40' }}>
          {loading ? 'Guardando...' : editMode ? 'Guardar cambios' : 'Crear evento'}
        </button>
      </div>
  );
}

export default function AdminPanel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const isEdit = Boolean(id);

  const [tab,         setTab]         = useState('overview');
  const [form,        setForm]        = useState(emptyForm);
  const [errors,      setErrors]      = useState({});
  const [loading,     setLoading]     = useState(false);
  const [stats,       setStats]       = useState(null);
  const [events,      setEvents]      = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (isEdit) {
      api.get('/events').then((res) => {
        const ev = res.data.find((e) => e.id === parseInt(id));
        if (ev) setForm({
          title:       ev.title,
          description: ev.description,
          date:        ev.date?.slice(0, 10),
          time:        ev.time     || '09:00',
          location:    ev.location || '',
          speaker:     ev.speaker  || '',
          category:    ev.category || 'Seminario',
          capacity:    ev.capacity,
        });
      });
    }
  }, [id]);

  const fetchData = async () => {
    setLoadingData(true);
    try {
      const [sRes, eRes] = await Promise.all([api.get('/registrations/stats'), api.get('/events')]);
      setStats(sRes.data);
      setEvents(eRes.data);
    } catch {
      toast.error('No se pudieron cargar los datos del panel');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => { if (!isEdit) fetchData(); }, [isEdit]);

  const handleChange = (field) => (ev) => setForm({ ...form, [field]: ev.target.value });

  const handleSubmit = async () => {
    const e = validate(form);
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setErrors({});
    setLoading(true);
    try {
      const payload = { ...form, capacity: Number(form.capacity) };
      if (isEdit) {
        await api.put(`/events/${id}`, payload);
        toast.success('Evento actualizado');
        navigate('/events');
      } else {
        await api.post('/events', payload);
        toast.success('Evento creado con éxito');
        setForm(emptyForm);
        fetchData();
        setTab('events');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar el evento');
    } finally {
      setLoading(false);
    }
  };

  const deleteEvent = async (evId, title) => {
    if (!confirm(`¿Eliminar "${title}"?`)) return;
    try {
      await api.delete(`/events/${evId}`);
      toast.success('Evento eliminado');
      fetchData();
    } catch {
      toast.error('Error al eliminar el evento');
    }
  };

  const eventStats = (stats?.byEvent || [])
      .map((row) => {
        const ev = events.find((e) => e.id === row.eventId);
        return { id: row.eventId, title: ev?.title || `Evento #${row.eventId}`, count: Number(row.count), attended: Number(row.attendedCount || 0) };
      })
      .sort((a, b) => b.count - a.count);

  const attendanceRate = stats?.totalRegistrations
      ? Math.round((stats.totalAttended / stats.totalRegistrations) * 100) : 0;

  if (isEdit) {
    return (
        <div className="min-h-screen pt-[60px] bg-brand-bg">
          <Navbar />
          <div className="max-w-2xl mx-auto px-5 sm:px-8 py-10">
            <button onClick={() => navigate('/events')} className="text-sm font-bold mb-4 inline-block" style={{ color: '#0DBF7E' }}>
              ← Volver a eventos
            </button>
            <h1 className="text-brand-fore mb-6" style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem' }}>
              Editar evento
            </h1>
            <EventForm form={form} errors={errors} loading={loading} onChange={handleChange} onSubmit={handleSubmit} editMode />
          </div>
        </div>
    );
  }

  const TABS = [{ id: 'overview', label: 'Resumen' }, { id: 'create', label: 'Crear evento' }, { id: 'events', label: 'Gestión de eventos' }];

  return (
      <div className="min-h-screen pt-[60px] bg-brand-bg">
        <Navbar />
        <div className="bg-white border-b border-brand-border">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-0">
            <p className="text-[11px] font-semibold tracking-widest uppercase mb-1 text-brand-primary">Administración</p>
            <div className="flex justify-between items-center mb-6">
              <div>
                <p className="text-sm text-brand-muted">
                  Bienvenido administrador
                </p>

                <h1
                    className="text-brand-fore"
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '2rem',
                      fontWeight: 800
                    }}
                >
                  Dashboard EventUniCauca
                </h1>
              </div>

              <button
                  onClick={() => setTab('create')}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl text-white font-bold"
                  style={{ background: '#0DBF7E' }}
              >
                <Plus size={18} />
                Nuevo evento
              </button>
            </div>
            <div className="flex gap-0">
              {TABS.map(({ id: tId, label }) => (
                  <button key={tId} onClick={() => setTab(tId)}
                          className="px-4 py-3 text-sm font-semibold border-b-2 transition-all"
                          style={{ borderColor: tab === tId ? '#0DBF7E' : 'transparent', color: tab === tId ? '#0DBF7E' : '#6B7A99' }}>
                    {label}
                  </button>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">

          {/* ── TAB: RESUMEN ── */}
          {tab === 'overview' && (
              loadingData ? (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1,2,3,4].map((i) => <div key={i} className="h-48 rounded-full bg-white border border-brand-border animate-pulse" />)}
                  </div>
              ) : (
                  <div className="space-y-12 animate-fade-up">
                    <style>{`
                .metric-card {
                  position: relative;
                  overflow: hidden;
                  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                  display: flex;
                  flex-direction: column;
                }
                .metric-card:hover {
                  transform: translateY(-6px) scale(1.02);
                  box-shadow: 0 16px 48px rgba(13, 191, 126, 0.2) !important;
                }
                .metric-card::before {
                  content: '';
                  position: absolute;
                  top: -50%;
                  right: -50%;
                  width: 200px;
                  height: 200px;
                  border-radius: 50%;
                  opacity: 0.08;
                  pointer-events: none;
                  transition: all 0.5s ease;
                }
                .metric-card:hover::before {
                  right: -30%;
                  top: -30%;
                  opacity: 0.12;
                }
                .metric-icon {
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  width: 56px;
                  height: 56px;
                  border-radius: 1.25rem;
                  font-weight: 700;
                  font-size: 1.75rem;
                  margin-bottom: 1.25rem;
                  position: relative;
                  z-index: 1;
                  box-shadow: 0 4px 16px rgba(26, 32, 51, 0.12);
                  transition: all 0.3s ease;
                }
                .metric-card:hover .metric-icon {
                  transform: scale(1.1) rotate(5deg);
                }
                .metric-value {
                  font-size: 2.5rem;
                  font-weight: 900;
                  color: #1a2033;
                  font-family: var(--font-display);
                  margin-bottom: 0.375rem;
                  position: relative;
                  z-index: 1;
                  letter-spacing: -0.02em;
                }
                .metric-label {
                  font-size: 0.875rem;
                  color: #6B7A99;
                  font-weight: 500;
                  position: relative;
                  z-index: 1;
                  line-height: 1.4;
                }
                .metric-spark {
                  position: absolute;
                  bottom: 0;
                  left: 0;
                  right: 0;
                  height: 40px;
                  background: linear-gradient(to right, transparent, rgba(13, 191, 126, 0.03));
                  opacity: 0.6;
                }
                .chart-header {
                  padding: 2rem;
                  background: linear-gradient(135deg, #0DBF7E 0%, rgba(13, 191, 126, 0.8) 100%);
                  color: white;
                  position: relative;
                  overflow: hidden;
                }
                .chart-header::before {
                  content: '';
                  position: absolute;
                  top: 0;
                  right: 0;
                  width: 300px;
                  height: 300px;
                  border-radius: 50%;
                  background: rgba(255, 255, 255, 0.1);
                  pointer-events: none;
                }
                .chart-header::after {
                  content: '';
                  position: absolute;
                  bottom: -50px;
                  left: -50px;
                  width: 200px;
                  height: 200px;
                  border-radius: 50%;
                  background: rgba(255, 255, 255, 0.05);
                  pointer-events: none;
                }
                .chart-title {
                  font-size: 1.375rem;
                  font-weight: 800;
                  color: white;
                  margin-bottom: 0.5rem;
                  position: relative;
                  z-index: 1;
                  font-family: var(--font-display);
                }
                .chart-subtitle {
                  font-size: 0.9375rem;
                  color: rgba(255, 255, 255, 0.85);
                  position: relative;
                  z-index: 1;
                }
                .chart-body {
                  padding: 2rem;
                  background: linear-gradient(to bottom, #ffffff 0%, #fafbfc 100%);
                  position: relative;
                }
                .chart-item {
                  padding: 1.5rem;
                  margin-bottom: 1rem;
                  border-radius: 1rem;
                  background: white;
                  border: 1px solid rgba(13, 191, 126, 0.1);
                  transition: all 0.3s ease;
                }
                .chart-item:hover {
                  border-color: rgba(13, 191, 126, 0.3);
                  box-shadow: 0 4px 16px rgba(13, 191, 126, 0.1);
                  transform: translateX(4px);
                }
                .chart-item:last-child {
                  margin-bottom: 0;
                }
                .chart-item-header {
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  margin-bottom: 1rem;
                }
                .chart-item-title {
                  font-size: 0.9375rem;
                  font-weight: 700;
                  color: #1a2033;
                  max-width: 65%;
                  font-family: var(--font-display);
                }
                .chart-item-stats {
                  font-size: 0.75rem;
                  color: #0DBF7E;
                  font-weight: 700;
                  font-family: var(--font-mono);
                  background: rgba(13, 191, 126, 0.1);
                  padding: 0.375rem 0.75rem;
                  border-radius: 0.5rem;
                }
                .chart-bar-wrapper {
                  display: flex;
                  align-items: center;
                  gap: 1rem;
                }
                .chart-bar {
                  flex: 1;
                  height: 12px;
                  border-radius: 9999px;
                  background: rgba(13, 191, 126, 0.08);
                  overflow: hidden;
                  position: relative;
                }
                .chart-bar::before {
                  content: '';
                  position: absolute;
                  inset: 0;
                  border-radius: 9999px;
                  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
                  animation: shimmer 2s infinite;
                }
                @keyframes shimmer {
                  0% { transform: translateX(-100%); }
                  100% { transform: translateX(100%); }
                }
                .chart-bar-fill {
                  height: 100%;
                  border-radius: 9999px;
                  background: linear-gradient(90deg, #0DBF7E 0%, #0FA570 100%);
                  transition: width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
                  box-shadow: 0 0 12px rgba(13, 191, 126, 0.4);
                  position: relative;
                }
                .chart-bar-label {
                  font-size: 0.8125rem;
                  font-weight: 800;
                  color: #0DBF7E;
                  min-width: 40px;
                  text-align: right;
                  font-family: var(--font-display);
                }
              `}</style>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                      {[
                        {
                          label: 'Eventos publicados',
                          value: events.length,
                          icon: <CalendarDays size={32} />,
                        },
                        {
                          label: 'Inscripciones totales',
                          value: stats.totalRegistrations,
                          icon: <Users size={32} />,
                        },

                        {
                          label: 'Asistencias confirmadas',
                          value: stats.totalAttended ?? 0,
                          icon: <CheckCircle size={32} />,
                        },

                        {
                          label: 'Tasa de asistencia',
                          value: `${attendanceRate}%`,
                          icon: <TrendingUp size={32} />,
                        },
                      ].map((s) => (
                          <div key={s.label} className="metric-circle-wrapper">
                            <style>{`
                      .metric-circle-wrapper {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        text-align: center;
                      }
                      .metric-circle {
                        position: relative;
                        width: 140px;
                        height: 140px;
                        border-radius: 50%;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        margin-bottom: 1rem;
                        box-shadow: 0 8px 24px rgba(26, 32, 51, 0.15);
                        transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
                        cursor: pointer;
                      }
                      .metric-circle:hover {
                        transform: translateY(-8px) scale(1.08);
                        box-shadow: 0 16px 40px rgba(26, 32, 51, 0.25);
                      }
                      .metric-circle-icon {
                        font-size: 2.5rem;
                        margin-bottom: 0.25rem;
                      }
                      .metric-circle-value {
                        font-size: 1.75rem;
                        font-weight: 900;
                        font-family: var(--font-display);
                        letter-spacing: -0.02em;
                      }
                      .metric-circle-label {
                        font-size: 0.875rem;
                        font-weight: 600;
                        color: #6B7A99;
                        margin-top: 0.75rem;
                        line-height: 1.3;
                      }
                    `}</style>
                            <div className="metric-circle" style={{ background: s.bgColor, color: s.tc }}>
                              <div className="metric-circle-icon">{s.icon}</div>
                              <div className="metric-circle-value">{s.value}</div>
                            </div>
                            <div className="metric-circle-label">{s.label}</div>
                          </div>
                      ))}
                    </div>

                    <div className="rounded-2xl overflow-hidden border border-brand-border bg-white" style={{ boxShadow: '0 8px 32px rgba(13, 191, 126, 0.12)' }}>
                      <div className="chart-header">
                        <h3
                            className="chart-title"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px'
                            }}
                        >
                          <BarChart3 size={22} />
                          Eventos con más inscritos
                        </h3>
                        <p className="chart-subtitle">Monitoreo en tiempo real de inscripciones y asistencias</p>
                      </div>
                      <div className="chart-body">
                        {eventStats.length === 0 ? (
                            <p className="text-sm text-center py-12 text-brand-muted">Aún no hay inscripciones registradas.</p>
                        ) : (
                            <div className="space-y-0">
                              {eventStats.map((ev) => {
                                const max = Math.max(...eventStats.map((x) => x.count), 1);
                                return (
                                    <div key={ev.id} className="chart-item">
                                      <div className="chart-item-header">
                                        <span className="chart-item-title">{ev.title}</span>
                                        <span className="chart-item-stats">{ev.count} inscritos · {ev.attended} ✓</span>
                                      </div>
                                      <div className="chart-bar-wrapper">
                                        <div className="chart-bar">
                                          <div className="chart-bar-fill" style={{ width: `${(ev.count / max) * 100}%` }} />
                                        </div>
                                        <div className="chart-bar-label">{Math.round((ev.count / max) * 100)}%</div>
                                      </div>
                                    </div>
                                );
                              })}
                            </div>
                        )}
                      </div>
                    </div>
                  </div>
              )
          )}

          {/* ── TAB: CREAR EVENTO ── */}
          {tab === 'create' && (
              <div className="max-w-2xl animate-fade-up">
                <EventForm form={form} errors={errors} loading={loading} onChange={handleChange} onSubmit={handleSubmit} />
              </div>
          )}

          {/* ── TAB: GESTIÓN ── */}
          {tab === 'events' && (
              <div className="rounded-2xl overflow-hidden border border-brand-border animate-fade-up">
                <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-brand-border">
                  <h3 className="font-bold text-sm text-brand-fore">Gestión de eventos</h3>
                  <button onClick={() => setTab('create')}
                          className="px-4 py-2 rounded-xl text-xs font-bold text-white"
                          style={{ background: '#0DBF7E' }}>
                    + Nuevo evento
                  </button>
                </div>
                <div className="overflow-x-auto bg-white">
                  {loadingData ? (
                      <div className="p-6"><div className="h-40 animate-pulse bg-brand-input rounded-xl" /></div>
                  ) : events.length === 0 ? (
                      <p className="text-sm text-center py-12 text-brand-muted">No hay eventos creados todavía.</p>
                  ) : (
                      <table className="w-full text-sm">
                        <thead>
                        <tr className="border-b border-brand-border">
                          {['Evento', 'Categoría', 'Fecha · Hora', 'Lugar', 'Cupos', ''].map((h) => (
                              <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold tracking-wider uppercase text-brand-muted"
                                  style={{ fontFamily: 'var(--font-mono)' }}>
                                {h}
                              </th>
                          ))}
                        </tr>
                        </thead>
                        <tbody>
                        {events.map((ev, i) => {
                          const cs = CAT_STYLE[ev.category] || CAT_STYLE.Seminario;
                          return (
                              <tr key={ev.id} className="hover:bg-black/[0.015] transition-colors"
                                  style={{ borderBottom: i < events.length - 1 ? '1px solid rgba(26,32,51,0.1)' : 'none' }}>
                                <td className="px-4 py-3.5">
                                  <div className="font-semibold text-sm line-clamp-1 max-w-[180px] text-brand-fore">{ev.title}</div>
                                  <div className="text-xs mt-0.5 text-brand-muted line-clamp-1 max-w-[180px]">{ev.speaker}</div>
                                </td>
                                <td className="px-4 py-3.5">
                            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap"
                                  style={{ color: cs.color, background: cs.bg }}>
                              {ev.category}
                            </span>
                                </td>
                                <td className="px-4 py-3.5 text-xs whitespace-nowrap text-brand-muted" style={{ fontFamily: 'var(--font-mono)' }}>
                                  {new Date(ev.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })}
                                  {ev.time && ` · ${ev.time}`}
                                </td>
                                <td className="px-4 py-3.5 text-xs text-brand-muted max-w-[140px]">
                                  <span className="line-clamp-1">{ev.location || '—'}</span>
                                </td>
                                <td className="px-4 py-3.5">
                            <span className="text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap"
                                  style={ev.capacity <= 0
                                      ? { background: '#FEE2E2', color: '#E53E3E' }
                                      : { background: '#D1FAE5', color: '#059669' }}>
                              {ev.capacity <= 0 ? 'Agotado' : `${ev.capacity} libres`}
                            </span>
                                </td>
                                <td className="px-4 py-3.5">
                                  <div className="flex items-center justify-end gap-1">
                                    <a
                                        href={`/admin/attendance/${ev.id}`}
                                        title="Asistencia"
                                        className="p-2 rounded-lg hover:bg-black/5 transition-all text-brand-muted flex items-center justify-center"
                                    >
                                      <ClipboardList size={18} color="#2563EB" />
                                    </a>

                                    <a
                                        href={`/admin/edit/${ev.id}`}
                                        title="Editar"
                                        className="p-2 rounded-lg hover:bg-black/5 transition-all text-brand-muted flex items-center justify-center"
                                    >
                                      <Pencil size={18} color="#D97706" />
                                    </a>

                                    <button
                                        onClick={() => deleteEvent(ev.id, ev.title)}
                                        title="Eliminar"
                                        className="p-2 rounded-lg hover:bg-black/5 transition-all text-brand-muted flex items-center justify-center"
                                    >
                                      <Trash2 size={18} color="#DC2626" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                          );
                        })}
                        </tbody>
                      </table>
                  )}
                </div>
              </div>
          )}
        </div>
      </div>
  );
}
