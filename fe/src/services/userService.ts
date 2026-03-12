import api from './api';
import type { User, UserCreate, UserUpdate } from '../types';

export const userService = {
  getUsers: async (): Promise<User[]> => {
    const { data } = await api.get<User[]>('/users');
    return data;
  },

  getMe: async (): Promise<User> => {
    const { data } = await api.get<User>('/users/me');
    return data;
  },

  createUser: async (payload: UserCreate): Promise<User> => {
    const { data } = await api.post<User>('/users', payload);
    return data;
  },

  updateUser: async (id: number, payload: UserUpdate): Promise<User> => {
    const { data } = await api.put<User>(`/users/${id}`, payload);
    return data;
  },

  deleteUser: async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
};
