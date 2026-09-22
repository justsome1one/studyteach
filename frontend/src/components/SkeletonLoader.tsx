import React from 'react';

export const SkeletonLoader: React.FC<{ count?: number }> = ({ count = 3 }) => {
  return (
    <div className="teachers-list">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="teacher-card" style={{ cursor: 'default' }}>
          <div className="teacher-card-top">
            <div className="skeleton" style={{ width: 60, height: 60, borderRadius: 12, flexShrink: 0 }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div className="skeleton" style={{ width: '50%', height: 18 }} />
                <div className="skeleton" style={{ width: 60, height: 18, borderRadius: 8 }} />
              </div>
              <div className="skeleton" style={{ width: '35%', height: 14 }} />
              <div className="skeleton" style={{ width: '90%', height: 14 }} />
            </div>
          </div>
          <div className="teacher-card-bottom">
            <div className="skeleton" style={{ width: 90, height: 20 }} />
            <div className="skeleton" style={{ width: 100, height: 32, borderRadius: 8 }} />
          </div>
        </div>
      ))}
    </div>
  );
};
