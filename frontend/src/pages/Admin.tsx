import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, Search, ShieldAlert, AlertCircle } from 'lucide-react';
import type { Teacher, TeacherCreateInput, AdminStats } from '../types/teacher';
import { api } from '../api/client';
import { Modal } from '../components/Modal';
import { SUBJECTS } from '../components/SubjectFilter';
import { useTelegram } from '../hooks/useTelegram';

interface AdminProps {
  onBackToHome: () => void;
}

export const Admin: React.FC<AdminProps> = ({ onBackToHome }) => {
  const { setBackButton, hapticNotification, hapticImpact } = useTelegram();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [stats, setStats] = useState<AdminStats>({ total: 0, published: 0, unpublished: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<'all' | 'published' | 'unpublished'>('all');

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingTeacher, setDeletingTeacher] = useState<Teacher | null>(null);

  // Form states
  const [formData, setFormData] = useState<TeacherCreateInput>({
    name: '',
    telegram_username: '',
    subject: 'Mathematics',
    price_per_hour: 50000,
    currency: 'UZS',
    description: '',
    photo_url: '',
    rating: 5.0,
    rating_count: 0,
    is_published: true,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    setBackButton(true, onBackToHome);
    return () => setBackButton(false);
  }, [setBackButton, onBackToHome]);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAdminTeachers({
        search: search.trim() || undefined,
        status: statusTab !== 'all' ? statusTab : undefined,
      });
      setTeachers(res.teachers);
      setStats(res.stats);
    } catch (err: any) {
      setError(err.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [search, statusTab]);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.telegram_username.trim()) errors.telegram_username = 'Telegram username is required';
    if (!formData.subject.trim()) errors.subject = 'Subject is required';
    if (!formData.description.trim() || formData.description.length < 10) {
      errors.description = 'Description must be at least 10 characters';
    }
    if (!formData.price_per_hour || formData.price_per_hour <= 0) {
      errors.price_per_hour = 'Price must be greater than 0';
    }
    if (formData.rating !== undefined && (formData.rating < 0 || formData.rating > 5)) {
      errors.rating = 'Rating must be between 0.0 and 5.0';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      telegram_username: '',
      subject: 'Mathematics',
      price_per_hour: 50000,
      currency: 'UZS',
      description: '',
      photo_url: '',
      rating: 5.0,
      rating_count: 0,
      is_published: true,
    });
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (t: Teacher) => {
    setEditingTeacher(t);
    setFormData({
      name: t.name,
      telegram_username: t.telegram_username,
      subject: t.subject,
      price_per_hour: t.price_per_hour,
      currency: t.currency,
      description: t.description,
      photo_url: t.photo_url || '',
      rating: t.rating,
      rating_count: t.rating_count,
      is_published: t.is_published,
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setFormSubmitting(true);
    try {
      await api.createTeacher({
        ...formData,
        telegram_username: formData.telegram_username.replace(/^@/, '').trim(),
      });
      hapticNotification('success');
      setIsAddModalOpen(false);
      fetchAdminData();
    } catch (err: any) {
      alert(err.message || 'Failed to create teacher');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher || !validateForm()) return;

    setFormSubmitting(true);
    try {
      await api.updateTeacher(editingTeacher.id, {
        ...formData,
        telegram_username: formData.telegram_username.replace(/^@/, '').trim(),
      });
      hapticNotification('success');
      setIsEditModalOpen(false);
      fetchAdminData();
    } catch (err: any) {
      alert(err.message || 'Failed to update teacher');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleTogglePublish = async (t: Teacher) => {
    hapticImpact('light');
    try {
      if (t.is_published) {
        await api.unpublishTeacher(t.id);
      } else {
        await api.publishTeacher(t.id);
      }
      fetchAdminData();
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTeacher) return;
    try {
      await api.deleteTeacher(deletingTeacher.id);
      hapticNotification('success');
      setIsDeleteModalOpen(false);
      setDeletingTeacher(null);
      fetchAdminData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete teacher');
    }
  };

  return (
    <div className="main-content admin-container">
      <div className="admin-header">
        <div>
          <h1 className="section-title" style={{ fontSize: '1.25rem' }}>
            Admin Dashboard
          </h1>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            Manage marketplace instructors
          </span>
        </div>

        <button className="btn-primary" onClick={handleOpenAdd} style={{ width: 'auto', height: 40, padding: '0 16px' }}>
          <Plus size={16} />
          <span>Add tutor</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="admin-stats">
        <div className="admin-stat-card">
          <span className="admin-stat-number">{stats.total}</span>
          <span className="admin-stat-title">Total Tutors</span>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-number" style={{ color: 'var(--success)' }}>
            {stats.published}
          </span>
          <span className="admin-stat-title">Published</span>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-number" style={{ color: 'var(--warning)' }}>
            {stats.unpublished}
          </span>
          <span className="admin-stat-title">Unpublished</span>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="admin-tabs">
        <button
          className={`admin-tab ${statusTab === 'all' ? 'active' : ''}`}
          onClick={() => setStatusTab('all')}
        >
          All ({stats.total})
        </button>
        <button
          className={`admin-tab ${statusTab === 'published' ? 'active' : ''}`}
          onClick={() => setStatusTab('published')}
        >
          Published ({stats.published})
        </button>
        <button
          className={`admin-tab ${statusTab === 'unpublished' ? 'active' : ''}`}
          onClick={() => setStatusTab('unpublished')}
        >
          Unpublished ({stats.unpublished})
        </button>
      </div>

      {/* Search Input */}
      <div className="search-wrapper">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter tutors by name or subject..."
        />
      </div>

      {/* Teachers List */}
      {loading ? (
        <div className="state-box">
          <span style={{ color: 'var(--text-secondary)' }}>Loading tutors...</span>
        </div>
      ) : error ? (
        <div className="state-box">
          <AlertCircle size={28} color="var(--danger)" />
          <p className="state-desc">{error}</p>
        </div>
      ) : teachers.length === 0 ? (
        <div className="state-box">
          <p className="state-desc">No tutors match the selected criteria.</p>
        </div>
      ) : (
        <div className="teachers-list">
          {teachers.map((t) => (
            <div key={t.id} className="admin-teacher-item">
              <div className="admin-item-header">
                <div>
                  <h3 className="admin-item-title">{t.name}</h3>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 2 }}>
                    <span className="subject-badge">{t.subject}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      @{t.telegram_username}
                    </span>
                  </div>
                </div>

                <span
                  className="role-badge"
                  style={{
                    backgroundColor: t.is_published ? 'var(--success-subtle)' : 'var(--warning-subtle)',
                    color: t.is_published ? 'var(--success-text)' : 'var(--warning-text)',
                  }}
                >
                  {t.is_published ? 'Published' : 'Draft / Hidden'}
                </span>
              </div>

              <p className="teacher-description" style={{ fontSize: '0.8125rem' }}>
                {t.description}
              </p>

              <div className="admin-actions-row">
                <button
                  className="btn-secondary"
                  onClick={() => handleTogglePublish(t)}
                  title={t.is_published ? 'Hide tutor from marketplace' : 'Publish tutor to marketplace'}
                >
                  {t.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                  <span>{t.is_published ? 'Unpublish' : 'Publish'}</span>
                </button>

                <button
                  className="btn-secondary"
                  onClick={() => handleOpenEdit(t)}
                  title="Edit tutor information"
                >
                  <Edit2 size={14} />
                  <span>Edit</span>
                </button>

                <button
                  className="btn-danger"
                  onClick={() => {
                    setDeletingTeacher(t);
                    setIsDeleteModalOpen(true);
                  }}
                  title="Delete tutor permanently"
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Tutor Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Tutor"
      >
        <form onSubmit={handleSaveAdd} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              className="form-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Aziz Rakhimov"
            />
            {formErrors.name && <span className="form-error">{formErrors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Telegram Username * (without @)</label>
            <input
              className="form-input"
              value={formData.telegram_username}
              onChange={(e) => setFormData({ ...formData, telegram_username: e.target.value })}
              placeholder="e.g. aziz_math"
            />
            {formErrors.telegram_username && <span className="form-error">{formErrors.telegram_username}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Subject *</label>
            <select
              className="form-select"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            >
              {SUBJECTS.filter((s) => s !== 'All').map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Price per Hour *</label>
              <input
                type="number"
                className="form-input"
                value={formData.price_per_hour}
                onChange={(e) => setFormData({ ...formData, price_per_hour: Number(e.target.value) })}
              />
              {formErrors.price_per_hour && <span className="form-error">{formErrors.price_per_hour}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Currency</label>
              <input
                className="form-input"
                value={formData.currency || 'UZS'}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value.toUpperCase() })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Photo URL</label>
            <input
              className="form-input"
              value={formData.photo_url || ''}
              onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">About / Description *</label>
            <textarea
              className="form-textarea"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed credentials, background, and teaching methodology..."
            />
            {formErrors.description && <span className="form-error">{formErrors.description}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Initial Rating (0-5)</label>
              <input
                type="number"
                step="0.1"
                className="form-input"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Review Count</label>
              <input
                type="number"
                className="form-input"
                value={formData.rating_count}
                onChange={(e) => setFormData({ ...formData, rating_count: parseInt(e.target.value, 10) || 0 })}
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setIsAddModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              style={{ width: 'auto' }}
              disabled={formSubmitting}
            >
              {formSubmitting ? 'Saving...' : 'Create Tutor'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Tutor Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Tutor"
      >
        <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              className="form-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            {formErrors.name && <span className="form-error">{formErrors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Telegram Username *</label>
            <input
              className="form-input"
              value={formData.telegram_username}
              onChange={(e) => setFormData({ ...formData, telegram_username: e.target.value })}
            />
            {formErrors.telegram_username && <span className="form-error">{formErrors.telegram_username}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Subject *</label>
            <select
              className="form-select"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            >
              {SUBJECTS.filter((s) => s !== 'All').map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Price per Hour *</label>
              <input
                type="number"
                className="form-input"
                value={formData.price_per_hour}
                onChange={(e) => setFormData({ ...formData, price_per_hour: Number(e.target.value) })}
              />
              {formErrors.price_per_hour && <span className="form-error">{formErrors.price_per_hour}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Currency</label>
              <input
                className="form-input"
                value={formData.currency || 'UZS'}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value.toUpperCase() })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Photo URL</label>
            <input
              className="form-input"
              value={formData.photo_url || ''}
              onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">About / Description *</label>
            <textarea
              className="form-textarea"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            {formErrors.description && <span className="form-error">{formErrors.description}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Rating</label>
              <input
                type="number"
                step="0.1"
                className="form-input"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Review Count</label>
              <input
                type="number"
                className="form-input"
                value={formData.rating_count}
                onChange={(e) => setFormData({ ...formData, rating_count: parseInt(e.target.value, 10) || 0 })}
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setIsEditModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              style={{ width: 'auto' }}
              disabled={formSubmitting}
            >
              {formSubmitting ? 'Updating...' : 'Update Tutor'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Confirmation"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div className="state-icon" style={{ backgroundColor: 'var(--danger-subtle)', color: 'var(--danger)' }}>
              <ShieldAlert size={28} />
            </div>
            <div>
              <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                Delete tutor "{deletingTeacher?.name}"?
              </p>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                This action cannot be undone. The tutor profile and all associated data will be removed.
              </p>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={handleDeleteConfirm}
            >
              Delete Permanently
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
