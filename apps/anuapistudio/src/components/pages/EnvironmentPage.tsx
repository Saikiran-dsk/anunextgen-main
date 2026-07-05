import React, { useState, useEffect } from 'react';
import { useApiClientStore } from '../../store/apiClientStore';
import { Plus, Trash2, Database, Shield } from 'lucide-react';
import KeyValueEditor from '../common/KeyValueEditor';

export default function EnvironmentPage() {
  const { 
    environments, activeEnvironmentId, 
    addEnvironment, updateEnvironment, deleteEnvironment, 
    setActiveEnvironment, setCommonEnvironment 
  } = useApiClientStore();
  const selectedEnv = environments.find(e => e.id === activeEnvironmentId);
  const [localName, setLocalName] = useState('');

  useEffect(() => {
    if (selectedEnv) {
      setLocalName(selectedEnv.name);
    }
  }, [selectedEnv?.id]);

  const handleNameSave = () => {
    if (!selectedEnv) return;
    const trimmed = localName.trim();
    if (!trimmed) {
      setLocalName(selectedEnv.name);
      return;
    }
    if (trimmed !== selectedEnv.name) {
      updateEnvironment(selectedEnv.id, { name: trimmed });
    }
  };

  return (
    <div style={{ display: 'flex', height: '100%', background: 'var(--surface-0)' }}>
      {/* List Panel */}
      <div style={{ width: 260, borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: 16, borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.5 }}>ENVIRONMENTS</span>
          <Plus size={14} className="mode-icon" onClick={() => addEnvironment('New Environment')} />
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {environments.map(env => (
            <div 
              key={env.id}
              onClick={() => setActiveEnvironment(env.id)}
              className={`tree-item ${activeEnvironmentId === env.id ? 'active' : ''}`}
              style={{ height: 40, padding: '0 16px', justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Database size={14} style={{ color: env.isGlobal ? 'var(--primary)' : 'inherit' }} />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 13, color: env.isGlobal ? 'var(--primary)' : 'inherit' }}>{env.name}</span>
                  {env.isGlobal && <span style={{ fontSize: 9, opacity: 0.5, fontWeight: 800 }}>COMMON</span>}
                </div>
              </div>
              <Trash2 
                size={12} 
                className="mode-icon" 
                onClick={(e) => { e.stopPropagation(); deleteEnvironment(env.id); }} 
              />
            </div>
          ))}
        </div>
      </div>

      {/* Editor Panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {selectedEnv ? (
          <>
            <div style={{ padding: '24px 32px', borderBottom: '1px solid var(--border)' }}>
              <input 
                className="url-input"
                style={{ fontSize: 24, fontWeight: 700, background: 'transparent', border: 'none', padding: 0 }}
                value={localName}
                onChange={e => setLocalName(e.target.value)}
                onBlur={handleNameSave}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    handleNameSave();
                    (e.target as HTMLInputElement).blur();
                  }
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <div style={{ fontSize: 12, opacity: 0.5 }}>Environment variables for interpolation via &#123;&#123;variable&#125;&#125; syntax.</div>
                <button
                  className={`mode-icon-btn ${selectedEnv.isGlobal ? 'active' : ''}`}
                  onClick={() => setCommonEnvironment(selectedEnv.isGlobal ? null : selectedEnv.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px', borderRadius: 4 }}
                >
                  <Shield size={12} />
                  <span style={{ fontSize: 10 }}>{selectedEnv.isGlobal ? 'Common Environment' : 'Set as Common'}</span>
                </button>
              </div>
            </div>
            <div style={{ flex: 1, padding: 32, overflowY: 'auto' }}>
              <KeyValueEditor 
                pairs={selectedEnv.variables} 
                onChange={vars => updateEnvironment(selectedEnv.id, { variables: vars })} 
              />
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.3 }}>
            <Database size={48} style={{ marginBottom: 16 }} />
            <div>Select or create an environment to manage variables.</div>
          </div>
        )}
      </div>
    </div>
  );
}
