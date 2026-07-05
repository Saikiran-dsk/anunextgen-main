import React from 'react';

interface JsonTableViewProps {
  data: any;
}

export default function JsonTableView({ data }: JsonTableViewProps) {
  let parsed: any;
  try {
    parsed = typeof data === 'string' ? JSON.parse(data) : data;
  } catch (e) {
    return <div style={{ padding: 20, color: 'var(--on-surface-variant)', fontSize: 13 }}>Invalid JSON for table view</div>;
  }

  // Case 1: Array of Objects
  if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object') {
    const keys = Array.from(new Set(parsed.flatMap(obj => Object.keys(obj))));
    
    return (
      <div style={{ width: '100%', overflow: 'auto', maxHeight: '100%' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: 'var(--surface-2)', textAlign: 'left' }}>
              {keys.map(k => (
                <th key={k} style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)', color: 'var(--primary)', fontWeight: 700 }}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {parsed.map((item, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                {keys.map(k => {
                  const val = item[k];
                  const displayVal = typeof val === 'object' ? JSON.stringify(val) : String(val ?? '');
                  return (
                    <td key={k} style={{ padding: '8px 12px', color: '#d1d1d1', whiteSpace: 'nowrap', maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {displayVal}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Case 2: Single Object
  if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
    const keys = Object.keys(parsed);
    return (
      <div style={{ width: '100%', overflow: 'auto', maxHeight: '100%' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: 'var(--surface-2)', textAlign: 'left' }}>
              <th style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)', color: 'var(--primary)', fontWeight: 700 }}>Property</th>
              <th style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)', color: 'var(--primary)', fontWeight: 700 }}>Value</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((k, i) => {
              const val = parsed[k];
              const displayVal = typeof val === 'object' ? JSON.stringify(val) : String(val ?? '');
              return (
                <tr key={k} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                  <td style={{ padding: '8px 12px', color: 'var(--on-surface-variant)', fontWeight: 600, width: 200 }}>{k}</td>
                  <td style={{ padding: '8px 12px', color: 'var(--on-surface-strong)' }}>{displayVal}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div style={{ padding: 20, color: 'var(--on-surface-variant)', fontSize: 13 }}>
      No table representation available for this data type.
    </div>
  );
}
