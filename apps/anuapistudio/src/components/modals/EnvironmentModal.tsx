import React, { useState } from 'react';
import { useApiClientStore } from '../../store/apiClientStore';
import { v4 as uuidv4 } from 'uuid';
import { X, Plus, Trash2, Globe, Shield, Save } from 'lucide-react';
import KeyValueEditor from '../common/KeyValueEditor';

interface EnvironmentModalProps {
  onClose: () => void;
}

export default function EnvironmentModal({ onClose }: EnvironmentModalProps) {
  const { environments, addEnvironment, updateEnvironment, deleteEnvironment, activeEnvironmentId, setActiveEnvironment } = useApiClientStore();
  const [selectedEnvId, setSelectedEnvId] = useState<string | null>(activeEnvironmentId || (environments.length > 0 ? environments[0].id : null));

  const activeEnv = environments.find(e => e.id === selectedEnvId);

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.8)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      padding: 40
    }}>
      <div className="glass-hud" style={{ 
        width: '100%', 
        maxWidth: 900, 
        height: '80vh', 
        display: 'flex', 
        flexDirection: 'column',
        borderRadius: 8,
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Globe size={18} style={{ color: 'var(--primary)' }} />
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Environment Manager</h2>
          </div>
          <button onClick={onClose} className="mode-icon"><X size={20} /></button>
        </div>

        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Sidebar */}
          <div style={{ width: 240, borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', background: 'var(--surface-0)' }}>
            <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
              {environments.map(env => (
                <div 
                  key={env.id}
                  onClick={() => setSelectedEnvId(env.id)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 4,
                    cursor: 'pointer',
                    background: selectedEnvId === env.id ? 'var(--primary-muted)' : 'transparent',
                    color: selectedEnvId === env.id ? 'var(--primary)' : 'var(--on-surface-variant)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 4,
                    fontSize: 13,
                    fontWeight: selectedEnvId === env.id ? 600 : 400
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{env.name}</span>
                  {selectedEnvId === env.id && <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)' }} />}
                </div>
              ))}
            </div>
            
            <button 
              onClick={() => {
                const name = prompt('Environment Name:');
                if (name) {
                  const env = addEnvironment(name);
                  setSelectedEnvId(env.id);
                }
              }}
              style={{
                margin: 12,
                padding: '8px',
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                borderRadius: 4,
                color: 'var(--on-surface)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              <Plus size={14} /> New Environment
            </button>
          </div>

          {/* Content */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--surface-1)' }}>
            {activeEnv ? (
              <>
                <div style={{ padding: 24, paddingBottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                  <input 
                    className="url-input"
                    value={activeEnv.name}
                    onChange={e => updateEnvironment(activeEnv.id, { name: e.target.value })}
                    style={{ fontSize: 18, fontWeight: 700, background: 'transparent', border: 'none', padding: 0 }}
                  />
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button 
                       onClick={() => { setActiveEnvironment(activeEnv.id); onClose(); }}
                       className="btn-send"
                       style={{ height: 32, fontSize: 11, padding: '0 16px' }}
                    >
                      Set Active
                    </button>
                    <button 
                       onClick={() => { if(confirm('Delete env?')) { deleteEnvironment(activeEnv.id); setSelectedEnvId(null); } }}
                       style={{ height: 32, padding: '0 12px', background: 'transparent', border: '1px solid var(--method-delete)', color: 'var(--method-delete)', borderRadius: 4, cursor: 'pointer' }}
                    >
                       <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div style={{ flex: 1, padding: '0 24px 24px', overflowY: 'auto' }}>
                  <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--on-surface-variant)' }}>VARIABLES</span>
                  </div>
                  <KeyValueEditor 
                    pairs={activeEnv.variables} 
                    onChange={vars => updateEnvironment(activeEnv.id, { variables: vars })} 
                  />
                </div>
              </>
            ) : (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.3 }}>
                <Globe size={48} />
                <div style={{ marginTop: 16 }}>Select or create an environment</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
