import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing         from './pages/Landing.jsx';
import Auth            from './pages/Auth.jsx';
import Events          from './pages/Events.jsx';
import MyEvents        from './pages/MyEvents.jsx';
import AdminPanel      from './pages/AdminPanel.jsx';
import AttendancePanel from './pages/AttendancePanel.jsx';
import PrivateRoute    from './components/PrivateRoute.jsx';

export default function App() {
  return (
      <BrowserRouter>
        <Routes>
          {/* Rutas públicas */}
          <Route path="/"         element={<Landing />} />
          <Route path="/events"   element={<Events />} />
          <Route path="/login"    element={<Auth />} />
          <Route path="/register" element={<Auth />} />

          {/* Rutas privadas: solo requieren sesión */}
          <Route path="/my-events" element={
            <PrivateRoute><MyEvents /></PrivateRoute>
          } />

          {/* Rutas de admin: requieren sesión + rol admin */}
          <Route path="/admin" element={
            <PrivateRoute requireAdmin><AdminPanel /></PrivateRoute>
          } />
          <Route path="/admin/edit/:id" element={
            <PrivateRoute requireAdmin><AdminPanel /></PrivateRoute>
          } />
          <Route path="/admin/attendance/:eventId" element={
            <PrivateRoute requireAdmin><AttendancePanel /></PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
  );
}