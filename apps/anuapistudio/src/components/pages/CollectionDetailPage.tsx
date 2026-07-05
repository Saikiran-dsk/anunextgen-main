import React, { useState } from 'react';
import { useApiClientStore } from '../../store/apiClientStore';
import Editor from '@monaco-editor/react';
import { v4 as uuidv4 } from 'uuid';
import KeyValueEditor from '../common/KeyValueEditor';
import AuthEditor from '../request/AuthEditor';
import {
  FolderOpen, Send, Clock, Hash, ChevronRight,
  Globe, Play, Plus, FileCode2, FlaskConical, Shield, List,
  KeyRound, Upload, Trash2, Eye, EyeOff, CheckCircle2,
} from 'lucide-react';
import type { ClientCertificate, ClientCertificateType, Collection } from '../../types';

// ─── Tab definitions ──────────────────────────────────────────────────────────

const TABS = [
  { id: 'overview',   label: 'Overview',   icon: <List size={12} /> },
  { id: 'headers',    label: 'Headers',    icon: <Globe size={12} /> },
  { id: 'variables',  label: 'Variables',  icon: <Hash size={12} /> },
  { id: 'auth',       label: 'Auth',       icon: <Shield size={12} /> },
  { id: 'script',     label: 'Script',     icon: <FileCode2 size={12} /> },
  { id: 'tests',      label: 'Tests',      icon: <FlaskConical size={12} /> },
  { id: 'certificates', label: 'Certificates', icon: <KeyRound size={12} /> },
] as const;
type TabId = typeof TABS[number]['id'];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const METHOD_COLORS: Record<string, string> = {
  GET: '#10b981', POST: '#f43f5e', PUT: '#f59e0b',
  PATCH: '#8b5cf6', DELETE: '#ef4444', HEAD: '#06b6d4', OPTIONS: '#ec4899',
};

const InfoBanner = ({ children }: { children: React.ReactNode }) => (
  <div style={{
    padding: '10px 14px', borderRadius: 8, marginBottom: 20,
    background: 'rgba(168,85,247,0.06)',
    border: '1px solid rgba(168,85,247,0.18)',
    fontSize: 12, color: 'var(--on-surface-variant)', lineHeight: 1.6,
  }}>
    {children}
  </div>
);

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <div style={{
    fontSize: 9, fontWeight: 800, letterSpacing: '0.12em',
    color: 'var(--on-surface-variant)', opacity: 0.55, marginBottom: 10,
    textTransform: 'uppercase',
  }}>
    {children}
  </div>
);

// ─── Script editor section ────────────────────────────────────────────────────

