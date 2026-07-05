/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import axios from 'axios';
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { FloatingCommandBar } from './components/FloatingCommandBar';
import { RecentView } from './components/RecentView';
import { Editor } from './components/Editor';
import { ListView } from './components/ListView';
import { Modal } from './components/Modal';
import { ViewType, ICONS, Document } from './constants';

const API_BASE = '/api';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('recent');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [isSharedModalOpen, setIsSharedModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await axios.get(`${API_BASE}/documents`);
      setDocuments(response.data);
    } catch (error) {
      console.error('Error fetching documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (doc: Document) => {
    setSelectedDoc(doc);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (selectedDoc) {
      try {
        await axios.delete(`${API_BASE}/documents/${selectedDoc.id}`);
        setDocuments(prev => prev.filter(d => d.id !== selectedDoc.id));
        setIsDeleteModalOpen(false);
        setSelectedDoc(null);
      } catch (error) {
        console.error('Error deleting document:', error);
      }
    }
  };

  const handleRename = (doc: Document) => {
    setSelectedDoc(doc);
    setNewTitle(doc.title);
    setIsRenameModalOpen(true);
  };

  const confirmRename = async (id?: string, title?: string) => {
    const targetId = id || selectedDoc?.id;
    const targetTitle = title || newTitle;

    if (targetId && targetTitle.trim()) {
      try {
        const response = await axios.put(`${API_BASE}/documents/${targetId}`, {
          title: targetTitle.trim()
        });
        setDocuments(prev => prev.map(d => 
          d.id === targetId ? response.data : d
        ));
        if (selectedDoc?.id === targetId) {
          setSelectedDoc(response.data);
        }
        setIsRenameModalOpen(false);
        if (!id) setSelectedDoc(null); // Only clear if not from editor
      } catch (error) {
        console.error('Error renaming document:', error);
      }
    }
  };

  const handleToggleStar = async (doc: Document) => {
    try {
      const response = await axios.put(`${API_BASE}/documents/${doc.id}`, {
        starred: !doc.starred
      });
      setDocuments(prev => prev.map(d => 
        d.id === doc.id ? response.data : d
      ));
    } catch (error) {
      console.error('Error toggling star:', error);
    }
  };

  const handleMoveToShared = async (doc: Document) => {
    setSelectedDoc(doc);
    setIsSharedModalOpen(true);
  };

  const confirmMoveToShared = async () => {
    if (!selectedDoc) return;
    
    // Check if a file with the same name exists in shared
    const exists = documents.some(d => d.title === selectedDoc.title && d.owner.name !== 'You');
    
    if (exists) {
      // Create a copy
      try {
        const response = await axios.post(`${API_BASE}/documents`, {
          title: `${selectedDoc.title} (Copy)`,
          content: selectedDoc.content,
          shared: true
        });
        setDocuments(prev => [response.data, ...prev]);
        setIsSharedModalOpen(false);
        setSelectedDoc(null);
      } catch (error) {
        console.error('Error creating copy:', error);
      }
    } else {
      // Move directly
      try {
        const response = await axios.put(`${API_BASE}/documents/${selectedDoc.id}`, {
          shared: true
        });
        setDocuments(prev => prev.map(d => 
          d.id === selectedDoc.id ? response.data : d
        ));
        setIsSharedModalOpen(false);
        setSelectedDoc(null);
      } catch (error) {
        console.error('Error moving to shared:', error);
      }
    }
  };

  const handleImportDoc = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const content = e.target?.result as string;
      try {
        const response = await axios.post(`${API_BASE}/documents`, {
          title: file.name,
          content: `<pre>${content}</pre>`
        });
        setDocuments(prev => [response.data, ...prev]);
        setSelectedDoc(response.data);
        setCurrentView('editor');
      } catch (error) {
        console.error('Error importing document:', error);
      }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  const handleSaveContent = async (id: string, content: string) => {
    try {
      const response = await axios.put(`${API_BASE}/documents/${id}/content`, {
        content
      });
      setDocuments(prev => prev.map(d => 
        d.id === id ? response.data : d
      ));
    } catch (error) {
      console.error('Error saving content:', error);
    }
  };

  const handleCreateDoc = async () => {
    try {
      const response = await axios.post(`${API_BASE}/documents`, {
        title: 'Untitled Document',
        content: '<h1>Untitled Document</h1><p>Start typing...</p>'
      });
      setDocuments(prev => [response.data, ...prev]);
      setSelectedDoc(response.data);
      setCurrentView('editor');
    } catch (error) {
      console.error('Error creating document:', error);
    }
  };

  const renderView = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      );
    }

    if (currentView === 'editor' && selectedDoc) {
      return (
        <Editor 
          doc={selectedDoc} 
          onBack={() => {
            setCurrentView('recent');
            setSelectedDoc(null);
          }}
          onSave={(content) => handleSaveContent(selectedDoc.id, content)}
          onRename={(title) => {
            setNewTitle(title);
            confirmRename(selectedDoc.id, title);
          }}
          onToggleStar={() => handleToggleStar(selectedDoc)}
        />
      );
    }

    switch (currentView) {
      case 'recent':
        return (
          <RecentView 
            documents={documents}
            onDocClick={async (doc) => {
              try {
                const contentRes = await axios.get(`${API_BASE}/documents/${doc.id}/content`);
                setSelectedDoc({ ...doc, content: typeof contentRes.data === 'string' ? contentRes.data : JSON.stringify(contentRes.data) });
              } catch (error) {
                console.error('Error fetching document content:', error);
                setSelectedDoc(doc);
              }
              setCurrentView('editor');
            }} 
            onRename={handleRename}
            onDelete={handleDelete}
            onToggleStar={handleToggleStar}
            onMoveToShared={handleMoveToShared}
          />
        );
      case 'all':
      case 'starred':
        return (
          <ListView 
            viewType={currentView} 
            documents={documents}
            onDocClick={async (doc) => {
              try {
                const contentRes = await axios.get(`${API_BASE}/documents/${doc.id}/content`);
                setSelectedDoc({ ...doc, content: typeof contentRes.data === 'string' ? contentRes.data : JSON.stringify(contentRes.data) });
              } catch (error) {
                console.error('Error fetching document content:', error);
                setSelectedDoc(doc);
              }
              setCurrentView('editor');
            }} 
            onRename={handleRename}
            onDelete={handleDelete}
            onToggleStar={handleToggleStar}
            onMoveToShared={handleMoveToShared}
          />
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-outline opacity-50">
            <ICONS.Rocket size={48} className="mb-4" />
            <p className="font-headline uppercase tracking-widest text-sm">View under construction</p>
            <button 
              onClick={() => setCurrentView('recent')}
              className="mt-4 text-primary hover:underline font-label text-xs uppercase tracking-widest"
            >
              Back to Recent
            </button>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-surface text-on-surface font-sans selection:bg-primary/30 selection:text-primary overflow-hidden">
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />
      
      <main 
        className={`flex-1 flex flex-col transition-all duration-300 ${
          isSidebarCollapsed ? 'ml-[80px]' : 'ml-[256px]'
        }`}
      >
        {currentView !== 'editor' && <TopNav onCreateDoc={handleCreateDoc} onImportDoc={handleImportDoc} />}
        
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          accept=".txt,.md"
        />
        
        <div className="flex-1 relative overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </div>

        {currentView !== 'editor' && <FloatingCommandBar />}
      </main>

      {/* Modals */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Document"
        footer={
          <>
            <button 
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 text-sm font-label uppercase tracking-widest text-outline hover:text-on-surface transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={confirmDelete}
              className="px-4 py-2 text-sm font-label uppercase tracking-widest bg-error/20 text-error hover:bg-error/30 rounded-lg transition-colors"
            >
              Delete
            </button>
          </>
        }
      >
        <p className="text-on-surface-variant text-sm font-body">
          Are you sure you want to delete <span className="text-on-surface font-bold">"{selectedDoc?.title}"</span>? This action cannot be undone.
        </p>
      </Modal>

      <Modal
        isOpen={isRenameModalOpen}
        onClose={() => setIsRenameModalOpen(false)}
        title="Rename Document"
        footer={
          <>
            <button 
              onClick={() => setIsRenameModalOpen(false)}
              className="px-4 py-2 text-sm font-label uppercase tracking-widest text-outline hover:text-on-surface transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={() => confirmRename()}
              disabled={!newTitle.trim()}
              className="px-4 py-2 text-sm font-label uppercase tracking-widest bg-primary/20 text-primary hover:bg-primary/30 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Rename
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-on-surface-variant text-sm font-body">Enter a new name for your document:</p>
          <input 
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && confirmRename()}
            autoFocus
            className="w-full bg-surface-container-highest border-none rounded-xl px-4 py-3 text-on-surface focus:ring-1 focus:ring-primary/50 transition-all"
            placeholder="Document title"
          />
        </div>
      </Modal>

      <Modal
        isOpen={isSharedModalOpen}
        onClose={() => setIsSharedModalOpen(false)}
        title="Move to Shared"
        footer={
          <>
            <button 
              onClick={() => setIsSharedModalOpen(false)}
              className="px-4 py-2 text-sm font-label uppercase tracking-widest text-outline hover:text-on-surface transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={confirmMoveToShared}
              className="px-4 py-2 text-sm font-label uppercase tracking-widest bg-primary/20 text-primary hover:bg-primary/30 rounded-lg transition-colors"
            >
              Confirm
            </button>
          </>
        }
      >
        <p className="text-on-surface-variant text-sm font-body">
          Are you sure you want to move <span className="text-on-surface font-bold">"{selectedDoc?.title}"</span> to Shared?
        </p>
      </Modal>

      {/* Background Glow Elements */}
      <div className="fixed top-[-10%] left-[-5%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full pointer-events-none z-0" />
      <div className="fixed bottom-[5%] right-[-5%] w-[30%] h-[30%] bg-primary-container/5 blur-[100px] rounded-full pointer-events-none z-0" />
    </div>
  );
}
