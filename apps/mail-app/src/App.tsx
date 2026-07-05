import React, { useEffect } from 'react';
import MailSidebar from './components/MailSidebar';
import MailList from './components/MailList';
import MailView from './components/MailView';
import MailComposer from './components/MailComposer';
import { useMailStore } from './store/mailStore';
import { useQuery } from '@tanstack/react-query';
import { mailApi } from './api/mailApi';

const MailPage = () => {
    const { 
        selectedFolder, 
        setMessages, 
        setFolders 
    } = useMailStore();

    // Fetch folders
    const { data: folderData } = useQuery({
        queryKey: ['folders'],
        queryFn: mailApi.getFolders,
    });

    // Fetch messages based on folder
    const { data: messageData, isLoading } = useQuery({
        queryKey: ['messages', selectedFolder],
        queryFn: () => mailApi.getMessages(selectedFolder),
    });

    useEffect(() => {
        if (folderData) setFolders(folderData);
    }, [folderData, setFolders]);

    useEffect(() => {
        if (messageData) setMessages(messageData);
        else if (!isLoading) {
            // Fallback for development if API is not yet reachable or empty
            setMessages([]);
        }
    }, [messageData, isLoading, setMessages]);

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
