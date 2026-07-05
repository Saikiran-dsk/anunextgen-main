import React, { useState, useRef, useEffect } from 'react';
import type { AuthConfig, AuthType } from '../../types';
import { ChevronDown } from 'lucide-react';

interface AuthEditorProps {
  auth: AuthConfig;
  onChange: (auth: AuthConfig) => void;
}

const AUTH_TYPES: { label: string; value: AuthType }[] = [
  { label: 'None', value: 'none' },
  { label: 'Bearer', value: 'bearer' },
  { label: 'Basic', value: 'basic' },
  { label: 'API Key', value: 'api-key' },
  { label: 'OAuth2', value: 'oauth2' },
];

export default function AuthEditor({ auth, onChange }: AuthEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const setType = (type: AuthType) => {
    setIsOpen(false);
    if (type === auth.type) return;
    const next: AuthConfig = { type };
    if (type === 'bearer') next.bearer = { token: '' };
    if (type === 'basic') next.basic = { username: '', password: '' };
    if (type === 'api-key') next.apiKey = { key: 'X-API-Key', value: '', addTo: 'header' };
    if (type === 'oauth2') next.oauth2 = { accessToken: '', tokenType: 'Bearer' };
    onChange(next);
  };

  const fieldStyle: React.CSSProperties = {
    height: 36,
    background: 'var(--surface-2)',
    border: '1px solid var(--border)',
    borderRadius: 4,
    padding: '0 12px',
    color: 'var(--on-surface-strong)',
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    outline: 'none',
  };

  const activeLabel = AUTH_TYPES.find(t => t.value === auth.type)?.label || 'None';

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 90, color: 'var(--on-surface-variant)', fontSize: 11, fontWeight: 700 }}>
          TYPE
        </div>
        
        {/* CUSTOM DROPDOWN */}
        <div ref={dropdownRef} style={{ position: 'relative', width: 220 }}>
          <div 
            onClick={() => setIsOpen(!isOpen)}
            style={{ 
              ...fieldStyle, 
              width: '100%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              cursor: 'pointer',
              fontFamily: 'var(--font-ui)',
              userSelect: 'none'
            }}
          >
            {activeLabel}
            <ChevronDown size={14} style={{ opacity: 0.5, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </div>

          {isOpen && (
            <div style={{ 
              position: 'absolute', 
              top: 'calc(100% + 4px)', 
              left: 0, 
              width: '100%', 
              background: 'var(--surface-1)', 
              border: '1px solid var(--border)', 
              borderRadius: 4, 
              boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
              zIndex: 100,
              overflow: 'hidden'
            }}>
              {AUTH_TYPES.map((t) => (
                <div 
                  key={t.value} 
                  onClick={() => setType(t.value)}
                  style={{ 
                    padding: '10px 12px', 
                    fontSize: 12, 
                    color: t.value === auth.type ? 'var(--primary)' : '#fff',
                    background: t.value === auth.type ? 'var(--surface-2)' : 'transparent',
                    cursor: 'pointer',
                    transition: 'all 0.1s',
                    fontWeight: t.value === auth.type ? 600 : 400
                  }}
                  className="dropdown-item"
                  onMouseEnter={(e) => {
                    if (t.value !== auth.type) e.currentTarget.style.background = 'var(--surface-2)';
                  }}
                  onMouseLeave={(e) => {
                    if (t.value !== auth.type) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  {t.label}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
...

      {auth.type === 'none' && (
        <div style={{ color: 'var(--on-surface-variant)', fontSize: 11 }}>
          No authentication will be sent.
        </div>
      )}

      {auth.type === 'bearer' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 90, color: 'var(--on-surface-variant)', fontSize: 11, fontWeight: 700 }}>
            TOKEN
          </div>
          <input
            value={auth.bearer?.token ?? ''}
            onChange={(e) => onChange({ ...auth, bearer: { token: e.target.value } })}
            placeholder="{{token}}"
            style={{ ...fieldStyle, flex: 1 }}
          />
        </div>
      )}

      {auth.type === 'basic' && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 90, color: 'var(--on-surface-variant)', fontSize: 11, fontWeight: 700 }}>
              USER
            </div>
            <input
              value={auth.basic?.username ?? ''}
              onChange={(e) => onChange({ ...auth, basic: { username: e.target.value, password: auth.basic?.password ?? '' } })}
              placeholder="username"
              style={{ ...fieldStyle, flex: 1 }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 90, color: 'var(--on-surface-variant)', fontSize: 11, fontWeight: 700 }}>
              PASS
            </div>
            <input
              type="password"
              value={auth.basic?.password ?? ''}
              onChange={(e) => onChange({ ...auth, basic: { username: auth.basic?.username ?? '', password: e.target.value } })}
              placeholder="password"
              style={{ ...fieldStyle, flex: 1 }}
            />
          </div>
        </>
      )}

      {auth.type === 'api-key' && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 90, color: 'var(--on-surface-variant)', fontSize: 11, fontWeight: 700 }}>
              ADD TO
            </div>
            <div style={{ position: 'relative', width: 220 }}>
              <select
                value={auth.apiKey?.addTo ?? 'header'}
                onChange={(e) =>
                  onChange({
                    ...auth,
                    apiKey: {
                      key: auth.apiKey?.key ?? 'X-API-Key',
                      value: auth.apiKey?.value ?? '',
                      addTo: e.target.value as 'header' | 'query',
                    },
                  })
                }
                style={{ ...fieldStyle, width: '100%', fontFamily: 'var(--font-ui)', appearance: 'none' }}
              >
                <option value="header">Header</option>
                <option value="query">Query</option>
              </select>
              <ChevronDown size={14} style={{ position: 'absolute', right: 12, top: 11, opacity: 0.5, pointerEvents: 'none' }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 90, color: 'var(--on-surface-variant)', fontSize: 11, fontWeight: 700 }}>
              KEY
            </div>
            <input
              value={auth.apiKey?.key ?? ''}
              onChange={(e) =>
                onChange({
                  ...auth,
                  apiKey: { key: e.target.value, value: auth.apiKey?.value ?? '', addTo: auth.apiKey?.addTo ?? 'header' },
                })
              }
              placeholder="X-API-Key"
              style={{ ...fieldStyle, flex: 1 }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 90, color: 'var(--on-surface-variant)', fontSize: 11, fontWeight: 700 }}>
              VALUE
            </div>
            <input
              value={auth.apiKey?.value ?? ''}
              onChange={(e) =>
                onChange({
                  ...auth,
                  apiKey: { key: auth.apiKey?.key ?? 'X-API-Key', value: e.target.value, addTo: auth.apiKey?.addTo ?? 'header' },
                })
              }
              placeholder="{{api_key}}"
              style={{ ...fieldStyle, flex: 1 }}
            />
          </div>
        </>
      )}

      {auth.type === 'oauth2' && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 90, color: 'var(--on-surface-variant)', fontSize: 11, fontWeight: 700 }}>
              TYPE
            </div>
            <input
              value={auth.oauth2?.tokenType ?? 'Bearer'}
              onChange={(e) => onChange({ ...auth, oauth2: { tokenType: e.target.value, accessToken: auth.oauth2?.accessToken ?? '' } })}
              placeholder="Bearer"
              style={{ ...fieldStyle, width: 220 }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 90, color: 'var(--on-surface-variant)', fontSize: 11, fontWeight: 700 }}>
              TOKEN
            </div>
            <input
              value={auth.oauth2?.accessToken ?? ''}
              onChange={(e) => onChange({ ...auth, oauth2: { tokenType: auth.oauth2?.tokenType ?? 'Bearer', accessToken: e.target.value } })}
              placeholder="{{access_token}}"
              style={{ ...fieldStyle, flex: 1 }}
            />
          </div>
        </>
      )}
    </div>
  );
}

