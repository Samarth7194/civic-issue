import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import ResidentDashboard from './pages/ResidentDashboard';
import AdminDashboard from './pages/AdminDashboard';

function AppContent() {
  const { user } = useAuth();

  if (!user) return <LoginPage />;
  if (user.role === 'admin') return <AdminDashboard />;
  return <ResidentDashboard />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
