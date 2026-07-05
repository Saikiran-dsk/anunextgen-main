import React from 'react';

const PM = () => {
  return (
    <div className="p-8">
      <h2 className="text-4xl font-black mb-8 bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-yellow-500 tracking-tight">
        Project Management
      </h2>
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-12 rounded-[2.5rem] flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 rounded-3xl bg-orange-500/10 flex items-center justify-center mb-6 animate-pulse">
          <svg className="text-orange-400" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
        </div>
        <h3 className="text-2xl font-bold mb-2">Feature Coming Soon</h3>
        <p className="text-gray-500 font-light max-w-md">
          Next-gen project tracking with automated workflows and predictive analytics.
        </p>
      </div>
    </div>
  );
};

export default PM;
