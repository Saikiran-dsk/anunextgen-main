import React, { useEffect } from 'react';
import WorkspaceSidebar from '../components/WorkspaceSidebar';
import DocumentLibrary from '../components/DocumentLibrary';
import { useSharePointStore } from '../store/sharepointStore';
import { sharepointApiService } from '../services/sharepointApiService';
import { Search, Bell, HelpCircle, Grid } from 'lucide-react';

const SharePointPage = () => {
  const { workspaces, setWorkspaces, currentWorkspaceId, setCurrentWorkspaceId, documents, setDocuments, libraries, setLibraries, currentLibraryId, setCurrentLibraryId } = useSharePointStore();
  const userId = 'demo-user';

  useEffect(() => {
    const fetchWorkspaces = async () => {
      const dbWorkspaces = await sharepointApiService.listWorkspaces(userId);
      setWorkspaces(dbWorkspaces);
      if (dbWorkspaces.length > 0 && !currentWorkspaceId) {
        setCurrentWorkspaceId(dbWorkspaces[0].id);
      }
    };
    fetchWorkspaces();
  }, [userId, setWorkspaces, setCurrentWorkspaceId]);

  useEffect(() => {
    if (currentWorkspaceId) {
      const fetchLibraries = async () => {
        const dbLibraries = await sharepointApiService.listLibraries(currentWorkspaceId);
        setLibraries(dbLibraries);
        if (dbLibraries.length > 0) {
          setCurrentLibraryId(dbLibraries[0].id);
        }
      };
      fetchLibraries();
    }
  }, [currentWorkspaceId, setLibraries, setCurrentLibraryId]);

  useEffect(() => {
    if (currentLibraryId) {
      const fetchDocuments = async () => {
        const dbDocs = await sharepointApiService.listDocuments(currentLibraryId);
        setDocuments(dbDocs);
      };
      fetchDocuments();
    }
  }, [currentLibraryId, setDocuments]);

  return (
    <div className="flex h-screen bg-[#f3f4f6] overflow-hidden font-sans text-gray-900">
      <WorkspaceSidebar 
        workspaces={workspaces} 
        onWorkspaceSelect={setCurrentWorkspaceId} 
        activeId={currentWorkspaceId}
      />
      
      <div className="flex-1 flex flex-col min-w-0">
        {/* SharePoint Top Bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 relative z-10 shadow-[0_4px_12px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-6 flex-1">
             <div className="flex items-center gap-3">
               <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                 <Grid size={18} />
               </div>
               <h1 className="text-sm font-black uppercase tracking-widest text-gray-800">SharePoint</h1>
             </div>
             
             <div className="h-8 w-[1px] bg-gray-100" />
             
             <div className="max-w-xl w-full relative">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Search in this workspace..." 
                  className="w-full bg-gray-100 border-none rounded-2xl pl-12 pr-4 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-600/20 transition-all text-gray-600"
                />
             </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2.5 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-all">
              <Bell size={18} />
            </button>
            <button className="p-2.5 text-gray-400 hover:bg-slate-50 rounded-xl transition-all">
              <HelpCircle size={18} />
            </button>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 p-0.5 shadow-lg shadow-indigo-200">
               <div className="w-full h-full rounded-[14px] bg-white flex items-center justify-center font-black text-xs text-indigo-600">
                 AD
               </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-hidden flex flex-col">
          <DocumentLibrary documents={documents} />
        </div>
      </div>
    </div>
  );
};

export default SharePointPage;
