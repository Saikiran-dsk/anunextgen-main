import { create } from 'zustand';

interface Event {
  id: number;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  location: string;
  meetingId?: string;
}

interface CalendarState {
  events: Event[];
  currentDate: Date;
  view: 'DAY' | 'WEEK' | 'MONTH';
  selectedEventId: number | null;
  isEventModalOpen: boolean;

  setEvents: (events: Event[]) => void;
  setCurrentDate: (date: Date) => void;
  setView: (view: 'DAY' | 'WEEK' | 'MONTH') => void;
  setSelectedEventId: (id: number | null) => void;
  setIsEventModalOpen: (isOpen: boolean) => void;
}

export const useCalendarStore = create<CalendarState>((set) => ({
  events: [],
  currentDate: new Date(),
  view: 'MONTH',
  selectedEventId: null,
  isEventModalOpen: false,

  setEvents: (events) => set({ events }),
  setCurrentDate: (currentDate) => set({ currentDate }),
  setView: (view) => set({ view }),
  setSelectedEventId: (selectedEventId) => set({ selectedEventId }),
  setIsEventModalOpen: (isEventModalOpen) => set({ isEventModalOpen }),
}));
