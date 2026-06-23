import { useEffect, useState } from 'react';
import api from '../api/api';
import Navbar from '../components/Navbar';
import { useToast } from '../context/ToastContext';
import { CalendarX, CalendarDays,  MapPin } from 'lucide-react';

export default function MyEvents() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetchMyEvents = async () => {
    try {
      const res = await api.get('/registrations/me');
      setRegistrations(res.data);
    } catch {
      toast.error('No se pudieron cargar tus inscripciones');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMyEvents(); }, []);

  const cancel = async (id, title) => {
    if (!confirm(`¿Cancelar tu inscripción a "${title}"?`)) return;
    try {
      await api.delete(`/registrations/${id}`);
      toast.success('Inscripción cancelada');
      fetchMyEvents();
    } catch {
      toast.error('Error al cancelar la inscripción');
    }
  };

  return (
    <div className="min-h-screen pt-[60px] bg-brand-bg">
      <Navbar />
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10">
        <p className="text-[11px] font-semibold tracking-widest uppercase mb-1 text-brand-primary">Área personal</p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem' }} className="text-brand-fore mb-1">
          Mis inscripciones
        </h1>
        <p className="text-brand-muted text-sm mb-8">
          {registrations.length} {registrations.length === 1 ? 'evento' : 'eventos'} en tu agenda
        </p>

        {loading ? (
          <div className="flex flex-col gap-4">
            {[1,2].map((i) => <div key={i} className="bg-white rounded-2xl border border-brand-border h-24 animate-pulse" />)}
          </div>
        ) : registrations.length === 0 ? (
          <div className="text-center py-16 rounded-2xl border border-brand-border bg-white">
            <div
                style={{
                  width: '72px',
                  height: '72px',
                  margin: '0 auto 16px',
                  borderRadius: '20px',
                  background: '#F8FAFC',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
            >
              <CalendarX
                  size={40}
                  strokeWidth={1.5}
                  color="#94A3B8"
              />
            </div>
            <p className="text-sm text-brand-muted mb-2">No tienes inscripciones activas.</p>
            <a href="/events" className="text-sm font-bold" style={{ color: '#0DBF7E' }}>Explora el catálogo →</a>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {registrations.map((r) => (
              <div key={r.id} className="p-5 rounded-2xl bg-white hover:shadow-md transition-shadow"
                style={{ border: '1px solid #0DBF7E30' }}>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ color: '#0369A1', background: '#E0F2FE' }}>
                    {r.event?.category || 'Evento académico'}
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0"
                    style={{ background: '#D1FAE5', color: '#059669' }}>
                    {r.attended ? '✓ Asistió' : '✓ Inscrito'}
                  </span>
                </div>
                <h4 className="font-bold text-sm leading-snug mb-2 text-brand-fore"
                  style={{ fontFamily: 'var(--font-display)' }}>
                  {r.event?.title}
                </h4>
                <div className="space-y-2 mb-4 text-xs text-brand-muted">
                  {r.event?.date && (
                      <div className="flex items-center gap-2">
                        <CalendarDays size={14} />

                        <span>
        {new Date(r.event.date).toLocaleDateString('es-CO', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        })}
                          {r.event.time && ` · ${r.event.time}`}
      </span>
                      </div>
                  )}

                  {r.event?.location && (
                      <div className="flex items-center gap-2">
                        <MapPin size={14} />
                        <span>{r.event.location}</span>
                      </div>
                  )}
                </div>
                <button onClick={() => cancel(r.id, r.event?.title)}
                  className="w-full py-2 rounded-xl text-xs font-bold transition-all active:scale-95"
                  style={{ background: '#FEE2E2', color: '#E53E3E' }}>
                  Cancelar inscripción
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