function ScriptSection({
  label, hint, value, onChange, editorTheme,
}: {
  label: string; hint: string; value: string; onChange: (v: string) => void; editorTheme: 'light' | 'vs-dark';
}) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, padding: '16px 24px' }}>
      <SectionLabel>{label}</SectionLabel>
      <div style={{ fontSize: 11, color: 'var(--on-surface-variant)', marginBottom: 10, opacity: 0.7 }}>{hint}</div>
      <div style={{
        flex: 1, minHeight: 180, border: '1px solid var(--border)',
        borderRadius: 6, overflow: 'hidden',
      }}>
        <Editor
          height="100%"
          defaultLanguage="javascript"
          theme={editorTheme}
          value={value}
          onChange={v => onChange(v ?? '')}
          options={{
            minimap: { enabled: false }, scrollBeyondLastLine: false,
            fontSize: 12, fontFamily: 'var(--font-mono)',
            padding: { top: 12, bottom: 12 }, automaticLayout: true,
            lineNumbers: 'on',
          }}
        />
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function CollectionDetailPage() {
  const {
    collections, activeCollectionId, updateCollection,
    openRequestInTab, setActiveView,
    theme,
  } = useApiClientStore();

  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [editingName, setEditingName] = useState(false);
  const [nameVal, setNameVal] = useState('');
  const [editingDesc, setEditingDesc] = useState(false);
  const [descVal, setDescVal] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [certificateDraft, setCertificateDraft] = useState<Partial<ClientCertificate>>({
    type: 'cert', enabled: true, domain: '', passphrase: '',
  });

  const coll = collections.find(c => c.id === activeCollectionId);

  if (!coll) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.2 }}>
        <FolderOpen size={48} />
      </div>
    );
  }

  const update = (partial: Partial<Collection>) =>
    updateCollection(coll.id, { ...partial, updatedAt: Date.now() });

  const headers   = coll.headers   ?? [];
  const variables = coll.variables ?? [];
  const certificates = coll.clientCertificates ?? [];

  const readCertificateFile = (file: File, dataKey: keyof ClientCertificate, nameKey: keyof ClientCertificate) => {
    const reader = new FileReader();
    reader.onload = () => setCertificateDraft(current => ({
      ...current,
      [dataKey]: String(reader.result),
      [nameKey]: file.name,
    }));
    reader.readAsDataURL(file);
  };

  const addCertificate = () => {
    const domain = certificateDraft.domain?.trim();
    const hasFiles = certificateDraft.type === 'pfx'
      ? Boolean(certificateDraft.pfxFileData)
      : Boolean(certificateDraft.certFileData && certificateDraft.keyFileData);
    if (!domain || !hasFiles) return;
    const next: ClientCertificate = {
      id: uuidv4(),
      domain,
      type: (certificateDraft.type || 'cert') as ClientCertificateType,
      enabled: true,
      passphrase: certificateDraft.passphrase || '',
      certFileName: certificateDraft.certFileName,
      certFileData: certificateDraft.certFileData,
      keyFileName: certificateDraft.keyFileName,
      keyFileData: certificateDraft.keyFileData,
      pfxFileName: certificateDraft.pfxFileName,
      pfxFileData: certificateDraft.pfxFileData,
    };
    update({ clientCertificates: [...certificates, next] });
    setCertificateDraft({ type: 'cert', enabled: true, domain: '', passphrase: '' });
  };

  const reqCount    = coll.requests.length;
  const folderCount = coll.folders.length;

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div style={{
      height: '100%', display: 'flex', flexDirection: 'column',
      background: 'var(--surface-1)', overflow: 'hidden',
    }}>

      {/* ── Collection Header ───────────────────────────────────────────── */}
      <div style={{
        padding: '16px 24px 0',
        background: 'var(--surface-0)',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
      }}>
        {/* Name row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8, flexShrink: 0,
            background: 'rgba(168,85,247,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--primary)',
          }}>
            <FolderOpen size={17} />
          </div>

          {editingName ? (
            <input
              autoFocus
              value={nameVal}
              onChange={e => setNameVal(e.target.value)}
              onBlur={() => {
                if (nameVal.trim()) update({ name: nameVal.trim() });
                setEditingName(false);
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') { if (nameVal.trim()) update({ name: nameVal.trim() }); setEditingName(false); }
                if (e.key === 'Escape') setEditingName(false);
              }}
              style={{
                fontSize: 17, fontWeight: 700, background: 'transparent',
                border: 'none', outline: '1px solid var(--primary)',
                borderRadius: 4, padding: '2px 8px', color: 'var(--on-surface-strong)', width: 320,
              }}
            />
          ) : (
            <h1
              style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--on-surface-strong)', cursor: 'text', userSelect: 'none' }}
              onClick={() => { setNameVal(coll.name); setEditingName(true); }}
              title="Click to rename"
            >
              {coll.name}
            </h1>
          )}
        </div>

        {/* Tab bar */}
        <div style={{ display: 'flex', gap: 0 }}>
          {TABS.map(tab => (
            <div
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '8px 14px', fontSize: 12, fontWeight: 600,
                cursor: 'pointer', userSelect: 'none',
                color: activeTab === tab.id ? 'var(--primary)' : 'var(--on-surface-variant)',
                borderBottom: activeTab === tab.id
                  ? '2px solid var(--primary)'
                  : '2px solid transparent',
                transition: 'color 0.15s, border-color 0.15s',
              }}
              onMouseEnter={e => { if (activeTab !== tab.id) (e.currentTarget as HTMLDivElement).style.color = '#fff'; }}
              onMouseLeave={e => { if (activeTab !== tab.id) (e.currentTarget as HTMLDivElement).style.color = 'var(--on-surface-variant)'; }}
            >
              {tab.icon}
              {tab.label}
            </div>
          ))}
        </div>
      </div>

      {/* ── Tab Content ─────────────────────────────────────────────────── */}
      <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div style={{ padding: '28px 32px', maxWidth: 720 }}>

            {/* Description */}
            <div style={{ marginBottom: 28 }}>
              <SectionLabel>Description</SectionLabel>
              {editingDesc ? (
                <textarea
                  autoFocus
                  value={descVal}
                  onChange={e => setDescVal(e.target.value)}
                  onBlur={() => { update({ description: descVal }); setEditingDesc(false); }}
                  style={{
                    width: '100%', minHeight: 80, resize: 'vertical',
                    background: 'var(--surface-2)', border: '1px solid var(--primary)',
                    borderRadius: 8, padding: '10px 12px', color: 'var(--on-surface-strong)',
                    fontSize: 13, outline: 'none', fontFamily: 'inherit', lineHeight: 1.5,
                  }}
                />
              ) : (
                <div
                  onClick={() => { setDescVal(coll.description || ''); setEditingDesc(true); }}
                  style={{
                    padding: '10px 12px', background: 'var(--surface-2)',
                    borderRadius: 8, border: '1px solid var(--border)',
                    cursor: 'text', fontSize: 13, minHeight: 58, lineHeight: 1.5,
                    color: coll.description ? '#fff' : 'var(--on-surface-variant)',
                    opacity: coll.description ? 1 : 0.5,
                  }}
                >
                  {coll.description || 'Click to add a description…'}
                </div>
              )}
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 28 }}>
              {[
                { label: 'Requests', value: reqCount, icon: <Send size={14} /> },
                { label: 'Folders', value: folderCount, icon: <FolderOpen size={14} /> },
                { label: 'Created', value: new Date(coll.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }), icon: <Clock size={14} /> },
              ].map(s => (
                <div key={s.label} style={{
                  padding: '14px 16px', borderRadius: 10,
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                    {s.icon}
                    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', opacity: 0.7 }}>{s.label.toUpperCase()}</span>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--on-surface-strong)' }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Request list */}
            {reqCount > 0 && (
              <div>
                <SectionLabel>Requests</SectionLabel>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {coll.requests.map(req => (
                    <div
                      key={req.id}
                      onClick={() => { openRequestInTab(req); setActiveView('request'); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        padding: '8px 12px', borderRadius: 7,
                        background: 'var(--surface-2)', border: '1px solid var(--border)',
                        cursor: 'pointer', transition: 'border-color 0.15s, background 0.15s',
                      }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(168,85,247,0.4)';
                        (e.currentTarget as HTMLDivElement).style.background = 'var(--surface-3)';
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)';
                        (e.currentTarget as HTMLDivElement).style.background = 'var(--surface-2)';
                      }}
                    >
                      <span style={{
                        fontSize: 9, fontWeight: 800, letterSpacing: '0.05em',
                        fontFamily: 'var(--font-mono)',
                        color: METHOD_COLORS[req.method] || '#aaa',
                        width: 46, textAlign: 'right', flexShrink: 0,
                      }}>
                        {req.method}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--on-surface-strong)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {req.name}
                      </span>
                      {req.url && (
                        <span style={{ fontSize: 11, color: 'var(--on-surface-variant)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>
                          {req.url}
                        </span>
                      )}
                      <ChevronRight size={12} style={{ color: 'var(--on-surface-variant)', flexShrink: 0 }} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {reqCount === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 0', opacity: 0.2 }}>
                <Send size={36} style={{ margin: '0 auto 10px' }} />
                <div style={{ fontSize: 12, fontWeight: 600 }}>No requests yet</div>
              </div>
            )}
          </div>
        )}

        {/* HEADERS */}
        {activeTab === 'headers' && (
          <div style={{ padding: '24px 28px' }}>
            <InfoBanner>
              These headers are <strong>automatically sent with every request</strong> in this collection.
              Request-level headers take precedence over collection-level headers for the same key.
            </InfoBanner>
            <KeyValueEditor
              pairs={headers}
              onChange={newHeaders => update({ headers: newHeaders })}
              keyPlaceholder="Header name (e.g. X-Api-Version)"
              valuePlaceholder="Header value"
            />
          </div>
        )}

        {/* VARIABLES */}
        {activeTab === 'variables' && (
          <div style={{ padding: '24px 28px' }}>
            <InfoBanner>
              Collection-level variables accessible in all requests via{' '}
              <code style={{ background: 'rgba(168,85,247,0.15)', padding: '1px 6px', borderRadius: 3, fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--primary)' }}>
                {'{{varName}}'}
              </code>
              . Environment variables take precedence over collection variables.
            </InfoBanner>
            <KeyValueEditor
              pairs={variables}
              onChange={newVars => update({ variables: newVars })}
              keyPlaceholder="Variable name"
              valuePlaceholder="Value"
            />
          </div>
        )}

        {/* AUTH */}
        {activeTab === 'auth' && (
          <div style={{ padding: '24px 28px' }}>
            <InfoBanner>
              Configure default authentication for all requests in this collection. Individual
              requests can override this by setting their own auth type.
            </InfoBanner>
            <AuthEditor
              auth={coll.auth ?? { type: 'none' }}
              onChange={auth => update({ auth })}
            />
          </div>
        )}

        {/* SCRIPT */}
        {activeTab === 'script' && (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <div style={{ flex: 1, borderBottom: '1px solid var(--border)', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <ScriptSection
                label="Pre-Request Script"
                hint="Runs before every request in this collection. Use env.set() to prepare dynamic values."
                value={coll.preRequestScript || '// Pre-request script\n// Runs before every request in this collection\n// Available: env, request\n'}
                onChange={v => update({ preRequestScript: v })}
                editorTheme={theme === 'bruno-light' ? 'light' : 'vs-dark'}
              />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <ScriptSection
                label="Post-Response Script"
                hint="Runs after every request in this collection. Use response.status, response.json() etc."
                value={coll.testScript || '// Post-response script\n// Available: env, request, response\n'}
                onChange={v => update({ testScript: v })}
                editorTheme={theme === 'bruno-light' ? 'light' : 'vs-dark'}
              />
            </div>
          </div>
        )}

        {/* TESTS */}
        {activeTab === 'tests' && (
          <div style={{ padding: '24px 28px', height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <InfoBanner>
              Write test assertions that run after every request in this collection.
              Use <code style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>test(name, fn)</code> and{' '}
              <code style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>expect()</code> to assert conditions.
            </InfoBanner>
            <div style={{ flex: 1, border: '1px solid var(--border)', borderRadius: 6, overflow: 'hidden', minHeight: 0 }}>
              <Editor
                height="100%"
                defaultLanguage="javascript"
                theme={theme === 'bruno-light' ? 'light' : 'vs-dark'}
                value={coll.testScript || [
                  '// Collection-level tests — run after every request',
                  '// Example:',
                  '// test("Status is 2xx", () => {',
                  '//   expect(response.status).to.be.within(200, 299);',
                  '// });',
                  '',
                ].join('\n')}
                onChange={v => update({ testScript: v ?? '' })}
                options={{
                  minimap: { enabled: false }, scrollBeyondLastLine: false,
                  fontSize: 12, fontFamily: 'var(--font-mono)',
                  padding: { top: 14, bottom: 14 }, automaticLayout: true,
                }}
              />
            </div>
          </div>
        )}

        {/* CLIENT CERTIFICATES */}
        {activeTab === 'certificates' && (
          <div style={{ padding: '24px 28px', maxWidth: 880 }}>
            <InfoBanner>
              Client certificates are matched by domain and stored in this workspace's local
              <strong> .anu</strong> configuration. Certificate material remains local to the workspace.
            </InfoBanner>

            <SectionLabel>Client certificates</SectionLabel>
            {certificates.length === 0 ? (
              <div className="certificate-empty">
                <KeyRound size={22} />
                <div>
                  <strong>No client certificates configured</strong>
                  <span>Add a PEM certificate and key, or a PKCS#12/PFX bundle.</span>
                </div>
              </div>
            ) : (
              <div className="certificate-list">
                {certificates.map(cert => (
                  <div className="certificate-row" key={cert.id}>
                    <div className="certificate-status"><CheckCircle2 size={15} /></div>
                    <div className="certificate-details">
                      <strong>{cert.domain}</strong>
                      <span>{cert.type === 'pfx' ? `PFX · ${cert.pfxFileName}` : `CERT · ${cert.certFileName} + ${cert.keyFileName}`}</span>
                    </div>
                    <button
                      className="certificate-delete"
                      title="Remove certificate"
                      onClick={() => update({ clientCertificates: certificates.filter(item => item.id !== cert.id) })}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="certificate-card">
              <div className="certificate-card-title">Add client certificate</div>
              <label className="certificate-field">
                <span>Domain</span>
                <input
                  value={certificateDraft.domain || ''}
                  placeholder="api.example.com or *.example.com"
                  onChange={e => setCertificateDraft(current => ({ ...current, domain: e.target.value }))}
                />
              </label>

              <div className="certificate-field">
                <span>Type</span>
                <div className="certificate-segmented">
                  {(['cert', 'pfx'] as ClientCertificateType[]).map(type => (
                    <button
                      key={type}
                      className={certificateDraft.type === type ? 'active' : ''}
                      onClick={() => setCertificateDraft(current => ({ ...current, type }))}
                    >
                      {type === 'cert' ? 'CERT + key' : 'PFX / PKCS#12'}
                    </button>
                  ))}
                </div>
              </div>

              {certificateDraft.type === 'pfx' ? (
                <label className="certificate-field">
                  <span>PFX file</span>
                  <div className="certificate-file">
                    <Upload size={14} />
                    <span>{certificateDraft.pfxFileName || 'Choose .pfx or .p12 file'}</span>
                    <input type="file" accept=".pfx,.p12,application/x-pkcs12" onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) readCertificateFile(file, 'pfxFileData', 'pfxFileName');
                    }} />
                  </div>
                </label>
              ) : (
                <>
                  <label className="certificate-field">
                    <span>Certificate file</span>
                    <div className="certificate-file">
                      <Upload size={14} />
                      <span>{certificateDraft.certFileName || 'Choose .crt, .cer or .pem file'}</span>
                      <input type="file" accept=".crt,.cer,.pem" onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) readCertificateFile(file, 'certFileData', 'certFileName');
                      }} />
                    </div>
                  </label>
                  <label className="certificate-field">
                    <span>Private key</span>
                    <div className="certificate-file">
                      <Upload size={14} />
                      <span>{certificateDraft.keyFileName || 'Choose .key or .pem file'}</span>
                      <input type="file" accept=".key,.pem" onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) readCertificateFile(file, 'keyFileData', 'keyFileName');
                      }} />
                    </div>
                  </label>
                </>
              )}

              <label className="certificate-field">
                <span>Passphrase <em>optional</em></span>
                <div className="certificate-password">
                  <input
                    type={showPassphrase ? 'text' : 'password'}
                    value={certificateDraft.passphrase || ''}
                    onChange={e => setCertificateDraft(current => ({ ...current, passphrase: e.target.value }))}
                  />
                  <button onClick={() => setShowPassphrase(value => !value)} title={showPassphrase ? 'Hide passphrase' : 'Show passphrase'}>
                    {showPassphrase ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </label>

              <div className="certificate-actions">
                <button
                  className="button-primary"
                  disabled={!certificateDraft.domain?.trim() || (certificateDraft.type === 'pfx' ? !certificateDraft.pfxFileData : !(certificateDraft.certFileData && certificateDraft.keyFileData))}
                  onClick={addCertificate}
                >
                  Add certificate
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
