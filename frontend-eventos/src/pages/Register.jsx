import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/api';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', adminCode: '' });
  const [showAdminField, setShowAdminField] = useState(false);
  const [errors, setErrors] = useState({});
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'El nombre es requerido';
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
      const body = { name: form.name, email: form.email, password: form.password };
      if (form.adminCode) body.adminCode = form.adminCode;
      const res = await api.post('/auth/register', body);
      toast.success(
          res.data.role === 'admin' ? '✓ Cuenta de administrador creada' : '✓ Cuenta creada con éxito'
      );
      navigate('/login');
    } catch (err) {
      triggerShake();
      toast.error(err.response?.data?.message || 'Error al registrarse');
    } finally {
      setLoading(false);
    }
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
              Crear cuenta
            </h2>
            <p className="text-gray-500 mt-1 text-sm">Plataforma de Eventos Académicos</p>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nombre completo</label>
            <input
                value={form.name}
                onChange={handleChange('name')}
                placeholder="Tu nombre"
                className={`w-full border-2 rounded-xl px-4 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 ${
                    errors.name ? 'border-rose-400 bg-rose-50' : 'border-gray-200'
                }`}
            />
            {errors.name && (
                <p className="text-rose-600 text-xs mt-1.5 flex items-center gap-1 font-medium">
                  <span>⚠</span> {errors.name}
                </p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
            <input
                type="email"
                value={form.email}
                onChange={handleChange('email')}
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

          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Contraseña</label>
            <input
                type="password"
                value={form.password}
                onChange={handleChange('password')}
                placeholder="Mínimo 6 caracteres"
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
              type="button"
              onClick={() => setShowAdminField(!showAdminField)}
              className="text-xs text-gray-400 hover:text-brand-600 mb-4 transition-colors font-medium"
          >
            {showAdminField ? '▲ Ocultar' : '▼ ¿Tienes código de administrador?'}
          </button>

          {showAdminField && (
              <div className="mb-4 animate-fade-up">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Código de administrador
                </label>
                <input
                    type="password"
                    value={form.adminCode}
                    onChange={handleChange('adminCode')}
                    placeholder="Código secreto"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none transition-colors focus:border-brand-500"
                />
              </div>
          )}

          <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-50 disabled:active:scale-100 shadow-lg shadow-brand-600/25"
          >
            {loading ? (
                <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Registrando...
            </span>
            ) : (
                'Crear cuenta'
            )}
          </button>

          <p className="text-center text-sm text-gray-500 mt-5">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-brand-600 hover:text-brand-700 hover:underline font-semibold">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
  );
}
