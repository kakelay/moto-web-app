"use client"

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { User, UserRole } from './types';

interface AuthState {
  user: User | null;
  isLoggedIn: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAdmin: () => boolean;
}

// Dummy admin user for demonstration
const DUMMY_ADMIN_USER: User = {
  id: 'admin-123',
  username: 'admin',
  role: 'admin',
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoggedIn: false,
      login: async (username, password) => {
        // Simulate API call for login
        await new Promise(resolve => setTimeout(resolve, 500));

        if (username === DUMMY_ADMIN_USER.username && password === 'adminpass') {
          set({ user: DUMMY_ADMIN_USER, isLoggedIn: true });
          return true;
        }
        set({ user: null, isLoggedIn: false });
        return false;
      },
      logout: () => {
        set({ user: null, isLoggedIn: false });
      },
      isAdmin: () => {
        return get().user?.role === 'admin';
      },
    }),
    {
      name: 'motorcycle-ecommerce-auth-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
