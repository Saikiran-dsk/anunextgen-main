import React, { useState, useEffect, useRef } from 'react';
import { useApiClientStore } from '../../store/apiClientStore';
import { Search, Globe, Clock, Play, Settings, FolderOpen, FileText, Command, Monitor, HelpCircle } from 'lucide-react';
import type { ApiRequest } from '../../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const { collections, setActiveView, openRequestInTab } = useApiClientStore();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Flatten all requests
  const allRequests = collections.flatMap(c => c.requests.map(r => ({ ...r, collectionName: c.name })));

  // Navigation items
  const navItems = [
    { id: 'nav-collections', name: 'Collections', view: 'request', icon: <FolderOpen size={16} /> },
    { id: 'nav-history', name: 'History', view: 'history', icon: <Clock size={16} /> },
    { id: 'nav-environments', name: 'Environments', view: 'environments', icon: <Globe size={16} /> },
    { id: 'nav-runner', name: 'Runner', view: 'runner', icon: <Play size={16} /> },
    { id: 'nav-settings', name: 'Settings', view: 'settings', icon: <Settings size={16} /> },
    { id: 'nav-monitor', name: 'Monitor', view: 'request', icon: <Monitor size={16} /> },
    { id: 'nav-help', name: 'Help', view: 'request', icon: <HelpCircle size={16} /> },
  ];

  const filteredNav = navItems.filter(i => i.name.toLowerCase().includes(query.toLowerCase()));
  const filteredRequests = allRequests.filter(r => 
    r.name.toLowerCase().includes(query.toLowerCase()) || 
    r.url.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 15);

  const totalResults = [...filteredNav, ...filteredRequests];

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % (totalResults.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + (totalResults.length || 1)) % (totalResults.length || 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const selected = totalResults[selectedIndex];
        if (selected) {
          if ('view' in selected) {
            setActiveView(selected.view as any);
          } else {
            openRequestInTab(selected as ApiRequest);
          }
          onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, totalResults, selectedIndex]);

  if (!isOpen) return null;

  return (
    <div 
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        paddingTop: '10vh', animation: 'fadeIn 0.2s ease-out'
      }}
      onClick={onClose}
    >
      <div 
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 600, background: 'var(--surface-3)',
          border: '1px solid var(--border)', borderRadius: 12,
          boxShadow: '0 25px 70px rgba(0,0,0,0.6)', overflow: 'hidden',
          animation: 'dropdownIn 0.2s ease-out'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border)', gap: 12 }}>
          <Search size={18} style={{ color: 'var(--primary)' }} />
          <input 
            ref={inputRef}
            type="text"
            placeholder="Search requests, folders or navigation..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{ 
              flex: 1, background: 'transparent', border: 'none', color: 'var(--on-surface-strong)',
              fontSize: 14, outline: 'none', fontFamily: 'var(--font-ui)'
            }}
          />
          <div style={{ fontSize: 10, opacity: 0.5, border: '1px solid var(--border)', padding: '2px 6px', borderRadius: 4 }}>ESC</div>
        </div>

        <div style={{ maxHeight: 400, overflowY: 'auto', padding: 8 }}>
          {totalResults.length === 0 && (
            <div style={{ padding: 40, textAlign: 'center', opacity: 0.5, fontSize: 13 }}>
              No results found for "{query}"
            </div>
          )}

          {filteredNav.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ padding: '8px 12px', fontSize: 10, fontWeight: 700, opacity: 0.4, letterSpacing: '0.05em' }}>NAVIGATION</div>
              {filteredNav.map((item, idx) => {
                const isSelected = selectedIndex === idx;
                return (
                  <div 
                    key={item.id} 
                    onClick={() => { setActiveView(item.view as any); onClose(); }}
                    style={{
                      padding: '10px 12px', borderRadius: 8, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 12,
                      background: isSelected ? 'var(--primary)' : 'transparent',
                      color: isSelected ? '#000' : 'var(--on-surface-variant)',
                      transition: 'all 0.15s'
                    }}
                    onMouseEnter={() => setSelectedIndex(idx)}
                  >
                    <div style={{ color: isSelected ? '#000' : 'var(--primary)' }}>{item.icon}</div>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{item.name}</span>
                  </div>
                );
              })}
            </div>
          )}

          {filteredRequests.length > 0 && (
            <div>
              <div style={{ padding: '8px 12px', fontSize: 10, fontWeight: 700, opacity: 0.4, letterSpacing: '0.05em' }}>REQUESTS</div>
              {filteredRequests.map((req, idx) => {
                const realIdx = filteredNav.length + idx;
                const isSelected = selectedIndex === realIdx;
                return (
                  <div 
                    key={req.id}
                    onClick={() => { openRequestInTab(req as ApiRequest); onClose(); }}
                    style={{
                      padding: '10px 12px', borderRadius: 8, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 12,
                      background: isSelected ? 'var(--primary)' : 'transparent',
                      color: isSelected ? '#000' : 'var(--on-surface-variant)',
                      transition: 'all 0.15s'
                    }}
                    onMouseEnter={() => setSelectedIndex(realIdx)}
                  >
                    <div className={`method-badge badge-${req.method}`} style={{ fontSize: 9, width: 32, textAlign: 'center', color: isSelected ? '#000' : undefined, borderColor: isSelected ? '#000' : undefined }}>{req.method}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{req.name}</span>
                      <span style={{ fontSize: 10, opacity: isSelected ? 0.8 : 0.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{req.url || 'No URL'} • {req.collectionName}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', background: 'var(--surface-2)', display: 'flex', gap: 20, fontSize: 10, opacity: 0.5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Command size={10} /> + K to search</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ border: '1px solid var(--border)', padding: '1px 4px', borderRadius: 2 }}>↑↓</span> to navigate</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ border: '1px solid var(--border)', padding: '1px 4px', borderRadius: 2 }}>↵</span> to open</div>
        </div>
      </div>
    </div>
  );
}
