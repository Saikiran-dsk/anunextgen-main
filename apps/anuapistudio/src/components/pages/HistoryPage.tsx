import React from 'react';
import { useApiClientStore } from '../../store/apiClientStore';
import { Clock, ExternalLink, Download } from 'lucide-react';
import { useToast } from '../common/Toast';
import YAML from 'yaml';

const statusClass = (status: number) => {
  if (status >= 500) return 'status-bar status-bar-5xx';
  if (status >= 400) return 'status-bar status-bar-4xx';
  if (status >= 300) return 'status-bar status-bar-3xx';
  return 'status-bar status-bar-2xx';
};

export default function HistoryPage() {
  const { history, clearHistory, openRequestInTab, setActiveView } = useApiClientStore();
  const toast = useToast();

  const restoreRequest = (entry: any) => {
    openRequestInTab(entry.request);
    setActiveView('request');
  };

  const exportHistory = () => {
    const har = {
      log: {
        version: '1.2',
        creator: { name: 'AnuApiStudio', version: '1.0.0' },
        entries: history.map(e => ({
          startedDateTime: new Date(e.timestamp).toISOString(),
          time: e.response?.time ?? 0,
          request: {
            method: e.request.method,
            url: e.request.url,
            headers: e.request.headers.filter(h => h.enabled && h.key).map(h => ({ name: h.key, value: h.value })),
          },
          response: e.response ? {
            status: e.response.status,
            statusText: e.response.statusText,
            headers: Object.entries(e.response.headers).map(([k, v]) => ({ name: k, value: v })),
            content: { text: e.response.body, mimeType: e.response.headers['content-type'] || 'text/plain' },
          } : null,
        }))
      }
    };
    const blob = new Blob([JSON.stringify(har, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `anu-history-${Date.now()}.har`; a.click();
    URL.revokeObjectURL(url);
    toast.success('History exported as HAR');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--surface-0)' }}>
      <div style={{ padding: '20px 28px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0, color: 'var(--on-surface-strong)' }}>Request History</h1>
          <div style={{ fontSize: 11, color: 'var(--on-surface-variant)', marginTop: 4 }}>{history.length} requests recorded in this session</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="mode-icon-btn" onClick={exportHistory} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Download size={13} /> Export HAR
          </button>
          <button className="mode-icon-btn" style={{ color: 'var(--error)', borderColor: 'rgba(239,68,68,0.3)' }} onClick={() => { clearHistory(); toast.success('History cleared'); }}>
            Clear
          </button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 28px' }}>
        {history.length === 0 ? (
          <div style={{ textAlign: 'center', opacity: 0.2, paddingTop: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <Clock size={48} />
            <div style={{ fontSize: 14 }}>No requests recorded yet.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {history.map(entry => (
              <div 
                key={entry.id}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '10px 16px',
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 8, cursor: 'pointer', transition: 'all 0.15s',
                }}
                onClick={() => restoreRequest(entry)}
                onMouseOver={e => (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--outline)'}
                onMouseOut={e => (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)'}
              >
                <div className={`method-badge badge-${entry.request.method}`}>{entry.request.method}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#e0e0e0' }}>
                    {entry.request.url || 'Untitled Request'}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--on-surface-variant)', marginTop: 2 }}>
                    {new Date(entry.timestamp).toLocaleString()}
                  </div>
                </div>
                {entry.response && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                    <span className={statusClass(entry.response.status)}>{entry.response.status}</span>
                    <span style={{ fontSize: 10, color: 'var(--on-surface-variant)' }}>{entry.response.time}ms</span>
                    <span style={{ fontSize: 10, color: 'var(--on-surface-variant)' }}>{(entry.response.size / 1024).toFixed(1)}KB</span>
                  </div>
                )}
                <ExternalLink size={13} style={{ color: 'var(--on-surface-variant)', flexShrink: 0 }} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
