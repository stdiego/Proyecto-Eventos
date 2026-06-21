import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/api';
import { setToken } from '../api/auth';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'El email es requerido';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Email inválido';
    if (!form.password) e.password = 'La contraseña es requerida';
    else if (form.password.length < 6) e.password = 'Mínimo 6 caracteres';
    return e;
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 400);
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      triggerShake();
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      setToken(res.data.access_token);
      toast.success('¡Bienvenido de nuevo!');
      navigate('/');
    } catch (err) {
      triggerShake();
      toast.error(err.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSubmit();
  };

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
      <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 flex items-center justify-center px-4">
        <div
            className={`bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md animate-fade-up ${shake ? 'animate-shake' : ''}`}
        >
          <div className="mb-6">
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-brand-500 text-white text-xl font-bold mb-4">
            🎓
          </span>
            <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'var(--font-display)' }}>
              Iniciar sesión
            </h2>
            <p className="text-gray-500 mt-1 text-sm">Plataforma de Eventos Académicos</p>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
            <input
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                onKeyDown={handleKeyDown}
                placeholder="correo@ejemplo.com"
                className={`w-full border-2 rounded-xl px-4 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 ${
                    errors.email ? 'border-rose-400 bg-rose-50' : 'border-gray-200'
                }`}
            />
            {errors.email && (
                <p className="text-rose-600 text-xs mt-1.5 flex items-center gap-1 font-medium">
                  <span>⚠</span> {errors.email}
                </p>
            )}
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Contraseña</label>
            <input
                type="password"
                value={form.password}
                onChange={handleChange('password')}
                onKeyDown={handleKeyDown}
                placeholder="••••••••"
                className={`w-full border-2 rounded-xl px-4 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 ${
                    errors.password ? 'border-rose-400 bg-rose-50' : 'border-gray-200'
                }`}
            />
            {errors.password && (
                <p className="text-rose-600 text-xs mt-1.5 flex items-center gap-1 font-medium">
                  <span>⚠</span> {errors.password}
                </p>
            )}
          </div>

          <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-50 disabled:active:scale-100 shadow-lg shadow-brand-600/25"
          >
            {loading ? (
                <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Entrando...
            </span>
            ) : (
                'Entrar'
            )}
          </button>

          <p className="text-center text-sm text-gray-500 mt-5">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="text-brand-600 hover:text-brand-700 hover:underline font-semibold">
              Regístrate
            </Link>
          </p>
        </div>
      </div>
  );
}
