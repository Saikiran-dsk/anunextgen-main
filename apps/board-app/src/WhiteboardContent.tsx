import React, { useState, useEffect, useCallback } from 'react';
import { Excalidraw, exportToBlob, serializeAsJSON } from '@excalidraw/excalidraw';
import { useWhiteboardStore } from './store';
import { cn } from './utils';
import { nanoid } from 'nanoid';
import { 
  Save, 
  Trash2, 
  Settings, 
  Download,
  Check,
  Edit3
} from 'lucide-react';
import { ENDPOINTS } from '../../../shared-endpoints';

const TENANT_ID = 'tenant-1';

const Whiteboard: React.FC = () => {
  const { 
    activeBoardId,
    activeBoardName,
    setActiveBoardName,
    excalidrawElements,
    appState,
    files,
    setExcalidrawState,
    isSaving,
    setSaving,
    boards,
    setBoards
  } = useWhiteboardStore();

  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(activeBoardName);
  const [excalidrawAPI, setExcalidrawAPI] = useState<any>(null);

  // Sync temp name when active board changes
  useEffect(() => {
    setTempName(activeBoardName);
  }, [activeBoardName]);

  // Handle board renaming
  const handleRename = async () => {
    if (!activeBoardId || !tempName.trim()) {
      setIsEditingName(false);
      return;
    }

    try {
      await fetch(`${ENDPOINTS.BOARDS.WHITEBOARDS}/${activeBoardId}/rename?newName=${encodeURIComponent(tempName)}`, {
        method: 'PUT',
        headers: { 'X-Tenant-ID': TENANT_ID }
      });
      setActiveBoardName(tempName);
      // Refresh boards list
      const res = await fetch(ENDPOINTS.BOARDS.WHITEBOARDS, { headers: { 'X-Tenant-ID': TENANT_ID } });
      const data = await res.json();
      setBoards(data);
    } catch (err) {
      console.error('Failed to rename board', err);
    } finally {
      setIsEditingName(false);
    }
  };

  // Auto-save logic
  useEffect(() => {
    if (!activeBoardId || !excalidrawAPI) return;

    const timer = setTimeout(async () => {
      setSaving(true);
      try {
        const elements = excalidrawAPI.getSceneElements();
        const appState = excalidrawAPI.getAppState();
        const files = excalidrawAPI.getFiles();

        await fetch(`${ENDPOINTS.BOARDS.WHITEBOARDS}/${activeBoardId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'X-Tenant-ID': TENANT_ID 
          },
          body: JSON.stringify({
            dataJson: JSON.stringify({ elements, appState, files })
          })
        });
      } catch (err) {
        console.error('Auto-save failed', err);
      } finally {
        setTimeout(() => setSaving(false), 1000);
      }
    }, 5000); // 5s debounce for Excalidraw saving

    return () => clearTimeout(timer);
  }, [excalidrawElements, appState, activeBoardId, excalidrawAPI]);

  const onChange = (elements: readonly any[], state: any, files: any) => {
    setExcalidrawState([...elements], state, files);
  };

  if (!activeBoardId) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#020617] text-gray-500">
        <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mb-6">
          <Edit3 size={32} className="text-gray-600" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">No Board Selected</h2>
        <p className="text-sm text-gray-400">Select a board from the sidebar or create a new one to start drawing.</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#020617] overflow-hidden flex flex-col">
      {/* Board Header */}
      <div className="z-20 px-8 py-4 bg-[#0a0f1e]/80 backdrop-blur-2xl border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4 min-w-[200px]">
          {isEditingName ? (
            <div className="flex items-center gap-2">
              <input 
                autoFocus
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                onBlur={handleRename}
                onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                className="bg-white/5 border border-indigo-500/30 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none w-48"
              />
            </div>
          ) : (
            <div className="flex items-center gap-3 group">
              <h1 
                onClick={() => setIsEditingName(true)}
                className="text-lg font-bold text-white cursor-pointer hover:text-indigo-400 transition-all truncate max-w-[200px]"
              >
                {activeBoardName}
              </h1>
              <button 
                onClick={() => setIsEditingName(true)}
                className="p-1.5 rounded-md hover:bg-white/5 text-gray-600 group-hover:opacity-100 opacity-0 transition-all"
              >
                <Edit3 size={14} />
              </button>
            </div>
          )}
        </div>

        {/* PROMINENT SAVE BUTTON */}
        <div className="flex-1 flex justify-center">
           <button 
            onClick={() => {
              if (excalidrawAPI) {
                const elements = excalidrawAPI.getSceneElements();
                const appState = excalidrawAPI.getAppState();
                const files = excalidrawAPI.getFiles();
                
                setSaving(true);
                fetch(`${API_BASE}/${activeBoardId}`, {
                  method: 'PUT',
                  headers: { 
                    'Content-Type': 'application/json',
                    'X-Tenant-ID': TENANT_ID 
                  },
                  body: JSON.stringify({
                    dataJson: JSON.stringify({ elements, appState, files })
                  })
                }).finally(() => {
                  setTimeout(() => setSaving(false), 800);
                });
              }
            }}
            className="flex items-center gap-3 px-8 py-2.5 bg-indigo-500 hover:bg-indigo-600 shadow-lg shadow-indigo-500/20 text-white rounded-2xl transition-all font-bold text-sm transform hover:scale-105 active:scale-95 group"
           >
             <Save size={18} className="group-hover:animate-bounce" />
             <span>Save Changes</span>
             {isSaving && (
                <div className="ml-2 w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
             )}
           </button>
        </div>

        <div className="flex items-center gap-4 min-w-[200px] justify-end">
           {isSaving ? (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 rounded-full border border-green-500/20">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest">Syncing</span>
              </div>
           ) : (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/5">
                <div className="w-1.5 h-1.5 rounded-full bg-gray-600" />
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Idle</span>
              </div>
           )}
           <button className="p-2 text-gray-400 hover:text-white transition-colors">
              <Download size={20} />
           </button>
           <button className="p-2 text-gray-400 hover:text-white transition-colors">
              <Settings size={20} />
           </button>
        </div>
      </div>

      {/* Excalidraw Canvas */}
      <div className="flex-1 relative">
        <Excalidraw 
          excalidrawAPI={(api) => setExcalidrawAPI(api)}
          initialData={{
            elements: excalidrawElements,
            appState: { ...appState, theme: 'dark', viewBackgroundColor: '#020617' },
            files: files
          }}
          onChange={onChange}
          theme="dark"
          UIOptions={{
            canvasActions: {
              loadScene: false,
              saveToActiveFile: false,
              export: { saveFileToDisk: true },
              toggleTheme: false,
            }
          }}
        />
      </div>
    </div>
  );
};

export default Whiteboard;
