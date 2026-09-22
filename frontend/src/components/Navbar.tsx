import React from 'react';
import { GraduationCap, ShieldCheck, Sun, Moon, LogIn } from 'lucide-react';
import type { User } from '../types/user';

interface NavbarProps {
  user: User | null;
  currentView: 'home' | 'profile' | 'admin';
  onNavigate: (view: 'home' | 'admin') => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onDevSwitchRole?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  currentView,
  onNavigate,
  theme,
  onToggleTheme,
  onDevSwitchRole,
}) => {
  return (
    <header className="navbar">
      <div className="nav-brand" onClick={() => onNavigate('home')}>
        <div className="brand-icon">
          <GraduationCap size={20} />
        </div>
        <div className="brand-text">
          <span className="brand-title">Study&Teach</span>
          <span className="brand-subtitle">Tutors Marketplace</span>
        </div>
      </div>

      <div className="nav-actions">
        {user?.role === 'admin' ? (
          <button
            className={`filter-pill ${currentView === 'admin' ? 'active' : ''}`}
            onClick={() => onNavigate(currentView === 'admin' ? 'home' : 'admin')}
            title="Toggle Admin Panel"
          >
            <ShieldCheck size={14} />
            <span>{currentView === 'admin' ? 'Marketplace' : 'Admin'}</span>
          </button>
        ) : (
          <span className="role-badge role-student">Student</span>
        )}

        {onDevSwitchRole && (
          <button
            className="btn-icon"
            onClick={onDevSwitchRole}
            title="Dev: Switch Student/Admin Demo Role"
          >
            <LogIn size={16} />
          </button>
        )}

        <button
          className="btn-icon"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
};
