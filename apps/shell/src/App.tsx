import React, { Suspense, useState, useEffect, useMemo, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import {
  LayoutDashboard,
  FileText,
  Video,
  Briefcase,
  Notebook,
  Share2,
  Table,
  Presentation,
  MessageSquare,
  Mail,
  FormInput,
  PenTool,
  Lock,
  UserCog,
  GitBranch,
  Terminal,
  Trello,
  Search,
  Plus,
  Bell,
  Command,
  Activity,
  User,
  MoreVertical,
  X,
  ChevronRight,
  ShieldCheck,
  Layers,
  Users,
  Settings,
  Home,
  MessagesSquare,
  Settings as SettingsIcon,
  Cog
} from 'lucide-react';
import { LoginPage } from './pages/LoginPage';
import { OnboardingPage } from './pages/OnboardingPage';
import WorkspaceSettings from './pages/WorkspaceSettings';
import AnuNextGenDashboard from './pages/AnuVerseDashboard';
import RoleManagement from './pages/RoleManagement';
import { 
  Button,
  AnuLogoIcon
} from './components/ui';
import { useAuth } from './hooks/useAuth';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** --- Utility: Tailwind Class Merger --- */
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** --- Lazy Load Microfrontends --- */
const APIApp = React.lazy(() => import('anuapistudio/API'));

/** --- Category Definitions --- */
interface AppDefinition {
  id: string;
  label: string;
  icon: any;
  path: string;
}

interface CategoryDefinition {
  id: string;
  label: string;
  icon: any;
  path: string;
  apps: AppDefinition[];
}

const CATEGORIES: CategoryDefinition[] = [
  {
    id: 'anuapiclient', 
    label: 'Anu API Client', 
    icon: Terminal, 
    path: '/api', 
    apps: []
  }
];

/** --- Components: Search Modal (Cmd+K) --- */
const SearchModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#020617]/80 backdrop-blur-md"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl glass-card overflow-hidden shadow-2xl border-white/10"
          >
            <div className="p-4 bg-white/5 border-b border-white/5">
              <Input
                autoFocus
                variant="ghost"
                placeholder="RAG Search across Enterprise..."
                className="w-full bg-transparent outline-none text-lg font-light text-white placeholder-gray-500 h-14"
                leftAddon={<Search className="text-gray-400" size={20} />}
                rightAddon={
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 bg-white/10 px-2 py-1 rounded-md">
                    <Command size={10} />
                    <span>K / ESC</span>
                  </div>
                }
              />
            </div>
            <div className="p-6 h-[400px] overflow-y-auto custom-scrollbar">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Quick Shortcuts</p>
              <div className="grid grid-cols-1 gap-2">
                {['API Documentation', 'Endpoint Explorer', 'API Keys', 'System Status'].map(item => (
                  <div key={item} className="p-3 rounded-xl hover:bg-white/5 cursor-pointer flex items-center justify-between group">
                    <span className="text-sm text-gray-300 group-hover:text-white">{item}</span>
                    <Terminal size={14} className="text-gray-600 group-hover:text-anu-primary" />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

/** --- Breadcrumbs Component --- */
const Breadcrumbs = () => {
  const location = useLocation();
  const pathParts = location.pathname.split('/').filter(Boolean);

  const breadcrumbItems = useMemo(() => {
    if (pathParts.length === 0) return [{ label: 'Dashboard', path: '/' }];

    const items = [];
    const category = CATEGORIES.find(c => c.apps.some(a => a.path.startsWith('/' + pathParts[0])));

    if (category) {
      items.push({ label: category.label, path: '#' });
      const app = category.apps.find(a => a.path.startsWith('/' + pathParts[0]));
      if (app) {
        items.push({ label: app.label, path: app.path });
      }
    }

    // add additional sub-parts if they exist (e.g. /vault/secrets)
    if (pathParts.length > 1) {
      pathParts.slice(1).forEach((part, idx) => {
        items.push({
          label: part.charAt(0).toUpperCase() + part.slice(1),
          path: '/' + pathParts.slice(0, idx + 2).join('/')
        });
      });
    }

    return items;
  }, [location.pathname]);

  return (
    <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-6">
      <Link to="/" className="hover:text-white transition-colors">Home</Link>
      {breadcrumbItems.map((item, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight size={10} className="text-gray-700" />
          <Link
            to={item.path}
            className={cn(
              "transition-colors",
              idx === breadcrumbItems.length - 1 ? "text-anu-primary" : "hover:text-white"
            )}
          >
            {item.label}
          </Link>
        </React.Fragment>
      ))}
    </nav>
  );
};

/** --- Components: Layout Dashboard Bento --- */
const Dashboard = () => {
  const cards = [
    { title: 'Anu API Client', icon: Terminal, stat: 'Developer Tools', color: 'indigo' },
    { title: 'System', icon: Activity, stat: '99.9% health', color: 'emerald' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto h-full flex flex-col pt-16">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12"
      >
        <h1 className="text-6xl font-black mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
          Good Morning, Admin
        </h1>
        <p className="text-gray-400 font-light text-xl">System operational. All 16 modules are synchronized.</p>
      </motion.header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-[250px] mb-12">
        {cards.map((card, idx) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            className="glass-card group relative p-8 flex flex-col justify-between overflow-hidden cursor-pointer hover:border-anu-primary/30"
          >
            <div className="flex justify-between items-start">
              <div className="p-3 bg-white/5 rounded-2xl group-hover:bg-anu-primary/10 transition-colors">
                <card.icon size={24} className="group-hover:text-anu-primary transition-colors" />
              </div>
              <Activity size={16} className="text-gray-600 group-hover:text-anu-primary/50" />
            </div>

            <div>
              <h3 className="text-2xl font-bold mb-2 tracking-tight">{card.title}</h3>
              <p className="text-sm font-medium text-gray-500 group-hover:text-anu-primary/80 transition-colors">{card.stat}</p>
            </div>

            <div className="absolute -right-8 -bottom-8 text-white/[0.02] group-hover:text-anu-primary/[0.05] transition-colors pointer-events-none">
              <card.icon size={180} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

/** --- Main Component --- */
export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated && location.pathname !== '/login' && location.pathname !== '/onboarding') {
      navigate('/login');
    }
  }, [isAuthenticated, location.pathname, navigate]);

  // Redirect to home if authenticated and on login/onboarding
  useEffect(() => {
    if (isAuthenticated && (location.pathname === '/login' || location.pathname === '/onboarding')) {
      navigate('/');
    }
  }, [isAuthenticated, location.pathname, navigate]);

  // Determine active category based on path
  const currentCategory = useMemo(() => {
    return CATEGORIES.find(c => c.apps.some(a => a.path === location.pathname || location.pathname.startsWith(a.path + '/')));
  }, [location.pathname]);

  const activeApp = useMemo(() => {
    if (!currentCategory) return null;
    return currentCategory.apps.find(a => location.pathname === a.path || location.pathname.startsWith(a.path + '/'));
  }, [currentCategory, location.pathname]);

  const activeCategoryData = CATEGORIES.find(c => c.id === (hoveredCategory || activeCategory));
  const showDrawerFor = (activeCategoryData && activeCategoryData.apps.length > 0) ? (hoveredCategory || activeCategory) : null;
  const effectiveCategory = showDrawerFor || currentCategory?.id;

  // Cmd+K search trigger
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close drawer when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target as Node)) {
        setActiveCategory(null);
        setHoveredCategory(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // If on login or onboarding, render them directly without the shell layout
  if (location.pathname === '/login') return <LoginPage />;
  if (location.pathname === '/onboarding') return <OnboardingPage />;

  return (
    <div className="flex bg-[#000] h-screen overflow-hidden selection:bg-anu-primary/30 font-sans relative">
      <div className="nebula-aura" />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Primary Sidebar & Tiered Drawer */}
      <div
        ref={sidebarRef}
        className="flex shrink-0 relative z-50 h-full"
        onMouseLeave={() => setHoveredCategory(null)}
      >
        {/* Tier 1: Primary Icons */}
        <aside className="w-20 glass-sidebar flex flex-col items-center py-6 relative z-50">
          <Link to="/" onClick={() => { setActiveCategory(null); setHoveredCategory(null); }} className="w-12 h-12 mb-8 relative group">
            <motion.div whileHover={{ scale: 1.05 }} className="w-full h-full rounded-2xl bg-gradient-to-br from-anu-primary to-anu-accent p-[2px]">
              <div className="w-full h-full bg-[#020617] rounded-[14px] flex items-center justify-center font-black text-xl text-white">A</div>
            </motion.div>
          </Link>

          <div className="flex-1 flex flex-col items-center gap-2 w-full">
            <Button
              variant="ghost"
              onClick={() => { setActiveCategory(null); setHoveredCategory(null); navigate('/'); }}
              className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 relative group p-0",
                location.pathname === '/' ? "bg-white/10 text-white" : "text-gray-500 hover:text-white hover:bg-white/5"
              )}
            >
              <Home size={22} />
              {location.pathname === '/' && (
                <motion.div layoutId="glow" className="absolute inset-0 bg-anu-primary/20 blur-xl -z-10 rounded-full" />
              )}
            </Button>

            <div className="w-8 h-[1px] bg-white/5 my-4" />

            {CATEGORIES.map(cat => {
              const isCatActive = currentCategory?.id === cat.id;
              const isSideMenuOpen = effectiveCategory === cat.id;

              return (
                <Button
                  key={cat.id}
                  variant="ghost"
                  onClick={() => {
                    if (cat.apps.length > 0) {
                      setActiveCategory(cat.id === activeCategory ? null : cat.id);
                    } else {
                      setActiveCategory(null);
                      setHoveredCategory(null);
                      navigate(cat.path);
                    }
                  }}
                  onMouseEnter={() => {
                    if (cat.apps.length > 0) {
                      setHoveredCategory(cat.id);
                    }
                  }}
                  className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 relative group mb-2 p-0",
                    isSideMenuOpen ? "text-white" : "text-gray-500 hover:text-white"
                  )}
                  aria-label={cat.label}
                  aria-expanded={isSideMenuOpen}
                >
                  <cat.icon size={22} className={cn("relative z-20", isCatActive && "text-anu-primary neon-blue")} />

                  {isCatActive && activeApp && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="absolute -right-1 bottom-1 w-5 h-5 bg-anu-primary rounded-full flex items-center justify-center z-30 shadow-lg border border-[#020617]"
                    >
                      <activeApp.icon size={10} className="text-[#020617] stroke-[3]" />
                    </motion.div>
                  )}

                  {isSideMenuOpen && (
                    <motion.div
                      layoutId="cat-glow"
                      className="absolute inset-0 bg-anu-primary/10 blur-2xl z-10 rounded-full animate-pulse"
                    />
                  )}

                  {isCatActive && (
                    <motion.div
                      layoutId="active-indicator"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-anu-primary rounded-r-full shadow-[0_0_20px_rgba(59,130,246,1)] z-30"
                    />
                  )}
                </Button>
              );
            })}
          </div>

          <div className="mt-auto flex flex-col items-center gap-6">
            <Button 
              variant="ghost"
              onClick={() => setSearchOpen(true)} 
              className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-500 hover:text-white border border-white/5 transition-colors p-0"
            >
              <Search size={18} />
            </Button>
            <Button 
              variant="glass"
              onClick={logout} 
              className="w-10 h-10 rounded-full bg-anu-primary/10 border border-anu-primary/40 flex items-center justify-center text-xs font-bold text-anu-primary hover:bg-red-500/20 hover:border-red-500/40 hover:text-red-500 transition-all p-0"
            >
              AN
            </Button>
          </div>
        </aside>

        {/* Tier 2: Secondary Floating Expanding Drawer */}
        <AnimatePresence>
          {showDrawerFor && (
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute left-20 top-0 bottom-0 w-64 bg-[#0a0f1e]/80 backdrop-blur-3xl border-r border-white/5 p-6 pt-16 z-40 overflow-y-auto no-scrollbar shadow-[20px_0_50px_rgba(0,0,0,0.5)]"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500">
                  {CATEGORIES.find(c => c.id === showDrawerFor)?.label}
                </h2>
                <Activity size={12} className="text-anu-primary/40" />
              </div>

              <div className="space-y-2">
                {CATEGORIES.find(c => c.id === showDrawerFor)?.apps.map(app => (
                  <Link
                    key={app.id}
                    to={app.path}
                    onClick={() => { setActiveCategory(null); setHoveredCategory(null); }}
                    className={cn(
                      "flex items-center gap-4 p-3 rounded-2xl transition-all duration-300 group",
                      location.pathname.startsWith(app.path)
                        ? "bg-anu-primary/10 text-white"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <div className={cn(
                      "p-2 rounded-xl transition-colors",
                      location.pathname.startsWith(app.path) ? "bg-anu-primary/20" : "bg-white/5 group-hover:bg-white/10"
                    )}>
                      <app.icon size={18} />
                    </div>
                    <span className="text-sm font-medium tracking-tight">{app.label}</span>
                    {location.pathname.startsWith(app.path) && (
                      <motion.div layoutId="app-active" className="ml-auto w-1.5 h-1.5 rounded-full bg-anu-primary shadow-[0_0_8px_rgba(59,130,246,1)]" />
                    )}
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden h-screen">
        {/* Dynamic Background Aura */}
        <div className="absolute top-0 right-0 w-[50vw] h-[50vh] bg-anu-primary/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[40vw] h-[40vh] bg-anu-accent/5 blur-[100px] rounded-full pointer-events-none" />

        <div className="w-full h-full relative z-10 flex flex-col">

          <div className="flex-1 min-h-0 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname.split('/')[1] || 'root'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="w-full h-full overflow-y-auto custom-scrollbar pr-4"
              >
                <Suspense fallback={
                  <div className="w-full h-full flex items-center justify-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                      className="w-12 h-12 border-t-2 border-anu-primary rounded-full"
                    />
                  </div>
                }>
                  <Routes location={location}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/api/*" element={<APIApp />} />
                    <Route path="/settings" element={<WorkspaceSettings />} />
                    <Route path="/roles" element={<RoleManagement />} />
                    <Route path="/anunextgen" element={<AnuNextGenDashboard />} />
                    <Route path="*" element={<Dashboard />} />
                  </Routes>
                </Suspense>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
