import React, { useEffect, useCallback } from 'react';
import { useApiClientStore } from '../../store/apiClientStore';
import Header from './Header';
import Sidebar from '../sidebar/Sidebar';
import TabBar from '../tabs/TabBar';
import RequestBuilder from '../request/RequestBuilder';
import CollectionRunner from '../runner/CollectionRunner';
import EnvironmentPage from '../pages/EnvironmentPage';
import HistoryPage from '../pages/HistoryPage';
import SettingsPage from '../pages/SettingsPage';
import CollectionDetailPage from '../pages/CollectionDetailPage';
import StatusBar from './StatusBar';
import WorkspaceSetup from '../workspace/WorkspaceSetup';

import { Zap } from 'lucide-react';

export default function AppShell() {
  const {
    tabs, activeTabId, addTab, activeView, sidebarWidth, setSidebarWidth,
    workspaceReady, workspaceLoading, workspaceError, workspaceName,
    initWorkspace, pickWorkspace, collections,
    theme,
  } = useApiClientStore();

  const [showEnvModal, setShowEnvModal] = React.useState(false);

  // Guard against React Strict Mode double-invocation
  const initCalledRef = React.useRef(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme === 'bruno-light' ? 'light' : 'dark';
  }, [theme]);

  // On mount: try to restore saved workspace handle (run exactly once)
  useEffect(() => {
    if (initCalledRef.current) return;
    initCalledRef.current = true;
    initWorkspace();
  }, []);

  useEffect(() => {
    if (!workspaceReady) return;
    // Only open a blank tab when there's genuinely nothing to show
    // (no persisted tabs AND no collections in the workspace).
    // If collections exist, the user can click a request from the sidebar.
    if (tabs.length === 0 && collections.length === 0) {
      addTab();
    }
  }, [workspaceReady]);

  const onSidebarResize = useCallback((e: React.MouseEvent) => {
    const startX = e.clientX;
    const startWidth = sidebarWidth;
    const onMove = (ev: MouseEvent) => setSidebarWidth(startWidth + (ev.clientX - startX));
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [sidebarWidth, setSidebarWidth]);

  // ── Workspace loading spinner (only on initial cold load) ─────────────
  if (!workspaceReady && workspaceLoading) {
    return (
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-1)', gap: 16 }}>
        <div style={{ width: 36, height: 36, border: '3px solid rgba(168,85,247,0.2)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <div style={{ fontSize: 13, color: 'var(--on-surface-variant)' }}>Loading workspace…</div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── Workspace setup screen ─────────────────────────────────────────────
  if (!workspaceReady) {
    return (
      <WorkspaceSetup
        onPick={pickWorkspace}
        onRetry={pickWorkspace}
        isLoading={workspaceLoading}
        error={workspaceError ?? undefined}
        workspaceName={workspaceName ?? undefined}
      />
    );
  }

  // ── Main app ───────────────────────────────────────────────────────────
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--surface-1)' }}>
      {/* HEADER */}
      <Header onOpenEnvironments={() => setShowEnvModal(true)} />

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>
        {/* SIDEBAR AREA */}
        <Sidebar />

        {/* WORKSPACE AREA */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>
          {/* TAB BAR — only shown for the request view */}
          {activeView === 'request' && <TabBar />}

          {/* MAIN CONTENT */}
          <div style={{ flex: 1, overflow: 'hidden', position: 'relative', minHeight: 0 }}>
            {activeView === 'request' && (
              tabs.length > 0 && activeTabId ? (
                <RequestBuilder />
              ) : (
                /* Empty state when collections exist but no tab is open */
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                  <Zap size={48} style={{ color: 'var(--primary)', opacity: 0.12 }} />
                  <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', color: 'var(--on-surface-variant)', opacity: 0.35 }}>
                    SELECT A REQUEST FROM THE SIDEBAR
                  </div>
                </div>
              )
            )}

            {activeView === 'environments' && <EnvironmentPage />}
            {activeView === 'history' && <HistoryPage />}
            {activeView === 'runner' && <CollectionRunner />}
            {activeView === 'settings' && <SettingsPage />}
            {activeView === 'collection' && <CollectionDetailPage />}
          </div>
        </main>
      </div>

      <StatusBar />
    </div>
  );
}
