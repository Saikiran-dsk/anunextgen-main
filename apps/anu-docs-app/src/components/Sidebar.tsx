import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ICONS, ViewType } from '../constants';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  onViewChange, 
  isCollapsed, 
  setIsCollapsed 
}) => {
  const navItems = [
    { id: 'all', label: 'All Documents', icon: ICONS.FileText },
    { id: 'shared', label: 'Shared', icon: ICONS.Share2 },
    { id: 'starred', label: 'Starred', icon: ICONS.Star },
    { id: 'recent', label: 'Recent', icon: ICONS.Clock },
  ];

  return (
    <motion.aside 
      initial={false}
      animate={{ width: isCollapsed ? 80 : 256 }}
      className="h-screen fixed left-0 top-0 bg-surface-container flex flex-col py-8 z-50 border-r border-white/5"
    >
      <div className="px-6 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="min-w-[32px] h-8 rounded-lg bg-gradient-to-br from-primary to-primary-container flex items-center justify-center shadow-lg">
            <ICONS.FileText className="w-5 h-5 text-on-primary-container fill-current" />
          </div>
          {!isCollapsed && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col"
            >
              <span className="text-primary font-bold text-xl font-headline tracking-tighter">AnuDocs</span>
              <span className="font-label text-[10px] uppercase tracking-widest text-outline">Command Space</span>
            </motion.div>
          )}
        </div>
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg hover:bg-surface-container-highest text-outline transition-colors"
        >
          {isCollapsed ? <ICONS.PanelLeftOpen size={18} /> : <ICONS.PanelLeftClose size={18} />}
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as ViewType)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group relative ${
                isActive 
                  ? 'bg-surface-container-high text-primary' 
                  : 'text-outline hover:bg-surface-container-high/50 hover:text-on-surface'
              }`}
            >
              {isActive && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute left-0 top-2 bottom-2 w-1 bg-primary rounded-r-full"
                />
              )}
              <item.icon className={`min-w-[20px] w-5 h-5 ${isActive ? 'fill-primary/20' : ''}`} />
              {!isCollapsed && (
                <span className="font-label text-xs uppercase tracking-widest font-semibold whitespace-nowrap">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-4 mt-auto space-y-1">
        <button className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-outline hover:bg-surface-container-high/50 hover:text-on-surface transition-all">
          <ICONS.Settings size={20} />
          {!isCollapsed && <span className="font-label text-xs uppercase tracking-widest font-semibold">Settings</span>}
        </button>
      </div>
    </motion.aside>
  );
};
