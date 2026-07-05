import React, { useEffect, useRef, useState } from 'react';
import { useApiClientStore } from '../../store/apiClientStore';
import { 
  GitBranch, RefreshCw, Layers, Layout, 
  Maximize2, Database, CheckCircle2, Palette, ChevronUp, Check
} from 'lucide-react';
import { THEMES, type ThemeId } from '../../themes';

export default function StatusBar() {
  const { layoutMode, setLayoutMode, paneMode, setPaneMode, activeEnvironmentId, environments, theme, updateSettings } = useApiClientStore();
  const activeEnv = environments.find(e => e.id === activeEnvironmentId);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement>(null);
  const activeTheme = THEMES.find(item => item.id === theme) ?? THEMES[0];

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(event.target as Node)) setThemeMenuOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <footer style={{
      height: 24,
      background: 'var(--primary)',
      color: '#000',
      display: 'flex',
      alignItems: 'center',
      padding: '0 12px',
      fontSize: 11,
      fontWeight: 600,
      justifyContent: 'space-between',
      zIndex: 1000
    }}>
      {/* LEFT SECTION */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }} className="status-item">
          <GitBranch size={12} />
          <span>main*</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }} className="status-item">
          <RefreshCw size={11} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Database size={11} />
          <span>{activeEnv ? activeEnv.name : 'No Environment'}</span>
        </div>
      </div>

      {/* RIGHT SECTION */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div className="status-theme-switcher" ref={themeMenuRef}>
          <button className="status-theme-button" onClick={() => setThemeMenuOpen(open => !open)} title="Change theme">
            <Palette size={12} />
            <span>{activeTheme.name}</span>
            <ChevronUp size={11} style={{ transform: themeMenuOpen ? 'rotate(180deg)' : 'none' }} />
          </button>
          {themeMenuOpen && (
            <div className="status-theme-menu">
              <div className="status-theme-title">Choose theme</div>
              {THEMES.map(item => (
                <button
                  key={item.id}
                  className={theme === item.id ? 'active' : ''}
                  onClick={() => { updateSettings({ theme: item.id as ThemeId }); setThemeMenuOpen(false); }}
                >
                  <span className="status-theme-swatch" style={{ background: item.colors[2] }} />
                  <span>{item.name}</span>
                  {theme === item.id && <Check size={12} />}
                </button>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', borderRight: '1px solid rgba(0,0,0,0.2)', paddingRight: 12 }}>
          <button 
            onClick={() => setLayoutMode('horizontal')}
            title="Horizontal Layout"
            style={{ 
              background: 'transparent', 
              border: 'none', 
              cursor: 'pointer', 
              display: 'flex',
              padding: 2,
              borderRadius: 2,
              opacity: layoutMode === 'horizontal' ? 1 : 0.5
            }}
          >
            <Layout size={12} style={{ transform: 'rotate(90deg)' }} />
          </button>
          <button 
            onClick={() => setLayoutMode('vertical')}
            title="Vertical Layout"
            style={{ 
              background: 'transparent', 
              border: 'none', 
              cursor: 'pointer', 
              display: 'flex',
              padding: 2,
              borderRadius: 2,
              opacity: layoutMode === 'vertical' ? 1 : 0.5
            }}
          >
            <Layout size={12} />
          </button>
          <button 
            onClick={() => setPaneMode(paneMode === 'split' ? 'request' : 'split')}
            title="Focus Mode"
            style={{ 
              background: 'transparent', 
              border: 'none', 
              cursor: 'pointer', 
              display: 'flex',
              padding: 2,
              borderRadius: 2,
              opacity: paneMode !== 'split' ? 1 : 0.5
            }}
          >
            <Maximize2 size={11} />
          </button>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <CheckCircle2 size={12} />
          <span>Ready</span>
        </div>
      </div>
    </footer>
  );
}
