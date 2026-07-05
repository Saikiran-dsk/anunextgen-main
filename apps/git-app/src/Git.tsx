import React from 'react';
import GitSidebar from './components/GitSidebar';
import RepoBrowser from './components/RepoBrowser';
import ImportWizard from './components/ImportWizard';
import { useGitStore } from './store/gitStore';

const GitPage = () => {
    return (
        <div className="flex h-screen bg-white overflow-hidden text-slate-900 font-sans selection:bg-slate-900 selection:text-white">
            <GitSidebar />
            <div className="flex-1 flex flex-col min-w-0">
                <RepoBrowser />
            </div>
            <ImportWizard />
        </div>
    );
};

export default GitPage;
