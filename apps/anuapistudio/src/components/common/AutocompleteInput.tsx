import React, { useState, useRef, useEffect, KeyboardEvent, ChangeEvent } from 'react';
import { useApiClientStore } from '../../store/apiClientStore';

interface AutocompleteInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value: string;
  onChangeText: (val: string) => void;
  onCommit?: () => void;
}

export default function AutocompleteInput({ value, onChangeText, onCommit, className, style, ...props }: AutocompleteInputProps) {
  const { environments, activeEnvironmentId } = useApiClientStore();
  const inputRef = useRef<HTMLInputElement>(null);
  
  const [showPopup, setShowPopup] = useState(false);
  const [filterStr, setFilterStr] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [popupPos, setPopupPos] = useState({ top: 0, left: 0, width: 200 });

  // Compute merged variables
  const commonEnv = environments.find(e => e.isGlobal);
  const activeEnv = environments.find(e => e.id === activeEnvironmentId);
  
  const allVars: Array<{ key: string, value: string, source: string, color: string }> = [];
  
  if (commonEnv) {
    commonEnv.variables.forEach(v => {
      if (v.key && v.enabled) allVars.push({ key: v.key, value: v.value, source: 'COMMON', color: 'var(--primary)' });
    });
  }
  
  if (activeEnv) {
    activeEnv.variables.forEach(v => {
      // Overrides
      const existing = allVars.findIndex(x => x.key === v.key);
      if (v.key && v.enabled) {
        if (existing >= 0) {
          allVars[existing] = { key: v.key, value: v.value, source: activeEnv.name.toUpperCase(), color: '#10b981' };
        } else {
          allVars.push({ key: v.key, value: v.value, source: activeEnv.name.toUpperCase(), color: '#10b981' });
        }
      }
    });
  }

  const filteredVars = allVars.filter(v => v.key.toLowerCase().includes(filterStr.toLowerCase()));

  // Detect {{ syntax
  const updatePopup = () => {
    if (!inputRef.current) return;
    const val = inputRef.current.value;
    const cursor = inputRef.current.selectionStart || 0;
    
    // Check if cursor is immediately after `{{` or inside `{{something`
    // We look backwards from cursor for `{{` without a closing `}}` 
    const textBeforeCursor = val.slice(0, cursor);
    const lastOpenIndex = textBeforeCursor.lastIndexOf('{{');
    const lastCloseIndex = textBeforeCursor.lastIndexOf('}}');

    if (lastOpenIndex >= 0 && lastOpenIndex > lastCloseIndex) {
      // We are inside an interpolation block!
      const filter = textBeforeCursor.slice(lastOpenIndex + 2); // get text after {{
      setFilterStr(filter);
      
      const rect = inputRef.current.getBoundingClientRect();
      setPopupPos({ top: rect.bottom + 2, left: rect.left, width: Math.max(rect.width, 250) });
      setShowPopup(true);
      setSelectedIndex(0);
    } else {
      setShowPopup(false);
    }
  };

  const handleTextChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChangeText(e.target.value);
  };

  useEffect(() => {
    updatePopup();
  }, [value]);

  const insertVariable = (varKey: string) => {
    if (!inputRef.current) return;
    const val = inputRef.current.value;
    const cursor = inputRef.current.selectionStart || 0;
    
    const textBeforeCursor = val.slice(0, cursor);
    const textAfterCursor = val.slice(cursor);
    
    const lastOpenIndex = textBeforeCursor.lastIndexOf('{{');
    if (lastOpenIndex >= 0) {
      const beforeReplacement = val.slice(0, lastOpenIndex);
      // Remove any existing partial variable name or closing braces after cursor
      let afterReplacement = textAfterCursor;
      const closingIndex = afterReplacement.indexOf('}}');
      if (closingIndex >= 0) {
        afterReplacement = afterReplacement.slice(closingIndex + 2);
      }
      
      const newValue = beforeReplacement + `{{${varKey}}}` + afterReplacement;
      onChangeText(newValue);
      
      requestAnimationFrame(() => {
        if (inputRef.current) {
          const newCursor = beforeReplacement.length + varKey.length + 4; // +4 for {{}}
          inputRef.current.setSelectionRange(newCursor, newCursor);
          inputRef.current.focus();
        }
      });
    }
    setShowPopup(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (showPopup && filteredVars.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % filteredVars.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filteredVars.length) % filteredVars.length);
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        insertVariable(filteredVars[selectedIndex].key);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setShowPopup(false);
      }
    } else if (e.key === 'Enter') {
      onCommit?.();
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        value={value}
        onChange={handleTextChange}
        onKeyUp={updatePopup}
        onClick={updatePopup}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          setTimeout(() => setShowPopup(false), 200); // delay to allow item click
          if (!showPopup) onCommit?.();
        }}
        className={className}
        style={style}
        {...props}
      />
      
      {showPopup && filteredVars.length > 0 && (
        <div style={{
          position: 'fixed',
          top: popupPos.top,
          left: popupPos.left,
          width: popupPos.width,
          background: 'var(--surface-3)',
          border: '1px solid var(--primary)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
          borderRadius: 6,
          zIndex: 10000,
          maxHeight: 240,
          overflowY: 'auto',
          animation: 'dropdownIn 0.15s ease-out'
        }}>
          <div style={{ padding: '6px 12px', fontSize: 10, fontWeight: 700, opacity: 0.5, borderBottom: '1px solid var(--border)' }}>
            AUTOCOMPLETE VARIABLES
          </div>
          {filteredVars.map((v, i) => (
            <div 
              key={v.key}
              onMouseDown={(e) => {
                e.preventDefault(); // Prevents input from losing focus and triggering onBlur
                insertVariable(v.key);
              }}
              onMouseEnter={() => setSelectedIndex(i)}
              style={{
                padding: '8px 12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer',
                background: i === selectedIndex ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
                borderLeft: i === selectedIndex ? `3px solid ${v.color}` : '3px solid transparent'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--on-surface)', fontFamily: 'monospace' }}>{v.key}</span>
                <span style={{ fontSize: 11, color: 'var(--on-surface-variant)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180 }}>
                  {v.value}
                </span>
              </div>
              <span style={{ fontSize: 9, fontWeight: 800, padding: '2px 6px', borderRadius: 4, background: `${v.color}20`, color: v.color }}>
                {v.source}
              </span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
