import { create } from 'zustand';

interface AppState {
  // UI state
  sidebarOpen: boolean;
  toggleSidebar: () => void;

  // Notification state
  notification: { message: string; type: 'success' | 'error' | 'info' } | null;
  showNotification: (message: string, type: 'success' | 'error' | 'info') => void;
  clearNotification: () => void;

  // Item filter state (example of feature-specific state)
  filter: 'all' | 'active' | 'completed';
  setFilter: (filter: 'all' | 'active' | 'completed') => void;
}

export const useAppStore = create<AppState>((set) => ({
  // UI state
  sidebarOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  // Notification state
  notification: null,
  showNotification: (message, type) => set({ notification: { message, type } }),
  clearNotification: () => set({ notification: null }),

  // Item filter state
  filter: 'all',
  setFilter: (filter) => set({ filter }),
}));
