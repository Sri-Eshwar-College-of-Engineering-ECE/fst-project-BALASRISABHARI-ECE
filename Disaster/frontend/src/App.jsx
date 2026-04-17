import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/layout/Layout';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserDashboard from './pages/user/UserDashboard';
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard';
import RequestsPage from './pages/RequestsPage';
import ResourcesPage from './pages/ResourcesPage';
import VolunteersPage from './pages/VolunteersPage';

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'volunteer') return <Navigate to="/volunteer" replace />;
  return <Navigate to="/user" replace />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<Layout allowedRoles={['admin']} />}>
            <Route index element={<AdminDashboard />} />
            <Route path="requests" element={<RequestsPage />} />
            <Route path="resources" element={<ResourcesPage />} />
            <Route path="volunteers" element={<VolunteersPage />} />
          </Route>

          {/* User Routes */}
          <Route path="/user" element={<Layout allowedRoles={['user']} />}>
            <Route index element={<UserDashboard />} />
            <Route path="requests" element={<RequestsPage />} />
            <Route path="resources" element={<ResourcesPage />} />
          </Route>

          {/* Volunteer Routes */}
          <Route path="/volunteer" element={<Layout allowedRoles={['volunteer']} />}>
            <Route index element={<VolunteerDashboard />} />
            <Route path="requests" element={<RequestsPage />} />
            <Route path="resources" element={<ResourcesPage />} />
          </Route>

          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
