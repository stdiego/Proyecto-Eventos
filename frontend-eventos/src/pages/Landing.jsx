import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { getToken } from '../api/auth';

const CAT_STYLE = {
  Conferencia: { color: '#7C3AED', bg: '#EDE9FF', emoji: '🎤' },
  Taller:      { color: '#D97706', bg: '#FEF3C7', emoji: '🔧' },
  Seminario:   { color: '#0369A1', bg: '#E0F2FE', emoji: '📚' },
  Congreso:    { color: '#059669', bg: '#D1FAE5', emoji: '🏛️' },
};
const CATEGORIES = ['Seminario', 'Taller', 'Conferencia', 'Congreso'];

const CalIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0DBF7E" strokeWidth="2" className="shrink-0">
    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
const PinIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0DBF7E" strokeWidth="2" className="shrink-0">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/>
  </svg>
);
const UserIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0DBF7E" strokeWidth="2" className="shrink-0">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
    <path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>
  </svg>
);
const ChevronIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);

function CompactCard({ event }) {
  const cs = CAT_STYLE[event.category] || CAT_STYLE.Seminario;
  return (
    <Link to="/events"
      className="block rounded-2xl overflow-hidden bg-white border border-brand-border hover:shadow-md hover:-translate-y-0.5 transition-all"
      style={{ boxShadow: '0 2px 8px rgba(26,32,51,0.04)' }}>
      <div className="p-5">
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ color: cs.color, background: cs.bg }}>
          {event.category}
        </span>
        <h3 className="font-bold text-sm leading-snug mt-3 mb-2 text-brand-fore line-clamp-2"
          style={{ fontFamily: 'var(--font-display)' }}>
          {event.title}
        </h3>
        <div className="flex items-center gap-2 text-xs text-brand-muted">
          <CalIcon />
          {new Date(event.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}
          {event.time && ` · ${event.time}`}
        </div>
      </div>
    </Link>
  );
}

