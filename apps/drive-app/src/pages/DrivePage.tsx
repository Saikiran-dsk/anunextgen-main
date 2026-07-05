import React, { useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Toolbar from '../components/Toolbar';
import FileGrid from '../components/FileGrid';
import { useDriveStore } from '../store/driveStore';
import { driveApiService } from '../services/driveApiService';
import { ChevronRight, Home } from 'lucide-react';

const DrivePage = () => {
  const { currentFolderId, setCurrentFolderId, files, setFiles, folders, setFolders } = useDriveStore();
  const userId = 'demo-user';

  useEffect(() => {
    const fetchData = async () => {
      const dbFiles = await driveApiService.listFiles(userId, currentFolderId);
      const dbFolders = await driveApiService.listFolders(userId, currentFolderId);
      setFiles(dbFiles);
      setFolders(dbFolders);
    };
    fetchData();
  }, [userId, currentFolderId, setFiles, setFolders]);

  const handleUpload = async () => {
    // Hidden file input trigger
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = async (e: any) => {
      const file = e.target.files[0];
      if (file) {
        await driveApiService.uploadFile(userId, currentFolderId, file);
        // Refresh
        const dbFiles = await driveApiService.listFiles(userId, currentFolderId);
        setFiles(dbFiles);
      }
    };
    input.click();
  };

  const handleNewFolder = async () => {
    const name = prompt('Folder Name:', 'Untitled Folder');
    if (name) {
      await driveApiService.createFolder(userId, currentFolderId, name);
      const dbFolders = await driveApiService.listFolders(userId, currentFolderId);
      setFolders(dbFolders);
    }
  };

  const handleFileDelete = async (id: number) => {
    if (confirm('Delete this file?')) {
      await driveApiService.deleteFile(id);
      setFiles(files.filter(f => f.id !== id));
    }
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden font-sans text-gray-900">
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Toolbar onUpload={handleUpload} onNewFolder={handleNewFolder} />
        
        <div className="h-12 px-8 flex items-center bg-[#fafafa] border-b border-gray-100 gap-2 shrink-0">
          <button 
            onClick={() => setCurrentFolderId(null)}
            className="p-1 px-2 rounded-lg hover:bg-gray-200 text-gray-500 transition-colors flex items-center gap-1"
          >
            <Home size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">My Drive</span>
          </button>
          
          {currentFolderId && (
            <>
              <ChevronRight size={14} className="text-gray-300" />
              <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">Active Folder</span>
            </>
          )}
        </div>

        <div className="flex-1 overflow-hidden flex flex-col relative">
          {/* Decorative Gradient Overlay */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100/30 blur-[100px] pointer-events-none rounded-full" />
          
          <FileGrid 
            files={files} 
            folders={folders} 
            onFolderClick={setCurrentFolderId}
            onFileDelete={handleFileDelete}
          />
        </div>
      </div>
    </div>
  );
};

export default DrivePage;
