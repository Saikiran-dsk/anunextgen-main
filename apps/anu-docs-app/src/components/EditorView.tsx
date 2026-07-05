import React from 'react';
import { motion } from 'motion/react';
import { ICONS } from '../constants';

export const EditorView: React.FC = () => {
  return (
    <div className="flex-1 bg-secondary-fixed relative overflow-hidden flex flex-col items-center pt-24 pb-12 custom-scrollbar overflow-y-auto">
      {/* Toolbar HUD */}
      <motion.div 
        initial={{ y: -20, x: '-50%', opacity: 0 }}
        animate={{ y: 0, x: '-50%', opacity: 1 }}
        className="fixed top-20 left-1/2 z-30 px-6 py-2 bg-surface-container/80 backdrop-blur-xl rounded-full shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] flex items-center gap-4 border border-outline-variant/10"
      >
        <div className="flex items-center gap-1 border-r border-outline-variant/20 pr-3">
          <button className="p-1.5 rounded hover:bg-surface-container-highest text-primary transition-colors">
            <ICONS.Bold size={18} />
          </button>
          <button className="p-1.5 rounded hover:bg-surface-container-highest text-on-surface transition-colors">
            <ICONS.Italic size={18} />
          </button>
          <button className="p-1.5 rounded hover:bg-surface-container-highest text-on-surface transition-colors">
            <ICONS.Underline size={18} />
          </button>
        </div>
        <div className="flex items-center gap-2 border-r border-outline-variant/20 pr-3">
          <select className="bg-transparent text-sm font-headline font-semibold text-on-surface border-none focus:ring-0 cursor-pointer">
            <option>Inter</option>
            <option>Manrope</option>
            <option>Space Mono</option>
          </select>
          <div className="h-4 w-px bg-outline-variant/20"></div>
          <select className="bg-transparent text-sm font-headline font-semibold text-on-surface border-none focus:ring-0 cursor-pointer w-16">
            <option>11</option>
            <option>12</option>
            <option>14</option>
          </select>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-1.5 rounded hover:bg-surface-container-highest text-on-surface transition-colors">
            <ICONS.List size={18} />
          </button>
          <button className="p-1.5 rounded hover:bg-surface-container-highest text-on-surface transition-colors">
            <ICONS.AlignLeft size={18} />
          </button>
          <button className="p-1.5 rounded hover:bg-surface-container-highest text-on-surface transition-colors">
            <ICONS.AlignCenter size={18} />
          </button>
          <button className="p-1.5 rounded hover:bg-surface-container-highest text-on-surface transition-colors">
            <ICONS.Link2 size={18} />
          </button>
        </div>
      </motion.div>

      {/* Focus Sheet */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[816px] min-h-[1056px] bg-white shadow-[0_12px_48px_-12px_rgba(0,0,0,0.1)] p-16 flex flex-col gap-8 rounded-sm text-slate-800"
      >
        <header className="mb-4">
          <h1 className="font-sans text-4xl font-extrabold text-surface tracking-tight mb-2">Introduction to Celestial Architecture</h1>
          <p className="text-sm text-slate-400 font-medium">Last modified: Today at 2:45 PM</p>
        </header>
        
        <div className="font-sans text-[17px] leading-[1.8] space-y-6">
          <p>
            In the rapidly evolving landscape of digital creation, the tools we use must transcend mere utility. AnuDocs represents a paradigm shift in document processing, blending the high-performance requirements of modern engineering with the fluid intuition of creative expression. 
          </p>
          <p>
            The core philosophy of <b className="text-surface">Celestial Design</b> is rooted in the "No-Line" rule. By utilizing tonal shifts and elevation rather than traditional borders, we create an interface that feels infinite and uncluttered. This focus-first approach ensures that the user's attention remains on the content—the soul of the document.
          </p>
          
          <h2 className="text-2xl font-bold text-surface pt-4">I. The Foundation of Fluidity</h2>
          <p>
            Traditional word processors often feel like digital replicas of paper typewriters. AnuDocs breaks this mold by introducing real-time glassmorphism HUDs that orbit the focus area. This allows for a dynamic workspace that adapts to the task at hand without ever obscuring the primary objective.
          </p>
          
          <ul className="list-disc list-inside space-y-3 pl-4 text-slate-700">
            <li>Asymmetric layouts for editorial balance.</li>
            <li>Tonal depth instead of hard-edged shadows.</li>
            <li>Context-aware command bars that float where you need them.</li>
          </ul>
        </div>
      </motion.div>

      {/* Editor Footer */}
      <footer className="fixed bottom-0 left-0 w-full h-8 z-50 flex justify-between items-center px-8 bg-surface/80 backdrop-blur-md border-t border-primary/15">
        <div className="flex items-center gap-6">
          <div className="text-primary flex items-center gap-2 font-label text-[11px] uppercase tracking-widest">
            <ICONS.BookOpen size={14} />
            Page 1 of 1
          </div>
          <div className="text-outline flex items-center gap-2 font-label text-[11px] uppercase tracking-widest hover:text-primary transition-colors cursor-pointer">
            <ICONS.List size={14} />
            156 Words
          </div>
        </div>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-4 text-outline font-label text-[11px] uppercase tracking-widest">
            <ICONS.ChevronLeft size={14} className="cursor-pointer hover:text-primary" />
            <div className="w-32 h-1 bg-surface-container-highest rounded-full overflow-hidden relative">
              <div className="absolute top-0 left-0 h-full w-[60%] bg-primary"></div>
            </div>
            <ICONS.ChevronRight size={14} className="cursor-pointer hover:text-primary" />
            <span className="w-12 text-center text-primary">100%</span>
          </div>
          <div className="h-4 w-px bg-outline-variant/20"></div>
          <div className="text-primary flex items-center gap-2 font-label text-[11px] uppercase tracking-widest">
            <ICONS.CheckCircle2 size={14} className="fill-primary/20" />
            Ready
          </div>
        </div>
      </footer>
    </div>
  );
};
