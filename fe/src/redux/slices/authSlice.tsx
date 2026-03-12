import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User } from '../../types';

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: User | null;
}

const loadFromStorage = (): AuthState => {
  try {
    const token = localStorage.getItem('access_token');
    const userRaw = localStorage.getItem('auth_user');
    if (token && userRaw) {
      return { isAuthenticated: true, token, user: JSON.parse(userRaw) as User };
    }
  } catch {
    // ignore parse errors
  }
  return { isAuthenticated: false, token: null, user: null };
};

const authSlice = createSlice({
  name: 'auth',
  initialState: loadFromStorage(),
  reducers: {
    setCredentials(state, action: PayloadAction<{ token: string; user: User }>) {
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
      localStorage.setItem('access_token', action.payload.token);
      localStorage.setItem('auth_user', JSON.stringify(action.payload.user));
    },
    logout(state) {
      state.isAuthenticated = false;
      state.token = null;
      state.user = null;
      localStorage.removeItem('access_token');
      localStorage.removeItem('auth_user');
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
