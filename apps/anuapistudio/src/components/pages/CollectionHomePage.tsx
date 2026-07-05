import React, { useState } from 'react';
import { useApiClientStore } from '../../store/apiClientStore';
import {
  FolderOpen, Plus, Send, Clock, Globe, Zap,
  ChevronRight, Play, Download, Search, Hash
} from 'lucide-react';
import type { Collection } from '../../types';
import YAML from 'yaml';

// ─── Helpers ────────────────────────────────────────────────────────────────

const METHOD_COLORS: Record<string, string> = {
  GET: '#10b981', POST: '#f43f5e', PUT: '#f59e0b',
  PATCH: '#8b5cf6', DELETE: '#ef4444', HEAD: '#06b6d4', OPTIONS: '#ec4899',
};

function methodStats(coll: Collection) {
  const counts: Record<string, number> = {};
  coll.requests.forEach(r => { counts[r.method] = (counts[r.method] || 0) + 1; });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

function fmtDate(ts: number) {
  if (!ts) return '—';
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

// ─── Collection Card ─────────────────────────────────────────────────────────

function CollectionCard({ coll }: { coll: Collection }) {
  const { openRequestInTab, setActiveView, addTab } = useApiClientStore();
  const stats = methodStats(coll);
  const totalReqs = coll.requests.length;
  const folderCount = coll.folders.length;

  const openFirst = () => {
    const first = coll.requests[0];
    if (first) {
      openRequestInTab(first);
      setActiveView('request');
    } else {
      addTab({ collectionId: coll.id });
      setActiveView('request');
    }
  };

  const exportColl = () => {
    try {
      const blob = new Blob([YAML.stringify(coll)], { type: 'text/yaml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(coll.name || 'collection').trim()}.anu`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 150);
    } catch { /* silent */ }
  };

  return (
    <div
      style={{
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        transition: 'border-color 0.2s, box-shadow 0.2s',
        cursor: 'default',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(168,85,247,0.45)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 24px rgba(168,85,247,0.1)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
      }}
    >
      {/* Accent line */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, var(--primary), transparent)' }} />

      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div style={{
          width: 38, height: 38, borderRadius: 8, flexShrink: 0,
          background: 'rgba(168,85,247,0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--primary)',
        }}>
          <FolderOpen size={18} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--on-surface-strong)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {coll.name}
          </div>
          {coll.description && (
            <div style={{ fontSize: 11, color: 'var(--on-surface-variant)', marginTop: 2, lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
              {coll.description}
            </div>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <Send size={11} style={{ color: 'var(--on-surface-variant)' }} />
          <span style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>
            <b style={{ color: 'var(--on-surface-strong)' }}>{totalReqs}</b> request{totalReqs !== 1 ? 's' : ''}
          </span>
        </div>
        {folderCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Hash size={11} style={{ color: 'var(--on-surface-variant)' }} />
            <span style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>
              <b style={{ color: 'var(--on-surface-strong)' }}>{folderCount}</b> folder{folderCount !== 1 ? 's' : ''}
            </span>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <Clock size={11} style={{ color: 'var(--on-surface-variant)' }} />
          <span style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>{fmtDate(coll.updatedAt)}</span>
        </div>
      </div>

      {/* Method breakdown */}
      {stats.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {stats.map(([method, count]) => (
            <span
              key={method}
              style={{
                padding: '2px 8px',
                borderRadius: 4,
                fontSize: 9,
                fontWeight: 800,
                fontFamily: 'var(--font-mono)',
                color: METHOD_COLORS[method] || '#aaa',
                background: `${METHOD_COLORS[method] || '#aaa'}18`,
                border: `1px solid ${METHOD_COLORS[method] || '#aaa'}30`,
                letterSpacing: '0.05em',
              }}
            >
              {method} ×{count}
            </span>
          ))}
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
        <button
          onClick={openFirst}
          style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            background: 'var(--primary)', color: '#000', border: 'none',
            borderRadius: 6, padding: '7px 0', fontSize: 11, fontWeight: 700,
            cursor: 'pointer', transition: 'opacity 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
          onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
        >
          <ChevronRight size={13} />
          Open
        </button>
        <button
          onClick={exportColl}
          title="Export collection"
          style={{
            width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'var(--surface-3)', color: 'var(--on-surface-variant)',
            border: '1px solid var(--border)', borderRadius: 6, cursor: 'pointer',
            transition: 'color 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--on-surface-variant)')}
        >
          <Download size={13} />
        </button>
      </div>
    </div>
  );
}

// ─── Home Page ───────────────────────────────────────────────────────────────

export default function CollectionHomePage() {
  const { collections, addTab, setActiveView } = useApiClientStore();
  const [search, setSearch] = useState('');

  const filtered = collections.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.description || '').toLowerCase().includes(search.toLowerCase())
  );

  const totalRequests = collections.reduce((n, c) => n + c.requests.length, 0);

  return (
    <div style={{
      height: '100%',
      overflowY: 'auto',
      padding: '32px 36px 48px',
      background: 'var(--surface-1)',
    }}>
      {/* ── Hero ── */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: 'rgba(168,85,247,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--primary)',
          }}>
            <Zap size={22} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: 'var(--on-surface-strong)', letterSpacing: '-0.3px' }}>
              API Studio
            </h1>
            <div style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginTop: 1 }}>
              {collections.length} collection{collections.length !== 1 ? 's' : ''} · {totalRequests} request{totalRequests !== 1 ? 's' : ''}
            </div>
          </div>
        </div>

        {/* Quick action */}
        <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
          <button
            onClick={() => { addTab(); setActiveView('request'); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              background: 'var(--primary)', color: '#000',
              border: 'none', borderRadius: 7, padding: '8px 18px',
              fontSize: 12, fontWeight: 700, cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(168,85,247,0.3)',
              transition: 'opacity 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.opacity = '0.88')}
            onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
          >
            <Plus size={14} /> New Request
          </button>
          <button
            onClick={() => setActiveView('environments' as any)}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              background: 'var(--surface-2)', color: 'var(--on-surface-variant)',
              border: '1px solid var(--border)', borderRadius: 7, padding: '8px 18px',
              fontSize: 12, fontWeight: 600, cursor: 'pointer',
              transition: 'color 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--on-surface-variant)')}
          >
            <Globe size={13} /> Environments
          </button>
          <button
            onClick={() => setActiveView('runner' as any)}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              background: 'var(--surface-2)', color: 'var(--on-surface-variant)',
              border: '1px solid var(--border)', borderRadius: 7, padding: '8px 18px',
              fontSize: 12, fontWeight: 600, cursor: 'pointer',
              transition: 'color 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--on-surface-variant)')}
          >
            <Play size={13} /> Runner
          </button>
        </div>
      </div>

      {/* ── Divider ── */}
      <div style={{ borderTop: '1px solid var(--border)', marginBottom: 28 }} />

      {/* ── Collections header + search ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, gap: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--on-surface-variant)', letterSpacing: '0.1em', opacity: 0.6 }}>
          COLLECTIONS
        </div>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={12} style={{ position: 'absolute', left: 9, color: 'var(--on-surface-variant)', pointerEvents: 'none' }} />
          <input
            className="url-input"
            placeholder="Search collections…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: 28, height: 30, fontSize: 12, width: 200, background: 'var(--surface-2)' }}
          />
        </div>
      </div>

      {/* ── Grid ── */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', opacity: 0.25 }}>
          <FolderOpen size={40} style={{ margin: '0 auto 12px' }} />
          <div style={{ fontSize: 13, fontWeight: 600 }}>
            {search ? 'No collections match your search' : 'No collections yet'}
          </div>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 16,
        }}>
          {filtered.map(coll => (
            <CollectionCard key={coll.id} coll={coll} />
          ))}
        </div>
      )}
    </div>
  );
}
