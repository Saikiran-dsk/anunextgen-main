import React from 'react';
import { FolderOpen, Zap, HardDrive, Shield, ChevronRight } from 'lucide-react';

interface WorkspaceSetupProps {
  onPick: () => Promise<void>;
  isLoading: boolean;
  error?: string;
  workspaceName?: string; // If permission was lost but we remember the name
  onRetry?: () => Promise<void>;
}

export default function WorkspaceSetup({ onPick, isLoading, error, workspaceName, onRetry }: WorkspaceSetupProps) {
  return (
    <div style={{
      height: '100vh',
      width: '100vw',
      background: 'var(--surface-1)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Grid background pattern */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.03,
        backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        pointerEvents: 'none',
      }} />

      {/* Glow */}
      <div style={{
        position: 'absolute', top: '30%', left: '50%', transform: 'translateX(-50%) translateY(-50%)',
        width: 600, height: 400,
        background: 'radial-gradient(ellipse, rgba(168,85,247,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 48 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: 'linear-gradient(135deg, var(--primary), #6d28d9)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 32px rgba(168,85,247,0.4)',
        }}>
          <Zap size={28} color="#fff" />
        </div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--on-surface-strong)', letterSpacing: '-0.02em' }}>Anu API Studio</div>
          <div style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 600, letterSpacing: '0.15em', opacity: 0.8 }}>WORKSPACE REQUIRED</div>
        </div>
      </div>

      {/* Card */}
      <div style={{
        background: 'var(--surface-3)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: 40,
        width: 480,
        boxShadow: '0 32px 80px rgba(0,0,0,0.5)',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--on-surface-strong)', marginBottom: 8 }}>
            {workspaceName ? 'Re-grant Workspace Access' : 'Choose Your Workspace'}
          </h1>
          <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', lineHeight: 1.6 }}>
            {workspaceName
              ? <>Your workspace <strong style={{ color: 'var(--on-surface-strong)' }}>{workspaceName}</strong> needs permission to be accessed again. Click below to re-grant access.</>
              : 'Select a folder on your computer to use as your workspace. All your collections and requests will be saved there — just like Bruno.'
            }
          </p>
        </div>

        {/* Info tiles */}
        {!workspaceName && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 32 }}>
            {[
              { icon: <HardDrive size={16} />, title: 'Saved on disk', desc: '.anu files in your folder' },
              { icon: <FolderOpen size={16} />, title: 'Your folder', desc: 'Collections as subfolders' },
              { icon: <Shield size={16} />, title: 'Private', desc: 'Never uploaded anywhere' },
              { icon: <Zap size={16} />, title: 'Fast', desc: 'No cloud sync delay' },
            ].map((item, i) => (
              <div key={i} style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                borderRadius: 8, padding: '12px 14px',
                display: 'flex', gap: 10, alignItems: 'flex-start',
              }}>
                <div style={{ color: 'var(--primary)', marginTop: 2 }}>{item.icon}</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--on-surface-strong)' }}>{item.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 8, padding: '10px 14px', marginBottom: 20,
            fontSize: 12, color: '#f87171',
          }}>
            {error}
          </div>
        )}

        {/* Pick button */}
        <button
          onClick={workspaceName && onRetry ? onRetry : onPick}
          disabled={isLoading}
          style={{
            width: '100%', padding: '14px 24px',
            background: isLoading ? 'rgba(168,85,247,0.3)' : 'linear-gradient(135deg, var(--primary), #7c3aed)',
            border: 'none', borderRadius: 8,
            color: 'var(--on-surface-strong)', fontWeight: 700, fontSize: 14,
            cursor: isLoading ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            boxShadow: isLoading ? 'none' : '0 4px 24px rgba(168,85,247,0.35)',
            transition: 'all 0.2s',
            letterSpacing: '0.02em',
          }}
          onMouseOver={e => { if (!isLoading) (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; }}
          onMouseOut={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; }}
        >
          {isLoading ? (
            <>
              <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              Opening workspace...
            </>
          ) : (
            <>
              <FolderOpen size={18} />
              {workspaceName ? 'Re-grant Access' : 'Choose Workspace Folder'}
              <ChevronRight size={16} style={{ marginLeft: 'auto' }} />
            </>
          )}
        </button>

        {workspaceName && (
          <button
            onClick={onPick}
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '14px 24px',
              background: 'transparent',
              border: '1px dashed var(--border)',
              borderRadius: 8,
              color: 'var(--on-surface-variant)',
              fontWeight: 700,
              fontSize: 14,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              marginTop: 12,
              transition: 'all 0.2s',
              letterSpacing: '0.02em',
            }}
            onMouseOver={e => {
              if (!isLoading) {
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--primary)';
                (e.currentTarget as HTMLButtonElement).style.color = '#fff';
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(168,85,247,0.05)';
              }
            }}
            onMouseOut={e => {
              (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)';
              (e.currentTarget as HTMLButtonElement).style.color = 'var(--on-surface-variant)';
              (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
            }}
          >
            <FolderOpen size={18} />
            Choose a Different Folder
          </button>
        )}

        <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--on-surface-variant)', marginTop: 14, opacity: 0.6 }}>
          You can change your workspace later in Settings
        </p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
