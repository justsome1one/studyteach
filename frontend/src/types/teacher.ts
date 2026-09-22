export interface Teacher {
  id: number;
  name: string;
  username?: string | null;
  telegram_username: string;
  subject: string;
  description: string;
  price_per_hour: number;
  currency: string;
  photo_url?: string | null;
  rating: number;
  rating_count: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface TeacherListResponse {
  items: Teacher[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface TeacherCreateInput {
  name: string;
  username?: string;
  telegram_username: string;
  subject: string;
  description: string;
  price_per_hour: number;
  currency?: string;
  photo_url?: string;
  rating?: number;
  rating_count?: number;
  is_published?: boolean;
}

export interface TeacherUpdateInput {
  name?: string;
  username?: string;
  telegram_username?: string;
  subject?: string;
  description?: string;
  price_per_hour?: number;
  currency?: string;
  photo_url?: string;
  rating?: number;
  rating_count?: number;
  is_published?: boolean;
}

export interface AdminStats {
  total: number;
  published: number;
  unpublished: number;
}

export interface AdminTeacherListResponse {
  stats: AdminStats;
  teachers: Teacher[];
}
