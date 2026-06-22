import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/api';
import { setToken } from '../api/auth';
import { useToast } from '../context/ToastContext';

const ADMIN_ROLE_LABEL = 'Administrador';
const PART_ROLE_LABEL  = 'Participante';

function Illustration() {
  return (
    <svg viewBox="0 0 320 300" className="w-full max-w-[260px]" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="60" y="60" width="200" height="130" rx="12" fill="white" stroke="#CBD5E1" strokeWidth="2"/>
      <rect x="60" y="60" width="200" height="28" rx="12" fill="#E0EDFF"/>
      <rect x="60" y="74" width="200" height="14" fill="#E0EDFF"/>
      <circle cx="78"  cy="74" r="5" fill="#FCA5A5"/>
      <circle cx="93"  cy="74" r="5" fill="#FCD34D"/>
      <circle cx="108" cy="74" r="5" fill="#6EE7B7"/>
      <rect x="80" y="108" width="80" height="8" rx="4" fill="#E0EDFF"/>
      <rect x="80" y="122" width="120" height="6" rx="3" fill="#F1F5F9"/>
      <rect x="80" y="134" width="100" height="6" rx="3" fill="#F1F5F9"/>
      <rect x="80"  y="146" width="60" height="20" rx="6" fill="#0DBF7E"/>
      <rect x="148" y="146" width="60" height="20" rx="6" fill="#DBEAFE"/>
      <ellipse cx="160" cy="222" rx="22" ry="28" fill="#1E3A5F"/>
      <circle cx="160" cy="192" r="18" fill="#F5CBA7"/>
      <ellipse cx="160" cy="178" rx="18" ry="10" fill="#2C3E50"/>
      <path d="M138 225 Q110 235 100 245" stroke="#F5CBA7" strokeWidth="10" strokeLinecap="round"/>
      <path d="M182 225 Q210 235 220 245" stroke="#F5CBA7" strokeWidth="10" strokeLinecap="round"/>
      <rect x="95" y="243" width="130" height="18" rx="6" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.5"/>
      {[0,1,2,3,4].map((i) => (
        <rect key={i} x={102+i*24} y="248" width="16" height="6" rx="2" fill="white" opacity="0.8"/>
      ))}
      <rect x="272" y="190" width="42" height="42" rx="12" fill="#0DBF7E"/>
      <rect x="283" y="205" width="20" height="16" rx="3" fill="white"/>
      <path d="M287 205 Q287 198 293 198 Q299 198 299 205" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      <circle cx="293" cy="212" r="2.5" fill="#0DBF7E"/>
    </svg>
  );
}