export default function Landing() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const loggedIn = Boolean(getToken());

  useEffect(() => {
    api.get('/events')
      .then((res) => setEvents(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const featured = events[0];
  const rest = events.slice(1, 4);

  const goExplore = () => navigate(loggedIn ? '/events' : '/login');
  const goCreateAccount = () => navigate(loggedIn ? '/events' : '/register');

  return (
    <div className="min-h-screen bg-brand-bg">
      <header className="fixed top-0 inset-x-0 z-50 bg-white border-b border-brand-border" style={{ boxShadow: '0 1px 3px rgba(26,32,51,0.06)' }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[60px] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md flex items-center justify-center text-white font-black text-xs" style={{ background: '#0DBF7E' }}>UC</div>
            <span className="text-[13px] font-bold text-brand-fore">EventUniCauca</span>
          </Link>
          <div className="flex items-center gap-3">
            {loggedIn ? (
              <Link to="/events" className="px-4 py-2 rounded-xl text-xs font-bold text-white" style={{ background: '#0DBF7E' }}>
                Ir a mis eventos
              </Link>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 rounded-xl text-xs font-bold text-brand-muted hover:bg-black/5 transition-all">
                  Iniciar sesión
                </Link>
                <Link to="/register" className="px-4 py-2 rounded-xl text-xs font-bold text-white" style={{ background: '#0DBF7E' }}>
                  Crear cuenta
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="pt-[60px]">
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-20 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase mb-6 px-3 py-1.5 rounded-full bg-brand-secondary text-brand-muted">
              <span style={{ color: '#0DBF7E' }}>●</span> Universidad del Cauca · Popayán
            </div>
            <h1 className="leading-[1.08] mb-6 text-brand-fore" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem,5vw,3.6rem)', letterSpacing: '-0.02em' }}>
              La agenda académica que mueve tu{' '}
              <em style={{ color: '#0DBF7E', fontStyle: 'italic' }}>futuro</em>
            </h1>
            <p className="text-base leading-relaxed mb-8 max-w-md text-brand-muted">
              Seminarios, talleres y conferencias de primer nivel para estudiantes y docentes de la UniCauca.
            </p>
            <div className="flex flex-wrap gap-3 mb-14">
              <button onClick={goExplore}
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 hover:-translate-y-px"
                style={{ background: '#0DBF7E', boxShadow: '0 6px 20px #0DBF7E40' }}>
                Explorar eventos <ArrowIcon />
              </button>
              {!loggedIn && (
                <button onClick={goCreateAccount}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all border hover:bg-black/5 text-brand-fore"
                  style={{ borderColor: 'rgba(26,32,51,0.1)' }}>
                  Crear cuenta
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-8 pt-8" style={{ borderTop: '1px solid rgba(26,32,51,0.1)' }}>
              {[
                { n: events.length || '—', l: 'Eventos publicados' },
                { n: CATEGORIES.length, l: 'Tipos de evento' },
                { n: 'UniCauca', l: 'Comunidad académica' },
              ].map((m) => (
                <div key={m.l}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.875rem', color: '#0DBF7E' }}>{m.n}</div>
                  <div className="text-xs mt-0.5 text-brand-muted">{m.l}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-3 rounded-3xl" style={{ background: 'linear-gradient(135deg, #0DBF7E0A 0%, #3B82F60A 100%)' }} />
            {loading ? (
              <div className="relative rounded-2xl h-96 bg-white border border-brand-border animate-pulse" />
            ) : featured ? (
              <div className="relative rounded-2xl overflow-hidden bg-white border border-brand-border" style={{ boxShadow: '0 16px 48px rgba(26,32,51,0.10)' }}>
                <div className="h-28 flex items-end p-5" style={{ background: `linear-gradient(135deg, ${(CAT_STYLE[featured.category] || CAT_STYLE.Seminario).bg}, #DCE8F5)` }}>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white" style={{ color: (CAT_STYLE[featured.category] || CAT_STYLE.Seminario).color }}>
                    {featured.category}
                  </span>
                </div>
                <div className="p-6">
                  <p className="text-[11px] font-semibold tracking-widest uppercase mb-2" style={{ color: '#0DBF7E' }}>Evento destacado</p>
                  <h3 className="text-lg font-bold leading-snug mb-4 text-brand-fore" style={{ fontFamily: 'var(--font-display)' }}>
                    {featured.title}
                  </h3>
                  <div className="space-y-1.5 mb-5">
                    <div className="flex items-center gap-2 text-xs text-brand-muted">
                      <CalIcon /> {new Date(featured.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}
                      {featured.time && ` · ${featured.time}`}
                    </div>
                    {featured.location && (
                      <div className="flex items-center gap-2 text-xs text-brand-muted"><PinIcon /> {featured.location}</div>
                    )}
                    {featured.speaker && (
                      <div className="flex items-center gap-2 text-xs text-brand-muted"><UserIcon /> {featured.speaker}</div>
                    )}
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg text-[11px]" style={{ fontFamily: 'var(--font-mono)', background: '#F2F6FB' }}>
                    <span className="text-brand-muted">🎫 Cupos</span>
                    <span style={{ color: featured.capacity <= 0 ? '#E53E3E' : '#0DBF7E', fontWeight: 700 }}>
                      {featured.capacity <= 0 ? 'Agotados' : `${featured.capacity} disponibles`}
                    </span>
                  </div>
                  <button onClick={goExplore} className="mt-5 w-full py-2.5 rounded-xl text-sm font-bold text-white hover:opacity-90 transition-all" style={{ background: '#0DBF7E' }}>
                    Ver detalles e inscribirse
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative rounded-2xl p-10 text-center bg-white border border-brand-border">
                <p className="text-brand-muted text-sm">Todavía no hay eventos publicados.</p>
              </div>
            )}
          </div>
        </section>

        {rest.length > 0 && (
          <section className="bg-white" style={{ borderTop: '1px solid rgba(26,32,51,0.1)', borderBottom: '1px solid rgba(26,32,51,0.1)' }}>
            <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
              <div className="flex items-end justify-between mb-10">
                <div>
                  <p className="text-[11px] font-semibold tracking-widest uppercase mb-2" style={{ color: '#0DBF7E' }}>Próximamente</p>
                  <h2 className="text-brand-fore" style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem' }}>
                    No te quedes sin cupo
                  </h2>
                </div>
                <button onClick={goExplore} className="hidden sm:flex items-center gap-1 text-sm font-semibold" style={{ color: '#0DBF7E' }}>
                  Ver todos <ChevronIcon />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {rest.map((ev) => <CompactCard key={ev.id} event={ev} />)}
              </div>
            </div>
          </section>
        )}

        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
          <h2 className="mb-8 text-brand-fore" style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem' }}>
            Tipos de evento
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => {
              const cs = CAT_STYLE[cat];
              const count = events.filter((e) => e.category === cat).length;
              return (
                <button key={cat} onClick={goExplore}
                  className="group p-5 rounded-2xl text-left transition-all hover:shadow-md hover:-translate-y-0.5"
                  style={{ background: cs.bg, border: `1px solid ${cs.color}20` }}>
                  <div className="text-2xl mb-4">{cs.emoji}</div>
                  <div className="font-bold text-sm" style={{ color: cs.color }}>{cat}</div>
                  <div className="text-[11px] mt-1" style={{ fontFamily: 'var(--font-mono)', color: '#6B7A99' }}>
                    {count} evento{count !== 1 ? 's' : ''}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <footer className="border-t border-brand-border bg-white">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-brand-muted">© 2026 EventUniCauca — Universidad del Cauca</span>
            <span className="text-xs text-brand-muted">Plataforma de gestión de eventos académicos</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
