import { AppProvider, useApp } from './context/AppContext';
import { LoginPage } from './components/LoginPage';
import { TeacherDashboard } from './components/TeacherDashboard';
import { StudentDashboard } from './components/StudentDashboard';

function AppContent() {
  const { currentUser } = useApp();

  if (!currentUser) return <LoginPage />;
  if (currentUser.role === 'student') return <StudentDashboard />;
  return <TeacherDashboard />;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
