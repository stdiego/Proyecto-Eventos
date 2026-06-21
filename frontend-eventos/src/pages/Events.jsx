import { useEffect, useState } from 'react';
import api from '../api/api';
import { isAdmin } from '../api/auth';
import Navbar from '../components/Navbar';
import { useToast } from '../context/ToastContext';

const CAT_STYLE = {
  Conferencia: { color: '#7C3AED', bg: '#EDE9FF' },
  Taller:      { color: '#D97706', bg: '#FEF3C7' },
  Seminario:   { color: '#0369A1', bg: '#E0F2FE' },
  Congreso:    { color: '#059669', bg: '#D1FAE5' },
};

const CalIcon = (p) => (
  <svg width={p.size||13} height={p.size||13} viewBox="0 0 24 24" fill="none" stroke={p.color||'#0DBF7E'} strokeWidth="2" className="shrink-0">
    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
const PinIcon = (p) => (
  <svg width={p.size||13} height={p.size||13} viewBox="0 0 24 24" fill="none" stroke={p.color||'#0DBF7E'} strokeWidth="2" className="shrink-0">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/>
  </svg>
);
const UserIcon = (p) => (
  <svg width={p.size||13} height={p.size||13} viewBox="0 0 24 24" fill="none" stroke={p.color||'#0DBF7E'} strokeWidth="2" className="shrink-0">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const ClockIcon = (p) => (
  <svg width={p.size||16} height={p.size||16} viewBox="0 0 24 24" fill="none" stroke={p.color||'#0DBF7E'} strokeWidth="2" className="shrink-0">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const UsersIcon = (p) => (
  <svg width={p.size||16} height={p.size||16} viewBox="0 0 24 24" fill="none" stroke={p.color||'#0DBF7E'} strokeWidth="2" className="shrink-0">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1A2033" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const EyeIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="inline mr-1">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);

function OccupancyBar({ value, max }) {
  const p = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const fill = p >= 90 ? '#E53E3E' : p >= 70 ? '#D97706' : '#0DBF7E';
  return (
    <div className="w-full rounded-full overflow-hidden" style={{ height: 6, background: 'rgba(26,32,51,0.08)' }}>
      <div style={{ width: `${p}%`, background: fill, height: '100%', borderRadius: 9999, transition: 'width .6s' }} />
    </div>
  );
}

function EventModal({ event, enrolled, registrationId, isAdminView, onClose, onEnroll, onCancel }) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const catStyle = CAT_STYLE[event.category] || CAT_STYLE.Seminario;
  const sinCupos = event.capacity <= 0;
  const occupancyPct = event.totalCapacityOriginal > 0
    ? Math.round((event.enrolledCount / event.totalCapacityOriginal) * 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0" style={{ background: 'rgba(26,32,51,0.45)', backdropFilter: 'blur(6px)' }} />
      <div
        className="relative w-full max-w-xl rounded-2xl overflow-hidden max-h-[90vh] overflow-y-auto animate-fade-up bg-white"
        style={{ boxShadow: '0 32px 80px rgba(26,32,51,0.2)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-28 flex items-end p-5" style={{ background: `linear-gradient(135deg, ${catStyle.bg}, #DCE8F5)` }}>
          <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full hover:scale-110 transition-all bg-white/90">
            <XIcon />
          </button>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ color: catStyle.color, background: 'white' }}>
            {event.category}
          </span>
        </div>

        <div className="p-6">
          <h2 className="mb-1 text-brand-fore" style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', lineHeight: 1.25 }}>
            {event.title}
          </h2>
          <p className="text-sm font-semibold mb-4" style={{ color: '#0DBF7E' }}>
            Ponente: {event.speaker}
          </p>
          <p className="text-sm leading-relaxed mb-6 text-brand-muted">{event.description}</p>

          <div className="grid sm:grid-cols-2 gap-3 mb-5">
            {[
              { Icon: CalIcon,   l: 'Fecha',     v: new Date(event.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }) },
              { Icon: ClockIcon, l: 'Hora',      v: `${event.time} hrs` },
              { Icon: PinIcon,   l: 'Lugar',     v: event.location },
              { Icon: UsersIcon, l: 'Inscritos', v: `${event.enrolledCount} de ${event.totalCapacityOriginal}` },
            ].map(({ Icon, l, v }) => (
              <div key={l} className="flex gap-3 p-3 rounded-xl bg-brand-input">
                <Icon />
                <div>
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-brand-muted">{l}</div>
                  <div className="text-sm font-semibold mt-0.5 text-brand-fore">{v}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mb-6">
            <div className="flex justify-between mb-1.5 text-[11px]" style={{ fontFamily: 'var(--font-mono)' }}>
              <span className="text-brand-muted">Ocupación</span>
              <span style={{ color: occupancyPct >= 90 ? '#E53E3E' : '#0DBF7E', fontWeight: 700 }}>{occupancyPct}%</span>
            </div>
            <OccupancyBar value={event.enrolledCount} max={event.totalCapacityOriginal} />
          </div>

          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-3 rounded-xl text-sm font-semibold border hover:bg-black/5 transition-all"
              style={{ borderColor: 'rgba(26,32,51,0.1)', color: '#6B7A99' }}>
              Cerrar
            </button>
            {!isAdminView && (
              enrolled ? (
                <button onClick={() => { onCancel(registrationId, event.title); onClose(); }}
                  className="flex-1 py-3 rounded-xl text-sm font-bold transition-all"
                  style={{ background: '#FEE2E2', color: '#E53E3E' }}>
                  Cancelar inscripción
                </button>
              ) : (
                <button onClick={() => { onEnroll(event.id, event.title); onClose(); }} disabled={sinCupos}
                  className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all"
                  style={{
                    background: sinCupos ? '#DCE8F5' : '#0DBF7E',
                    color: sinCupos ? '#6B7A99' : '#fff',
                    cursor: sinCupos ? 'not-allowed' : 'pointer',
                    boxShadow: sinCupos ? 'none' : '0 4px 14px #0DBF7E40',
                  }}>
                  {sinCupos ? 'Sin cupos' : 'Confirmar inscripción'}
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Events() {
  const [events, setEvents] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [enrolledByEvent, setEnrolledByEvent] = useState({});
  const [loading, setLoading] = useState(true);
  const [openEvent, setOpenEvent] = useState(null);
  const toast = useToast();
  const admin = isAdmin();

  const fetchAll = async () => {
    setLoading(true);
    try {
      const calls = [api.get('/events')];
      if (admin) calls.push(api.get('/registrations/stats'));
      else calls.push(api.get('/registrations/me'));

      const [eventsRes, secondRes] = await Promise.all(calls);
      setEvents(eventsRes.data);

      if (admin) {
        const map = {};
        (secondRes.data.byEvent || []).forEach((row) => { map[row.eventId] = Number(row.count); });
        setEnrolledByEvent(map);
      } else {
        setMyRegistrations(secondRes.data);
      }
    } catch {
      toast.error('No se pudieron cargar los eventos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const register = async (id, title) => {
    try {
      await api.post('/registrations', { eventId: id });
      toast.success(`Inscrito en "${title}"`);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al inscribirse');
    }
  };

  const cancelRegistration = async (registrationId, title) => {
    if (!registrationId) return;
    if (!confirm(`¿Cancelar tu inscripción a "${title}"?`)) return;
    try {
      await api.delete(`/registrations/${registrationId}`);
      toast.success('Inscripción cancelada');
      fetchAll();
    } catch {
      toast.error('Error al cancelar la inscripción');
    }
  };

  const deleteEvent = async (id, title) => {
    if (!confirm(`¿Eliminar "${title}"? Esta acción no se puede deshacer.`)) return;
    try {
      await api.delete(`/events/${id}`);
      toast.success('Evento eliminado');
      fetchAll();
    } catch {
      toast.error('Error al eliminar el evento');
    }
  };

  const withOccupancy = (e) => {
    const myReg = myRegistrations.find((r) => r.event?.id === e.id);
    const enrolledCount = admin ? (enrolledByEvent[e.id] || 0) : 0;
    return {
      ...e,
      enrolledCount,
      totalCapacityOriginal: e.capacity + enrolledCount,
      myRegistrationId: myReg?.id || null,
      isEnrolled: Boolean(myReg),
    };
  };

  return (
    <div className="min-h-screen pt-[60px] bg-brand-bg">
      <Navbar />
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] font-semibold tracking-widest uppercase mb-1 text-brand-primary">Catálogo</p>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem' }} className="text-brand-fore">
              Eventos disponibles
            </h1>
            <p className="text-brand-muted text-sm mt-1">
              {events.length} {events.length === 1 ? 'evento publicado' : 'eventos publicados'}
            </p>
          </div>
          {admin && (
            <a href="/admin"
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white"
              style={{ background: '#0DBF7E', boxShadow: '0 6px 20px #0DBF7E40' }}>
              + Crear evento
            </a>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map((i) => <div key={i} className="bg-white rounded-2xl border border-brand-border h-80 animate-pulse" />)}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20 text-brand-muted">
            <p className="text-5xl mb-4 opacity-40">🗓️</p>
            <p className="font-medium">Todavía no hay eventos publicados.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((raw) => {
              const e = withOccupancy(raw);
              const sinCupos = e.capacity <= 0;
              const catStyle = CAT_STYLE[e.category] || CAT_STYLE.Seminario;
              return (
                <div key={e.id}
                  className="flex flex-col rounded-2xl overflow-hidden transition-all hover:shadow-lg hover:-translate-y-0.5 bg-white border border-brand-border"
                  style={{ boxShadow: '0 2px 8px rgba(26,32,51,0.04)' }}>
                  <div className="p-5 flex flex-col flex-1">

                    <div className="flex items-start justify-between gap-2 mb-3">
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ color: catStyle.color, background: catStyle.bg }}>
                        {e.category || 'Seminario'}
                      </span>
                      {e.isEnrolled && !admin && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0" style={{ background: '#D1FAE5', color: '#059669' }}>
                          ✓ Inscrito
                        </span>
                      )}
                      {sinCupos && !e.isEnrolled && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0" style={{ background: '#FEE2E2', color: '#E53E3E' }}>
                          Agotado
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold leading-snug mb-2 text-brand-fore line-clamp-2"
                      style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>
                      {e.title}
                    </h3>
                    <p className="text-xs leading-relaxed mb-4 text-brand-muted line-clamp-2">{e.description}</p>

                    <div className="space-y-1.5 mb-4">
                      <div className="flex items-center gap-2 text-xs text-brand-muted">
                        <CalIcon />
                        {new Date(e.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}
                        {e.time && ` · ${e.time}`}
                      </div>
                      {e.location && (
                        <div className="flex items-center gap-2 text-xs text-brand-muted">
                          <PinIcon /><span className="line-clamp-1">{e.location}</span>
                        </div>
                      )}
                      {e.speaker && (
                        <div className="flex items-center gap-2 text-xs text-brand-muted">
                          <UserIcon /><span className="line-clamp-1">{e.speaker}</span>
                        </div>
                      )}
                    </div>

                    {admin ? (
                      <>
                        <OccupancyBar value={e.enrolledCount} max={e.totalCapacityOriginal} />
                        <div className="flex justify-between mt-1.5 mb-4 text-[11px]" style={{ fontFamily: 'var(--font-mono)' }}>
                          <span className="text-brand-muted">{e.enrolledCount} inscritos</span>
                          <span style={{ color: sinCupos ? '#E53E3E' : '#6B7A99', fontWeight: 700 }}>
                            {sinCupos ? 'Sin cupos' : `${e.capacity} libres`}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center justify-between px-3 py-2 rounded-lg mb-4 text-[11px]"
                        style={{ fontFamily: 'var(--font-mono)', background: sinCupos ? '#FEE2E2' : '#F2F6FB' }}>
                        <span style={{ color: '#6B7A99' }}>🎫 Cupos</span>
                        <span style={{ color: sinCupos ? '#E53E3E' : '#0DBF7E', fontWeight: 700 }}>
                          {sinCupos ? 'Agotados' : `${e.capacity} disponibles`}
                        </span>
                      </div>
                    )}

                    <div className="flex gap-2 mt-auto">
                      <button onClick={() => setOpenEvent(e)}
                        className="flex-1 py-2.5 rounded-xl text-xs font-semibold border hover:bg-black/5 transition-all"
                        style={{ borderColor: 'rgba(26,32,51,0.1)', color: '#6B7A99' }}>
                        <EyeIcon /> Detalles
                      </button>
                      {!admin && (
                        e.isEnrolled ? (
                          <button onClick={() => cancelRegistration(e.myRegistrationId, e.title)}
                            className="flex-1 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-[0.98]"
                            style={{ background: '#FEE2E2', color: '#E53E3E' }}>
                            Cancelar
                          </button>
                        ) : (
                          <button onClick={() => register(e.id, e.title)} disabled={sinCupos}
                            className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white transition-all active:scale-[0.98]"
                            style={{ background: sinCupos ? '#DCE8F5' : '#0DBF7E', color: sinCupos ? '#6B7A99' : '#fff', cursor: sinCupos ? 'not-allowed' : 'pointer' }}>
                            {sinCupos ? 'Sin cupos' : 'Inscribirme'}
                          </button>
                        )
                      )}
                      {admin && (
                        <a href={`/admin/edit/${e.id}`}
                          className="flex-1 text-center py-2.5 rounded-xl text-xs font-bold text-white active:scale-[0.98]"
                          style={{ background: '#D97706' }}>
                          Editar
                        </a>
                      )}
                    </div>
                    {admin && (
                      <div className="flex gap-2 mt-2">
                        <a href={`/admin/attendance/${e.id}`}
                          className="flex-1 text-center hover:underline text-[11px] font-bold"
                          style={{ color: '#0DBF7E' }}>
                          📋 Asistencia
                        </a>
                        <button onClick={() => deleteEvent(e.id, e.title)}
                          className="flex-1 text-center text-[11px] font-bold hover:underline"
                          style={{ color: '#E53E3E' }}>
                          Eliminar
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {openEvent && (
        <EventModal
          event={openEvent}
          enrolled={openEvent.isEnrolled}
          registrationId={openEvent.myRegistrationId}
          isAdminView={admin}
          onClose={() => setOpenEvent(null)}
          onEnroll={register}
          onCancel={cancelRegistration}
        />
      )}
    </div>
  );
}
