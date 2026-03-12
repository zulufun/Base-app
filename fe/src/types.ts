export interface User {
  id: number;
  username: string;
  full_name: string | null;
  email: string | null;
  role: 'admin' | 'user';
  is_active: boolean;
  created_at: string;
}

export interface UserCreate {
  username: string;
  full_name?: string | null;
  email?: string | null;
  role: 'admin' | 'user';
  is_active: boolean;
  password: string;
}

export interface UserUpdate {
  full_name?: string | null;
  email?: string | null;
  role?: 'admin' | 'user';
  is_active?: boolean;
  password?: string;
}
