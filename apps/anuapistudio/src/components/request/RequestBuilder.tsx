import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Editor from '@monaco-editor/react';
import { useApiClientStore } from '../../store/apiClientStore';
import type { HttpMethod, BodyType } from '../../types';
import KeyValueEditor from '../common/KeyValueEditor';
import CodeViewer from '../common/CodeViewer';
import AutocompleteInput from '../common/AutocompleteInput';
import AuthEditor from './AuthEditor';
import CodeGenerator from '../common/CodeGenerator';
import { useToast } from '../common/Toast';
import { 
  Send, Save, ChevronDown, Loader2, 
  Database, Shield, FileText, Download,
  Copy, Check, Table, PanelLeft, Columns2, PanelRight,
  Code2, CheckCircle2, XCircle, FlaskConical
} from 'lucide-react';
import JsonTableView from '../common/JsonTableView';
import { executeApiRequest } from '../../utils/requestExecutor';

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
const RAW_SUBTYPES = ['json', 'text', 'html', 'xml'] as const;
type RawSubtype = typeof RAW_SUBTYPES[number];

const BODY_TYPES: { id: BodyType; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'json', label: 'JSON' },
  { id: 'text', label: 'Text' },
  { id: 'html', label: 'HTML' },
  { id: 'xml', label: 'XML' },
  { id: 'form-data', label: 'Form Data' },
  { id: 'x-www-form-urlencoded', label: 'URL Encoded' },
];

const LANG_MAP: Record<string, string> = {
  json: 'json', text: 'plaintext', html: 'html', xml: 'xml',
};

const statusClass = (status: number) => {
  if (status >= 500) return 'status-bar status-bar-5xx';
  if (status >= 400) return 'status-bar status-bar-4xx';
  if (status >= 300) return 'status-bar status-bar-3xx';
  return 'status-bar status-bar-2xx';
};