export default function Auth() {
  const [mode,  setMode]  = useState('login');
  const [role,  setRole]  = useState('participant');
  const [form,  setForm]  = useState({ name: '', email: '', password: '', adminCode: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [shake,   setShake]   = useState(false);
  const navigate = useNavigate();
  const toast    = useToast();

  const switchMode = (m) => { setMode(m); setErrors({}); setRole('participant'); };

  const validate = () => {
    const e = {};
    if (mode === 'register' && !form.name.trim()) e.name = 'El nombre es requerido';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Ingresa un email válido';
    if (!form.password || form.password.length < 6)       e.password = 'Mínimo 6 caracteres';
    if (mode === 'register' && role === 'admin' && !form.adminCode) e.adminCode = 'Ingresa el código de administrador';
    return e;
  };

  const triggerShake = () => { setShake(true); setTimeout(() => setShake(false), 400); };

  const handleChange = (field) => (ev) => setForm({ ...form, [field]: ev.target.value });

  const submit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); triggerShake(); return; }
    setErrors({});
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.post('/auth/login', { email: form.email, password: form.password });
        setToken(res.data.access_token);
        toast.success('¡Bienvenido de nuevo!');
        navigate('/events');
      } else {
        const body = { name: form.name, email: form.email, password: form.password };
        if (role === 'admin') body.adminCode = form.adminCode;
        const res = await api.post('/auth/register', body);
        toast.success(res.data.role === 'admin' ? 'Cuenta de administrador creada' : 'Cuenta creada con éxito');
        switchMode('login');
      }
    } catch (err) {
      triggerShake();
      toast.error(err.response?.data?.message || 'Algo salió mal, intenta de nuevo');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field) => ({
    border: `1.5px solid ${errors[field] ? '#E53E3E' : 'rgba(26,32,51,0.1)'}`,
  });

  return (
    <div className="min-h-screen pt-[60px] flex items-center justify-center p-4 bg-brand-bg">
      <Link to="/"
        className="fixed top-4 left-5 z-50 flex items-center gap-1.5 text-xs font-semibold text-brand-muted hover:text-brand-fore transition-colors">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
        </svg>
        Volver al inicio
      </Link>
      <div
        className={`w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex animate-fade-up ${shake ? 'animate-shake' : ''}`}
        style={{ boxShadow: '0 24px 80px rgba(26,32,51,0.15)', minHeight: 540 }}
      >
        {/* Panel izquierdo */}
        <div
          className="hidden md:flex flex-col justify-between p-10 w-[44%] shrink-0 relative overflow-hidden"
          style={{ background: 'linear-gradient(145deg,#DCE8F5 0%,#C8DFF7 60%,#B8D4F2 100%)' }}
        >
          <div className="absolute top-[-60px] right-[-60px] w-64 h-64 rounded-full opacity-30" style={{ background: '#3B82F6' }}/>
          <div className="absolute bottom-[-40px] left-[-40px] w-48 h-48 rounded-full opacity-20" style={{ background: '#0DBF7E' }}/>
          <div className="relative z-10 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-xs" style={{ background: '#0DBF7E' }}>UC</div>
            <span className="font-bold text-sm text-brand-fore">EventUniCauca</span>
          </div>
          <div className="relative z-10 flex-1 flex items-center justify-center py-6">
            <Illustration />
          </div>
          <div className="relative z-10">
            <p className="text-sm font-bold mb-1 text-brand-fore">Plataforma de eventos académicos</p>
            <p className="text-xs leading-relaxed text-brand-muted">
              Gestiona seminarios, talleres y conferencias de la Universidad del Cauca en un solo lugar.
            </p>
          </div>
        </div>

        {/* Panel derecho */}
        <div className="flex-1 flex flex-col justify-center px-8 py-10 sm:px-12 bg-white overflow-y-auto">
          <div className="flex gap-1 p-1 rounded-xl mb-8 self-start" style={{ background: '#F2F6FB' }}>
            {['login','register'].map((m) => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                className="px-4 py-2 rounded-lg text-xs font-bold transition-all"
                style={mode === m
                  ? { background: '#FFFFFF', color: '#1A2033', boxShadow: '0 1px 4px rgba(26,32,51,0.1)' }
                  : { color: '#6B7A99' }}
              >
                {m === 'login' ? 'Iniciar sesión' : 'Registrarse'}
              </button>
            ))}
          </div>

          <h2 className="mb-1 text-brand-fore" style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem' }}>
            {mode === 'login' ? 'Bienvenido de vuelta' : 'Crear cuenta'}
          </h2>
          <p className="text-sm mb-7 text-brand-muted">
            {mode === 'login' ? 'Ingresa a tu cuenta para continuar.' : 'Únete a la plataforma UniCauca.'}
          </p>

          <form onSubmit={submit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-brand-muted">Nombre completo</label>
                <input value={form.name} onChange={handleChange('name')} placeholder="Ej: María López"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none bg-brand-input transition-all"
                  style={inputStyle('name')} />
                {errors.name && <p className="text-xs mt-1 text-brand-danger">{errors.name}</p>}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1.5 text-brand-muted">Correo</label>
              <input type="email" value={form.email} onChange={handleChange('email')} placeholder="usuario@unicauca.edu.co"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none bg-brand-input transition-all"
                style={inputStyle('email')} />
              {errors.email && <p className="text-xs mt-1 text-brand-danger">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5 text-brand-muted">Contraseña</label>
              <input type="password" value={form.password} onChange={handleChange('password')} placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none bg-brand-input transition-all"
                style={inputStyle('password')} />
              {errors.password && <p className="text-xs mt-1 text-brand-danger">{errors.password}</p>}
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-brand-muted">Rol de acceso</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'participant', label: PART_ROLE_LABEL,  activeStyle: { background: '#D1FAE5', color: '#059669', borderColor: '#05996940' } },
                    { value: 'admin',       label: ADMIN_ROLE_LABEL, activeStyle: { background: '#EDE9FF', color: '#7C3AED', borderColor: '#7C3AED40' } },
                  ].map(({ value, label, activeStyle }) => (
                    <button key={value} type="button" onClick={() => setRole(value)}
                      className="py-2.5 rounded-xl text-xs font-bold border transition-all"
                      style={role === value ? activeStyle : { background: 'transparent', color: '#6B7A99', borderColor: 'rgba(26,32,51,0.1)' }}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'register' && role === 'admin' && (
              <div className="animate-fade-up">
                <label className="block text-xs font-semibold mb-1.5 text-brand-muted">Código de administrador</label>
                <input type="password" value={form.adminCode} onChange={handleChange('adminCode')} placeholder="Código secreto"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none bg-brand-input transition-all"
                  style={inputStyle('adminCode')} />
                {errors.adminCode && <p className="text-xs mt-1 text-brand-danger">{errors.adminCode}</p>}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-bold text-white mt-1 transition-all hover:opacity-90 disabled:opacity-60"
              style={{ background: '#0DBF7E', boxShadow: '0 6px 20px #0DBF7E40' }}>
              {loading ? 'Un momento...' : mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
            </button>
          </form>

          <p className="text-center text-xs mt-7 text-brand-muted">
            {mode === 'login' ? (
              <>¿No tienes cuenta?{' '}
                <button onClick={() => switchMode('register')} className="font-bold" style={{ color: '#0DBF7E' }}>Regístrate</button></>
            ) : (
              <>¿Ya tienes cuenta?{' '}
                <button onClick={() => switchMode('login')} className="font-bold" style={{ color: '#0DBF7E' }}>Inicia sesión</button></>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
