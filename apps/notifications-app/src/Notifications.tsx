import React, { useEffect } from 'react';
import NotificationBell from './components/NotificationBell';
import NotificationPanel from './components/NotificationPanel';
import { useNotificationStore } from './store/notificationStore';
import './index.css';

const NotificationsPreview = () => {
    const { setNotifications } = useNotificationStore();

    useEffect(() => {
        // Mock data
        setNotifications([
            {
                id: 1,
                type: 'CHAT',
                title: 'New Message from Alex',
                message: 'Check out the latest design system updates!',
                referenceId: 'chat-1',
                isRead: false,
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                type: 'MEETING',
                title: 'Meeting starts in 10m',
                message: 'Engineering Standup is starting soon.',
                referenceId: 'meet-2',
                isRead: false,
                createdAt: new Date(Date.now() - 3600000).toISOString()
            }
        ]);
    }, [setNotifications]);

    return (
        <div className="p-10 flex items-start gap-10 bg-slate-50 min-h-screen font-sans">
            <div className="flex flex-col gap-4">
                <h1 className="text-xl font-black text-slate-900">Notification UI Components</h1>
                <p className="text-xs font-medium text-slate-400">Preview the Header Bell and Panel components.</p>
                <div className="mt-10 relative">
                    <NotificationBell />
                    <NotificationPanel />
                </div>
            </div>
        </div>
    );
};

export default NotificationsPreview;
