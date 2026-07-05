import React, { useEffect } from 'react';
import MailSidebar from './components/MailSidebar';
import MailList from './components/MailList';
import MailView from './components/MailView';
import MailComposer from './components/MailComposer';
import { useMailStore } from './store/mailStore';

const MailPage = () => {
    const { setEmails } = useMailStore();

    useEffect(() => {
        // Mock initial emails
        setEmails([
            {
                id: 1,
                fromEmail: 'alex@marketing.com',
                toEmail: 'me@company.com',
                subject: 'New Campaign Strategy for Q4',
                body: "Hi Team,\n\nI've attached the latest drafts for the Q4 campaign. Please review them and let me know your thoughts on the creative direction.\n\nBest,\nAlex",
                folder: 'INBOX',
                isRead: false,
                receivedAt: new Date(Date.now() - 3600000).toISOString()
            },
            {
                id: 2,
                fromEmail: 'sarah.dev@engineering.io',
                toEmail: 'me@company.com',
                subject: 'Database Migration: Action Required',
                body: "Important update regarding the upcoming migrations. We need to clear the tenant cache before Monday morning to avoid downtime.",
                folder: 'INBOX',
                isRead: true,
                receivedAt: new Date(Date.now() - 7200000).toISOString()
            },
            {
                id: 3,
                fromEmail: 'billing@anusuite.com',
                toEmail: 'me@company.com',
                subject: 'Your Annual Invoice is Ready',
                body: "Dear customer,\n\nYour annual subscription has been renewed. You can download the invoice from the portal.",
                folder: 'INBOX',
                isRead: true,
                receivedAt: new Date(Date.now() - 86400000).toISOString()
            }
        ]);
    }, [setEmails]);

    return (
        <div className="flex h-screen bg-white overflow-hidden text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-700">
            <MailSidebar />
            <MailList />
            <MailView />
            <MailComposer />
        </div>
    );
};

export default MailPage;
