export interface AuthApiResponse {
  success: boolean;
  data: User;
  message: string;
  extra: {
    token: string
  }
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  extra: unknown[];
}

export interface ApiErrorResponse {
  message: string;
  exception?: string;
  file?: string;
  line?: number;
  trace?: unknown[];
  errors?: Record<string, string[]>;
}

export interface PaginationLinks {
  first?: string | null;
  last?: string | null;
  prev?: string | null;
  next?: string | null;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta?: PaginationMeta;
  links?: PaginationLinks;
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
}

export interface User {
  id: string | number;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  bio: string | null;
  website: string | null;
  created_at: string;
  updated_at: string;
}

export type UserRole = "admin" | "user";

export interface Category {
  id: string | number;
  name: string;
  slug: string;
  description?: string | null;
  color?: string | null;
}

export interface Tag {
  id: string | number;
  name: string;
  slug: string;
}

export interface Post {
  id: string | number;
  title: string;
  slug: string;
  excerpt?: string | null;
  content?: string | null;
  image?: string | null;
  published_at?: string | null;
  created_at?: string;
  updated_at?: string;
  author?: User;
  category?: Category | null;
  tags?: Tag[];
  comments_count?: number;
  is_liked?: boolean;
  is_saved?: boolean;
  likes_count?: number;
  views_count?: number;
  is_published?: boolean;
}

export interface Comment {
  id: string | number;
  body: string;
  created_at: string;
  user?: User;
  replies?: Comment[];
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  login: (token: string, user: User, refreshToken?: string | null) => void;
  logout: () => void;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  confirm_password: string;
}

export interface PostEditorPayload {
  title: string;
  slug: string;
  category_id?: string | number | null;
  tags?: Array<string | number>;
  content: string;
  is_published: boolean;
}
