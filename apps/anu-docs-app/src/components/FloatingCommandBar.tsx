import React from 'react';
import { motion } from 'motion/react';
import { ICONS } from '../constants';

export const FloatingCommandBar: React.FC = () => {
  return (
    <motion.div 
      initial={{ y: 100, x: '-50%', opacity: 0 }}
      animate={{ y: 0, x: '-50%', opacity: 1 }}
      className="fixed bottom-8 left-1/2 z-50"
    >
      <div className="bg-surface-container-highest/60 backdrop-blur-xl px-4 py-2 rounded-full border border-white/5 flex items-center gap-2 shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
        <button className="p-2.5 text-on-surface-variant hover:text-primary transition-all active:scale-90" title="Grid View">
          <ICONS.LayoutGrid size={20} />
        </button>
        <button className="p-2.5 text-on-surface-variant hover:text-primary transition-all active:scale-90" title="Sort">
          <ICONS.ArrowUpDown size={20} />
        </button>
        <button className="p-2.5 text-on-surface-variant hover:text-primary transition-all active:scale-90" title="Filter">
          <ICONS.Filter size={20} />
        </button>
      </div>
    </motion.div>
  );
};
