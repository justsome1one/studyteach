import React, { useState, useEffect } from 'react';
import { Star, Send, ArrowLeft, ShieldCheck } from 'lucide-react';
import type { Teacher } from '../types/teacher';
import { useTelegram } from '../hooks/useTelegram';

interface TeacherProfileProps {
  teacher: Teacher;
  onBack: () => void;
}

export const TeacherProfile: React.FC<TeacherProfileProps> = ({ teacher, onBack }) => {
  const { setBackButton, openTelegramLink, hapticImpact } = useTelegram();
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    // Show Telegram native BackButton
    setBackButton(true, onBack);
    return () => {
      setBackButton(false);
    };
  }, [setBackButton, onBack]);

  const formatPrice = (price: number, currency: string) => {
    return `${new Intl.NumberFormat('en-US').format(price)} ${currency}`;
  };

  const handleContact = () => {
    hapticImpact('medium');
    const cleanUsername = teacher.telegram_username.replace(/^@/, '');
    const telegramUrl = `https://t.me/${cleanUsername}`;
    openTelegramLink(telegramUrl);
  };

  const initials = teacher.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-cover">
          <button
            className="btn-icon"
            onClick={onBack}
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              backgroundColor: 'rgba(0, 0, 0, 0.4)',
              color: '#ffffff',
              borderColor: 'transparent',
            }}
            aria-label="Back to tutors list"
          >
            <ArrowLeft size={18} />
          </button>
        </div>

        <div className="profile-header">
          <div className="profile-avatar-wrapper">
            {teacher.photo_url && !imgError ? (
              <img
                src={teacher.photo_url}
                alt={teacher.name}
                className="profile-avatar"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="profile-avatar-placeholder">{initials}</div>
            )}
            <span className="subject-badge" style={{ fontSize: '0.875rem', padding: '4px 12px' }}>
              {teacher.subject}
            </span>
          </div>

          <h1 className="profile-name">{teacher.name}</h1>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            @{teacher.telegram_username.replace(/^@/, '')}
          </span>

          <div className="profile-stats-grid">
            <div className="stat-item">
              <span className="stat-value">
                <Star size={16} className="star-icon" fill="currentColor" />
                {teacher.rating.toFixed(1)}
              </span>
              <span className="stat-label">Rating</span>
            </div>

            <div className="stat-item">
              <span className="stat-value">{teacher.rating_count}</span>
              <span className="stat-label">Reviews</span>
            </div>

            <div className="stat-item">
              <span className="stat-value" style={{ color: 'var(--accent)' }}>
                {formatPrice(teacher.price_per_hour, teacher.currency)}
              </span>
              <span className="stat-label">Per Hour</span>
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h2 className="profile-section-title">About the Tutor</h2>
          <p className="profile-bio">{teacher.description}</p>
        </div>

        <div className="profile-section" style={{ backgroundColor: 'var(--bg-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)' }}>
            <ShieldCheck size={18} color="var(--success)" />
            <span style={{ fontSize: '0.8125rem' }}>Verified Study&Teach Instructor profile</span>
          </div>
        </div>
      </div>

      {/* Thumb-Zone Sticky Action Button */}
      <div className="sticky-bottom-bar">
        <div className="sticky-bottom-inner">
          <button className="btn-primary" onClick={handleContact}>
            <Send size={18} />
            <span>Contact @{teacher.telegram_username.replace(/^@/, '')} on Telegram</span>
          </button>
        </div>
      </div>
    </div>
  );
};
