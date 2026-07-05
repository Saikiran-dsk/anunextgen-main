import React from 'react';
import WhiteboardContent from './WhiteboardContent';
import { Sidebar } from './components/Sidebar';

const Board = () => {
  return (
    <div className="flex h-screen bg-[#020617] overflow-hidden">
      <Sidebar />
      <div className="flex-1 relative flex flex-col min-w-0 overflow-hidden">
        <div className="absolute top-8 left-8 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/20 backdrop-blur-xl">
              <svg className="text-indigo-400" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>
            </div>
            <div>
              <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500 tracking-tight leading-none">AnuBoard</h1>
              <span className="text-[10px] font-bold text-indigo-400/60 uppercase tracking-[0.2em]">NextGen Canvas</span>
            </div>
          </div>
        </div>
        
        <WhiteboardContent />
      </div>
    </div>
  );
};

export default Board;
