import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutGrid, 
  Users, 
  Star, 
  History, 
  Settings, 
  Cloud, 
  Search, 
  HelpCircle, 
  Filter, 
  Download, 
  Plus, 
  MoreVertical, 
  Edit3, 
  Table, 
  Share2, 
  Calculator, 
  Sparkles,
  Eye,
  MessageSquare,
  Bell,
  Layers,
  ZoomIn,
  ZoomOut,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Bold,
  Italic,
  Underline,
  Type,
  PaintBucket,
  AlignCenter,
  AlignLeft,
  DollarSign,
  Percent,
  ExternalLink,
  PlusCircle,
  Delete,
  Trash2,
  X
} from 'lucide-react';
import { UniverEditor } from './components/UniverEditor';
import { ViewType, Sheet, Activity, SharedFile } from './constants';

// Helper to map icon names to components
const IconMap: Record<string, any> = {
  LayoutGrid,
  Users,
  Star,
  History,
  Settings,
  Cloud,
  Search,
  HelpCircle,
  Filter,
  Download,
  Plus,
  MoreVertical,
  Edit3,
  Table,
  Share2,
  Calculator,
  Sparkles,
  Eye,
  MessageSquare,
  Bell,
  Layers,
  ZoomIn,
  ZoomOut,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Bold,
  Italic,
  Underline,
  Type,
  PaintBucket,
  AlignCenter,
  AlignLeft,
  DollarSign,
  Percent,
  ExternalLink,
  PlusCircle,
  Delete,
  Trash2
};

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('all');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [sharedFiles, setSharedFiles] = useState<SharedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSheet, setActiveSheet] = useState<Sheet | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const sheetsRes = await fetch('/api/v1/sheets');
      const response = await sheetsRes.json();
      
      if (response.success && response.data && response.data.content) {
        const mappedSheets: Sheet[] = response.data.content.map((s: any) => ({
          id: s.id,
          title: s.title,
          owner: s.createdBy || 'Unknown',
          modifiedAt: s.updatedAt ? new Date(s.updatedAt).toLocaleDateString() : 'Recently',
          type: 'financial', // Defaulting for now
          tabs: s.sheetCount || 1,
          rows: '0', // Not provided by list DTO
          isStarred: false,
          category: 'GENERAL'
        }));
        setSheets(mappedSheets);
      }
      
      // Activities and Shared are not yet implemented in backend, keeping empty or mocks
      setActivities([]);
      setSharedFiles([]);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const createSheet = async () => {
    const title = prompt("Enter sheet title:", "New Spreadsheet");
    if (!title) return;

    try {
      const res = await fetch('/api/v1/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title,
          type: 'financial'
        })
      });
      if (res.ok) {
        fetchData(); // Refresh list
      }
    } catch (error) {
      console.error("Failed to create sheet:", error);
    }
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const { read, utils } = await import('xlsx');
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = read(bstr, { type: 'binary' });
        
        const sheetData = wb.SheetNames.map(sheetName => {
          const ws = wb.Sheets[sheetName];
          const jsonData = utils.sheet_to_json(ws, { header: 1 });
          
          const celldata: any[] = [];
          jsonData.forEach((row: any, r: number) => {
            row.forEach((val: any, c: number) => {
              if (val !== null && val !== undefined) {
                celldata.push({
                  r,
                  c,
                  v: {
                    v: val,
                    m: String(val)
                  }
                });
              }
            });
          });

          return {
            name: sheetName,
            celldata
          };
        });

        // Create a new sheet entry
        const res = await fetch('/api/v1/sheets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            title: file.name.replace(/\.[^/.]+$/, ""),
            type: 'financial'
          })
        });

        if (res.ok) {
          const response = await res.json();
          const newSheetId = response.data.id;
          // Save the spreadsheet data
          await fetch(`/api/v1/spreadsheet/${newSheetId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sheetData)
          });
          
          fetchData();
        }
      } catch (err) {
        console.error("Error importing excel:", err);
        alert("Failed to import Excel file.");
      }
    };
    reader.readAsBinaryString(file);
  };

  const toggleStar = async (e: React.MouseEvent, sheetId: string, currentState: boolean) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/v1/sheets/${sheetId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isStarred: !currentState })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Failed to toggle star:", error);
    }
  };

  const deleteSheet = async (e: React.MouseEvent, sheetId: string) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this sheet?")) return;
    try {
      const res = await fetch(`/api/v1/sheets/${sheetId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Failed to delete sheet:", error);
    }
  };

  const openEditor = (sheet: Sheet) => {
    setActiveSheet(sheet);
    setCurrentView('editor');
  };

  const renderSidebar = () => (
    <aside className={`${isSidebarCollapsed ? 'w-20' : 'w-64'} h-full z-40 flex flex-col ${currentView === 'editor' ? 'pt-4' : 'pt-20'} bg-[#1c1f2a] rounded-r-lg font-headline text-sm font-medium transition-all duration-300 relative`}>
      <button 
        onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        className="absolute -right-3 top-24 w-6 h-6 bg-violet-400 rounded-full flex items-center justify-center text-[#0b1c30] shadow-lg z-50 hover:scale-110 transition-transform"
      >
        {isSidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>
      
      <div className="px-6 mb-8">
        <div className={`transition-all duration-300 ${isSidebarCollapsed ? 'opacity-0 h-0 mb-0 overflow-hidden' : 'opacity-100 mb-4'}`}>
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Workspace</p>
        </div>
        
        <nav className={`flex flex-col transition-all duration-300 ${isSidebarCollapsed ? 'items-center gap-6 pt-2' : 'space-y-1'}`}>
          <button 
            onClick={() => setCurrentView('all')}
            className={`flex items-center transition-all duration-200 group ${isSidebarCollapsed ? 'justify-center' : 'w-full gap-3 py-3 px-4 rounded-lg'} ${currentView === 'all' ? 'bg-violet-400/10 text-violet-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
            title={isSidebarCollapsed ? "All Sheets" : ""}
          >
            <LayoutGrid size={isSidebarCollapsed ? 20 : 18} fill={currentView === 'all' ? 'currentColor' : 'none'} className="shrink-0" />
            {!isSidebarCollapsed && <span className="truncate">All Sheets</span>}
          </button>

          <button 
            onClick={() => setCurrentView('shared')}
            className={`flex items-center transition-all duration-200 group ${isSidebarCollapsed ? 'justify-center' : 'w-full gap-3 py-3 px-4 rounded-lg'} ${currentView === 'shared' ? 'bg-violet-400/10 text-violet-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
            title={isSidebarCollapsed ? "Shared" : ""}
          >
            <Users size={isSidebarCollapsed ? 20 : 18} fill={currentView === 'shared' ? 'currentColor' : 'none'} className="shrink-0" />
            {!isSidebarCollapsed && <span className="truncate">Shared</span>}
          </button>

          <button 
            onClick={() => setCurrentView('starred')}
            className={`flex items-center transition-all duration-200 group ${isSidebarCollapsed ? 'justify-center' : 'w-full gap-3 py-3 px-4 rounded-lg'} ${currentView === 'starred' ? 'bg-violet-400/10 text-violet-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
            title={isSidebarCollapsed ? "Starred" : ""}
          >
            <Star size={isSidebarCollapsed ? 20 : 18} fill={currentView === 'starred' ? 'currentColor' : 'none'} className="shrink-0" />
            {!isSidebarCollapsed && <span className="truncate">Starred</span>}
          </button>

          <button 
            onClick={() => setCurrentView('recent')}
            className={`flex items-center transition-all duration-200 group ${isSidebarCollapsed ? 'justify-center' : 'w-full gap-3 py-3 px-4 rounded-lg'} ${currentView === 'recent' ? 'bg-violet-400/10 text-violet-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
            title={isSidebarCollapsed ? "Recent" : ""}
          >
            <History size={isSidebarCollapsed ? 20 : 18} className="shrink-0" />
            {!isSidebarCollapsed && <span className="truncate">Recent</span>}
          </button>
        </nav>
      </div>

      <div className={`mt-auto px-6 pb-8 transition-all duration-300 ${isSidebarCollapsed ? 'items-center' : 'space-y-1'}`}>
        {!isSidebarCollapsed ? (
          <>
            <div className="flex items-center gap-3 text-slate-400 py-3 px-4 hover:bg-white/5 hover:text-white transition-all cursor-pointer rounded-lg">
              <Cloud size={18} className="shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between text-[10px] mb-1">
                  <span>Storage</span>
                  <span>85%</span>
                </div>
                <div className="h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[85%]"></div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-slate-400 py-3 px-4 hover:bg-white/5 hover:text-white transition-all cursor-pointer rounded-lg">
              <Settings size={18} className="shrink-0" />
              <span>Settings</span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-6">
            <Cloud size={20} className="text-slate-500 hover:text-white cursor-pointer" />
            <Settings size={20} className="text-slate-500 hover:text-white cursor-pointer" />
          </div>
        )}
      </div>
    </aside>
  );

  const renderTopBar = () => (
    <header className="fixed top-0 w-full z-50 flex justify-between items-center px-6 h-16 bg-[#0f131d]/70 backdrop-blur-xl bg-gradient-to-b from-white/5 to-transparent shadow-[0_8px_32px_0_rgba(0,0,0,0.3)]">
      <div className="flex items-center gap-8">
        <span className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-cyan-400 font-headline">AnuSheets</span>
        <div className="hidden md:flex items-center bg-white/5 rounded-lg px-3 py-1.5 gap-2 border border-outline-variant/15">
          <Search size={16} className="text-slate-400" />
          <input 
            className="bg-transparent border-none focus:ring-0 text-sm text-on-surface w-64 placeholder:text-slate-500" 
            placeholder="Search activities..." 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button className="p-2 rounded-full hover:bg-white/10 transition-colors text-slate-400 active:scale-95 transition-transform">
          <HelpCircle size={20} />
        </button>
        <button className="p-2 rounded-full hover:bg-white/10 transition-colors text-slate-400 active:scale-95 transition-transform">
          <Settings size={20} />
        </button>
        <div className="w-8 h-8 rounded-full overflow-hidden border border-primary/20">
          <img 
            alt="Account" 
            src="https://picsum.photos/seed/user/100/100"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </header>
  );

  const renderAllSheets = () => (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-4xl font-black font-headline tracking-tight text-on-surface mb-2">All Sheets</h1>
          <p className="text-on-surface-variant font-medium">Manage your financial models and data pipelines.</p>
        </div>
        <div className="flex gap-3">
          <label className="flex items-center gap-2 px-4 py-2 bg-surface-container-highest/50 rounded-lg text-sm font-bold border border-outline-variant/20 hover:bg-surface-container-highest transition-all cursor-pointer">
            <Download size={16} />
            Import Excel
            <input type="file" accept=".xlsx, .xls" className="hidden" onChange={handleImportExcel} />
          </label>
          <button className="flex items-center gap-2 px-4 py-2 bg-surface-container-highest/50 rounded-lg text-sm font-bold border border-outline-variant/20 hover:bg-surface-container-highest transition-all">
            <Filter size={16} />
            Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-surface-container-highest/50 rounded-lg text-sm font-bold border border-outline-variant/20 hover:bg-surface-container-highest transition-all">
            <History size={16} />
            Last Modified
          </button>
        </div>
      </div>
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sheets.map((sheet) => (
            <motion.div 
              key={sheet.id}
              whileHover={{ y: -4 }}
              onClick={() => openEditor(sheet)}
              className="group relative bg-surface-container-low rounded-xl overflow-hidden border border-outline-variant/10 hover:border-primary/40 transition-all duration-500 shadow-xl cursor-pointer"
            >
              <div className="h-40 w-full sheet-grid-bg relative p-4 flex items-center justify-center overflow-hidden bg-surface-container">
                <div className="w-full h-full opacity-40 grid grid-cols-6 gap-1">
                  <div className="bg-primary/20 rounded-sm"></div><div className="bg-primary/10 rounded-sm"></div><div className="bg-primary/5 rounded-sm"></div><div className="bg-primary/5 rounded-sm"></div><div className="bg-primary/5 rounded-sm"></div><div className="bg-primary/10 rounded-sm"></div>
                  <div className="bg-primary/10 rounded-sm"></div><div className="bg-cyan-accent/20 rounded-sm col-span-2"></div><div className="bg-primary/5 rounded-sm"></div><div className="bg-primary/5 rounded-sm"></div><div className="bg-primary/5 rounded-sm"></div>
                  <div className="bg-primary/5 rounded-sm"></div><div className="bg-primary/5 rounded-sm"></div><div className="bg-primary/5 rounded-sm"></div><div className="bg-cyan-accent/20 rounded-sm col-span-3"></div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low to-transparent"></div>
                <div className="absolute top-4 right-4 flex gap-2">
                  <button 
                    onClick={(e) => toggleStar(e, sheet.id, !!sheet.isStarred)}
                    className={`p-1.5 rounded-full bg-surface-container/80 backdrop-blur-sm transition-all ${sheet.isStarred ? 'text-yellow-400' : 'text-slate-400 hover:text-yellow-400'}`}
                  >
                    <Star size={16} fill={sheet.isStarred ? 'currentColor' : 'none'} />
                  </button>
                  <button 
                    onClick={(e) => deleteSheet(e, sheet.id)}
                    className="p-1.5 rounded-full bg-surface-container/80 backdrop-blur-sm text-slate-400 hover:text-red-400 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <ExternalLink className="absolute bottom-4 right-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" size={18} />
              </div>
              <div className="p-5">
                <h3 className="font-headline font-bold text-lg mb-4 text-on-surface">{sheet.title}</h3>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img 
                      alt="Owner" 
                      src={sheet.ownerAvatar || `https://ui-avatars.com/api/?name=${sheet.owner}&background=random`}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-full border border-outline-variant"
                    />
                    <span className="text-xs text-on-surface-variant font-medium">Modified {sheet.modifiedAt}</span>
                  </div>
                  <button className="text-on-surface-variant hover:text-primary transition-colors">
                    <MoreVertical size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
          <div 
            onClick={createSheet}
            className="group relative bg-surface-container-low/30 rounded-xl overflow-hidden border-2 border-dashed border-outline-variant/30 hover:border-primary/50 transition-all duration-500 flex flex-col items-center justify-center p-8 cursor-pointer"
          >
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Plus size={32} className="text-primary" />
            </div>
            <span className="font-headline font-bold text-on-surface-variant group-hover:text-primary transition-colors">Create from Template</span>
          </div>
        </div>
      )}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-4">
        <button 
          onClick={createSheet}
          className="group relative flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-violet-300 to-primary-container rounded-full text-on-primary-container font-black shadow-[0_4px_20px_0_rgba(208,188,255,0.4)] hover:shadow-[0_8px_32px_0_rgba(208,188,255,0.6)] active:scale-95 transition-all"
        >
          <Plus size={18} strokeWidth={3} />
          <span className="font-headline tracking-tight uppercase text-xs">New Sheet</span>
        </button>
      </div>
    </div>
  );

  const renderShared = () => (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black font-headline tracking-tight text-on-surface mb-2">Shared with Me</h1>
          <p className="text-on-surface-variant font-body">Manage collaborative workbooks and team assets.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="bg-surface-container-highest/50 backdrop-blur-md border border-outline-variant/20 px-4 py-2 rounded-lg text-sm font-label flex items-center gap-2 hover:bg-surface-container-highest transition-colors">
            <Filter size={16} />
            Filter
          </button>
          <button className="bg-gradient-to-r from-primary to-primary-container text-on-primary-container px-6 py-2 rounded-lg text-sm font-bold font-headline shadow-[0_0_20px_rgba(208,188,255,0.2)] hover:opacity-90 transition-opacity">
            New Workbook
          </button>
        </div>
      </header>
      <div className="grid grid-cols-12 gap-8">
        <section className="col-span-12 lg:col-span-4 space-y-6">
          <div className="bg-surface-container/70 backdrop-blur-xl p-6 rounded-xl border border-outline-variant/10 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
              <Sparkles size={96} className="text-cyan-accent" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-cyan-accent/10 flex items-center justify-center">
                  <Sparkles size={18} className="text-cyan-accent" />
                </div>
                <h3 className="font-headline font-bold text-lg text-on-surface">Smart Insights</h3>
              </div>
              <div className="space-y-4">
                <div className="bg-surface-container-low p-4 rounded-lg border-l-2 border-cyan-accent">
                  <p className="text-xs text-cyan-accent font-label mb-1 uppercase tracking-wider">Most Active</p>
                  <p className="text-sm font-medium text-on-surface">Q4 Financial Forecast</p>
                  <p className="text-xs text-on-surface-variant">12 edits by Sarah in the last hour</p>
                </div>
                <div className="bg-surface-container-low p-4 rounded-lg border-l-2 border-primary">
                  <p className="text-xs text-primary font-label mb-1 uppercase tracking-wider">Awaiting Review</p>
                  <p className="text-sm font-medium text-on-surface">Inventory Audit v2</p>
                  <p className="text-xs text-on-surface-variant">Shared by Michael yesterday</p>
                </div>
              </div>
              <button className="mt-6 w-full py-2 text-sm font-label text-cyan-accent hover:text-cyan-300 transition-colors flex items-center justify-center gap-2">
                View collaborative report
                <ExternalLink size={14} />
              </button>
            </div>
          </div>
          <div className="bg-surface-container-low/30 p-6 rounded-xl border border-outline-variant/10">
            <h4 className="font-headline font-bold text-sm text-slate-400 mb-4 flex items-center gap-2">
              <Users size={16} />
              Recent Collaborators
            </h4>
            <div className="flex -space-x-3">
              {[1, 2, 3].map(i => (
                <img 
                  key={i}
                  className="w-10 h-10 rounded-full border-2 border-surface-container object-cover" 
                  src={`https://picsum.photos/seed/collab${i}/100/100`}
                  referrerPolicy="no-referrer"
                  alt="Collaborator"
                />
              ))}
              <div className="w-10 h-10 rounded-full bg-surface-container-high border-2 border-surface-container flex items-center justify-center text-xs font-bold text-on-surface">+5</div>
            </div>
          </div>
        </section>
        <section className="col-span-12 lg:col-span-8">
          <div className="bg-surface-container/40 rounded-xl border border-outline-variant/5 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-high/50 border-b border-outline-variant/10">
                  <th className="px-6 py-4 font-headline text-xs font-bold uppercase tracking-widest text-slate-500">Workbook Title</th>
                  <th className="px-6 py-4 font-headline text-xs font-bold uppercase tracking-widest text-slate-500">Shared By</th>
                  <th className="px-6 py-4 font-headline text-xs font-bold uppercase tracking-widest text-slate-500">Date Shared</th>
                  <th className="px-6 py-4 font-headline text-xs font-bold uppercase tracking-widest text-slate-500">Access Level</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/5">
                {sharedFiles.map((file) => {
                  const Icon = IconMap[file.icon] || Table;
                  return (
                    <tr key={file.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg ${file.iconColor.replace('text-', 'bg-')}/10 flex items-center justify-center ${file.iconColor}`}>
                            <Icon size={20} />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-on-surface">{file.title}</p>
                            <p className="text-xs text-on-surface-variant">{file.department}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <img 
                            className="w-6 h-6 rounded-full object-cover" 
                            src={file.sharedByAvatar} 
                            referrerPolicy="no-referrer"
                            alt={file.sharedBy}
                          />
                          <span className="text-sm text-on-surface-variant">{file.sharedBy}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-sm text-on-surface-variant">{file.dateShared}</span>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${file.accessLevel === 'Editor' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-cyan-accent/10 text-cyan-accent border-cyan-accent/20'}`}>
                          {file.accessLevel}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <button className="text-slate-500 hover:text-white transition-colors">
                          <MoreVertical size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex items-center justify-between text-on-surface-variant text-sm font-label">
            <span>Showing {sharedFiles.length} of 24 collaborative sheets</span>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-surface-container-high rounded-lg hover:bg-surface-bright transition-colors">Previous</button>
              <button className="px-4 py-2 bg-surface-container-high rounded-lg hover:bg-surface-bright transition-colors">Next</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );

  const renderStarred = () => (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-end justify-between mb-10">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-on-surface font-headline mb-2">Starred Vault</h1>
          <p className="text-on-surface-variant font-body">Mission-critical neural datasets and synchronized workbooks.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-sm font-label rounded-lg transition-colors border border-outline-variant/20">
            <Filter size={18} />
            Filter
          </button>
          <button className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-primary to-primary-container text-on-primary-container font-bold font-label rounded-lg transition-transform active:scale-95 shadow-[0_4px_12px_rgba(208,188,255,0.2)]">
            <Plus size={18} />
            New Vault Entry
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 pb-20">
        {sheets.filter(s => s.isStarred).map((sheet) => (
          <motion.div 
            key={sheet.id}
            whileHover={{ y: -4 }}
            onClick={() => openEditor(sheet)}
            className="group relative flex flex-col bg-surface-container rounded-xl overflow-hidden border border-cyan-accent/20 hover:border-cyan-accent/50 transition-all duration-500 shadow-2xl cursor-pointer"
          >
            <div className="h-48 w-full bg-surface-container-lowest relative overflow-hidden">
              <img 
                className="w-full h-full object-cover opacity-60 grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" 
                src={sheet.previewImage}
                referrerPolicy="no-referrer"
                alt={sheet.title}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent"></div>
              <div className="absolute top-4 left-4 flex gap-2">
                {sheet.isUrgent && <span className="px-2 py-0.5 bg-red-500/80 text-white text-[10px] font-bold rounded uppercase tracking-tighter">URGENT</span>}
                {sheet.isConfidential && <span className="px-2 py-0.5 bg-tertiary-container/80 text-on-tertiary-container text-[10px] font-bold rounded uppercase tracking-tighter">CONFIDENTIAL</span>}
                {sheet.isLocked && <span className="px-2 py-0.5 bg-surface-container-highest/80 text-on-surface text-[10px] font-bold rounded uppercase tracking-tighter">LOCKED</span>}
                <span className="px-2 py-0.5 bg-surface-container-highest/80 text-on-surface text-[10px] font-bold rounded uppercase tracking-tighter">{sheet.category}</span>
              </div>
              <button 
                onClick={(e) => toggleStar(e, sheet.id, true)}
                className="absolute top-4 right-4 p-2 rounded-full bg-surface-container/80 backdrop-blur-sm text-yellow-400 shadow-lg"
              >
                <Star size={20} fill="currentColor" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold font-headline text-cyan-accent">{sheet.title}</h3>
                  <p className="text-xs text-on-surface-variant font-label">Modified {sheet.modifiedAt} by {sheet.owner}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant/10">
                  <p className="text-[10px] text-slate-500 uppercase font-label mb-1">Sheet Count</p>
                  <p className="text-lg font-bold font-headline">{sheet.tabs} <span className="text-[10px] text-primary">Tabs</span></p>
                </div>
                <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant/10">
                  <p className="text-[10px] text-slate-500 uppercase font-label mb-1">Total Rows</p>
                  <p className="text-lg font-bold font-headline">{sheet.rows} <span className="text-[10px] text-tertiary">Lines</span></p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        <button 
          onClick={() => setCurrentView('all')}
          className="flex flex-col items-center justify-center border-2 border-dashed border-outline-variant/30 rounded-xl bg-surface-container-low/50 hover:bg-surface-container-low hover:border-cyan-accent/50 transition-all group min-h-[360px]"
        >
          <div className="h-16 w-16 rounded-full bg-surface-container-highest flex items-center justify-center mb-4 group-hover:bg-cyan-accent/10 group-hover:text-cyan-accent transition-all">
            <PlusCircle size={32} />
          </div>
          <p className="font-bold font-headline text-on-surface">Add to Vault</p>
          <p className="text-sm text-slate-500 font-label">Select from workspace</p>
        </button>
      </div>
    </div>
  );

  const renderRecent = () => {
    // Get unique sheet IDs from activities to show "Recently Edited Sheets"
    const recentSheetIds = Array.from(new Set(activities.map(a => a.sheetId).filter(Boolean)));
    const recentSheets = sheets.filter(s => recentSheetIds.includes(s.id));

    return (
      <div className="p-8 max-w-5xl mx-auto pb-24">
        <header className="mb-12 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-extrabold font-headline tracking-tight text-on-surface mb-2">Recent Activity</h1>
            <p className="text-on-surface-variant font-label">Your chronological workflow and spreadsheet history</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container-high text-on-surface text-sm font-medium hover:bg-surface-container-highest transition-colors border border-outline-variant/10">
              <Filter size={16} />
              Filter
            </button>
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary-container text-sm font-bold hover:opacity-90 transition-opacity shadow-[0_4px_12px_rgba(208,188,255,0.2)]">
              <Download size={16} />
              Export Log
            </button>
          </div>
        </header>

        {/* Recently Edited Sheets Section */}
        <section className="mb-16">
          <div className="flex items-center gap-4 mb-6">
            <h3 className="text-sm font-black font-headline uppercase tracking-[0.2em] text-primary">Recently Edited Sheets</h3>
            <div className="h-px flex-1 bg-gradient-to-r from-primary/30 to-transparent"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentSheets.map((sheet) => (
              <motion.div
                key={sheet.id}
                whileHover={{ scale: 1.02 }}
                onClick={() => openEditor(sheet)}
                className="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl border border-outline-variant/10 hover:border-primary/40 transition-all cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary group-hover:bg-primary/10 transition-colors">
                  <Table size={24} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-on-surface truncate">{sheet.title}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-on-surface-variant font-label uppercase tracking-wider">
                    <span>{sheet.type}</span>
                    <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
                    <span>{sheet.modifiedAt}</span>
                  </div>
                </div>
                <ChevronDown size={16} className="text-slate-500 -rotate-90" />
              </motion.div>
            ))}
          </div>
        </section>

        <div className="space-y-12">
          {['Today', 'Yesterday', 'Earlier this week'].map((group) => {
            const groupActivities = activities.filter(a => a.group === group);
            if (groupActivities.length === 0 && group !== 'Earlier this week') return null;

            return (
              <section key={group}>
                <div className="flex items-center gap-4 mb-6">
                  <h3 className={`text-sm font-black font-headline uppercase tracking-[0.2em] ${group === 'Today' ? 'text-cyan-accent' : 'text-slate-500'}`}>{group}</h3>
                  <div className={`h-px flex-1 bg-gradient-to-r ${group === 'Today' ? 'from-cyan-accent/30' : 'from-slate-500/30'} to-transparent`}></div>
                </div>
                <div className="space-y-6 relative ml-2">
                  {groupActivities.map((activity) => {
                    const Icon = IconMap[activity.icon] || Edit3;
                    return (
                      <div key={activity.id} className="group flex gap-6 timeline-line relative">
                        <div className="mt-1 w-10 h-10 rounded-full bg-surface-container-highest border border-outline-variant/30 flex items-center justify-center z-10">
                          <Icon size={20} className={activity.iconColor} />
                        </div>
                        <div className="flex-1 glass-panel rounded-xl p-5 border border-outline-variant/10 hover:border-primary/40 transition-all group-hover:translate-x-1">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="text-lg font-bold font-headline text-on-surface">{activity.title}</h4>
                            <span className="text-xs font-label text-slate-500">{activity.duration}</span>
                          </div>
                          <p className="text-on-surface-variant text-sm mb-4">{activity.description}</p>
                          <div className="flex items-center gap-4 text-xs font-label text-cyan-accent/80">
                            <span className="flex items-center gap-1"><History size={12} /> {activity.time}</span>
                            <span className="flex items-center gap-1"><Layers size={12} /> {activity.category}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {group === 'Earlier this week' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 ml-2">
                      <div className="glass-panel rounded-2xl p-6 border border-outline-variant/10 hover:bg-surface-container-high transition-all cursor-pointer">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Calculator size={16} className="text-primary" />
                          </div>
                          <span className="text-xs font-bold font-headline text-primary uppercase">Formula Audit</span>
                        </div>
                        <h5 className="text-on-surface font-bold mb-1">Global Tax Rates 2024</h5>
                        <p className="text-sm text-on-surface-variant mb-4">Bulk updated VLOOKUP tables across 14 worksheets.</p>
                        <div className="flex justify-between items-center text-[10px] font-label text-slate-500">
                          <span>OCT 24, 2023</span>
                          <span>3h 40m spent</span>
                        </div>
                      </div>
                      <div className="glass-panel rounded-2xl p-6 border border-outline-variant/10 hover:bg-surface-container-high transition-all cursor-pointer">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-8 h-8 rounded-lg bg-tertiary/10 flex items-center justify-center">
                            <Sparkles size={16} className="text-tertiary" />
                          </div>
                          <span className="text-xs font-bold font-headline text-tertiary uppercase">Automated Task</span>
                        </div>
                        <h5 className="text-on-surface font-bold mb-1">Weekly CRM Export</h5>
                        <p className="text-sm text-on-surface-variant mb-4">Script executed: Cleared temporary cache and reformatted dates.</p>
                        <div className="flex justify-between items-center text-[10px] font-label text-slate-500">
                          <span>OCT 23, 2023</span>
                          <span>System Auto</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  };

  const renderEditor = () => (
    <div className="h-full w-full flex flex-col bg-[#1c1f2a]">
      <header className="h-14 flex items-center justify-between px-6 bg-[#1c1f2a] border-b border-white/5 shrink-0">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setCurrentView('all')}
            className="p-2 hover:bg-white/5 rounded-lg text-slate-400 transition-all"
          >
            <X size={20} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-accent/20 flex items-center justify-center text-cyan-accent">
              <Table size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white leading-none mb-1">{activeSheet?.title || 'Untitled Sheet'}</h2>
              <p className="text-[10px] text-slate-500 font-medium">Last edited 2m ago</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => {
              if (activeSheet) {
                // In a real app, we'd get the current data from the editor
                fetch(`/api/spreadsheet/${activeSheet.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) })
                  .then(() => alert('Saved!'))
                  .catch(console.error);
              }
            }}
            className="px-4 py-1.5 rounded-lg bg-cyan-accent/10 text-cyan-accent border border-cyan-accent/20 text-sm font-semibold hover:bg-cyan-accent/20 transition-all"
          >
            Save
          </button>
          <button 
            onClick={() => alert('Exporting...')}
            className="px-4 py-1.5 rounded-lg bg-cyan-accent text-[#0b1c30] text-sm font-bold hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all"
          >
            Export
          </button>
        </div>
      </header>
      <div className="flex-1 relative">
        {activeSheet && <UniverEditor sheetId={activeSheet.id} />}
      </div>
    </div>
  );

  return (
    <div className="h-screen bg-surface overflow-hidden flex flex-col">
      {currentView !== 'editor' && renderTopBar()}
      <div className="flex flex-1 overflow-hidden relative">
        {renderSidebar()}
        <main className="flex-1 h-full overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              className="h-full w-full"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className={`h-full w-full ${currentView !== 'editor' ? 'pt-16' : ''}`}>
                {currentView === 'all' && renderAllSheets()}
                {currentView === 'shared' && renderShared()}
                {currentView === 'starred' && renderStarred()}
                {currentView === 'recent' && renderRecent()}
                {currentView === 'editor' && renderEditor()}
              </div>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Floating Command Bar for non-editor views */}
      {currentView !== 'editor' && currentView !== 'all' && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
          <div className="flex items-center gap-2 p-2 bg-surface-container-highest/60 backdrop-blur-xl rounded-full border border-white/10 shadow-2xl">
            <button className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-white/10 text-on-surface transition-all">
              <Plus size={20} />
            </button>
            <div className="w-px h-6 bg-white/10 mx-1"></div>
            <button className="px-4 py-2 flex items-center gap-2 text-sm font-bold text-on-surface hover:bg-white/5 rounded-full transition-all">
              <Search size={16} />
              Jump to File
            </button>
            <button className="px-4 py-2 flex items-center gap-2 text-sm font-bold text-on-surface hover:bg-white/5 rounded-full transition-all">
              <Trash2 size={16} />
              Clear History
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
