import React from 'react';
import { HardDrive, Clock, Star, Users, Trash2, Cloud } from 'lucide-react';

const Sidebar = () => {
  const menuItems = [
    { icon: <HardDrive size={20} />, label: 'My Drive', active: true },
    { icon: <Clock size={20} />, label: 'Recent' },
    { icon: <Star size={20} />, label: 'Favorites' },
    { icon: <Users size={20} />, label: 'Shared with me' },
    { icon: <Trash2 size={20} />, label: 'Trash' },
  ];

  return (
    <div className="w-64 bg-[#f8f9fa] border-r border-gray-200 flex flex-col pt-4 shrink-0">
      <div className="px-4 mb-8">
        <div className="flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <Cloud size={18} />
          </div>
          <span className="font-bold text-gray-800 tracking-tight">AnuDrive</span>
        </div>
      </div>

      <nav className="flex-1 px-2 space-y-1">
        {menuItems.map((item, i) => (
          <div
            key={i}
            className={`flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer transition-all ${
              item.active 
                ? 'bg-blue-50 text-blue-600 font-semibold shadow-sm' 
                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            {item.icon}
            <span className="text-sm tracking-tight">{item.label}</span>
          </div>
        ))}
      </nav>

      <div className="p-4 mt-auto">
        <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-end mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Storage</span>
            <span className="text-[10px] font-bold text-gray-700">75% used</span>
          </div>
          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden mb-3">
            <div className="h-full bg-blue-500 rounded-full w-3/4 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
          </div>
          <button className="w-full py-2 text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-blue-100">
            Get Storage
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
