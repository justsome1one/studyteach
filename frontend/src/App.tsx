import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { TeacherProfile } from './pages/TeacherProfile';
import { Admin } from './pages/Admin';
import type { Teacher } from './types/teacher';
import type { User } from './types/user';
import { useTelegram } from './hooks/useTelegram';
import { api } from './api/client';

export const App: React.FC = () => {
  const { initData, colorScheme, setBackButton } = useTelegram();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<'home' | 'profile' | 'admin'>('home');
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [authLoading, setAuthLoading] = useState(true);

  // Initialize theme based on Telegram or preference
  useEffect(() => {
    setTheme(colorScheme);
    document.documentElement.setAttribute('data-theme', colorScheme);
  }, [colorScheme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      return next;
    });
  }, []);

  // Authenticate user with Telegram initData or demo fallback
  const authenticate = useCallback(async (customInitData?: string) => {
    setAuthLoading(true);
    try {
      const dataToVerify = customInitData || initData || 'mock:student';
      const authResult = await api.authenticateWithTelegram(dataToVerify);
      setCurrentUser(authResult.user);
    } catch (err) {
      console.warn('Telegram auth fallback:', err);
      // Fallback local student
      setCurrentUser({
        id: 1,
        telegram_id: 111111111,
        first_name: 'Student',
        last_name: 'Demo',
        role: 'student',
      });
    } finally {
      setAuthLoading(false);
    }
  }, [initData]);

  useEffect(() => {
    authenticate();
  }, [authenticate]);

  // Dev switcher to toggle between Student and Admin testing roles in browser
  const handleDevSwitchRole = () => {
    const nextRole = currentUser?.role === 'admin' ? 'mock:student' : 'mock:admin';
    authenticate(nextRole);
  };

  const handleSelectTeacher = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setCurrentView('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToHome = () => {
    setSelectedTeacher(null);
    setCurrentView('home');
    setBackButton(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: 'home' | 'admin') => {
    setCurrentView(view);
    setSelectedTeacher(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-container">
      <Navbar
        user={currentUser}
        currentView={currentView}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={toggleTheme}
        onDevSwitchRole={handleDevSwitchRole}
      />

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {authLoading ? (
          <div className="main-content state-box">
            <div className="skeleton" style={{ width: 80, height: 80, borderRadius: '50%' }} />
            <span style={{ color: 'var(--text-secondary)' }}>Loading Study&Teach...</span>
          </div>
        ) : currentView === 'profile' && selectedTeacher ? (
          <div className="main-content">
            <TeacherProfile
              teacher={selectedTeacher}
              onBack={handleBackToHome}
            />
          </div>
        ) : currentView === 'admin' && currentUser?.role === 'admin' ? (
          <Admin onBackToHome={handleBackToHome} />
        ) : (
          <Home onSelectTeacher={handleSelectTeacher} />
        )}
      </main>
    </div>
  );
};

export default App;
