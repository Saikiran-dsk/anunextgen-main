import React from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Trash2 } from 'lucide-react';
import type { KeyValuePair } from '../../types';
import AutocompleteInput from './AutocompleteInput';

interface KeyValueEditorProps {
  pairs: KeyValuePair[];
  onChange: (pairs: KeyValuePair[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  readOnly?: boolean;
}

export default function KeyValueEditor({
  pairs,
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value',
  readOnly = false
}: KeyValueEditorProps) {

  const addRow = () => {
    onChange([...pairs, { id: uuidv4(), key: '', value: '', enabled: true }]);
  };

  const updateRow = (id: string, field: keyof KeyValuePair, val: string | boolean) => {
    onChange(pairs.map(p => p.id === id ? { ...p, [field]: val } : p));
  };

  const removeRow = (id: string) => {
    onChange(pairs.filter(p => p.id !== id));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Table Header */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '40px 1fr 1fr 40px', 
        padding: '8px 12px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--surface-0)',
        fontSize: 10,
        fontWeight: 700,
        color: 'var(--on-surface-variant)',
        letterSpacing: '0.05em'
      }}>
        <div />
        <div style={{ paddingLeft: 8 }}>KEY</div>
        <div style={{ paddingLeft: 8 }}>VALUE</div>
        <div />
      </div>

      {/* Rows */}
      {pairs.map((pair) => (
        <div key={pair.id} style={{ 
          display: 'grid', 
          gridTemplateColumns: '40px 1fr 1fr 40px', 
          borderBottom: '1px solid var(--border)',
          alignItems: 'stretch'
        }}>
          {/* Enabled Checkbox */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid var(--border)' }}>
            <input
              type="checkbox"
              style={{ 
                width: 14, 
                height: 14, 
                accentColor: 'var(--primary)',
                background: 'var(--surface-3)',
                border: '1px solid var(--border)',
                cursor: 'pointer'
              }}
              checked={pair.enabled}
              onChange={e => updateRow(pair.id, 'enabled', e.target.checked)}
              disabled={readOnly}
            />
          </div>

          {/* Key Input */}
          <div style={{ borderRight: '1px solid var(--border)' }}>
            <AutocompleteInput
              className="kv-cell-input"
              style={{
                width: '100%',
                height: '100%',
                background: 'transparent',
                border: 'none',
                padding: '8px 12px',
                color: 'var(--on-surface-strong)',
                fontSize: 12,
                fontFamily: 'var(--font-mono)',
                outline: 'none'
              }}
              value={pair.key}
              placeholder={keyPlaceholder}
              onChangeText={val => updateRow(pair.id, 'key', val)}
              readOnly={readOnly}
            />
          </div>

          {/* Value Input */}
          <div style={{ borderRight: '1px solid var(--border)' }}>
            <AutocompleteInput
              className="kv-cell-input"
              style={{
                width: '100%',
                height: '100%',
                background: 'transparent',
                border: 'none',
                padding: '8px 12px',
                color: 'var(--on-surface-strong)',
                fontSize: 12,
                fontFamily: 'var(--font-mono)',
                outline: 'none'
              }}
              value={pair.value}
              placeholder={valuePlaceholder}
              onChangeText={val => updateRow(pair.id, 'value', val)}
              readOnly={readOnly}
            />
          </div>

          {/* Delete Button */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {!readOnly && (
              <button
                onClick={() => removeRow(pair.id)}
                className="mode-icon"
                style={{ opacity: 0.4 }}
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        </div>
      ))}

      {/* Add Row Button */}
      {!readOnly && (
        <button
          onClick={addRow}
          style={{
            padding: '10px 16px',
            background: 'transparent',
            border: 'none',
            color: 'var(--primary)',
            fontSize: 11,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6
          }}
        >
          <Plus size={14} /> Add row
        </button>
      )}
    </div>
  );
}
