import React from 'react';

export const SUBJECTS = [
  'All',
  'Mathematics',
  'English',
  'Physics',
  'Chemistry',
  'Computer Science',
  'Russian',
  'Uzbek',
  'Economics',
  'Other',
];

interface SubjectFilterProps {
  selectedSubject: string;
  onSelectSubject: (subject: string) => void;
}

export const SubjectFilter: React.FC<SubjectFilterProps> = ({
  selectedSubject,
  onSelectSubject,
}) => {
  return (
    <div className="filter-container" role="tablist" aria-label="Subject filter">
      {SUBJECTS.map((subject) => {
        const isActive = selectedSubject.toLowerCase() === subject.toLowerCase();
        return (
          <button
            key={subject}
            className={`filter-pill ${isActive ? 'active' : ''}`}
            onClick={() => onSelectSubject(subject)}
            role="tab"
            aria-selected={isActive}
          >
            {subject}
          </button>
        );
      })}
    </div>
  );
};
