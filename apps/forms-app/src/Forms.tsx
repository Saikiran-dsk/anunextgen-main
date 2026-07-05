import React from 'react';

const Forms = () => {
  return (
    <div className="p-8">
      <h2 className="text-4xl font-black mb-8 bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-teal-600 tracking-tight">
        AnuForms - Surveys & Polls
      </h2>
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-12 rounded-[2.5rem] flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 rounded-3xl bg-teal-500/10 flex items-center justify-center mb-6 animate-pulse">
          <svg className="text-teal-400" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
        </div>
        <h3 className="text-2xl font-bold mb-2">Drag-and-Drop Form Builder</h3>
        <p className="text-gray-500 font-light max-w-md">Coming Soon: Build surveys and internal polls with ease.</p>
      </div>
    </div>
  );
};

export default Forms;
