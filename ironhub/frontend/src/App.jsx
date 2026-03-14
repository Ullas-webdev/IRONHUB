import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login            from './pages/Login';
import Register         from './pages/Register';
import MemberDashboard  from './pages/MemberDashboard';
import AdminDashboard   from './pages/AdminDashboard';
import TrainerDashboard from './pages/TrainerDashboard';
import Analytics        from './pages/Analytics';
import ProfileSettings  from './pages/ProfileSettings';
import Plans            from './pages/Plans';
import Attendance       from './pages/Attendance';

const ProtectedRoute = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const RoleRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin')   return <Navigate to="/admin"   replace />;
  if (user.role === 'trainer') return <Navigate to="/trainer" replace />;
  return <Navigate to="/member" replace />;
};

export default function App() {
  return (
    <Routes>
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/"         element={<RoleRedirect />} />

      {/* Member */}
      <Route path="/member"     element={<ProtectedRoute roles={['member']}><MemberDashboard /></ProtectedRoute>} />
      <Route path="/attendance" element={<ProtectedRoute roles={['member']}><Attendance /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin"      element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/analytics"  element={<ProtectedRoute roles={['admin']}><Analytics /></ProtectedRoute>} />

      {/* Trainer */}
      <Route path="/trainer"    element={<ProtectedRoute roles={['trainer']}><TrainerDashboard /></ProtectedRoute>} />

      {/* Shared */}
      <Route path="/plans"      element={<ProtectedRoute><Plans /></ProtectedRoute>} />
      <Route path="/profile"    element={<ProtectedRoute><ProfileSettings /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
