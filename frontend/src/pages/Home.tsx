import React, { useState, useEffect, useCallback } from 'react';
import { SearchBar } from '../components/SearchBar';
import { SubjectFilter } from '../components/SubjectFilter';
import { TeacherCard } from '../components/TeacherCard';
import { SkeletonLoader } from '../components/SkeletonLoader';
import type { Teacher } from '../types/teacher';
import { api } from '../api/client';
import { BookOpen, RefreshCw } from 'lucide-react';

interface HomeProps {
  onSelectTeacher: (teacher: Teacher) => void;
}

export const Home: React.FC<HomeProps> = ({ onSelectTeacher }) => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');

  const fetchTeachers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getTeachers({
        search: search.trim() || undefined,
        subject: selectedSubject !== 'All' ? selectedSubject : undefined,
      });
      setTeachers(res.items);
    } catch (err: any) {
      setError(err.message || 'Failed to load tutors. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [search, selectedSubject]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTeachers();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchTeachers]);

  return (
    <div className="main-content">
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search tutors by name or subject..."
      />

      <SubjectFilter
        selectedSubject={selectedSubject}
        onSelectSubject={setSelectedSubject}
      />

      <div className="section-header">
        <h2 className="section-title">Verified Tutors</h2>
        {!loading && (
          <span className="section-count">
            {teachers.length} {teachers.length === 1 ? 'tutor' : 'tutors'}
          </span>
        )}
      </div>

      {loading ? (
        <SkeletonLoader count={4} />
      ) : error ? (
        <div className="state-box">
          <div className="state-icon" style={{ color: 'var(--danger)' }}>
            <RefreshCw size={24} />
          </div>
          <h3 className="state-title">Something went wrong</h3>
          <p className="state-desc">{error}</p>
          <button className="btn-cta" onClick={fetchTeachers} style={{ marginTop: 8 }}>
            Try again
          </button>
        </div>
      ) : teachers.length === 0 ? (
        <div className="state-box">
          <div className="state-icon">
            <BookOpen size={24} />
          </div>
          <h3 className="state-title">No tutors found</h3>
          <p className="state-desc">Try changing your search or selecting another subject filter.</p>
          {(search || selectedSubject !== 'All') && (
            <button
              className="btn-cta"
              onClick={() => {
                setSearch('');
                setSelectedSubject('All');
              }}
              style={{ marginTop: 8 }}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="teachers-list">
          {teachers.map((teacher) => (
            <TeacherCard
              key={teacher.id}
              teacher={teacher}
              onSelect={onSelectTeacher}
            />
          ))}
        </div>
      )}
    </div>
  );
};
