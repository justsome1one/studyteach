import type { AuthResponse, User } from '../types/user';
import type {
  Teacher,
  TeacherListResponse,
  TeacherCreateInput,
  TeacherUpdateInput,
  AdminTeacherListResponse,
} from '../types/teacher';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class ApiClient {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('studyteach_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('studyteach_token', token);
    } else {
      localStorage.removeItem('studyteach_token');
    }
  }

  getToken(): string | null {
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMessage = `HTTP error ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorMessage;
      } catch {
        // use default error message
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async authenticateWithTelegram(initData: string): Promise<AuthResponse> {
    const res = await this.request<AuthResponse>('/api/auth/telegram', {
      method: 'POST',
      body: JSON.stringify({ init_data: initData }),
    });
    this.setToken(res.access_token);
    return res;
  }

  async getMe(): Promise<User> {
    return this.request<User>('/api/me');
  }

  async getTeachers(params: {
    search?: string;
    subject?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<TeacherListResponse> {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.subject && params.subject !== 'All') query.append('subject', params.subject);
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));

    const qs = query.toString();
    return this.request<TeacherListResponse>(`/api/teachers${qs ? `?${qs}` : ''}`);
  }

  async getTeacher(id: number): Promise<Teacher> {
    return this.request<Teacher>(`/api/teachers/${id}`);
  }

  async getAdminTeachers(params: {
    search?: string;
    status?: string;
    subject?: string;
  } = {}): Promise<AdminTeacherListResponse> {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.status && params.status !== 'all') query.append('status', params.status);
    if (params.subject && params.subject !== 'All') query.append('subject', params.subject);

    const qs = query.toString();
    return this.request<AdminTeacherListResponse>(`/api/admin/teachers${qs ? `?${qs}` : ''}`);
  }

  async createTeacher(payload: TeacherCreateInput): Promise<Teacher> {
    return this.request<Teacher>('/api/admin/teachers', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateTeacher(id: number, payload: TeacherUpdateInput): Promise<Teacher> {
    return this.request<Teacher>(`/api/admin/teachers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async deleteTeacher(id: number): Promise<{ message: string; id: number }> {
    return this.request<{ message: string; id: number }>(`/api/admin/teachers/${id}`, {
      method: 'DELETE',
    });
  }

  async publishTeacher(id: number): Promise<Teacher> {
    return this.request<Teacher>(`/api/admin/teachers/${id}/publish`, {
      method: 'POST',
    });
  }

  async unpublishTeacher(id: number): Promise<Teacher> {
    return this.request<Teacher>(`/api/admin/teachers/${id}/unpublish`, {
      method: 'POST',
    });
  }
}

export const api = new ApiClient();
