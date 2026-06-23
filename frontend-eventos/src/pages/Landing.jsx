import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { getToken } from '../api/auth';
import Navbar from '../components/Navbar';
import {
    Presentation,
    Wrench,
    BookOpen,
    Landmark,
} from 'lucide-react';

const CAT_STYLE = {
    Conferencia: {
        color: '#7C3AED',
        bg: '#EDE9FF',
        icon: <Presentation size={28} />,
    },

    Taller: {
        color: '#D97706',
        bg: '#FEF3C7',
        icon: <Wrench size={28} />
    },

    Seminario: {
        color: '#0369A1',
        bg: '#E0F2FE',
        icon: <BookOpen size={28} />
    },

    Congreso: {
        color: '#059669',
        bg: '#D1FAE5',
        icon: <Landmark size={28} />
    },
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
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
              style={{ color: cs.color, background: cs.bg }}>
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

  const goExplore = () => navigate('/events');

  return (
      <div className="min-h-screen bg-brand-bg">
        <Navbar />

        <div className="pt-[70px]">
          <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-20 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase mb-6 px-3 py-1.5 rounded-full bg-brand-secondary text-brand-muted">
                <span style={{ color: '#0DBF7E' }}>●</span> Universidad del Cauca · Popayán
              </div>
              <h1 className="leading-[1.08] mb-6 text-brand-fore"
                  style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem,5vw,3.6rem)', letterSpacing: '-0.02em' }}>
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
                    <Link to="/register"
                          className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all border hover:bg-black/5 text-brand-fore"
                          style={{ borderColor: 'rgba(26,32,51,0.1)' }}>
                      Crear cuenta
                    </Link>
                )}
              </div>
              <div className="flex flex-wrap gap-8 pt-8" style={{ borderTop: '1px solid rgba(26,32,51,0.1)' }}>
                {[
                  { n: events.length || '—', l: 'Eventos publicados' },
                  { n: CATEGORIES.length,    l: 'Tipos de evento' },
                  { n: 'UniCauca',           l: 'Comunidad académica' },
                ].map((m) => (
                    <div key={m.l}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.875rem', color: '#0DBF7E' }}>{m.n}</div>
                      <div className="text-xs mt-0.5 text-brand-muted">{m.l}</div>
                    </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-3 rounded-3xl"
                   style={{ background: 'linear-gradient(135deg, #0DBF7E0A 0%, #3B82F60A 100%)' }} />
              {loading ? (
                  <div className="relative rounded-2xl h-96 bg-white border border-brand-border animate-pulse" />
              ) : featured ? (
                  <div className="featured-card relative rounded-3xl overflow-hidden bg-white border border-brand-border transition-all hover:shadow-2xl hover:-translate-y-1"
                       style={{ boxShadow: '0 20px 60px rgba(13, 191, 126, 0.12)' }}>
                    <style>{`
                  .featured-card {
                    background: linear-gradient(to bottom, #ffffff 0%, #f9fafb 100%);
                  }
                  .featured-header {
                    position: relative;
                    height: 160px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 32px;
                    background: linear-gradient(135deg, rgba(13, 191, 126, 0.12) 0%, rgba(13, 191, 126, 0.06) 100%);
                    border-bottom: 2px solid rgba(13, 191, 126, 0.1);
                  }
                  .featured-header::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-image:
                      radial-gradient(circle at 20% 50%, rgba(13, 191, 126, 0.08), transparent 50%),
                      radial-gradient(circle at 100% 0%, rgba(13, 191, 126, 0.05), transparent 70%);
                    pointer-events: none;
                  }
                  .featured-header::after {
                    content: '';
                    position: absolute;
                    top: 0;
                    right: 0;
                    width: 300px;
                    height: 100%;
                    background: linear-gradient(to right, transparent, rgba(255, 255, 255, 0.3));
                    pointer-events: none;
                  }
                  .featured-category {
                    position: relative;
                    z-index: 2;
                    display: inline-flex;
                    align-items: center;
                    gap: 0.625rem;
                    font-size: 1rem;
                    font-weight: 700;
                    padding: 0.75rem 1.25rem;
                    border-radius: 0.875rem;
                    background: white;
                    box-shadow: 0 4px 16px rgba(26, 32, 51, 0.12);
                    transition: all 0.3s ease;
                  }
                  .featured-category:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 24px rgba(26, 32, 51, 0.15);
                  }
                  .featured-body {
                    padding: 24px 28px 28px 28px;
                  }
                  .featured-meta {
                    display: grid;
                    gap: 0.875rem;
                    margin-bottom: 1.75rem;
                    padding-bottom: 1.75rem;
                    border-bottom: 1px solid rgba(26, 32, 51, 0.08);
                  }
                  .featured-meta-item {
                    display: flex;
                    align-items: center;
                    gap: 0.625rem;
                    font-size: 0.875rem;
                    color: #6B7A99;
                  }
                  .featured-capacity {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0.875rem 1rem;
                    border-radius: 0.75rem;
                    font-size: 0.875rem;
                    background: linear-gradient(135deg, #F0F8FF 0%, #E8F5FF 100%);
                    border: 1px solid rgba(13, 191, 126, 0.1);
                  }
                  .featured-capacity-label {
                    color: #6B7A99;
                    font-weight: 600;
                  }
                  .featured-capacity-value {
                    font-weight: 700;
                    font-size: 0.9375rem;
                  }
                  .featured-cta {
                    width: 100%;
                    padding: 0.875rem 1.25rem;
                    margin-top: 1.5rem;
                    border-radius: 0.875rem;
                    font-size: 0.9375rem;
                    font-weight: 700;
                    color: white;
                    background: linear-gradient(135deg, #0DBF7E 0%, #0FA570 100%);
                    border: none;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    box-shadow: 0 6px 20px rgba(13, 191, 126, 0.3);
                  }
                  .featured-cta:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 28px rgba(13, 191, 126, 0.4);
                  }
                  .featured-cta:active {
                    transform: translateY(0);
                  }
                `}</style>
                    <div className="featured-header">
                      <div style={{ position: 'relative', zIndex: 2, flex: 1 }}>
                        <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0DBF7E', marginBottom: '0.5rem' }}>
                          Evento destacado
                        </p>
                        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#1a2033', lineHeight: 1.2 }}>
                          {featured.title}
                        </h2>
                      </div>
                        <span
                            className="featured-category"
                            style={{
                                color: (CAT_STYLE[featured.category] || CAT_STYLE.Seminario).color,
                                marginLeft: '1rem'
                            }}
                        >
  {(CAT_STYLE[featured.category] || CAT_STYLE.Seminario).icon}
                            {featured.category}
</span>
                    </div>
                    <div className="featured-body">
                      <div className="featured-meta">
                        <div className="featured-meta-item">
                          <CalIcon />
                          <span className="font-semibold">
                        {new Date(featured.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}
                            {featured.time && ` · ${featured.time}`}
                      </span>
                        </div>
                        {featured.location && (
                            <div className="featured-meta-item">
                              <PinIcon />
                              <span className="font-semibold">{featured.location}</span>
                            </div>
                        )}
                        {featured.speaker && (
                            <div className="featured-meta-item">
                              <UserIcon />
                              <span className="font-semibold">{featured.speaker}</span>
                            </div>
                        )}
                      </div>
                      <div className="featured-capacity">
                        <span className="featured-capacity-label">Cupos disponibles</span>
                        <span className="featured-capacity-value"
                              style={{ color: featured.capacity <= 0 ? '#E53E3E' : '#0DBF7E' }}>
                      {featured.capacity <= 0 ? 'Agotados' : featured.capacity}
                    </span>
                      </div>
                      <button onClick={goExplore} className="featured-cta">
                        Ver detalles e inscribirse →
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
              <section className="bg-white"
                       style={{ borderTop: '1px solid rgba(26,32,51,0.1)', borderBottom: '1px solid rgba(26,32,51,0.1)' }}>
                <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
                  <div className="flex items-end justify-between mb-10">
                    <div>
                      <p className="text-[11px] font-semibold tracking-widest uppercase mb-2"
                         style={{ color: '#0DBF7E' }}>Próximamente</p>
                      <h2 className="text-brand-fore" style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem' }}>
                        No te quedes sin cupo
                      </h2>
                    </div>
                    <button onClick={goExplore}
                            className="hidden sm:flex items-center gap-1 text-sm font-semibold"
                            style={{ color: '#0DBF7E' }}>
                      Ver todos <ChevronIcon />
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {rest.map((ev) => <CompactCard key={ev.id} event={ev} />)}
                  </div>
                </div>
              </section>
          )}

          <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
            <style>{`
            .category-section-header {
              margin-bottom: 3rem;
            }
            .category-section-title {
              font-size: 2rem;
              font-weight: 800;
              color: #1a2033;
              font-family: var(--font-display);
              margin-bottom: 0.5rem;
            }
            .category-section-subtitle {
              font-size: 1rem;
              color: #6B7A99;
              font-weight: 500;
            }
            .category-grid {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
              gap: 1.5rem;
            }
            .category-card {
              position: relative;
              padding: 1.75rem;
              border-radius: 1.5rem;
              text-align: left;
              transition: all 0.3s ease;
              border: 1px solid;
              cursor: pointer;
              overflow: hidden;
            }
            .category-card::before {
              content: '';
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              opacity: 0;
              transition: opacity 0.3s ease;
              z-index: 0;
            }
            .category-card:hover {
              transform: translateY(-8px);
              box-shadow: 0 16px 40px rgba(13, 191, 126, 0.15);
            }
            .category-card:hover::before {
              opacity: 1;
            }
            .category-emoji {
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  background: rgba(255,255,255,0.6);
  flex-shrink: 0;
}
            .category-card:hover .category-emoji {
              transform: scale(1.15) rotate(5deg);
            }
            .category-name {
              font-size: 1.125rem;
              font-weight: 700;
              margin-bottom: 0.5rem;
              position: relative;
              z-index: 1;
            }
            .category-count {
              font-size: 0.875rem;
              font-weight: 600;
              position: relative;
              z-index: 1;
              display: flex;
              align-items: center;
              gap: 0.375rem;
            }
            .category-count::before {
              content: '';
              display: inline-block;
              width: 6px;
              height: 6px;
              border-radius: 50%;
              opacity: 0.6;
            }
          `}</style>
            <div className="category-section-header">
              <h2 className="category-section-title">
                Tipos de evento
              </h2>
              <p className="category-section-subtitle">
                Explora nuestras diferentes categorías de eventos académicos
              </p>
            </div>
            <div className="category-grid">
              {CATEGORIES.map((cat) => {
                const cs = CAT_STYLE[cat];
                const count = events.filter((e) => e.category === cat).length;
                return (
                    <button key={cat} onClick={goExplore}
                            className="category-card"
                            style={{
                              background: cs.bg,
                              borderColor: `${cs.color}40`,
                            }}>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '16px',
                                position: 'relative',
                                zIndex: 1,
                            }}
                        >
                            <div className="category-emoji">
                                {cs.icon}
                            </div>

                            <div>
                                <div
                                    className="category-name"
                                    style={{
                                        color: cs.color,
                                        marginBottom: '4px',
                                    }}
                                >
                                    {cat}
                                </div>

                                <div
                                    className="category-count"
                                    style={{
                                        color: cs.color,
                                    }}
                                >
                                    {count} evento{count !== 1 ? 's' : ''}
                                </div>
                            </div>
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
