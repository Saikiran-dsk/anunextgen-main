import React, { useState } from 'react';
import { useApiClientStore } from '../../store/apiClientStore';
import { Settings, Clock, Shield, Globe, Paintbrush, Trash2, Info, RefreshCw } from 'lucide-react';
import { useToast } from '../common/Toast';
import { THEMES, type ThemeId } from '../../themes';

function ToggleSwitch({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={`toggle-switch ${value ? 'on' : ''}`} onClick={() => onChange(!value)} />
  );
}

function NumberInput({ value, onChange, min, max, step }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number }) {
  return (
    <input
      type="number"
      className="anu-input"
      style={{ width: 100, textAlign: 'right' }}
      value={value}
      min={min}
      max={max}
      step={step}
      onChange={e => onChange(Number(e.target.value))}
    />
  );
}

export default function SettingsPage() {
  const { 
    requestTimeout, proxyEnabled, proxyHost, proxyPort, sslVerify, fontSize, theme,
    updateSettings, history, clearHistory,
  } = useApiClientStore();
  const toast = useToast();
  const [confirmClear, setConfirmClear] = useState(false);

  const S = (patch: any) => updateSettings(patch);

  const handleClearHistory = () => {
    if (confirmClear) {
      clearHistory();
      setConfirmClear(false);
      toast.success('History cleared');
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    }
  };

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--surface-0)', padding: '28px 32px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        {/* Page header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--primary-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Settings size={20} color="var(--primary)" />
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--on-surface-strong)' }}>Settings</div>
            <div style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>Configure AnuApiStudio to match your workflow</div>
          </div>
        </div>

        {/* — Requests — */}
        <div className="settings-section">
          <div className="settings-section-title"><Clock size={12} style={{ display: 'inline', marginRight: 6 }} />Requests</div>

          <div className="settings-row">
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>Request Timeout</div>
              <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>Abort requests that take longer than this (milliseconds)</div>
            </div>
            <NumberInput value={requestTimeout} onChange={v => S({ requestTimeout: Math.max(1000, v) })} min={1000} max={120000} step={1000} />
          </div>

          <div className="settings-row">
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>SSL Certificate Verification</div>
              <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>Verify SSL certificates for HTTPS requests</div>
            </div>
            <ToggleSwitch value={sslVerify} onChange={v => S({ sslVerify: v })} />
          </div>
        </div>

        {/* — Proxy — */}
        <div className="settings-section">
          <div className="settings-section-title"><Globe size={12} style={{ display: 'inline', marginRight: 6 }} />Proxy</div>

          <div className="settings-row">
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>Enable Proxy</div>
              <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>Route requests through a proxy server</div>
            </div>
            <ToggleSwitch value={proxyEnabled} onChange={v => S({ proxyEnabled: v })} />
          </div>

          {proxyEnabled && (
            <>
              <div className="settings-row">
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>Proxy Host</div>
                  <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>Hostname or IP address of the proxy server</div>
                </div>
                <input
                  className="anu-input"
                  style={{ width: 200 }}
                  value={proxyHost}
                  onChange={e => S({ proxyHost: e.target.value })}
                  placeholder="127.0.0.1"
                />
              </div>
              <div className="settings-row">
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>Proxy Port</div>
                  <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>Port number of the proxy server</div>
                </div>
                <NumberInput value={proxyPort} onChange={v => S({ proxyPort: v })} min={1} max={65535} />
              </div>
            </>
          )}
        </div>

        {/* — Appearance — */}
        <div className="settings-section">
          <div className="settings-section-title"><Paintbrush size={12} style={{ display: 'inline', marginRight: 6 }} />Appearance</div>

          <div style={{ padding: '12px 0 20px' }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }}>Color Theme</div>
            <div style={{ fontSize: 11, color: 'var(--on-surface-variant)', marginBottom: 14 }}>Choose a theme for the entire workspace</div>
            <div className="theme-grid">
              {THEMES.map(item => (
                <button
                  key={item.id}
                  className={`theme-card ${theme === item.id ? 'active' : ''}`}
                  onClick={() => S({ theme: item.id as ThemeId })}
                  aria-pressed={theme === item.id}
                >
                  <div className="theme-card-copy">
                    <strong>{item.name}</strong>
                    <span>{item.description}</span>
                  </div>
                  <div className="theme-preview" style={{ background: item.colors[0] }}>
                    <div className="theme-preview-sidebar" style={{ background: item.colors[1] }} />
                    <div className="theme-preview-content">
                      <span style={{ background: item.colors[2] }} />
                      <i style={{ background: item.colors[1] }} />
                      <i style={{ background: item.colors[1] }} />
                    </div>
                  </div>
                  {theme === item.id && <span className="theme-selected">✓</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="settings-row">
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>Editor Font Size</div>
              <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>Font size for the Monaco code editors</div>
            </div>
            <NumberInput value={fontSize} onChange={v => S({ fontSize: Math.max(10, Math.min(20, v)) })} min={10} max={20} step={1} />
          </div>
        </div>

        {/* — Data & Privacy — */}
        <div className="settings-section">
          <div className="settings-section-title"><Shield size={12} style={{ display: 'inline', marginRight: 6 }} />Data & Privacy</div>

          <div className="settings-row">
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>Request History</div>
              <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>{history.length} entries stored locally in your browser</div>
            </div>
            <button
              onClick={handleClearHistory}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px',
                borderRadius: 6, border: '1px solid', cursor: 'pointer', fontSize: 11, fontWeight: 600,
                background: confirmClear ? 'rgba(239,68,68,0.12)' : 'transparent',
                borderColor: confirmClear ? 'rgba(239,68,68,0.4)' : 'var(--border)',
                color: confirmClear ? 'var(--error)' : 'var(--on-surface-variant)',
                transition: 'all 0.2s',
              }}
            >
              <Trash2 size={13} />
              {confirmClear ? 'Click again to confirm' : 'Clear History'}
            </button>
          </div>
        </div>

        {/* — About — */}
        <div className="settings-section">
          <div className="settings-section-title"><Info size={12} style={{ display: 'inline', marginRight: 6 }} />About</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0' }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--primary)', marginBottom: 4 }}>AnuApiStudio</div>
              <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>Version 1.0.0 · Built with React + Vite · Powered by anunextgen.com</div>
            </div>
            <a href="https://anunextgen.com" target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: 'var(--primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Globe size={12} /> anunextgen.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
