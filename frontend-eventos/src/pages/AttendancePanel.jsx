import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import Navbar from '../components/Navbar';
import { useToast } from '../context/ToastContext';

function initials(name) {
  if (!name) return '?';
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

export default function AttendancePanel() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [registrations, setRegistrations] = useState([]);
  const [eventTitle, setEventTitle] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await api.get(`/registrations/event/${eventId}`);
      setRegistrations(res.data);
      if (res.data.length > 0) setEventTitle(res.data[0].event.title);
    } catch {
      toast.error('Error al cargar la lista de inscritos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [eventId]);

  const toggleAttendance = async (id, current) => {
    try {
      await api.patch(`/registrations/${id}/attendance`, { attended: !current });
      setRegistrations((prev) => prev.map((r) => (r.id === id ? { ...r, attended: !current } : r)));
      toast.success(!current ? 'Asistencia marcada' : 'Asistencia desmarcada');
    } catch {
      toast.error('Error al actualizar la asistencia');
    }
  };

  const totalAttended = registrations.filter((r) => r.attended).length;
  const progress = registrations.length > 0 ? (totalAttended / registrations.length) * 100 : 0;

  return (
    <div className="min-h-screen pt-[60px] bg-brand-bg">
      <Navbar />
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-10">
        <button onClick={() => navigate('/events')} className="text-sm font-bold mb-4 inline-block" style={{ color: '#0DBF7E' }}>
          ← Volver a eventos
        </button>

        <p className="text-[11px] font-semibold tracking-widest uppercase mb-1 text-brand-primary">Asistencia</p>
        <h1 className="text-brand-fore mb-1" style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem' }}>
          {eventTitle || 'Lista de inscritos'}
        </h1>
        <p className="text-brand-muted text-sm mb-3">
          {totalAttended} de {registrations.length} inscritos asistieron
        </p>

        {registrations.length > 0 && (
          <div className="w-full h-2 rounded-full mb-6 overflow-hidden bg-brand-input">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, background: '#0DBF7E' }} />
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl border border-brand-border h-40 animate-pulse" />
        ) : registrations.length === 0 ? (
          <div className="text-center py-16 rounded-2xl border border-brand-border bg-white">
            <p className="text-sm text-brand-muted">Nadie se ha inscrito a este evento todavía.</p>
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden border border-brand-border bg-white">
            {registrations.map((r, i) => (
              <div key={r.id}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-black/[0.015] transition-colors"
                style={{ borderBottom: i < registrations.length - 1 ? '1px solid rgba(26,32,51,0.1)' : 'none' }}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-white shrink-0" style={{ background: '#0DBF7E' }}>
                    {initials(r.user.name)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-brand-fore">{r.user.name}</p>
                    <p className="text-[11px] text-brand-muted" style={{ fontFamily: 'var(--font-mono)' }}>{r.user.email}</p>
                  </div>
                </div>
                <button onClick={() => toggleAttendance(r.id, r.attended)}
                  className="text-xs px-4 py-1.5 rounded-xl font-bold transition-all active:scale-95"
                  style={r.attended
                    ? { background: '#D1FAE5', color: '#059669' }
                    : { background: '#F2F6FB', color: '#6B7A99' }}>
                  {r.attended ? '✓ Asistió' : 'Marcar asistencia'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
