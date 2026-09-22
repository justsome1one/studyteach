import React, { useState } from 'react';
import { Star, ArrowRight } from 'lucide-react';
import type { Teacher } from '../types/teacher';

interface TeacherCardProps {
  teacher: Teacher;
  onSelect: (teacher: Teacher) => void;
}

export const TeacherCard: React.FC<TeacherCardProps> = ({ teacher, onSelect }) => {
  const [imgError, setImgError] = useState(false);

  const formatPrice = (price: number, currency: string) => {
    return `${new Intl.NumberFormat('en-US').format(price)} ${currency}`;
  };

  const initials = teacher.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="teacher-card" onClick={() => onSelect(teacher)}>
      <div className="teacher-card-top">
        {teacher.photo_url && !imgError ? (
          <img
            src={teacher.photo_url}
            alt={teacher.name}
            className="teacher-avatar"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="teacher-avatar-placeholder">{initials}</div>
        )}

        <div className="teacher-meta">
          <div className="teacher-name-row">
            <h3 className="teacher-name">{teacher.name}</h3>
            <span className="subject-badge">{teacher.subject}</span>
          </div>

          <div className="teacher-rating-row">
            <Star size={14} className="star-icon" fill="currentColor" />
            <strong>{teacher.rating.toFixed(1)}</strong>
            <span>· {teacher.rating_count} reviews</span>
          </div>

          <p className="teacher-description">{teacher.description}</p>
        </div>
      </div>

      <div className="teacher-card-bottom">
        <div className="price-box">
          <span className="price-amount">
            {formatPrice(teacher.price_per_hour, teacher.currency)}
          </span>
          <span className="price-unit">per hour</span>
        </div>

        <button
          className="btn-cta"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(teacher);
          }}
        >
          <span>View profile</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};
