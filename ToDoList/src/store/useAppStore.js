import { create } from 'zustand';

export const useAppStore = create((set) => ({
  activeSection: 'Today',
  activeCalendar: 'Personal',
  setActiveSection: (activeSection) => set({ activeSection }),
  setActiveCalendar: (activeCalendar) => set({ activeCalendar }),
}));
