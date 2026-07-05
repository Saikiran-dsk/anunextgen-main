import React, { useState, useEffect } from 'react';
import { useApiClientStore } from '../../store/apiClientStore';
import { CollectionConverter } from '../../utils/collectionConverter';
import YAML from 'yaml';

import { v4 as uuidv4 } from 'uuid';
import {
  FolderOpen, ChevronRight, ChevronDown,
  Plus, Search, Globe, Clock, X, FolderPlus, FilePlus, Edit2, Trash2, Copy, MoreVertical, Download,
  Terminal, HardDrive, Settings, Hash, Send, Database, RefreshCw, Play
} from 'lucide-react';
import type { Collection, ApiRequest, RequestFolder } from '../../types';

export default function Sidebar() {
  const {
    collections, activeView, setActiveView, sidebarPanel, setSidebarPanel, sidebarWidth,
    history, clearHistory, openRequestInTab,
    openCollection, addRequestToCollection, importCollection, addCollection,
    updateCollection, deleteCollection, updateRequest, deleteRequest,
    addFolder, renameFolder, deleteFolder, addRequestToFolder,
    viewCollection, activeCollectionId,
  } = useApiClientStore();


  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCollections, setExpandedCollections] = useState<Set<string>>(new Set());
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'create' | 'import'>('create');
  const [newCollName, setNewCollName] = useState('');
  const [selectedImportFormat, setSelectedImportFormat] = useState<'anu' | 'postman' | 'insomnia' | 'bruno' | 'soapui'>('anu');

  const [editingCollectionId, setEditingCollectionId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<{ type: 'collection' | 'request' | 'folder', id: string, parentId?: string, name: string } | null>(null);

  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editFolderName, setEditFolderName] = useState('');

  const [renameRequestTarget, setRenameRequestTarget] = useState<{ collectionId: string; requestId: string; name: string } | null>(null);
  const [renameRequestName, setRenameRequestName] = useState('');

  const [menuState, setMenuState] = useState<{
    type: 'collection' | 'request';
    id: string;
    coll?: Collection;
    req?: ApiRequest;
    folder?: RequestFolder;
    collectionId?: string;
    x: number;
    y: number;
  } | null>(null);
  const hoverTimeout = React.useRef<NodeJS.Timeout | undefined>(undefined);

  // ── Add Request Modal State ───────────────────────────────────────
  type AddRequestTarget =
    | { kind: 'collection'; collectionId: string }
    | { kind: 'folder'; collectionId: string; folderId: string };

  const HTTP_METHODS = [
    { method: 'GET',     color: 'var(--method-get)',     bg: 'rgba(16,185,129,0.12)'  },
    { method: 'POST',    color: 'var(--method-post)',    bg: 'rgba(244,63,94,0.12)'   },
    { method: 'PUT',     color: 'var(--method-put)',     bg: 'rgba(245,158,11,0.12)'  },
    { method: 'PATCH',   color: 'var(--method-patch)',   bg: 'rgba(139,92,246,0.12)'  },
    { method: 'DELETE',  color: 'var(--method-delete)',  bg: 'rgba(239,68,68,0.12)'   },
    { method: 'HEAD',    color: 'var(--method-head)',    bg: 'rgba(6,182,212,0.12)'   },
    { method: 'OPTIONS', color: 'var(--method-options)', bg: 'rgba(236,72,153,0.12)'  },
  ] as const;

  const [addReqModal, setAddReqModal] = useState<{
    open: boolean;
    target: AddRequestTarget | null;
    method: string;
    name: string;
  }>({ open: false, target: null, method: 'GET', name: '' });

  const openAddReqModal = (target: AddRequestTarget) => {
    setMenuState(null);
    setAddReqModal({ open: true, target, method: 'GET', name: 'New Request' });
  };

  const closeAddReqModal = () =>
    setAddReqModal(s => ({ ...s, open: false, target: null }));

  const submitAddReq = async () => {
    if (!addReqModal.target) return;
    const { method, name, target } = addReqModal;
    closeAddReqModal();
    if (target.kind === 'collection') {
      const req = await addRequestToCollection(target.collectionId, { method: method as any, name: name.trim() || 'New Request' });
      // Only EXPAND — never collapse an already-open collection
      setExpandedCollections(prev => new Set([...prev, target.collectionId]));
      openRequestInTab(req);
    } else {
      const req = await addRequestToFolder(target.collectionId, target.folderId, { method: method as any, name: name.trim() || 'New Request' });
      setExpandedCollections(prev => new Set([...prev, target.folderId]));
      openRequestInTab(req);
    }
  };

  // ── Folder tree recursive renderer ────────────────────────────────
  const renderFolder = (folder: RequestFolder, coll: Collection, depth: number = 0): React.ReactNode => {
    const folderId = folder.id;
    const isExpanded = expandedCollections.has(folderId);
    const folderRequests = coll.requests.filter(r => folder.requestIds.includes(r.id));
    return (
      <div key={folderId} style={{ paddingLeft: depth * 12 }}>
        <div
          className={`tree-item ${isExpanded ? 'active' : ''}`}
          onClick={() => {
            if (menuState?.id === folderId) { setMenuState(null); return; }
            setMenuState(null);
            toggleCollection(folderId);
          }}
          style={{
            height: 30, fontSize: 12, gap: 7, paddingLeft: 10, fontWeight: 550, paddingRight: 8,
            ...(menuState?.id === folderId ? { background: 'rgba(168,85,247,0.08)', color: 'var(--on-surface-strong)' } : {})
          }}
        >
          <div style={{ width: 12, display: 'flex', justifyContent: 'center' }}>
            {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </div>
            <FolderOpen size={14} style={{ color: 'var(--on-surface-variant)', opacity: 0.9 }} />
          {editingFolderId === folderId ? (
            <input
              autoFocus
              className="rename-input"
              value={editFolderName}
              onChange={e => setEditFolderName(e.target.value)}
              onBlur={() => {
                const trimmed = editFolderName.trim();
                if (trimmed && trimmed !== folder.name) renameFolder(coll.id, folderId, trimmed);
                setEditingFolderId(null);
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  const trimmed = editFolderName.trim();
                  if (trimmed && trimmed !== folder.name) renameFolder(coll.id, folderId, trimmed);
                  setEditingFolderId(null);
                }
                if (e.key === 'Escape') setEditingFolderId(null);
              }}
              onClick={e => e.stopPropagation()}
              style={{ flex: 1, background: 'var(--surface-2)', border: '1px solid var(--primary)', borderRadius: 4, height: 20, padding: '0 4px', fontSize: 12, color: 'var(--on-surface-strong)' }}
            />
          ) : (
            <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{folder.name}</span>
          )}
          <div className={`hover-actions ${menuState?.id === folderId ? 'force-show' : ''}`} style={{ position: 'relative' }}>
            <div
              className="dots-menu-trigger"
              onClick={(e) => {
                e.stopPropagation();
                const rect = e.currentTarget.getBoundingClientRect();
                setMenuState(menuState?.id === folderId ? null : { type: 'collection', id: folderId, folder, collectionId: coll.id, x: rect.right, y: rect.top });
              }}
            >
              <MoreVertical size={13} className="action-icon" />
            </div>
          </div>
        </div>
        {isExpanded && (
          <div style={{ paddingLeft: 12 }}>
            {(folder.subFolders || []).map(sub => renderFolder(sub, coll, depth + 1))}
            {folderRequests.map(req => (
              <div
                key={req.id}
                className="tree-item"
                onClick={() => openRequestInTab(req)}
                style={{ fontSize: 12, paddingLeft: 10, gap: 8, height: 30 }}
              >
                <span className={`sidebar-method badge-${req.method}`}>{req.method}</span>
                <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{req.name}</span>
                <div className={`hover-actions ${menuState?.id === req.id ? 'force-show' : ''}`} style={{ position: 'relative' }}>
                  <div className="dots-menu-trigger" onClick={(e) => { e.stopPropagation(); const rect = e.currentTarget.getBoundingClientRect(); setMenuState({ type: 'request', id: req.id, req, collectionId: coll.id, x: rect.right, y: rect.top }); }}>
                    <MoreVertical size={12} className="action-icon" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const menuRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      // Don't close the context menu if any modal overlay is open
      if (deleteTarget || renameRequestTarget || addReqModal.open || isModalOpen) return;
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuState(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [deleteTarget, renameRequestTarget, addReqModal.open, isModalOpen]);

  const handleDuplicateRequest = async (collectionId: string, request: ApiRequest) => {
    // Destructure `id` out so it's absent from the partial — setting id:undefined
    // would override makeRequest's uuidv4() because JS spreads treat explicit
    // undefined as a real value, leaving the duplicate with id=undefined.
    const { id: _discarded, ...rest } = request;
    await addRequestToCollection(collectionId, {
      ...rest,
      name: `${request.name} Copy`,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
  };

  const handleDuplicateCollection = (coll: Collection) => {
    const newCollId = uuidv4();
    const newColl: Collection = {
      ...coll,
      id: newCollId,
      name: `${coll.name} Copy`,
      requests: coll.requests.map(req => ({
        ...req,
        id: uuidv4(),
        collectionId: newCollId
      }))
    };
    importCollection(newColl);
  };

  const handleExportCollection = (coll: Collection) => {
    try {
      const yamlStr = YAML.stringify(coll);
      const blob = new Blob([yamlStr], { type: 'text/yaml' });
      const url = URL.createObjectURL(blob);
      
      const dlAnchorElem = document.createElement('a');
      dlAnchorElem.href = url;
      const exactName = (coll.name || 'collection').trim();
      dlAnchorElem.download = `${exactName}.anu`;
      
      document.body.appendChild(dlAnchorElem);
      dlAnchorElem.click();
      
      setTimeout(() => {
        document.body.removeChild(dlAnchorElem);
        URL.revokeObjectURL(url);
      }, 150);
    } catch (err) {
      console.error("Failed to export collection:", err);
      alert("Failed to export collection. See console for details.");
    }
  };

  const handleCreateCollection = async () => {
    if (newCollName.trim()) {
      await addCollection(newCollName.trim());
      setNewCollName('');
      setIsModalOpen(false);
    }
  };

  const openRequestRenameModal = (collectionId: string, request: ApiRequest) => {
    setRenameRequestTarget({ collectionId, requestId: request.id, name: request.name });
    setRenameRequestName(request.name);
    setMenuState(null);
  };

  const closeRequestRenameModal = () => {
    setRenameRequestTarget(null);
    setRenameRequestName('');
  };

  const submitRequestRename = async () => {
    if (!renameRequestTarget) return;
    const trimmed = renameRequestName.trim();
    if (trimmed && trimmed !== renameRequestTarget.name) {
      await updateRequest(renameRequestTarget.collectionId, renameRequestTarget.requestId, { name: trimmed });
    }
    closeRequestRenameModal();
  };

  const toggleCollection = (id: string) => {
    setExpandedCollections(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      if (selectedImportFormat === 'anu' || file.name.endsWith('.anu')) {
        const data = YAML.parse(text);
        importCollection(data);
      } else if (selectedImportFormat === 'bruno' || file.name.endsWith('.bru')) {
        importCollection(CollectionConverter.fromBruno(text, file.name));
      } else if (selectedImportFormat === 'soapui') {
        importCollection(CollectionConverter.fromSoapUI(text));
      } else {
        const json = JSON.parse(text);
        if (selectedImportFormat === 'postman' || json.info?.schema?.includes('postman')) {
          importCollection(CollectionConverter.fromPostman(json));
        } else {
          importCollection(CollectionConverter.fromInsomnia(json));
        }
      }
      setIsModalOpen(false);
    } catch (err) {
      alert('Import failed: Invalid format for ' + selectedImportFormat);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100%', borderRight: '1px solid var(--border)', zIndex: 50 }}>

      {/* ── Add Request Modal ─────────────────────────────────────── */}
      {addReqModal.open && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 3000, backdropFilter: 'blur(10px)', animation: 'dropdownIn 0.18s ease-out'
        }}
          onClick={(e) => { if (e.target === e.currentTarget) closeAddReqModal(); }}
        >
          <div style={{
            background: 'var(--surface-3)', border: '1px solid var(--border)',
            borderRadius: 14, width: 500, overflow: 'hidden',
            boxShadow: '0 32px 80px rgba(0,0,0,0.7)'
          }}>
            {/* Header */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '18px 24px 16px', borderBottom: '1px solid var(--border)',
              background: 'var(--surface-2)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 8,
                  background: 'rgba(168,85,247,0.12)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)'
                }}>
                  <Send size={18} />
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--on-surface-strong)' }}>Add Request</div>
                  <div style={{ fontSize: 11, color: 'var(--on-surface-variant)', marginTop: 1 }}>Choose a method and name your request</div>
                </div>
              </div>
              <button
                onClick={closeAddReqModal}
                style={{ background: 'none', border: 'none', color: 'var(--on-surface-variant)', cursor: 'pointer', padding: 4, borderRadius: 6, display: 'flex' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '24px 24px 20px' }}>
              {/* Method Selection */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--on-surface-variant)', marginBottom: 10, opacity: 0.6 }}>HTTP METHOD</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {HTTP_METHODS.map(({ method, color, bg }) => {
                    const isActive = addReqModal.method === method;
                    return (
                      <button
                        key={method}
                        onClick={() => setAddReqModal(s => ({ ...s, method }))}
                        style={{
                          padding: '5px 12px',
                          borderRadius: 6,
                          border: `1.5px solid ${isActive ? color : 'var(--border)'}`,
                          background: isActive ? bg : 'var(--surface-2)',
                          color: isActive ? color : 'var(--on-surface-variant)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: 11,
                          fontWeight: 800,
                          cursor: 'pointer',
                          letterSpacing: '0.04em',
                          transition: 'all 0.15s',
                          boxShadow: isActive ? `0 0 0 3px ${bg}` : 'none',
                          transform: isActive ? 'translateY(-1px)' : 'none',
                        }}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Request Name */}
              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--on-surface-variant)', marginBottom: 8, opacity: 0.6 }}>REQUEST NAME</label>
                <input
                  autoFocus
                  className="url-input"
                  value={addReqModal.name}
                  onChange={e => setAddReqModal(s => ({ ...s, name: e.target.value }))}
                  onKeyDown={e => { if (e.key === 'Enter') submitAddReq(); if (e.key === 'Escape') closeAddReqModal(); }}
                  placeholder="e.g. Get User Profile"
                  style={{ width: '100%', height: 40, fontSize: 14, fontFamily: 'var(--font-ui)' }}
                />
              </div>

              {/* Preview */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 14px', borderRadius: 8,
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                marginBottom: 20
              }}>
                {(() => {
                  const m = HTTP_METHODS.find(h => h.method === addReqModal.method);
                  return (
                    <>
                      <span className={`method-badge badge-${addReqModal.method}`} style={{ fontSize: 9 }}>{addReqModal.method}</span>
                      <span style={{ fontSize: 12, color: 'var(--on-surface-variant)', fontStyle: 'italic' }}>{addReqModal.name.trim() || 'New Request'}</span>
                    </>
                  );
                })()}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  onClick={closeAddReqModal}
                  className="mode-icon-btn"
                  style={{ padding: '8px 20px', fontSize: 12 }}
                >
                  Cancel
                </button>
                <button
                  onClick={submitAddReq}
                  style={{
                    background: 'var(--primary)', color: '#000', border: 'none',
                    padding: '9px 24px', borderRadius: 6, fontWeight: 700,
                    fontSize: 12, cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(168,85,247,0.35)',
                    display: 'flex', alignItems: 'center', gap: 8,
                    transition: 'all 0.2s',
                  }}
                  onMouseOver={e => (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'}
                  onMouseOut={e => (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'}
                >
                  <Plus size={14} />
                  Create Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Unified Import/Create Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
          backdropFilter: 'blur(8px)',
          animation: 'dropdownIn 0.2s ease-out'
        }}>
          <div style={{
            background: 'var(--surface-3)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            width: 480,
            overflow: 'hidden',
            boxShadow: '0 25px 70px rgba(0,0,0,0.6)'
          }}>
            {/* Modal Header/Tabs */}
            <div style={{ display: 'flex', background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
              <button 
                onClick={() => setModalTab('create')}
                style={{ 
                  flex: 1, padding: '16px', border: 'none', background: modalTab === 'create' ? 'transparent' : 'rgba(255,255,255,0.02)',
                  color: modalTab === 'create' ? 'var(--primary)' : 'var(--on-surface-variant)',
                  fontWeight: 700, cursor: 'pointer', fontSize: 12, letterSpacing: '0.05em',
                  borderBottom: modalTab === 'create' ? '2px solid var(--primary)' : 'none'
                }}
              >
                CREATE NATIVE
              </button>
              <button 
                onClick={() => setModalTab('import')}
                style={{ 
                  flex: 1, padding: '16px', border: 'none', background: modalTab === 'import' ? 'transparent' : 'rgba(255,255,255,0.02)',
                  color: modalTab === 'import' ? 'var(--primary)' : 'var(--on-surface-variant)',
                  fontWeight: 700, cursor: 'pointer', fontSize: 12, letterSpacing: '0.05em',
                  borderBottom: modalTab === 'import' ? '2px solid var(--primary)' : 'none'
                }}
              >
                IMPORT EXTERNAL
              </button>
            </div>

            <div style={{ padding: 32 }}>
              {modalTab === 'create' ? (
                <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 8, background: 'rgba(168, 85, 247, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                      <FolderPlus size={24} />
                    </div>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--on-surface-strong)' }}>New Collection</div>
                      <div style={{ fontSize: 12, opacity: 0.5 }}>Create a native .anu collection</div>
                    </div>
                  </div>

                  <div style={{ marginBottom: 24 }}>
                    <label style={{ display: 'block', fontSize: 10, fontWeight: 700, opacity: 0.5, marginBottom: 10, letterSpacing: '0.1em' }}>COLLECTION NAME</label>
                    <input
                      autoFocus
                      className="url-input"
                      value={newCollName}
                      onChange={e => setNewCollName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleCreateCollection()}
                      placeholder="e.g. My Production API"
                      style={{ width: '100%', height: 40, fontSize: 14 }}
                    />
                  </div>
                </div>
              ) : (
                <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, opacity: 0.5, marginBottom: 16, letterSpacing: '0.1em' }}>SELECT FORMAT</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 24 }}>
                    {[
                      { id: 'anu', name: 'Anu', icon: 'A' },
                      { id: 'postman', name: 'Postman', icon: 'P' },
                      { id: 'bruno', name: 'Bruno', icon: 'B' },
                      { id: 'insomnia', name: 'Insomnia', icon: 'I' },
                      { id: 'soapui', name: 'SoapUI', icon: 'S' }
                    ].map(f => (
                      <div 
                        key={f.id}
                        onClick={() => setSelectedImportFormat(f.id as any)}
                        style={{
                          padding: '16px',
                          borderRadius: 8,
                          border: '1px solid',
                          borderColor: selectedImportFormat === f.id ? 'var(--primary)' : 'var(--border)',
                          background: selectedImportFormat === f.id ? 'rgba(168, 85, 247, 0.05)' : 'var(--surface-2)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          transition: 'all 0.2s'
                        }}
                      >
                        <div style={{ 
                          width: 28, height: 28, borderRadius: 6, 
                          background: selectedImportFormat === f.id ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                          color: selectedImportFormat === f.id ? '#000' : '#fff',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12
                        }}>
                          {f.icon}
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: selectedImportFormat === f.id ? '#fff' : 'var(--on-surface-variant)' }}>{f.name}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ 
                    border: '2px dashed var(--border)', 
                    borderRadius: 8, 
                    padding: '32px 16px', 
                    textAlign: 'center',
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'border-color 0.2s'
                  }}
                  onMouseOver={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                  onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
                  >
                    <input 
                      type="file" 
                      onChange={handleImport}
                      style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} 
                    />
                    <div style={{ color: 'var(--primary)', marginBottom: 8 }}><Plus size={24} style={{ margin: '0 auto' }} /></div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>Click to upload {selectedImportFormat} file</div>
                    <div style={{ fontSize: 11, opacity: 0.4, marginTop: 4 }}>Supports .json, .bru, .xml</div>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
                <button 
                  className="mode-icon-btn" 
                  onClick={() => { setIsModalOpen(false); setNewCollName(''); }}
                  style={{ padding: '8px 20px', borderRadius: 4, fontSize: 12 }}
                >
                  Cancel
                </button>
                {modalTab === 'create' && (
                  <button 
                    onClick={handleCreateCollection}
                    disabled={!newCollName.trim()}
                    style={{ 
                      background: 'var(--primary)', 
                      color: '#000', 
                      border: 'none', 
                      padding: '8px 24px', 
                      borderRadius: 4, 
                      fontWeight: 700, 
                      fontSize: 12,
                      cursor: newCollName.trim() ? 'pointer' : 'not-allowed',
                      opacity: newCollName.trim() ? 1 : 0.5
                    }}
                  >
                    Create Collection
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}


      {/* Request Rename Modal */}
      {renameRequestTarget && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 2000, backdropFilter: 'blur(8px)', animation: 'dropdownIn 0.2s ease-out'
        }}>
          <div style={{ background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: 12, width: 420, overflow: 'hidden', boxShadow: '0 25px 70px rgba(0,0,0,0.6)' }}>
            <div style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
                <div style={{ width: 42, height: 42, borderRadius: 8, background: 'rgba(168, 85, 247, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', flexShrink: 0 }}>
                  <Edit2 size={20} />
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--on-surface-strong)', marginBottom: 4 }}>Rename Request</div>
                  <div style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>Update the request name in this collection.</div>
                </div>
              </div>

              <label style={{ display: 'block', fontSize: 10, fontWeight: 700, opacity: 0.5, marginBottom: 10, letterSpacing: '0.1em' }}>REQUEST NAME</label>
              <input
                autoFocus
                className="url-input"
                value={renameRequestName}
                onChange={e => setRenameRequestName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') submitRequestRename();
                  if (e.key === 'Escape') closeRequestRenameModal();
                }}
                style={{ width: '100%', height: 40, fontSize: 14, marginBottom: 24 }}
              />

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button 
                  onClick={closeRequestRenameModal} 
                  style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--on-surface-strong)', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                >
                  Cancel
                </button>
                <button 
                  onClick={submitRequestRename}
                  disabled={!renameRequestName.trim()}
                  style={{ padding: '8px 18px', background: 'var(--primary)', border: 'none', color: '#000', borderRadius: 4, cursor: renameRequestName.trim() ? 'pointer' : 'not-allowed', fontSize: 12, fontWeight: 700, opacity: renameRequestName.trim() ? 1 : 0.5 }}
                >
                  Rename
                </button>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* Unified Delete Confirmation Modal */}
      {deleteTarget && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 2000, backdropFilter: 'blur(8px)', animation: 'dropdownIn 0.2s ease-out'
        }}>
          <div style={{ background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: 12, width: 420, overflow: 'hidden', boxShadow: '0 25px 70px rgba(0,0,0,0.6)' }}>
            <div style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 8, background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444', flexShrink: 0 }}>
                  <Trash2 size={24} />
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--on-surface-strong)', marginBottom: 4 }}>Delete {deleteTarget.type === 'collection' ? 'Collection' : 'Request'}</div>
                  <div style={{ fontSize: 12, color: 'var(--on-surface-variant)', lineHeight: 1.5 }}>Are you sure you want to delete <span style={{ color: 'var(--on-surface-strong)', fontWeight: 600 }}>"{deleteTarget.name}"</span>? This action cannot be undone.</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 32 }}>
                <button 
                  onClick={() => setDeleteTarget(null)} 
                  style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--on-surface-strong)', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    if (deleteTarget.type === 'collection') {
                      deleteCollection(deleteTarget.id);
                    } else if (deleteTarget.type === 'request' && deleteTarget.parentId) {
                      deleteRequest(deleteTarget.parentId, deleteTarget.id);
                    } else if (deleteTarget.type === 'folder' && deleteTarget.parentId) {
                      deleteFolder(deleteTarget.parentId, deleteTarget.id);
                    }
                    setDeleteTarget(null);
                  }} 
                  style={{ padding: '8px 16px', background: '#ef4444', border: 'none', color: 'var(--on-surface-strong)', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TREE AREA */}
      <aside
        style={{
          width: sidebarWidth,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--surface-1)',
          borderRight: '1px solid var(--border)'
        }}
      >
        <div style={{ padding: '10px 10px 6px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--on-surface)', letterSpacing: '-0.01em' }}>Collections</span>
            <div style={{ display: 'flex', gap: 8, color: 'var(--on-surface-variant)' }}>
              <div title="New Collection" style={{ display: 'flex', alignItems: 'center' }}>
                <Plus size={18} className="mode-icon" onClick={() => { setIsModalOpen(true); setModalTab('create'); }} />
              </div>
              <div title="Open Local Folder" style={{ display: 'flex', alignItems: 'center' }}>
                <FolderOpen size={18} className="mode-icon" onClick={openCollection} />
              </div>
            </div>
          </div>

          {/* Inline Filter */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={12} style={{ position: 'absolute', left: 8, color: 'var(--on-surface-variant)' }} />
            <input 
              className="url-input" 
              placeholder="Filter..." 
              style={{ paddingLeft: 28, height: 30, fontSize: 12, background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 6 }}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div 
          className="sidebar-scroll-container" 
          style={{ flex: 1, overflowY: 'auto' }} 
          onScroll={() => setMenuState(null)}
        >
          {collections.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', opacity: 0.3, fontSize: 11 }}>
               No collections yet. Click <FolderPlus size={10} style={{ display: 'inline' }} /> to open a directory.
            </div>
          ) : (collections
            .filter(coll => {
              const query = searchQuery.trim().toLowerCase();
              return !query || coll.name.toLowerCase().includes(query) || coll.requests.some(req => req.name.toLowerCase().includes(query));
            })
            .map(coll => (
              <div 
                key={coll.id} style={{ position: 'relative' }} className="collection-item-group"
              >
                {/* ── Collection row ── */}
                <div 
                  className={`tree-item ${expandedCollections.has(coll.id) ? 'active' : ''}`}
                  onClick={() => {
                    if (menuState?.id === coll.id) { setMenuState(null); return; }
                    setMenuState(null);
                    viewCollection(coll.id);
                    if (!expandedCollections.has(coll.id)) toggleCollection(coll.id);
                  }}
                  style={{
                    height: 32, fontSize: 12.5, gap: 7, fontWeight: 600, paddingRight: 8, paddingLeft: 6,
                    ...(activeCollectionId === coll.id && activeView === 'collection'
                      ? { background: 'rgba(168,85,247,0.10)', color: 'var(--on-surface-strong)', boxShadow: 'inset 2px 0 var(--primary)' }
                      : {}),
                    ...(menuState?.id === coll.id ? { background: 'rgba(168,85,247,0.08)', color: 'var(--on-surface-strong)' } : {}),
                  }}
                >
                  {/* Chevron — only toggles expand/collapse */}
                  <div
                    onClick={e => { e.stopPropagation(); toggleCollection(coll.id); }}
                    style={{ width: 14, display: 'flex', justifyContent: 'center', flexShrink: 0 }}
                  >
                    {expandedCollections.has(coll.id) ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </div>

                  <FolderOpen size={15} style={{ color: 'var(--on-surface-variant)', opacity: 0.95, flexShrink: 0 }} />

                  {editingCollectionId === coll.id ? (
                    <input
                      autoFocus
                      className="rename-input"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      onBlur={() => {
                        const trimmed = editName.trim();
                        if (trimmed && trimmed !== coll.name) updateCollection(coll.id, { name: trimmed });
                        setEditingCollectionId(null);
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          const trimmed = editName.trim();
                          if (trimmed && trimmed !== coll.name) updateCollection(coll.id, { name: trimmed });
                          setEditingCollectionId(null);
                        }
                        if (e.key === 'Escape') setEditingCollectionId(null);
                      }}
                      onClick={e => e.stopPropagation()}
                      style={{ flex: 1, background: 'var(--surface-2)', border: '1px solid var(--primary)', borderRadius: 4, height: 24, padding: '0 4px', fontSize: 13, color: 'var(--on-surface-strong)' }}
                    />
                  ) : (
                    <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{coll.name}</span>
                  )}

                  {/* 3-dots context menu trigger */}
                  {!editingCollectionId && (
                    <div className={`hover-actions ${menuState?.id === coll.id ? 'force-show' : ''}`} style={{ position: 'relative' }}>
                      <div
                        className="dots-menu-trigger"
                        onClick={e => {
                          e.stopPropagation();
                          const rect = e.currentTarget.getBoundingClientRect();
                          setMenuState(menuState?.id === coll.id ? null : { type: 'collection', id: coll.id, coll, x: rect.right, y: rect.top });
                        }}
                      >
                        <MoreVertical size={16} className="action-icon" />
                      </div>
                    </div>
                  )}
                </div>

              
              {expandedCollections.has(coll.id) && (
                <div style={{ paddingLeft: 14 }}>
                  {/* Render sub-folders */}
                  {(coll.folders || []).map(folder => renderFolder(folder, coll))}
                  {/* Root-level requests (not in any folder) */}
                  {coll.requests.filter(req => !req.folderId).map(req => (
                    <div 
                      key={req.id} 
                      className="tree-item"
                      onClick={() => openRequestInTab(req)}
                      style={{ fontSize: 12, paddingLeft: 10, gap: 8, height: 30 }}
                    >
                      <span className={`sidebar-method badge-${req.method}`}>{req.method}</span>
                      
                      <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{req.name}</span>

                      <div className={`hover-actions ${menuState?.id === req.id ? 'force-show' : ''}`} style={{ position: 'relative' }}>
                        <div
                          className="dots-menu-trigger"
                          onClick={(e) => {
                            e.stopPropagation();
                            const rect = e.currentTarget.getBoundingClientRect();
                            setMenuState(menuState?.id === req.id ? null : { type: 'request', id: req.id, req, collectionId: coll.id, x: rect.right, y: rect.top });
                          }}
                        >
                          <MoreVertical size={14} className="action-icon" />
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Empty state — shown when collection has no folders and no requests */}
                  {(coll.folders || []).length === 0 && coll.requests.filter(r => !r.folderId).length === 0 && (
                    <div
                      onClick={() => openAddReqModal({ kind: 'collection', collectionId: coll.id })}
                      style={{
                        padding: '6px 8px', fontSize: 11, color: 'var(--on-surface-variant)',
                        opacity: 0.5, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                        borderRadius: 4, transition: 'opacity 0.15s',
                      }}
                      onMouseOver={e => (e.currentTarget as HTMLDivElement).style.opacity = '1'}
                      onMouseOut={e => (e.currentTarget as HTMLDivElement).style.opacity = '0.5'}
                    >
                      <Plus size={11} />
                      Add a request
                    </div>
                  )}
                </div>
              )}

            </div>
          )))}
        </div>
      </aside>

      {/* Context Menu */}
      {menuState && (
        <div 
          ref={menuRef}
          className="sidebar-context-menu"
          style={{ 
            display: 'block', 
            position: 'fixed', 
            left: menuState.x + 4,
            top: menuState.y,
            zIndex: 9999,
            minWidth: 160,
          }}
          onClick={e => e.stopPropagation()}
          onMouseDown={e => e.stopPropagation()}
          onMouseEnter={() => clearTimeout(hoverTimeout.current)}
          onMouseLeave={() => { hoverTimeout.current = setTimeout(() => setMenuState(null), 200) }}
        >
          {/* Active item indicator strip */}
          <div style={{ padding: '6px 12px 4px', fontSize: 10, fontWeight: 700, opacity: 0.4, letterSpacing: '0.08em', borderBottom: '1px solid var(--border)', marginBottom: 2 }}>
            {menuState.coll ? menuState.coll.name : menuState.folder ? menuState.folder.name : menuState.req?.name ?? ''}
          </div>
          {menuState.type === 'collection' && menuState.coll && (
            <>
              <div className="context-menu-item" onClick={(e) => { e.stopPropagation(); openAddReqModal({ kind: 'collection', collectionId: menuState.coll!.id }); }}>
                <FilePlus size={14} style={{ marginRight: 8 }} /> New Request
              </div>
              <div className="context-menu-item" onClick={(e) => { e.stopPropagation(); addFolder(menuState.coll!.id, 'New Folder'); setExpandedCollections(prev => new Set([...prev, menuState.coll!.id])); setMenuState(null); }}>
                <FolderPlus size={14} style={{ marginRight: 8 }} /> New Folder
              </div>
              <div className="context-menu-item" onClick={(e) => { e.stopPropagation(); setEditingCollectionId(menuState.coll!.id); setEditName(menuState.coll!.name); setMenuState(null); }}>
                <Edit2 size={14} style={{ marginRight: 8 }} /> Rename
              </div>
              <div className="context-menu-item" onClick={(e) => { e.stopPropagation(); handleDuplicateCollection(menuState.coll!); setMenuState(null); }}>
                <Copy size={14} style={{ marginRight: 8 }} /> Duplicate
              </div>
              <div className="context-menu-item" onClick={(e) => { e.stopPropagation(); handleExportCollection(menuState.coll!); setMenuState(null); }}>
                <Download size={14} style={{ marginRight: 8 }} /> Export
              </div>
              <div className="context-menu-item" style={{ color: '#ef4444' }} onClick={(e) => { e.stopPropagation(); setDeleteTarget({ type: 'collection', id: menuState.coll!.id, name: menuState.coll!.name }); setMenuState(null); }}>
                <Trash2 size={14} style={{ marginRight: 8 }} /> Delete
              </div>
            </>
          )}

          {/* Folder context menu — fires when menuState has a folder but no coll */}
          {menuState.type === 'collection' && !menuState.coll && menuState.folder && menuState.collectionId && (
            <>
              <div className="context-menu-item" onClick={(e) => { e.stopPropagation(); openAddReqModal({ kind: 'folder', collectionId: menuState.collectionId!, folderId: menuState.folder!.id }); }}>
                <FilePlus size={13} style={{ marginRight: 8 }} /> New Request
              </div>
              <div className="context-menu-item" onClick={(e) => { e.stopPropagation(); addFolder(menuState.collectionId!, 'New Folder', menuState.folder!.id); toggleCollection(menuState.folder!.id); setMenuState(null); }}>
                <FolderPlus size={13} style={{ marginRight: 8 }} /> New Sub-Folder
              </div>
              <div className="context-menu-item" onClick={(e) => { e.stopPropagation(); setEditingFolderId(menuState.folder!.id); setEditFolderName(menuState.folder!.name); setMenuState(null); }}>
                <Edit2 size={13} style={{ marginRight: 8 }} /> Rename
              </div>
              <div className="context-menu-item" style={{ color: '#ef4444' }} onClick={(e) => { e.stopPropagation(); setDeleteTarget({ type: 'folder', id: menuState.folder!.id, parentId: menuState.collectionId!, name: menuState.folder!.name }); setMenuState(null); }}>
                <Trash2 size={13} style={{ marginRight: 8 }} /> Delete
              </div>
            </>
          )}

          {menuState.type === 'request' && menuState.req && menuState.collectionId && (
            <>
              <div className="context-menu-item" onClick={(e) => { e.stopPropagation(); handleDuplicateRequest(menuState.collectionId!, menuState.req!); setMenuState(null); }}>
                <Copy size={12} style={{ marginRight: 8 }} /> Duplicate
              </div>
              <div className="context-menu-item" onClick={(e) => { e.stopPropagation(); openRequestRenameModal(menuState.collectionId!, menuState.req!); }}>
                <Edit2 size={12} style={{ marginRight: 8 }} /> Rename
              </div>
              <div className="context-menu-item" style={{ color: '#ef4444' }} onClick={(e) => { e.stopPropagation(); setDeleteTarget({ type: 'request', id: menuState.req!.id, parentId: menuState.collectionId!, name: menuState.req!.name }); setMenuState(null); }}>
                <Trash2 size={12} style={{ marginRight: 8 }} /> Delete
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
