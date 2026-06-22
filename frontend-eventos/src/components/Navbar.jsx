import { Link, useNavigate, useLocation } from 'react-router-dom';
import { removeToken, isAdmin, getUserName, getToken } from '../api/auth';
import { useToast } from '../context/ToastContext';

function initials(name) {
  if (!name) return '?';
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

export default function Navbar() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const toast     = useToast();
  const loggedIn  = Boolean(getToken());
  const admin     = isAdmin();
  const userName  = getUserName();

  const logout = () => {
    removeToken();
    toast.info('Sesión cerrada');
    navigate('/');
  };

  const publicLinks  = [
    { label: 'Inicio',  to: '/' },
    { label: 'Eventos', to: '/events' },
  ];
  const privateLinks = [
    { label: 'Inicio',            to: '/' },
    { label: 'Eventos',           to: '/events' },
    { label: 'Mis Inscripciones', to: '/my-events' },
    ...(admin ? [{ label: 'Administración', to: '/admin' }] : []),
  ];
  const links = loggedIn ? privateLinks : publicLinks;

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-white border-b border-brand-border"
      style={{ boxShadow: '0 1px 3px rgba(26,32,51,0.06)' }}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[60px] flex items-center gap-6">

        <Link to="/" className="shrink-0 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md flex items-center justify-center text-white font-black text-xs"
            style={{ background: '#0DBF7E' }}>UC</div>
          <span className="hidden sm:block text-[13px] font-bold text-brand-fore">EventUniCauca</span>
        </Link>

        <nav className="hidden md:flex items-center gap-0.5 flex-1">
          {links.map(({ label, to }) => {
            const active = location.pathname === to;
            return (
              <Link key={to} to={to}
                className="px-3.5 py-2 rounded-lg text-[13px] transition-colors"
                style={{
                  color:      active ? '#0DBF7E' : '#6B7A99',
                  background: active ? '#0DBF7E12' : 'transparent',
                  fontWeight: active ? 600 : 500,
                }}>
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 ml-auto">
          {loggedIn ? (
            <>
              <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-brand-secondary">
                <div className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs text-white shrink-0"
                  style={{ background: '#0DBF7E' }}>
                  {initials(userName)}
                </div>
                <span className="text-[13px] font-semibold text-brand-fore">
                  {userName ? userName.split(' ')[0] : 'Cuenta'}
                </span>
                {admin && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-700">
                    admin
                  </span>
                )}
              </div>
              <button onClick={logout}
                className="p-2 rounded-lg transition-colors hover:bg-black/5 text-brand-muted"
                title="Cerrar sesión">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" strokeLinecap="round" strokeLinejoin="round"/>
                  <polyline points="16 17 21 12 16 7" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="21" y1="12" x2="9" y2="12" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </>
          ) : (
            <>
              <Link to="/login"
                className="px-4 py-2 rounded-xl text-xs font-bold text-brand-muted hover:bg-black/5 transition-all">
                Iniciar sesión
              </Link>
              <Link to="/register"
                className="px-4 py-2 rounded-xl text-xs font-bold text-white"
                style={{ background: '#0DBF7E' }}>
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
