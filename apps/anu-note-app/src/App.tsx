/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
// import Editor from 'react-simple-code-editor'; 
// @ts-ignore
import { highlight, languages } from 'prismjs/components/prism-core';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-sql';
import 'prismjs/themes/prism-tomorrow.css';

const getLanguage = (title: string, type: string) => {
  const ext = title.split('.').pop()?.toLowerCase();
  if (ext === 'js') return languages.javascript;
  if (ext === 'jsx') return languages.jsx || languages.javascript;
  if (ext === 'ts') return languages.typescript || languages.javascript;
  if (ext === 'tsx') return languages.tsx || languages.javascript;
  if (ext === 'css') return languages.css;
  if (ext === 'html' || ext === 'xml' || ext === 'svg') return languages.markup;
  if (ext === 'json') return languages.json || languages.javascript;
  if (ext === 'md' || ext === 'mdx') return languages.markdown || languages.markup;
  if (ext === 'sh' || ext === 'bash') return languages.bash || languages.clike;
  if (ext === 'py') return languages.python || languages.clike;
  if (ext === 'sql') return languages.sql || languages.clike;

  if (type === 'js') return languages.javascript;
  if (type === 'css') return languages.css;
  if (type === 'html') return languages.markup;
  if (type === 'md') return languages.markdown || languages.markup;
  if (type === 'sh') return languages.bash || languages.clike;
  if (type === 'notes') return languages.json || languages.javascript;

  return languages.javascript; // fallback
};

import {
  Code,
  Plus,
  Share2,
  Star,
  History,
  FileText,
  X,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Terminal,
  FileCode,
  Hash,
  FileJson,
  Activity,
  History as HistoryIcon,
  ShieldCheck,
  Trash2,
  Save,
  MoveRight,
  WrapText,
  Search,
  Copy,
  Cloud,
  User,
  MoreHorizontal,
  Box
} from 'lucide-react';
import { Note } from './types';