export default function RequestBuilder() {
  const { 
    tabs, activeTabId, updateTabRequest, setTabResponse, 
    setTabLoading, resolveVariables, addToHistory,
    layoutMode, paneMode, setPaneMode, requestTimeout,
    environments, activeEnvironmentId, updateEnvironment,
    saveTab,
  } = useApiClientStore();
  const tab = tabs.find(t => t.id === activeTabId);
  const toast = useToast();

  const [reqPanel, setReqPanel] = useState<'params' | 'auth' | 'headers' | 'body' | 'scripts'>('body');
  const [resPanel, setResPanel] = useState<'body' | 'headers' | 'cookies' | 'tests' | 'code'>('body');
  const [resViewMode, setResViewMode] = useState<'pretty' | 'raw' | 'table'>('pretty');
  const [methodDropdown, setMethodDropdown] = useState(false);
  const [copied, setCopied] = useState(false);

  const [splitPos, setSplitPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dividerSize = 8;

  const downloadResponse = () => {
    if (!response) return;
    const ct = response.headers['content-type'] || 'text/plain';
    const ext = ct.includes('json') ? 'json' : ct.includes('xml') ? 'xml' : ct.includes('html') ? 'html' : 'txt';
    const blob = new Blob([response.body], { type: ct });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `response-${Date.now()}.${ext}`; a.click();
    URL.revokeObjectURL(url);
    toast.success('Response saved!');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Copied to clipboard');
  };

  const applyDrag = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (layoutMode === 'horizontal') {
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setSplitPos(Math.max(10, Math.min(90, pct)));
    } else {
      const pct = ((clientY - rect.top) / rect.height) * 100;
      setSplitPos(Math.max(10, Math.min(90, pct)));
    }
  }, [layoutMode]);

  const startDragging = useCallback((e: React.MouseEvent) => {
    if (paneMode !== 'split') return;
    setIsDragging(true);
    const onMove = (ev: MouseEvent) => { ev.preventDefault(); applyDrag(ev.clientX, ev.clientY); };
    const onUp = () => { setIsDragging(false); window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [applyDrag, paneMode]);

  useEffect(() => { if (paneMode === 'split') setSplitPos(50); }, [paneMode, layoutMode]);

  // Ctrl+S to save
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (activeTabId) {
          saveTab(activeTabId);
          toast.success('Request saved');
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeTabId, saveTab]);

  const cookiePairs = useMemo(() => {
    if (!tab?.response) return [];
    const setCookieHeader = tab.response.headers['set-cookie'];
    if (!setCookieHeader) return [];
    const splitSetCookie = (header: string) => {
      const parts: string[] = [];
      let start = 0; let inExpires = false;
      for (let i = 0; i < header.length; i++) {
        const ch = header[i];
        if (!inExpires && header.slice(i, i + 8).toLowerCase() === 'expires=') { inExpires = true; i += 7; continue; }
        if (inExpires && ch === ';') inExpires = false;
        if (!inExpires && ch === ',') { const part = header.slice(start, i).trim(); if (part) parts.push(part); start = i + 1; }
      }
      const last = header.slice(start).trim();
      if (last) parts.push(last);
      return parts;
    };
    return splitSetCookie(setCookieHeader).map((cookie, idx) => {
      const [nameValue] = cookie.split(';').map(s => s.trim());
      const eq = nameValue.indexOf('=');
      const key = eq >= 0 ? nameValue.slice(0, eq) : nameValue;
      const value = eq >= 0 ? nameValue.slice(eq + 1) : '';
      return { id: `${idx}-${key}`, key, value, enabled: true };
    });
  }, [tab?.response]);

  if (!tab) return null;
  const { request, response, isLoading } = tab;
  const updateReq = (partial: any) => updateTabRequest(activeTabId!, partial);

  const syncParamsToUrl = (newParams: any[]) => {
    const baseUrl = request.url.split('?')[0];
    const enabledParams = newParams.filter(p => p.enabled && p.key);
    if (enabledParams.length > 0) {
      const qs = enabledParams.map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join('&');
      updateReq({ url: `${baseUrl}?${qs}`, params: newParams });
    } else {
      updateReq({ url: baseUrl, params: newParams });
    }
  };

  const syncUrlToParams = (newUrl: string) => {
    const [baseUrl, queryString] = newUrl.split('?');
    if (queryString) {
      const pairs = queryString.split('&').filter(p => p.includes('='));
      const newParams = [...request.params];
      pairs.forEach(p => {
        const [key, value] = p.split('=');
        const dk = decodeURIComponent(key || ''); const dv = decodeURIComponent(value || '');
        const idx = newParams.findIndex(param => param.key === dk);
        if (idx >= 0) newParams[idx] = { ...newParams[idx], value: dv, enabled: true };
        else newParams.push({ id: uuidv4(), key: dk, value: dv, enabled: true });
      });
      newParams.forEach((param, idx) => {
        const inUrl = pairs.some(p => decodeURIComponent(p.split('=')[0]) === param.key);
        if (!inUrl && param.enabled) newParams[idx] = { ...param, enabled: false };
      });
      updateReq({ url: newUrl, params: newParams });
    } else {
      const newParams = request.params.map(p => ({ ...p, enabled: false }));
      updateReq({ url: newUrl, params: newParams });
    }
  };

  const sendRequest = async () => {
    if (!activeTabId || !request.url) return;
    setTabLoading(activeTabId, true);
    setTabResponse(activeTabId, null);
    {
      const startTime = Date.now();
      try {
        const apiResponse = await executeApiRequest({
          request,
          environments,
          activeEnvironmentId,
          requestTimeout,
          resolveVariables,
          updateEnvironment,
        });
        setTabResponse(activeTabId, apiResponse);
        addToHistory({ request: { ...request }, response: apiResponse, timestamp: Date.now() });
        // Auto-switch to Tests tab when tests ran — results are shown there, no popup
        if ((apiResponse.tests?.length ?? 0) > 0) {
          setResPanel('tests');
        }
      } catch (err: any) {
        setTabResponse(activeTabId, {
          status: 0,
          statusText: 'Script Error',
          headers: {},
          body: err.message,
          size: 0,
          time: Date.now() - startTime,
          timestamp: Date.now(),
        });
        toast.error(`Request failed: ${err.message}`);
      } finally {
        setTabLoading(activeTabId, false);
      }
      return;
    }
  };

  const renderBodyPanel = () => {
    const bt = request.body.type;
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {/* Body type selector */}
        <div style={{ display: 'flex', gap: 6, padding: '10px 14px', borderBottom: '1px solid var(--border)', flexWrap: 'wrap', flexShrink: 0 }}>
          {BODY_TYPES.map(b => (
            <button
              key={b.id}
              className={`body-type-btn ${bt === b.id ? 'active' : ''}`}
              onClick={() => updateReq({ body: { ...request.body, type: b.id } })}
            >
              {b.label}
            </button>
          ))}
        </div>

        {/* Body content */}
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          {bt === 'none' && (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.3, flexDirection: 'column', gap: 8 }}>
              <FileText size={32} />
              <span style={{ fontSize: 12 }}>No body — request will be sent without a body</span>
            </div>
          )}

          {(bt === 'json' || bt === 'text' || bt === 'html' || bt === 'xml') && (
            <div style={{ flex: 1, minHeight: 0, border: '0', overflow: 'hidden' }}>
              <Editor
                height="100%"
                language={LANG_MAP[bt] || 'plaintext'}
                theme="vs-dark"
                value={request.body.raw}
                onChange={val => updateReq({ body: { ...request.body, raw: val || '' } })}
                options={{
                  minimap: { enabled: false }, scrollBeyondLastLine: false,
                  fontSize: 13, fontFamily: 'var(--font-mono)',
                  padding: { top: 12, bottom: 12 }, lineNumbers: 'on',
                  automaticLayout: true, wordWrap: 'on',
                }}
              />
            </div>
          )}

          {bt === 'form-data' && (
            <div style={{ padding: 16, overflowY: 'auto' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--on-surface-variant)', marginBottom: 12, letterSpacing: '0.08em' }}>FORM DATA (multipart)</div>
              <KeyValueEditor
                pairs={request.body.formData}
                onChange={fd => updateReq({ body: { ...request.body, formData: fd } })}
                keyPlaceholder="field"
                valuePlaceholder="value"
              />
            </div>
          )}

          {bt === 'x-www-form-urlencoded' && (
            <div style={{ padding: 16, overflowY: 'auto' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--on-surface-variant)', marginBottom: 12, letterSpacing: '0.08em' }}>URL ENCODED PARAMS</div>
              <KeyValueEditor
                pairs={request.body.urlencoded}
                onChange={ue => updateReq({ body: { ...request.body, urlencoded: ue } })}
                keyPlaceholder="key"
                valuePlaceholder="value"
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div 
      ref={containerRef}
      className="split-view"
      style={paneMode === 'split' ? {
        display: 'grid',
        width: '100%', height: '100%', position: 'absolute', inset: 0, overflow: 'hidden',
        gridTemplateColumns: layoutMode === 'horizontal' ? `${splitPos}% ${dividerSize}px 1fr` : '1fr',
        gridTemplateRows: layoutMode === 'vertical' ? `${splitPos}% ${dividerSize}px 1fr` : '1fr',
      } : {
        display: 'flex', flexDirection: 'column', width: '100%', height: '100%',
        position: 'absolute', inset: 0, overflow: 'hidden',
      }}
    >
      {/* ─── REQUEST PANEL ─────────────────────────────────────────────── */}
      {paneMode !== 'response' && (
        <div 
          className="split-pane" 
          style={paneMode === 'split' ? { 
            minWidth: 0, minHeight: 0,
            gridColumn: layoutMode === 'horizontal' ? '1' : '1',
            gridRow: layoutMode === 'vertical' ? '1' : '1',
            borderRight: layoutMode === 'horizontal' ? '1px solid var(--border)' : 'none',
            borderBottom: layoutMode === 'vertical' ? '1px solid var(--border)' : 'none',
            display: 'flex', flexDirection: 'column',
          } : { flex: 1, width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}
        >
          {/* URL BAR */}
          <div className="pro-url-bar">
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div 
                className="method-select"
                onClick={() => setMethodDropdown(!methodDropdown)}
                style={{ color: `var(--method-${request.method.toLowerCase()})` }}
              >
                {request.method} <ChevronDown size={14} />
              </div>
              {methodDropdown && (
                <div className="context-menu">
                  {METHODS.map(m => (
                    <div key={m} className="context-menu-item" onClick={() => { updateReq({ method: m }); setMethodDropdown(false); }}>
                      <span style={{ color: `var(--method-${m.toLowerCase()})`, fontWeight: 800, fontFamily: 'var(--font-mono)', fontSize: 11 }}>{m}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <AutocompleteInput 
              className="url-input"
              value={request.url}
              onChangeText={syncUrlToParams}
              onCommit={sendRequest}
              placeholder="{{base_url}}/api/v1/..."
            />

            <div style={{ display: 'flex', gap: 1, flexShrink: 0 }}>
              <button 
                className="btn-send" 
                onClick={sendRequest} 
                disabled={isLoading}
                style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
              >
                {isLoading ? <Loader2 size={15} className="spin" /> : <><Send size={13} /> Send</>}
              </button>
              <button 
                className="btn-send" 
                title="Save Request (Ctrl+S)"
                onClick={() => { 
                  if (activeTabId) saveTab(activeTabId);
                  toast.success('Request saved'); 
                }} 
                style={{ padding: '0 12px', background: 'var(--surface-2)', borderTopLeftRadius: 0, borderBottomLeftRadius: 0, borderLeft: '1px solid var(--border)' }}
              >
                <Save size={15} color={tab.isDirty ? 'var(--primary)' : 'var(--on-surface-variant)'} />
              </button>
            </div>
          </div>

          {/* Request Config Tabs */}
          <div className="pro-tabs">
            {(['Params', 'Auth', 'Headers', 'Body', 'Scripts'] as const).map(p => (
              <div 
                key={p} 
                className={`pro-tab ${reqPanel === p.toLowerCase() ? 'active' : ''}`}
                onClick={() => setReqPanel(p.toLowerCase() as any)}
              >
                {p}
                {p === 'Headers' && <span style={{ fontSize: 9, opacity: 0.5 }}>({request.headers.filter(h => h.enabled).length})</span>}
                {p === 'Params' && <span style={{ fontSize: 9, opacity: 0.5 }}>({request.params.filter(p => p.enabled).length})</span>}
                {p === 'Body' && request.body.type !== 'none' && <span style={{ fontSize: 9, opacity: 0.7, color: 'var(--primary)' }}>●</span>}
              </div>
            ))}
          </div>

          {/* Panel Content */}
          <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
            {reqPanel === 'body' && renderBodyPanel()}
            
            {reqPanel === 'auth' && (
              <AuthEditor auth={request.auth} onChange={a => updateReq({ auth: a })} />
            )}

            {reqPanel === 'params' && (
              <div style={{ padding: 16 }}>
                <div style={{ marginBottom: 12, fontSize: 10, fontWeight: 700, color: 'var(--on-surface-variant)', letterSpacing: '0.08em' }}>QUERY PARAMETERS</div>
                <KeyValueEditor pairs={request.params} onChange={syncParamsToUrl} />
              </div>
            )}

            {reqPanel === 'headers' && (
              <div style={{ padding: 16 }}>
                <div style={{ marginBottom: 12, fontSize: 10, fontWeight: 700, color: 'var(--on-surface-variant)', letterSpacing: '0.08em' }}>HTTP HEADERS</div>
                <KeyValueEditor pairs={request.headers} onChange={h => updateReq({ headers: h })} />
              </div>
            )}

            {reqPanel === 'scripts' && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', borderBottom: '1px solid var(--border)', minHeight: 0 }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--on-surface-variant)', marginBottom: 10, letterSpacing: '0.08em' }}>PRE-REQUEST SCRIPT</div>
                  <div style={{ flex: 1, border: '1px solid var(--border)', borderRadius: 4, overflow: 'hidden' }}>
                    <Editor
                      height="100%"
                      defaultLanguage="javascript"
                      theme="vs-dark"
                      value={request.preRequestScript || ''}
                      onChange={val => updateReq({ preRequestScript: val || '' })}
                      options={{ minimap: { enabled: false }, scrollBeyondLastLine: false, fontSize: 12, fontFamily: 'var(--font-mono)', padding: { top: 12, bottom: 12 }, automaticLayout: true }}
                    />
                  </div>
                </div>
                <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--on-surface-variant)', marginBottom: 10, letterSpacing: '0.08em' }}>TESTS / POST-RESPONSE</div>
                  <div style={{ flex: 1, border: '1px solid var(--border)', borderRadius: 4, overflow: 'hidden' }}>
                    <Editor
                      height="100%"
                      defaultLanguage="javascript"
                      theme="vs-dark"
                      value={request.testScript || ''}
                      onChange={val => updateReq({ testScript: val || '' })}
                      options={{ minimap: { enabled: false }, scrollBeyondLastLine: false, fontSize: 12, fontFamily: 'var(--font-mono)', padding: { top: 12, bottom: 12 }, automaticLayout: true }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* DRAG HANDLE */}
      {paneMode === 'split' && (
        <div 
          className={`drag-handle ${layoutMode} ${isDragging ? 'dragging' : ''}`}
          style={{ 
            gridColumn: layoutMode === 'horizontal' ? '2' : '1',
            gridRow: layoutMode === 'vertical' ? '2' : '1',
            background: 'var(--surface-0)',
            borderLeft: layoutMode === 'horizontal' ? '1px solid var(--border)' : 'none',
            borderRight: layoutMode === 'horizontal' ? '1px solid var(--border)' : 'none',
            borderTop: layoutMode === 'vertical' ? '1px solid var(--border)' : 'none',
            borderBottom: layoutMode === 'vertical' ? '1px solid var(--border)' : 'none',
          }} 
          onMouseDown={startDragging}
          onDoubleClick={() => setSplitPos(50)}
        />
      )}

      {/* ─── RESPONSE PANEL ─────────────────────────────────────────────── */}
      {paneMode !== 'request' && (
        <div className="split-pane" style={paneMode === 'split' ? {
          display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0, minHeight: 0,
          gridColumn: layoutMode === 'horizontal' ? '3' : '1',
          gridRow: layoutMode === 'vertical' ? '3' : '1',
        } : {
          flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0, minHeight: 0,
        }}>

          {/* Response status + meta bar */}
          {paneMode === 'split' && (
            <div className="pro-status-bar" style={{ justifyContent: 'space-between', borderBottom: '1px solid var(--border)' }}>
              {response ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span className={statusClass(response.status)}>{response.status} {response.statusText}</span>
                    <span style={{ color: 'var(--on-surface-variant)', fontSize: 10 }}>Time: <b style={{ color: 'var(--on-surface-strong)' }}>{response.time}ms</b></span>
                    <span style={{ color: 'var(--on-surface-variant)', fontSize: 10 }}>Size: <b style={{ color: 'var(--on-surface-strong)' }}>{(response.size / 1024).toFixed(1)}KB</b></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button onClick={() => copyToClipboard(response.body)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--on-surface-variant)', display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, fontWeight: 600 }} title="Copy response">
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                    <button onClick={downloadResponse} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, fontWeight: 600 }}>
                      <Download size={12} />
                    </button>
                  </div>
                </>
              ) : <div style={{ flex: 1 }} />}
            </div>
          )}

          {/* Response tab bar */}
          <div className="pro-status-bar" style={{ background: 'var(--surface-0)', gap: 0, paddingRight: 8, borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', height: '100%' }}>
              {(['Body', 'Headers', 'Cookies', 'Tests', 'Code'] as const).map(p => {
                // Tests tab: show pass/fail counts as a badge
                const isTests = p === 'Tests';
                const testPassed = isTests ? (response?.tests?.filter(t => t.passed).length ?? 0) : 0;
                const testFailed = isTests ? (response?.tests?.filter(t => !t.passed).length ?? 0) : 0;
                const hasTests = isTests && (response?.tests?.length ?? 0) > 0;
                return (
                  <div
                    key={p}
                    className={`pro-tab ${resPanel === p.toLowerCase() ? 'active' : ''}`}
                    onClick={() => setResPanel(p.toLowerCase() as any)}
                    style={{ height: '100%', padding: '0 16px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    {p === 'Code' && <Code2 size={11} />}
                    {p === 'Tests' && <FlaskConical size={11} />}
                    {p}
                    {hasTests && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        {testPassed > 0 && (
                          <span style={{
                            fontSize: 9, fontWeight: 800, color: '#10b981',
                            background: 'rgba(16,185,129,0.15)',
                            borderRadius: 3, padding: '1px 5px', lineHeight: 1.6,
                          }}>{testPassed}</span>
                        )}
                        {testFailed > 0 && (
                          <span style={{
                            fontSize: 9, fontWeight: 800, color: '#ef4444',
                            background: 'rgba(239,68,68,0.15)',
                            borderRadius: 3, padding: '1px 5px', lineHeight: 1.6,
                          }}>{testFailed}</span>
                        )}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ flex: 1 }} />
            {resPanel === 'body' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingRight: 8 }}>
                {(['pretty', 'raw', 'table'] as const).map(m => (
                  <button key={m} onClick={() => setResViewMode(m)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: resViewMode === m ? 'var(--primary)' : 'var(--on-surface-variant)', fontSize: 10, fontWeight: 600, padding: '2px 4px', borderRadius: 3 }}>
                    {m === 'table' ? <Table size={11} /> : m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>
            )}
            {paneMode !== 'split' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {response && (
                  <>
                    <span className={statusClass(response.status)}>{response.status} {response.statusText}</span>
                    <span style={{ color: 'var(--on-surface-variant)', fontSize: 10 }}>{response.time}ms</span>
                    <span style={{ color: 'var(--on-surface-variant)', fontSize: 10 }}>{(response.size / 1024).toFixed(1)}KB</span>
                    <button onClick={() => copyToClipboard(response.body)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--on-surface-variant)' }}><Copy size={12} /></button>
                    <button onClick={downloadResponse} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)' }}><Download size={12} /></button>
                  </>
                )}
                <div className="view-switcher" style={{ height: 26 }}>
                  <button className={`view-switcher-btn ${(paneMode as string) === 'request' ? 'active' : ''}`} onClick={() => setPaneMode('request')}><PanelLeft size={13} /></button>
                  <button className={`view-switcher-btn ${(paneMode as string) === 'split' ? 'active' : ''}`} onClick={() => setPaneMode('split')}><Columns2 size={13} /></button>
                  <button className="view-switcher-btn active" onClick={() => setPaneMode('response')}><PanelRight size={13} /></button>
                </div>
              </div>
            )}
          </div>

          {/* Code generator tab */}
          {resPanel === 'code' && (
            <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <CodeGenerator request={request} resolveVariables={resolveVariables} />
            </div>
          )}

          {/* Response body/headers/cookies */}
          {resPanel !== 'code' && (
            <div style={{ flex: 1, background: '#000', overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              {isLoading ? (
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                  <Loader2 size={28} className="spin" color="var(--primary)" />
                  <span style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>Sending request…</span>
                </div>
              ) : response ? (
                <>
                  {resPanel === 'body' && (
                    <div style={{ flex: 1, overflow: 'auto' }}>
                      {resViewMode === 'table'
                        ? <JsonTableView data={response.body} />
                        : <CodeViewer content={response.body} language={resViewMode === 'raw' ? 'text' : 'json'} />
                      }
                    </div>
                  )}
                  {resPanel === 'headers' && (
                    <div style={{ padding: 16, overflow: 'auto', flex: 1 }}>
                      <KeyValueEditor
                        pairs={Object.entries(response.headers).map(([k, v]) => ({ id: k, key: k, value: v, enabled: true }))}
                        onChange={() => {}}
                        readOnly
                      />
                    </div>
                  )}
                  {resPanel === 'cookies' && (
                    <div style={{ padding: 16, overflow: 'auto', flex: 1 }}>
                      {cookiePairs.length > 0
                        ? <KeyValueEditor pairs={cookiePairs} onChange={() => {}} readOnly />
                        : <div style={{ color: 'var(--on-surface-variant)', fontSize: 12, opacity: 0.6 }}>No cookies found in response.</div>
                      }
                    </div>
                  )}
                  {resPanel === 'tests' && (() => {
                    const tests = response.tests ?? [];
                    const passed = tests.filter(t => t.passed);
                    const failed = tests.filter(t => !t.passed);
                    return (
                      <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
                        {tests.length > 0 ? (
                          <>
                            {/* ── Summary bar ── */}
                            <div style={{
                              display: 'flex', alignItems: 'center', gap: 16,
                              padding: '10px 16px', background: 'var(--surface-2)',
                              borderBottom: '1px solid var(--border)', flexShrink: 0,
                            }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                                <CheckCircle2 size={14} color="#10b981" />
                                <span style={{ fontSize: 12, fontWeight: 700, color: '#10b981' }}>
                                  {passed.length} passed
                                </span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                                <XCircle size={14} color={failed.length > 0 ? '#ef4444' : 'var(--on-surface-variant)'} />
                                <span style={{
                                  fontSize: 12, fontWeight: 700,
                                  color: failed.length > 0 ? '#ef4444' : 'var(--on-surface-variant)',
                                }}>
                                  {failed.length} failed
                                </span>
                              </div>
                              <div style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--on-surface-variant)', opacity: 0.6 }}>
                                {tests.length} total
                              </div>
                            </div>

                            {/* ── Test rows ── */}
                            <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                              {tests.map((test, idx) => (
                                <div
                                  key={`${test.name}-${idx}`}
                                  style={{
                                    display: 'flex', alignItems: 'flex-start', gap: 11,
                                    padding: '10px 14px', borderRadius: 8,
                                    background: test.passed
                                      ? 'rgba(16,185,129,0.06)'
                                      : 'rgba(239,68,68,0.06)',
                                    border: `1px solid ${test.passed ? 'rgba(16,185,129,0.18)' : 'rgba(239,68,68,0.2)'}`,
                                    borderLeft: `3px solid ${test.passed ? '#10b981' : '#ef4444'}`,
                                  }}
                                >
                                  {/* Icon */}
                                  <div style={{ flexShrink: 0, marginTop: 1 }}>
                                    {test.passed
                                      ? <CheckCircle2 size={15} color="#10b981" />
                                      : <XCircle size={15} color="#ef4444" />}
                                  </div>

                                  {/* Content */}
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{
                                      fontSize: 12, fontWeight: 600, lineHeight: 1.4,
                                      color: test.passed ? '#10b981' : '#ef4444',
                                    }}>
                                      {test.name}
                                    </div>
                                    {test.error && (
                                      <div style={{
                                        marginTop: 7, fontSize: 11,
                                        fontFamily: 'var(--font-mono)',
                                        color: '#f87171', lineHeight: 1.6,
                                        padding: '6px 10px',
                                        background: 'rgba(239,68,68,0.1)',
                                        borderRadius: 5,
                                        wordBreak: 'break-all',
                                      }}>
                                        {test.error}
                                      </div>
                                    )}
                                  </div>

                                  {/* PASS / FAIL pill */}
                                  <span style={{
                                    flexShrink: 0, fontSize: 9, fontWeight: 800,
                                    fontFamily: 'var(--font-mono)', letterSpacing: '0.08em',
                                    padding: '2px 7px', borderRadius: 4, marginTop: 2,
                                    color: test.passed ? '#10b981' : '#ef4444',
                                    background: test.passed
                                      ? 'rgba(16,185,129,0.15)'
                                      : 'rgba(239,68,68,0.15)',
                                  }}>
                                    {test.passed ? 'PASS' : 'FAIL'}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </>
                        ) : (
                          <div style={{
                            flex: 1, display: 'flex', flexDirection: 'column',
                            alignItems: 'center', justifyContent: 'center', gap: 10, opacity: 0.3,
                          }}>
                            <FlaskConical size={32} />
                            <span style={{ fontSize: 12, fontWeight: 600 }}>No tests executed</span>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </>
              ) : (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.15, gap: 12 }}>
                  <Send size={48} />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>Send a request to see the response</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
