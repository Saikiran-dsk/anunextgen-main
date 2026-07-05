import React, { useState, useRef, useEffect } from 'react';
import { useApiClientStore } from '../../store/apiClientStore';
import { 
  Search, Settings, HelpCircle, Layout, HardDrive, Shield,
  ChevronDown, Monitor, Share2, Bell, FolderOpen, Clock, Globe, Play, Command
} from 'lucide-react';
import CommandPalette from '../common/CommandPalette';

interface HeaderProps {
  onOpenEnvironments: () => void;
}

export default function Header({ onOpenEnvironments }: HeaderProps) {
  const { 
    environments, activeEnvironmentId, setActiveEnvironment, setCommonEnvironment,
    activeView, setActiveView,
    workspaceName, changeWorkspace, pickWorkspace, workspaceLoading,
  } = useApiClientStore();

  const [showEnvMenu, setShowEnvMenu] = useState(false);
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const envMenuRef = useRef<HTMLDivElement>(null);
  const workspaceMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsPaletteOpen(true);
      }
      if (e.key === '/') {
        // Only trigger if not already typing in an input
        if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
          e.preventDefault();
          setIsPaletteOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (envMenuRef.current && !envMenuRef.current.contains(event.target as Node)) {
        setShowEnvMenu(false);
      }
      if (workspaceMenuRef.current && !workspaceMenuRef.current.contains(event.target as Node)) {
        setShowWorkspaceMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeEnv = environments.find(e => e.id === activeEnvironmentId);
  const commonEnv = environments.find(e => e.isGlobal);

  const getEnvLabel = () => {
    if (!commonEnv && !activeEnv) return 'No Environment';
    if (commonEnv && activeEnv && commonEnv.id !== activeEnv.id) {
      return `${commonEnv.name} + ${activeEnv.name}`;
    }
    return activeEnv?.name || commonEnv?.name || 'Environment';
  };

  return (
    <header className="pro-header">
      {/* Logo Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 260 }}>
      {/* Workspace Switcher */}
        <div ref={workspaceMenuRef} style={{ position: 'relative' }}>
          <div
            onClick={() => setShowWorkspaceMenu(s => !s)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: showWorkspaceMenu ? 'var(--surface-3)' : 'var(--surface-2)',
              padding: '4px 10px', borderRadius: 6, fontSize: 11,
              color: 'var(--on-surface-variant)', cursor: 'pointer',
              border: `1px solid ${showWorkspaceMenu ? 'var(--primary)' : 'var(--border)'}`,
              boxShadow: showWorkspaceMenu ? '0 0 8px rgba(168,85,247,0.2)' : 'none',
              transition: 'all 0.15s', maxWidth: 180,
              userSelect: 'none',
            }}
          >
            <HardDrive size={12} style={{ flexShrink: 0, color: workspaceName ? 'var(--primary)' : 'var(--on-surface-variant)' }} />
            <span style={{
              fontWeight: 600,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              color: workspaceName ? 'var(--on-surface-strong)' : 'var(--on-surface-variant)',
              maxWidth: 130,
            }}>
              {workspaceLoading ? 'Loading…' : (workspaceName || 'Local Storage')}
            </span>
            <ChevronDown size={10} style={{ flexShrink: 0, transform: showWorkspaceMenu ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </div>

          {showWorkspaceMenu && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 8px)', left: 0,
              background: 'var(--surface-3)', border: '1px solid var(--border)',
              borderRadius: 8, minWidth: 220, zIndex: 9999,
              boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
              overflow: 'hidden', animation: 'dropdownIn 0.15s ease-out',
            }}>
              {/* Current workspace info */}
              <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: 10, fontWeight: 700, opacity: 0.45, letterSpacing: '0.08em', marginBottom: 6 }}>CURRENT WORKSPACE</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(168,85,247,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <HardDrive size={14} style={{ color: 'var(--primary)' }} />
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--on-surface-strong)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {workspaceName || 'Local Storage'}
                    </div>
                    <div style={{ fontSize: 10, opacity: 0.45 }}>Local file system</div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div
                onClick={async () => { setShowWorkspaceMenu(false); await pickWorkspace(); }}
                style={{
                  padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10,
                  cursor: 'pointer', fontSize: 12, fontWeight: 600,
                  color: 'var(--on-surface-variant)',
                  transition: 'background 0.15s',
                }}
                onMouseOver={e => (e.currentTarget as HTMLDivElement).style.background = 'var(--surface-2)'}
                onMouseOut={e => (e.currentTarget as HTMLDivElement).style.background = 'transparent'}
              >
                <FolderOpen size={14} style={{ color: 'var(--primary)' }} />
                Open Folder
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Product identity stays in the visual center, like a native desktop app. */}
      <div className="header-brand" aria-label="Anu API Studio">
        <span className="header-brand-mark">A</span>
        <span>Anu</span>
      </div>

      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />

      {/* Right Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginLeft: 'auto' }}>
        <button className="header-icon-button" onClick={() => setIsPaletteOpen(true)} title="Search workspace (Ctrl+K)">
          <Search size={17} />
        </button>
        {/* Unified Dual-State Env Selector */}
        <div 
          className="env-selector-wrapper" 
          style={{ position: 'relative' }}
          ref={envMenuRef}
        >
          <div 
            style={{ 
              display: 'flex', alignItems: 'center', gap: 6, background: 'var(--surface-1)', padding: 4, borderRadius: 6, 
              border: `1px solid ${showEnvMenu ? 'var(--primary)' : 'var(--border)'}`,
              boxShadow: showEnvMenu ? '0 0 10px rgba(168, 85, 247, 0.2)' : 'none',
              cursor: 'pointer', transition: 'all 0.2s'
            }}
            onClick={() => setShowEnvMenu(!showEnvMenu)}
            title="Change Override Environment"
          >
            {/* Common Env Badge (Read Only) */}
            <div 
              style={{ 
                display: 'flex', alignItems: 'center', gap: 6, fontSize: 11,
                background: 'var(--surface-2)', padding: '4px 10px', borderRadius: 4,
                color: commonEnv ? 'var(--primary)' : 'var(--on-surface-variant)', fontWeight: 600
              }}
            >
              <Shield size={12} />
              <span>{commonEnv?.name || 'No Common'}</span>
            </div>

            <span style={{ color: 'var(--border)', fontWeight: 800 }}>+</span>

            {/* Active Env Badge */}
            <div 
              style={{ 
                display: 'flex', alignItems: 'center', gap: 6, fontSize: 11,
                background: showEnvMenu ? 'var(--surface-3)' : 'var(--surface-2)', padding: '4px 10px', borderRadius: 4,
                color: activeEnv ? '#10b981' : 'var(--on-surface-variant)', fontWeight: 600
              }}
            >
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: activeEnv ? '#10b981' : 'var(--on-surface-variant)', boxShadow: activeEnv ? '0 0 6px #10b981' : 'none' }} />
              <span>{activeEnv?.name || 'No Override'}</span>
              <ChevronDown size={12} style={{ transform: showEnvMenu ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', marginLeft: 4 }} />
            </div>
          </div>

          {/* Single Dropdown Content */}
          {showEnvMenu && (
            <div className="pro-dropdown" style={{ 
              position: 'absolute', top: '100%', right: 0, marginTop: 8, width: 240, zIndex: 1000,
              animation: 'dropdownIn 0.2s ease-out', boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
              border: '1px solid var(--border)', background: 'var(--surface-3)'
            }}>
              <div style={{ padding: '8px 12px', fontSize: 10, fontWeight: 700, opacity: 0.5, letterSpacing: '0.05em' }}>
                SELECT ENVIRONMENT OVERRIDE
              </div>
              <div className={`dropdown-item ${!activeEnvironmentId ? 'active' : ''}`} onClick={() => { setActiveEnvironment(null); setShowEnvMenu(false); }}>
                <span>No Active Override</span>
              </div>
              <div style={{ margin: '4px 0', borderTop: '1px solid var(--border)' }} />
              
              {environments.filter(e => !e.isGlobal).map(env => (
                <div 
                  key={env.id}
                  className={`dropdown-item ${activeEnvironmentId === env.id ? 'active' : ''}`}
                  onClick={() => { setActiveEnvironment(env.id); setShowEnvMenu(false); }}
                >
                  <span style={{ fontWeight: 600 }}>{env.name}</span>
                </div>
              ))}
              
              <div style={{ margin: '4px 0', borderTop: '1px solid var(--border)' }} />
              
              <div className="dropdown-item" onClick={() => { setActiveView('environments'); setShowEnvMenu(false); }} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                <Settings size={14} style={{ marginRight: 8 }} />
                Manage Environments
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 24, borderRight: '1px solid var(--border)', paddingRight: 20, marginRight: 4 }}>
          <div title="Collections" style={{ display: 'flex', alignItems: 'center' }}>
            <FolderOpen size={22} className={`mode-icon ${activeView === 'request' ? 'active' : ''}`} onClick={() => setActiveView('request')} />
          </div>
          <div title="History" style={{ display: 'flex', alignItems: 'center' }}>
            <Clock size={22} className={`mode-icon ${activeView === 'history' ? 'active' : ''}`} onClick={() => setActiveView('history')} />
          </div>
          <div title="Environments" style={{ display: 'flex', alignItems: 'center' }}>
            <Globe size={22} className={`mode-icon ${activeView === 'environments' ? 'active' : ''}`} onClick={() => setActiveView('environments')} />
          </div>
          <div title="Collection Runner" style={{ display: 'flex', alignItems: 'center' }}>
            <Play size={22} className={`mode-icon ${activeView === 'runner' ? 'active' : ''}`} onClick={() => setActiveView('runner')} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 16, color: 'var(--on-surface-variant)', alignItems: 'center' }}>
          <div title="Settings" style={{ display: 'flex', alignItems: 'center' }}>
            <Settings size={18} className={`mode-icon ${activeView === 'settings' ? 'active' : ''}`} onClick={() => setActiveView('settings')} />
          </div>
          <div title="Help" style={{ display: 'flex', alignItems: 'center' }}>
            <HelpCircle size={18} className="mode-icon" />
          </div>
          <div title="Monitor" style={{ display: 'flex', alignItems: 'center' }}>
            <Monitor size={18} className="mode-icon" />
          </div>
        </div>
      </div>
    </header>
  );
}
