import { create } from 'zustand';

interface NotificationDTO {
    id: number;
    type: string;
    title: string;
    message: string;
    referenceId: string;
    isRead: boolean;
    createdAt: string;
}

interface NotificationState {
    notifications: NotificationDTO[];
    unreadCount: number;
    isOpen: boolean;
    
    setNotifications: (notifications: NotificationDTO[]) => void;
    addNotification: (notification: NotificationDTO) => void;
    markAsRead: (id: number) => void;
    setIsOpen: (isOpen: boolean) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
    notifications: [],
    unreadCount: 0,
    isOpen: false,

    setNotifications: (notifications) => set({ 
        notifications, 
        unreadCount: notifications.filter(n => !n.isRead).length 
    }),
    
    addNotification: (notification) => set((state) => ({ 
        notifications: [notification, ...state.notifications],
        unreadCount: state.unreadCount + 1
    })),

    markAsRead: (id) => set((state) => {
        const updated = state.notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
        return { 
            notifications: updated,
            unreadCount: updated.filter(n => !n.isRead).length 
        };
    }),

    setIsOpen: (isOpen) => set({ isOpen }),
}));
