import React, { useEffect } from 'react';
import { useWhiteboardStore } from '../store';
import { BoardSummary } from '../types';
import { 
  Plus, 
  FileText, 
  Clock, 
  MoreVertical, 
  Trash2, 
  Edit3,
  Search,
  Layout
} from 'lucide-react';
import { ENDPOINTS } from '../../../../shared-endpoints';

const TENANT_ID = 'tenant-1';

export const Sidebar = () => {
  const { 
    boards, 
    setBoards, 
    activeBoardId, 
    setActiveBoard,
    setLoading,
    activeBoardName
  } = useWhiteboardStore();

  const fetchBoards = async () => {
    try {
      const res = await fetch(ENDPOINTS.BOARDS.WHITEBOARDS, {
        headers: { 'X-Tenant-ID': TENANT_ID }
      });
      const data = await res.json();
      setBoards(data);
    } catch (err) {
      console.error('Failed to fetch boards', err);
    }
  };

  useEffect(() => {
    fetchBoards();
  }, []);

  const createNewBoard = async () => {
    try {
      setLoading(true);
      const res = await fetch(ENDPOINTS.BOARDS.WHITEBOARDS, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-Tenant-ID': TENANT_ID 
        },
        body: JSON.stringify({ name: 'Untitled Board' })
      });
      const newBoard = await res.json();
      setActiveBoard(newBoard.id, newBoard.name, JSON.parse(newBoard.dataJson));
      fetchBoards();
    } catch (err) {
      console.error('Failed to create board', err);
    } finally {
      setLoading(false);
    }
  };

  const loadBoard = async (id: string, name: string) => {
    try {
      setLoading(true);
      const res = await fetch(`${ENDPOINTS.BOARDS.WHITEBOARDS}/${id}`, {
        headers: { 'X-Tenant-ID': TENANT_ID }
      });
      const board = await res.json();
      setActiveBoard(board.id, board.name, board.dataJson ? JSON.parse(board.dataJson) : null);
    } catch (err) {
      console.error('Failed to load board', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteBoard = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Delete this board?')) return;
    
    try {
      await fetch(`${ENDPOINTS.BOARDS.WHITEBOARDS}/${id}`, {
        method: 'DELETE',
        headers: { 'X-Tenant-ID': TENANT_ID }
      });
      useWhiteboardStore.getState().deleteBoard(id);
      fetchBoards();
    } catch (err) {
      console.error('Failed to delete board', err);
    }
  };

  return (
    <div className="w-72 border-r border-white/5 bg-[#0a0f1e]/80 backdrop-blur-3xl flex flex-col pt-8 px-4 h-full shrink-0">
      <div className="flex items-center justify-between mb-8 px-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center border border-indigo-500/20">
            <Layout size={18} className="text-indigo-400" />
          </div>
          <h2 className="font-bold tracking-tight text-white">AnuBoard</h2>
        </div>
        <button 
          onClick={createNewBoard}
          className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all group"
        >
          <Plus size={18} className="text-gray-400 group-hover:text-white" />
        </button>
      </div>

      <div className="relative mb-6">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input 
          type="text" 
          placeholder="Search boards..."
          className="w-full bg-white/5 border border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500/30 transition-all"
        />
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto pr-2 custom-scrollbar">
        {boards.length === 0 && (
          <div className="px-3 py-8 text-center bg-white/5 rounded-2xl border border-dashed border-white/5">
            <p className="text-[10px] text-gray-500 font-medium">No boards yet.</p>
          </div>
        )}

        {boards.map((board) => (
          <div
            key={board.id}
            onClick={() => loadBoard(board.id, board.name)}
            className={`w-full text-left px-4 py-3 rounded-2xl transition-all flex items-center justify-between group cursor-pointer border ${
              activeBoardId === board.id 
              ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' 
              : 'hover:bg-white/5 border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className={`p-1.5 rounded-lg ${activeBoardId === board.id ? 'bg-indigo-500/20' : 'bg-white/5'}`}>
                <FileText size={14} />
              </div>
              <div className="truncate">
                <p className={`text-xs font-bold truncate ${activeBoardId === board.id ? 'text-indigo-400' : 'text-gray-300'}`}>
                  {board.name}
                </p>
                <p className="text-[9px] text-gray-600 font-medium">
                  {new Date(board.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button 
              onClick={(e) => deleteBoard(board.id, e)}
              className="p-1.5 rounded-md hover:bg-red-500/20 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-auto border-t border-white/5 py-6 px-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 p-[1px]">
            <div className="w-full h-full rounded-[11px] bg-[#0a0f1e] flex items-center justify-center">
              <Layout size={18} className="text-white" />
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-white uppercase tracking-wider">Premium Plan</p>
            <p className="text-[10px] text-gray-500">Infinite Canvas Enabled</p>
          </div>
        </div>
      </div>
    </div>
  );
};