type View = 'dashboard' | 'editor' | 'shared' | 'starred' | 'recent';

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [openTabs, setOpenTabs] = useState<Note[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [draftContent, setDraftContent] = useState<Record<string, string>>({});
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [wordWrap, setWordWrap] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [storageUsage, setStorageUsage] = useState<{
    usedBytes: number;
    totalBytes: number;
    percentage: number;
    usedFormatted: string;
    totalFormatted: string;
  } | null>(null);

  // Sync with URL on mount and location changes
  useEffect(() => {
    const pathParts = location.pathname.split('/').filter(Boolean);
    // Path is something like ["notes", "UUID"]
    if (pathParts[0] === 'notes' && pathParts[1]) {
      const noteId = pathParts[1];
      const existingInTabs = openTabs.find(t => t.id === noteId);
      
      if (existingInTabs) {
        if (activeTabId !== noteId) {
          setActiveTabId(noteId);
          setCurrentView('editor');
        }
      } else {
        // Need to add to tabs. Check if we have the full note in our list.
        const foundInList = notes.find(n => n.id === noteId);
        if (foundInList && foundInList.content !== undefined) {
          setOpenTabs(prev => [...prev, foundInList]);
          setActiveTabId(noteId);
          setCurrentView('editor');
        } else {
          // Fetch full detail from server
          fetchNoteDetail(noteId).then(detail => {
            if (detail) {
              setActiveTabId(noteId);
              setCurrentView('editor');
            }
          });
        }
      }
    } else if (pathParts[0] === 'notes' && pathParts.length === 1) {
      if (currentView === 'editor') {
        setCurrentView('dashboard');
        setActiveTabId(null);
      }
    }
  }, [location.pathname, notes, activeTabId]);

  const fetchNoteDetail = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/notes/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('Failed to fetch note detail');
      const detail = await res.json();
      
      // Update states with complete data
      setNotes(prev => prev.map(n => n.id === id ? detail : n));
      setOpenTabs(prev => {
        const existing = prev.find(t => t.id === id);
        if (existing) {
          return prev.map(t => t.id === id ? detail : t);
        } else {
          return [...prev, detail];
        }
      });
      return detail;
    } catch (err) {
      console.error('Fetch note detail error:', err);
      return null;
    }
  }, [token]);

  const fetchStorageUsage = useCallback(async () => {
    try {
      const res = await fetch('/api/notes/storage', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('Failed to fetch storage usage');
      const data = await res.json();
      setStorageUsage(data);
    } catch (err) {
      console.error('Fetch storage usage error:', err);
    }
  }, [token]);

  const fetchNotes = useCallback(async () => {
    try {
      const res = await fetch('/api/notes', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();
      if (Array.isArray(data)) {
        // preserve existing content if available locally
        setNotes(prev => {
          const detailMap = new Map(prev.filter(n => n.content !== undefined).map(n => [n.id, n]));
          return data.map(n => detailMap.has(n.id) ? { ...n, ...detailMap.get(n.id) } : n);
        });
      } else {
        console.warn('Backend returned non-array data for notes:', data);
        setNotes([]);
      }
    } catch (err) {
      console.error('Failed to fetch notes:', err);
      setNotes([]);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchNotes();
    fetchStorageUsage();
  }, [fetchNotes, fetchStorageUsage]);

  const copyNote = async (e: React.MouseEvent, noteToCopy: Note) => {
    e.stopPropagation();

    let newTitle = `${noteToCopy.title} (Copy)`;
    let counter = 1;
    while (notes.some(n => n.title === newTitle)) {
      newTitle = `${noteToCopy.title} (Copy ${counter})`;
      counter++;
    }

    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          title: newTitle, 
          type: noteToCopy.type, 
          content: noteToCopy.content ?? '', 
          isSaved: true 
        })
      });
      const newNote = await res.json();
      setNotes(prev => [newNote, ...prev]);
      fetchStorageUsage();
    } catch (err) {
      console.error('Failed to copy note:', err);
    }
  };

  const handleNoteClick = (note: Note) => {
    navigate(`/notes/${note.id}`);
  };

  const closeTab = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newTabs = openTabs.filter(t => t.id !== id);
    setOpenTabs(newTabs);
    if (activeTabId === id && newTabs.length > 0) {
      navigate(`/notes/${newTabs[newTabs.length - 1].id}`);
    } else if (activeTabId === id) {
      navigate('/notes');
    }
  };

  const createNote = async () => {
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: 'Untitled Note', type: 'notes', content: '', isSaved: false })
      });
      const newNote = await res.json();
      
      // Update all relevant states proactively
      setNotes(prev => [newNote, ...prev]);
      setOpenTabs(prev => {
        if (prev.find(t => t.id === newNote.id)) return prev;
        return [...prev, newNote];
      });
      setActiveTabId(newNote.id);
      setCurrentView('editor');
      
      // Finally navigate
      fetchStorageUsage();
      navigate(`/notes/${newNote.id}`);
    } catch (err) {
      console.error('Failed to create note:', err);
    }
  };

  const updateNote = async (id: string, updates: Partial<Note>) => {
    // Optimistic update
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates } : n));
    setOpenTabs(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));

    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      });
      const updatedNote = await res.json();
      // Sync with server response
      setNotes(prev => prev.map(n => n.id === id ? updatedNote : n));
      setOpenTabs(prev => prev.map(t => t.id === id ? updatedNote : t));
      fetchStorageUsage();
    } catch (err) {
      console.error('Failed to update note:', err);
    }
  };

  const saveActiveNote = async () => {
    if (!activeTabId) return;
    const noteToSave = notes.find(n => n.id === activeTabId);
    if (!noteToSave) return;

    let finalTitle = noteToSave.title;
    let counter = 1;
    const baseMatch = noteToSave.title.match(/^(.*?)(?:\s\(\d+\))?$/);
    const baseTitle = baseMatch ? baseMatch[1] : noteToSave.title;

    while (notes.some(n => n.id !== activeTabId && n.title === finalTitle)) {
      finalTitle = `${baseTitle} (${counter})`;
      counter++;
    }

    const contentToSave = draftContent[activeTabId] ?? noteToSave.content ?? '';
    await updateNote(activeTabId, { content: contentToSave, title: finalTitle, isSaved: true });
    
    // Clear draft after successful save
    setDraftContent(prev => {
      const { [activeTabId]: _, ...rest } = prev;
      return rest;
    });
  };

  const deleteNote = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await fetch(`/api/notes/${id}`, { 
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setNotes(notes.filter(n => n.id !== id));
      setOpenTabs(openTabs.filter(t => t.id !== id));
      fetchStorageUsage();
      if (activeTabId === id) {
        navigate('/notes');
      }
    } catch (err) {
      console.error('Failed to delete note:', err);
    }
  };

  const handleMove = async (e: React.MouseEvent, note: Note) => {
    e.stopPropagation();
    if (currentView === 'shared') {
      // Move to all files (unshare)
      await updateNote(note.id, { isShared: false });
    } else if (currentView === 'dashboard' || currentView === 'recent') {
      if (note.isShared) {
        // Create a copy and share it
        const newNote: Note = {
          ...note,
          id: Date.now().toString(),
          title: `${note.title} (Copy)`,
          isShared: true,
          updatedAt: new Date().toISOString()
        };
        try {
          const res = await fetch('/api/notes', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(newNote)
          });
          const createdNote = await res.json();
          setNotes([createdNote, ...notes]);
        } catch (err) {
          console.error('Failed to copy note:', err);
        }
      } else {
        // Move to shared
        await updateNote(note.id, { isShared: true });
      }
    }
  };

  const activeNote = openTabs.find(t => t.id === activeTabId);

  const filteredNotes = () => {
    let savedNotes = notes.filter(n => n.isSaved);

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      savedNotes = savedNotes.filter(n =>
        n.title.toLowerCase().includes(lowerQuery) ||
        (n.content && n.content.toLowerCase().includes(lowerQuery))
      );
    }

    switch (currentView) {
      case 'starred': return savedNotes.filter(n => n.isStarred);
      case 'shared': return savedNotes.filter(n => n.isShared);
      case 'recent': return [...savedNotes].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      default: return savedNotes;
    }
  };

  return (
    <div className="flex h-screen bg-surface text-on-surface overflow-hidden font-body">
      {/* Sidebar */}
      <aside className={`bg-surface-container-low border-r border-white/5 flex flex-col py-6 z-50 transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-64'}`}>
        <div className={`px-4 mb-8 flex items-center ${isSidebarCollapsed ? 'justify-center flex-col gap-4' : 'justify-between'}`}>
        <div 
          className="flex items-center gap-3 cursor-pointer" 
          onClick={() => { setCurrentView('dashboard'); navigate('/notes'); }}
        >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-container flex items-center justify-center shadow-lg flex-shrink-0">
              <Code className="text-on-primary w-6 h-6" />
            </div>
            {!isSidebarCollapsed && (
              <div className="overflow-hidden">
                <h1 className="font-headline font-bold text-primary text-lg leading-none whitespace-nowrap">AnuNote</h1>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1 whitespace-nowrap">v2.4.0</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="text-slate-500 hover:text-white transition-colors p-1 rounded-md hover:bg-white/5"
            title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isSidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        <div className="px-4 mb-8">
          <button
            onClick={createNote}
            className={`w-full py-2.5 bg-surface-container-highest text-primary font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-white/5 transition-all active:scale-95 border border-primary/20 ${isSidebarCollapsed ? 'px-0' : ''}`}
            title="New File"
          >
            <Plus className="w-4 h-4" />
            {!isSidebarCollapsed && <span>New File</span>}
          </button>
        </div>

        <nav className="flex-1 space-y-1">
          <SidebarItem
            key="all-notes"
            icon={<LayoutGrid className="w-5 h-5" />}
            label="All Notes"
            active={currentView === 'dashboard'}
            isCollapsed={isSidebarCollapsed}
            onClick={() => { setCurrentView('dashboard'); navigate('/notes'); }}
          />
          <SidebarItem
            key="shared"
            icon={<Share2 className="w-5 h-5" />}
            label="Shared"
            active={currentView === 'shared'}
            isCollapsed={isSidebarCollapsed}
            onClick={() => { setCurrentView('shared'); navigate('/notes'); }}
          />
          <SidebarItem
            key="starred"
            icon={<Star className="w-5 h-5" />}
            label="Starred"
            active={currentView === 'starred'}
            isCollapsed={isSidebarCollapsed}
            onClick={() => { setCurrentView('starred'); navigate('/notes'); }}
          />
          <SidebarItem
            key="recent"
            icon={<History className="w-5 h-5" />}
            label="Recent"
            active={currentView === 'recent'}
            isCollapsed={isSidebarCollapsed}
            onClick={() => { setCurrentView('recent'); navigate('/notes'); }}
          />
        </nav>

        {/* Storage Meter */}
        <div className={`mt-auto px-4 pt-6 ${isSidebarCollapsed ? 'hidden' : 'block'}`}>
          <div className="bg-surface-container-highest rounded-xl p-4 border border-white/5">
            <div className="flex items-center gap-2 text-slate-400 mb-3">
              <Cloud className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Cloud Storage</span>
            </div>
            <div className="h-1.5 bg-surface rounded-full overflow-hidden mb-2">
              <div 
                className="h-full bg-primary rounded-full shadow-[0_0_10px_rgba(139,92,246,0.5)] transition-all duration-1000" 
                style={{ width: `${storageUsage?.percentage || 0}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>{storageUsage?.usedFormatted || '0 B'} used</span>
              <span>{storageUsage?.totalFormatted || '10 GB'} total</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="h-16 border-b border-white/5 bg-surface-container-low/50 backdrop-blur-md flex items-center justify-between px-6 z-40">
          <div className="flex-1"></div>

          {/* Global Command Bar */}
          <div className="flex-1 max-w-xl relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-500 group-focus-within:text-primary transition-colors" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-12 py-2 border border-white/10 rounded-full leading-5 bg-surface-container-highest text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm transition-all shadow-inner"
              placeholder="Search or ask AI... [Ctrl+K]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <span className="text-[10px] font-mono text-slate-500 border border-white/10 rounded px-1.5 py-0.5 bg-surface">⌘K</span>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-end gap-6">
            {/* Connection Status */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-highest border border-white/5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)] animate-pulse"></div>
              <span className="text-xs font-medium text-slate-300">Singapore-1 • Live</span>
            </div>

            {/* User Profile */}
            <button className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white font-bold text-sm shadow-lg border border-white/10 hover:scale-105 transition-transform">
              <User className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <AnimatePresence mode="wait" initial={false}>
            {currentView !== 'editor' && (
              <motion.div
                key={`view-${currentView}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex-1 overflow-y-auto p-6 custom-scrollbar"
              >
                <div key="view-header" className="flex items-end justify-between mb-10">
                  <div>
                    <h2 className="font-headline text-4xl font-bold tracking-tight text-white">
                      {currentView === 'dashboard' ? 'All Notes' : currentView.charAt(0).toUpperCase() + currentView.slice(1)}
                    </h2>
                    <p className="text-on-surface-variant mt-2 font-medium">
                      {filteredNotes().length} active documents in your cloud workspace
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setLayoutMode('grid')}
                      className={`p-2 rounded-lg transition-colors ${layoutMode === 'grid' ? 'bg-surface-container-high text-primary' : 'text-slate-600 hover:text-on-surface-variant'}`}
                    >
                      <LayoutGrid className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setLayoutMode('list')}
                      className={`p-2 rounded-lg transition-colors ${layoutMode === 'list' ? 'bg-surface-container-high text-primary' : 'text-slate-600 hover:text-on-surface-variant'}`}
                    >
                      <List className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div key="view-content" className="flex-1">
                  {isLoading ? (
                    <div className="flex items-center justify-center h-64">
                      <HistoryIcon className="w-8 h-8 text-primary animate-spin" />
                    </div>
                  ) : layoutMode === 'list' ? (
                  filteredNotes().length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center h-[60vh]">
                      <div
                        onClick={createNote}
                        className="group relative cursor-pointer flex flex-col items-center justify-center text-center"
                      >
                        <div className="w-32 h-32 mb-8 relative">
                          <div className="absolute inset-0 bg-primary/20 rounded-3xl blur-2xl group-hover:bg-primary/30 transition-all duration-500"></div>
                          <div className="absolute inset-0 bg-gradient-to-tr from-surface-container-highest to-surface-container-low rounded-3xl border border-white/10 shadow-2xl flex items-center justify-center transform group-hover:-translate-y-2 group-hover:rotate-3 transition-all duration-500">
                            <Plus className="w-12 h-12 text-primary drop-shadow-[0_0_15px_rgba(139,92,246,0.8)]" />
                          </div>
                        </div>
                        <h3 className="text-2xl font-headline font-bold text-white mb-2">
                          {currentView === 'shared' ? 'Deploy your first shared fragment' : 'Create your first fragment'}
                        </h3>
                        <p className="text-slate-400 max-w-md">
                          Click to start a new file in your workspace. Your code is automatically synced and analyzed.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-white/5 mb-2">
                        <div className="w-10"></div>
                        <div className="flex-1">Name</div>
                        <div className="w-40 text-center uppercase tracking-wider">Edited By</div>
                        <div className="w-48 text-center">Last Modified</div>
                        <div className="w-32 text-right">Actions</div>
                      </div>

                      {filteredNotes().map(note => (
                        <NoteRow
                          key={note.id}
                          note={note}
                          currentView={currentView}
                          onClick={() => handleNoteClick(note)}
                          onDelete={(e) => { deleteNote(e, note.id); }}
                          onStar={(e) => {
                            e.stopPropagation();
                            updateNote(note.id, { isStarred: !note.isStarred });
                          }}
                          onMove={(e) => { handleMove(e, note); }}
                          onCopy={(e) => { copyNote(e, note); }}
                        />
                      ))}

                      <div
                        onClick={createNote}
                        className="group flex items-center gap-4 px-6 py-4 border border-dashed border-primary/20 hover:border-primary/40 rounded-xl transition-all duration-300 cursor-pointer bg-primary/5 mt-4"
                      >
                        <div className="w-8 h-8 rounded-lg bg-surface-container-low flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                          <Plus className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-on-surface group-hover:text-primary">Create New File</span>
                      </div>
                    </div>
                  )
                ) : filteredNotes().length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center h-[60vh]">
                    <div
                      onClick={createNote}
                      className="group relative cursor-pointer flex flex-col items-center justify-center text-center"
                    >
                      <div className="w-32 h-32 mb-8 relative">
                        <div className="absolute inset-0 bg-primary/20 rounded-3xl blur-2xl group-hover:bg-primary/30 transition-all duration-500"></div>
                        <div className="absolute inset-0 bg-gradient-to-tr from-surface-container-highest to-surface-container-low rounded-3xl border border-white/10 shadow-2xl flex items-center justify-center transform group-hover:-translate-y-2 group-hover:rotate-3 transition-all duration-500">
                          <Plus className="w-12 h-12 text-primary drop-shadow-[0_0_15px_rgba(139,92,246,0.8)]" />
                        </div>
                      </div>
                      <h3 className="text-2xl font-headline font-bold text-white mb-2">
                        {currentView === 'shared' ? 'Deploy your first shared fragment' : 'Create your first fragment'}
                      </h3>
                      <p className="text-slate-400 max-w-md">
                        Click to start a new file in your workspace. Your code is automatically synced and analyzed.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-6">
                    {filteredNotes().map(note => (
                      <NoteCard
                        key={note.id}
                        note={note}
                        currentView={currentView}
                        onClick={() => handleNoteClick(note)}
                        onDelete={(e) => { deleteNote(e, note.id); }}
                        onStar={(e) => {
                          e.stopPropagation();
                          updateNote(note.id, { isStarred: !note.isStarred });
                        }}
                        onMove={(e) => { handleMove(e, note); }}
                        onCopy={(e) => { copyNote(e, note); }}
                      />
                    ))}
                    <div
                      onClick={createNote}
                      className="group relative border-2 border-dashed border-primary/20 hover:border-primary/40 rounded-2xl p-6 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center text-center gap-4 bg-primary/5 break-inside-avoid mb-6 h-[200px]"
                    >
                      <div className="w-12 h-12 rounded-full bg-surface-container-low flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                        <Plus className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="font-bold text-on-surface group-hover:text-primary">Create Fragment</span>
                        <p className="text-xs text-slate-500 mt-1">Start a fresh file</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
            )}

            {currentView === 'editor' && activeNote && (
              <motion.div
                key="editor-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col overflow-hidden"
              >
                {/* Tabs */}
                <div className="flex items-end bg-surface-container-low h-10 px-2 overflow-x-auto no-scrollbar relative">
                  {openTabs.map(tab => (
                    <div
                      key={tab.id}
                      onClick={() => navigate(`/notes/${tab.id}`)}
                      className={`flex items-center gap-3 h-8 px-4 rounded-t-lg min-w-[140px] relative group cursor-pointer transition-all ${activeTabId === tab.id ? 'bg-surface text-primary' : 'bg-transparent text-slate-500 hover:bg-white/5'}`}
                    >
                      <FileIcon type={tab.type} className={`w-3.5 h-3.5 ${activeTabId === tab.id ? 'text-primary-container' : 'text-slate-500'}`} />
                      <span className="text-xs font-medium tracking-tight">{tab.title}</span>
                      <div className="flex items-center gap-2 ml-auto">
                        {activeTabId === tab.id && <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_#8B5CF6]"></div>}
                        <button
                          onClick={(e) => closeTab(e, tab.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3.5 h-3.5 text-slate-500 hover:text-white" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button onClick={createNote} className="h-8 w-8 flex items-center justify-center text-slate-600 hover:text-slate-300">
                    <Plus className="w-4 h-4" />
                  </button>
                  <div className="ml-auto flex items-center gap-3 pr-2 pb-1">
                    {(draftContent[activeNote.id] !== undefined && draftContent[activeNote.id] !== activeNote.content) && (
                      <span className="text-[10px] uppercase tracking-wider font-bold text-amber-500 flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></div>
                        Unsaved Changes
                      </span>
                    )}
                    <div className="h-4 w-px bg-white/10"></div>
                    <input
                      type="text"
                      value={activeNote.title}
                      onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                      className="bg-surface-container-highest border border-white/5 focus:border-primary/50 rounded-md px-3 py-1.5 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/50 w-48 transition-all"
                      placeholder="File name..."
                    />
                    <button
                      onClick={saveActiveNote}
                      className="flex items-center gap-1.5 bg-primary text-on-primary px-4 py-1.5 rounded-md hover:bg-primary/90 transition-all text-xs font-bold shadow-sm"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Save File
                    </button>
                  </div>
                </div>

                {/* Editor Area */}
                <div className="flex-1 flex overflow-auto bg-surface relative custom-scrollbar">
                  <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-transparent pointer-events-none z-10"></div>
                  <div className="flex min-w-full min-h-full">
                    {!wordWrap && (
                      <div
                        className="w-12 flex-shrink-0 flex flex-col items-end pr-3 select-none text-slate-600 bg-surface-container-lowest border-r border-white/5 z-0"
                        style={{
                          paddingTop: 10,
                          paddingBottom: 10,
                          fontFamily: '"JetBrains Mono", monospace',
                          fontSize: 14,
                          lineHeight: 1.5,
                        }}
                      >
                        {Array.from({ length: Math.max((draftContent[activeNote.id] ?? activeNote.content ?? '').split('\n').length, 1) }).map((_, i) => (
                          <div key={i}>{i + 1}</div>
                        ))}
                      </div>
                    )}
                    <div
                      className="flex-1 relative z-0"
                      onKeyDown={(e) => {
                        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                          e.preventDefault();
                          saveActiveNote();
                        }
                      }}
                    >
                      <div className="relative min-h-full">
                        <pre
                          aria-hidden="true"
                          className="absolute inset-0 m-0 p-[10px] pointer-events-none overflow-hidden"
                          style={{
                            fontFamily: '"JetBrains Mono", monospace',
                            fontSize: 14,
                            lineHeight: 1.5,
                            whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
                            wordBreak: wordWrap ? 'break-word' : 'normal',
                          }}
                          dangerouslySetInnerHTML={{
                            __html: highlight(draftContent[activeNote.id] ?? activeNote.content ?? '', getLanguage(activeNote.title, activeNote.type)) + '\n'
                          }}
                        />
                        <textarea
                          value={draftContent[activeNote.id] ?? activeNote.content ?? ''}
                          onChange={e => setDraftContent(prev => ({ ...prev, [activeNote.id]: e.target.value }))}
                          spellCheck={false}
                          className="absolute inset-0 w-full h-full bg-transparent text-transparent caret-primary outline-none resize-none p-[10px] m-0 border-none focus:ring-0"
                          style={{
                            fontFamily: '"JetBrains Mono", monospace',
                            fontSize: 14,
                            lineHeight: 1.5,
                            whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
                            wordBreak: wordWrap ? 'break-word' : 'normal',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status Bar */}
                <footer className="h-7 bg-surface-container-low border-t border-white/5 flex items-center justify-between px-4 text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-1.5 hover:text-slate-300 cursor-pointer">
                      <Terminal className="w-3.5 h-3.5" />
                      <span>main*</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <HistoryIcon className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '3s' }} />
                      <span>Syncing...</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setWordWrap(!wordWrap)}
                        className={`flex items-center gap-1.5 transition-colors ${wordWrap ? 'text-primary' : 'hover:text-slate-300'}`}
                        title="Toggle Word Wrap"
                      >
                        <WrapText className="w-3.5 h-3.5" />
                        <span>Wrap</span>
                      </button>
                      <button
                        onClick={() => updateNote(activeNote.id, { isStarred: !activeNote.isStarred })}
                        className={`flex items-center gap-1.5 transition-colors ${activeNote.isStarred ? 'text-primary' : 'hover:text-slate-300'}`}
                      >
                        <Star className={`w-3.5 h-3.5 ${activeNote.isStarred ? 'fill-current' : ''}`} />
                        <span>{activeNote.isStarred ? 'Starred' : 'Star'}</span>
                      </button>
                      <button
                        onClick={() => updateNote(activeNote.id, { isShared: !activeNote.isShared })}
                        className={`flex items-center gap-1.5 transition-colors ${activeNote.isShared ? 'text-primary' : 'hover:text-slate-300'}`}
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{activeNote.isShared ? 'Shared' : 'Share'}</span>
                      </button>
                    </div>
                    <span>{Math.max((draftContent[activeNote.id] ?? activeNote.content ?? '').split('\n').length, 1)} Lines</span>
                    <span>Spaces: 2</span>
                    <span>UTF-8</span>
                    <div className="flex items-center gap-1.5 text-primary-container">
                      <FileCode className="w-3.5 h-3.5" />
                      <span>{getLanguage(activeNote.title, activeNote.type) === languages.javascript ? 'JavaScript' : getLanguage(activeNote.title, activeNote.type) === languages.typescript ? 'TypeScript' : getLanguage(activeNote.title, activeNote.type) === languages.css ? 'CSS' : getLanguage(activeNote.title, activeNote.type) === languages.markup ? 'HTML/XML' : getLanguage(activeNote.title, activeNote.type) === languages.json ? 'JSON' : getLanguage(activeNote.title, activeNote.type) === languages.markdown ? 'Markdown' : getLanguage(activeNote.title, activeNote.type) === languages.bash ? 'Shell' : getLanguage(activeNote.title, activeNote.type) === languages.python ? 'Python' : getLanguage(activeNote.title, activeNote.type) === languages.sql ? 'SQL' : activeNote.type.toUpperCase()}</span>
                    </div>
                  </div>
                </footer>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, isCollapsed, onClick }: { icon: React.ReactNode, label: string, active?: boolean, isCollapsed?: boolean, onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      title={isCollapsed ? label : undefined}
      className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3 group transition-all duration-200 ${active ? 'bg-primary/10 text-primary shadow-[inset_4px_0_0_#d0bcff]' : 'text-slate-500 hover:bg-white/5'}`}
    >
      <span className={`${!isCollapsed ? 'group-hover:translate-x-1' : 'group-hover:scale-110'} transition-transform`}>{icon}</span>
      {!isCollapsed && <span className="font-semibold text-sm whitespace-nowrap">{label}</span>}
    </button>
  );
}

function NoteCard({
  note,
  currentView,
  onClick,
  onDelete,
  onStar,
  onMove,
  onCopy
}: {
  key?: React.Key,
  note: Note,
  currentView: string,
  onClick: () => void,
  onDelete: (e: React.MouseEvent) => void,
  onStar: (e: React.MouseEvent) => void,
  onMove: (e: React.MouseEvent) => void,
  onCopy: (e: React.MouseEvent) => void
}) {
  let moveTooltip = "";
  if (currentView === 'shared') {
    moveTooltip = "Move to All Files (Remove from Shared)";
  } else if (currentView === 'dashboard' || currentView === 'recent') {
    if (note.isShared) {
      moveTooltip = "Already moved. Move a copy to Shared?";
    } else {
      moveTooltip = "Move to Shared";
    }
  }

  return (
    <div
      onClick={onClick}
      className="group relative bg-surface-container-low hover:bg-surface-container-high rounded-2xl p-6 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col gap-4 border border-white/5 hover:border-primary/50 hover:shadow-[0_0_15px_rgba(139,92,246,0.3)] break-inside-avoid mb-6"
    >
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary/10 text-primary">
            <FileIcon type={note.type} className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-lg text-on-surface group-hover:text-primary transition-colors truncate max-w-[150px]">{note.title}</h3>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {currentView !== 'starred' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMove(e);
              }}
              className="text-slate-400 hover:text-primary transition-colors p-1.5 rounded-md hover:bg-white/10"
              title={moveTooltip}
            >
              <MoveRight className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStar(e);
            }}
            className={`transition-colors p-1.5 rounded-md hover:bg-white/10 ${note.isStarred ? 'text-primary' : 'text-slate-400 hover:text-primary'}`}
            title={note.isStarred ? "Unstar" : "Star"}
          >
            <Star className={`w-4 h-4 ${note.isStarred ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCopy(e);
            }}
            className="text-slate-400 hover:text-primary transition-colors p-1.5 rounded-md hover:bg-white/10"
            title="Copy"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(e);
            }}
            className="text-slate-400 hover:text-red-400 transition-colors p-1.5 rounded-md hover:bg-white/10"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-1">
        <div
          className="mt-2 font-mono text-xs text-slate-400 line-clamp-6 leading-relaxed bg-surface-container-lowest/50 p-4 rounded-xl border border-white/5 overflow-hidden"
          dangerouslySetInnerHTML={{
            __html: note.content
              ? highlight(note.content, getLanguage(note.title, note.type))
              : '<span class="opacity-50">// Empty fragment</span>'
          }}
        />
      </div>
      <div className="mt-auto pt-3 border-t border-white/5 flex items-center justify-between">
        <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5">
          <HistoryIcon className="w-3 h-3" />
          {new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </span>
        <span className="text-[10px] text-primary font-medium px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20">
          {note.lastEditedBy || 'AnuUser'}
        </span>
      </div>
    </div>
  );
}

function NoteRow({
  note,
  currentView,
  onClick,
  onDelete,
  onStar,
  onMove,
  onCopy
}: {
  key?: React.Key,
  note: Note,
  currentView: string,
  onClick: () => void,
  onDelete: (e: React.MouseEvent) => void,
  onStar: (e: React.MouseEvent) => void,
  onMove: (e: React.MouseEvent) => void,
  onCopy: (e: React.MouseEvent) => void
}) {
  let moveTooltip = "";
  if (currentView === 'shared') {
    moveTooltip = "Move to All Files (Remove from Shared)";
  } else if (currentView === 'dashboard' || currentView === 'recent') {
    if (note.isShared) {
      moveTooltip = "Already moved. Move a copy to Shared?";
    } else {
      moveTooltip = "Move to Shared";
    }
  }

  return (
    <div
      onClick={onClick}
      className="group flex items-center px-6 py-2.5 bg-surface-container-low hover:bg-surface-container-high rounded-xl transition-all duration-200 cursor-pointer border border-transparent hover:border-white/5"
    >
      <div className="w-10 flex-shrink-0 text-primary/70 group-hover:text-primary transition-colors">
        <FileIcon type={note.type} className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0 pr-4">
        <h3 className="font-semibold text-sm text-on-surface group-hover:text-primary transition-colors truncate">
          {note.title}
        </h3>
      </div>

      <div className="w-40 flex-shrink-0 text-center text-xs text-slate-400 font-medium">
        {note.lastEditedBy || 'AnuUser'}
      </div>

      <div className="w-48 flex-shrink-0 text-center text-xs text-slate-500 font-mono">
        {new Date(note.updatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </div>

      <div className="w-32 flex-shrink-0 flex items-center justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onMove}
          className={`p-2 rounded-lg transition-colors hover:bg-white/5 ${note.isShared ? 'text-primary bg-primary/10' : 'text-slate-400 hover:text-primary'}`}
          title={moveTooltip}
        >
          <Share2 className="w-4 h-4" />
        </button>
        <button
          onClick={onStar}
          className={`p-2 rounded-lg transition-colors hover:bg-white/5 ${note.isStarred ? 'text-primary' : 'text-slate-400 hover:text-primary'}`}
          title={note.isStarred ? "Unstar" : "Star"}
        >
          <Star className={`w-4 h-4 ${note.isStarred ? 'fill-current' : ''}`} />
        </button>
        <button
          onClick={onCopy}
          className="p-2 rounded-lg text-slate-400 hover:text-primary hover:bg-white/5 transition-colors"
          title="Copy"
        >
          <Copy className="w-4 h-4" />
        </button>
        <button
          onClick={onDelete}
          className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function InfoCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-6 bg-surface-container-high rounded-3xl relative overflow-hidden group">
      <div className="relative z-10">
        <div className="text-primary mb-4">{icon}</div>
        <h4 className="font-headline font-bold text-xl mb-2">{title}</h4>
        <p className="text-sm text-on-surface-variant">{description}</p>
      </div>
      <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
    </div>
  );
}

function FileIcon({ type, className }: { type: Note['type'], className?: string }) {
  switch (type) {
    case 'js': return <FileCode className={className} />;
    case 'css': return <Hash className={className} />;
    case 'html': return <Code className={className} />;
    case 'md': return <FileText className={className} />;
    case 'sh': return <Terminal className={className} />;
    case 'notes': return <FileJson className={className} />;
    default: return <FileText className={className} />;
  }
}
