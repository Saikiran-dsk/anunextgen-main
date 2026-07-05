import React, { useState } from 'react';
import { useApiClientStore } from '../../store/apiClientStore';
import MethodBadge from '../common/MethodBadge';
import Button from '../common/Button';
import type { RunnerResult } from '../../types';
import { Play, CheckCircle, XCircle, Loader2, Clock, ChevronDown, ChevronRight, FolderOpen } from 'lucide-react';
import { executeApiRequest } from '../../utils/requestExecutor';

export default function CollectionRunner() {
  const {
    runnerCollectionId, runnerStatus, runnerResults,
    collections, environments, activeEnvironmentId,
    setRunnerStatus, addRunnerResult, clearRunnerResults,
    setRunnerCollectionId, setActiveView,
    resolveVariables, requestTimeout, updateEnvironment,
  } = useApiClientStore();

  const [delay, setDelay] = useState(200);
  const [iterations, setIterations] = useState(1);
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const [selectedCollId, setSelectedCollId] = useState<string>(runnerCollectionId || collections[0]?.id || '');

  const collection = collections.find(c => c.id === (selectedCollId || runnerCollectionId));
  const activeEnv = environments.find(e => e.id === activeEnvironmentId);

  const passed = runnerResults.filter(r => r.passed).length;
  const failed = runnerResults.filter(r => !r.passed).length;
  const totalToRun = (collection?.requests.length ?? 0) * iterations;

  const handleRun = async () => {
    if (!collection) return;
    clearRunnerResults();
    setRunnerStatus('running');
    const ac = new AbortController();
    setAbortController(ac);

    for (let iter = 0; iter < iterations; iter++) {
      for (const req of collection.requests) {
        if (ac.signal.aborted) break;
        const startTime = Date.now();
        let result: RunnerResult = {
          requestId: req.id, requestName: req.name,
          method: req.method, url: resolveVariables(req.url), passed: false,
        };
        try {
          const response = await executeApiRequest({
            request: req,
            environments,
            activeEnvironmentId,
            requestTimeout,
            signal: ac.signal,
            resolveVariables,
            updateEnvironment,
          });
          const failedTests = response.tests?.some(t => !t.passed) ?? false;
          const hasTests = (response.tests?.length ?? 0) > 0;
          result = {
            ...result,
            status: response.status,
            time: response.time,
            tests: response.tests,
            error: response.status === 0 ? response.body : undefined,
            passed: response.status >= 200 && response.status < 300 && (!hasTests || !failedTests),
          };
        } catch (err: any) {
          if (ac.signal.aborted) break;
          result = { ...result, error: err.message, passed: false, time: Date.now() - startTime };
        }
        addRunnerResult(result);
        if (delay > 0 && !ac.signal.aborted) await new Promise(r => setTimeout(r, delay));
      }
    }
    if (!ac.signal.aborted) setRunnerStatus('done');
  };

  const handleStop = () => { abortController?.abort(); setRunnerStatus('done'); };

  const progressPct = totalToRun > 0 ? Math.round((runnerResults.length / totalToRun) * 100) : 0;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--surface-0)', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 24px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--primary-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Play size={16} style={{ color: 'var(--primary)' }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--on-surface-strong)' }}>Collection Runner</div>
          <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>Run all requests in a collection automatically</div>
        </div>
        <button className="mode-icon-btn" onClick={() => setActiveView('request')}>← Back</button>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>
        {/* Config Panel */}
        <div style={{ width: 280, borderRight: '1px solid var(--border)', padding: 20, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 20, overflowY: 'auto', background: 'var(--surface-1)' }}>
          
          {/* Collection Selector */}
          <div>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--on-surface-variant)', marginBottom: 8 }}>COLLECTION</label>
            {collections.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--on-surface-variant)', opacity: 0.6 }}>No collections. Open one first.</div>
            ) : (
              <select
                className="anu-input"
                value={selectedCollId}
                onChange={e => setSelectedCollId(e.target.value)}
                style={{ background: 'var(--surface-2)', color: 'var(--on-surface-strong)', cursor: 'pointer' }}
              >
                {collections.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}
          </div>

          {/* Requests List */}
          {collection && (
            <div>
              <label style={{ display: 'block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                REQUESTS ({collection.requests.length})
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {collection.requests.slice(0, 20).map(req => (
                  <div key={req.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 8px', borderRadius: 4, background: 'var(--surface-2)' }}>
                    <MethodBadge method={req.method} size="sm" />
                    <span style={{ fontSize: 11, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--on-surface-variant)' }}>{req.name}</span>
                  </div>
                ))}
                {collection.requests.length > 20 && (
                  <div style={{ fontSize: 10, color: 'var(--on-surface-variant)', padding: '4px 8px', opacity: 0.6 }}>+{collection.requests.length - 20} more...</div>
                )}
              </div>
            </div>
          )}

          {/* Config Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--on-surface-variant)', marginBottom: 6 }}>ITERATIONS</label>
              <input type="number" className="anu-input" min={1} max={100} value={iterations} onChange={e => setIterations(Number(e.target.value))} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--on-surface-variant)', marginBottom: 6 }}>DELAY BETWEEN REQUESTS (ms)</label>
              <input type="number" className="anu-input" min={0} max={10000} step={100} value={delay} onChange={e => setDelay(Number(e.target.value))} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--on-surface-variant)', marginBottom: 6 }}>ENVIRONMENT</label>
              <div style={{ fontSize: 12, color: activeEnv ? 'var(--primary)' : 'var(--on-surface-variant)', fontWeight: 600 }}>
                {activeEnv?.name ?? 'None selected'}
              </div>
            </div>
          </div>

          {/* Run/Stop Button */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto' }}>
            {runnerStatus === 'running' ? (
              <Button variant="danger" onClick={handleStop} style={{ width: '100%', justifyContent: 'center' }}>
                <XCircle size={14} /> Stop Run
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleRun}
                disabled={!collection || collection.requests.length === 0}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <Play size={13} />
                {runnerStatus === 'done' ? 'Run Again' : 'Run Collection'}
              </Button>
            )}
            {runnerStatus !== 'idle' && (
              <Button variant="ghost" onClick={clearRunnerResults} style={{ width: '100%', justifyContent: 'center', fontSize: 11 }}>
                Clear Results
              </Button>
            )}
          </div>
        </div>

        {/* Results Panel */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Summary / Progress bar */}
          {runnerStatus !== 'idle' && (
            <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', flexShrink: 0, background: 'var(--surface-1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle size={14} style={{ color: 'var(--success)' }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--success)' }}>{passed} Passed</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <XCircle size={14} style={{ color: 'var(--error)' }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--error)' }}>{failed} Failed</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={14} style={{ color: 'var(--on-surface-variant)' }} />
                  <span style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>{runnerResults.length} / {totalToRun}</span>
                </div>
                {runnerStatus === 'running' && <Loader2 size={14} className="spin" style={{ color: 'var(--primary)', marginLeft: 'auto' }} />}
                {runnerStatus === 'done' && <span style={{ fontSize: 11, color: 'var(--success)', marginLeft: 'auto' }}>✓ Complete</span>}
              </div>
              {/* Progress bar */}
              <div style={{ height: 4, background: 'var(--surface-3)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 2, transition: 'width 0.3s ease',
                  width: `${progressPct}%`,
                  background: failed > 0 ? 'linear-gradient(90deg, var(--success), var(--error))' : 'var(--primary)',
                }} />
              </div>
            </div>
          )}

          {/* Results list */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
            {runnerStatus === 'idle' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', opacity: 0.25, gap: 12 }}>
                <Play size={40} />
                <p style={{ fontSize: 14 }}>Configure a collection and click Run</p>
              </div>
            )}
            {runnerResults.map((result, idx) => (
              <div key={`${result.requestId}-${idx}`} className={`runner-row ${result.passed ? 'runner-row-pass' : 'runner-row-fail'}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                  {result.passed
                    ? <CheckCircle size={13} style={{ color: 'var(--success)', flexShrink: 0 }} />
                    : <XCircle size={13} style={{ color: 'var(--error)', flexShrink: 0 }} />
                  }
                  <MethodBadge method={result.method} size="sm" />
                  <span style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 600 }}>
                    {result.requestName}
                  </span>
                  {result.error && (
                    <span style={{ fontSize: 10, color: 'var(--error)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      — {result.error}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                  {result.status && (
                    <span className={`status-bar ${result.status < 300 ? 'status-bar-2xx' : result.status < 400 ? 'status-bar-3xx' : 'status-bar-4xx'}`}>
                      {result.status}
                    </span>
                  )}
                  <span style={{ fontSize: 10, color: 'var(--on-surface-variant)', minWidth: 45, textAlign: 'right' }}>
                    {result.time ? `${result.time}ms` : '—'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
