import React, { useState, useMemo } from 'react';
import { Copy, Check, Code2 } from 'lucide-react';
import type { ApiRequest } from '../../types';

interface Props {
  request: ApiRequest;
  resolveVariables: (s: string) => string;
}

type Lang = 'curl' | 'fetch' | 'axios' | 'python' | 'go' | 'httpie';

const LANGS: { id: Lang; label: string }[] = [
  { id: 'curl',   label: 'cURL' },
  { id: 'fetch',  label: 'Fetch' },
  { id: 'axios',  label: 'Axios' },
  { id: 'python', label: 'Python' },
  { id: 'go',     label: 'Go' },
  { id: 'httpie', label: 'HTTPie' },
];

function getHeaders(req: ApiRequest, resolve: (s: string) => string): Record<string, string> {
  const headers: Record<string, string> = {};
  req.headers.filter(h => h.enabled && h.key).forEach(h => {
    headers[resolve(h.key)] = resolve(h.value);
  });
  if (req.auth.type === 'bearer' && req.auth.bearer?.token) {
    headers['Authorization'] = `Bearer ${resolve(req.auth.bearer.token)}`;
  }
  if (req.auth.type === 'basic' && req.auth.basic) {
    const creds = btoa(`${resolve(req.auth.basic.username || '')}:${resolve(req.auth.basic.password || '')}`);
    headers['Authorization'] = `Basic ${creds}`;
  }
  if (req.auth.type === 'api-key' && req.auth.apiKey?.addTo === 'header') {
    headers[req.auth.apiKey.key] = resolve(req.auth.apiKey.value || '');
  }
  if (req.body.type === 'json') headers['Content-Type'] = 'application/json';
  else if (req.body.type === 'x-www-form-urlencoded') headers['Content-Type'] = 'application/x-www-form-urlencoded';
  else if (req.body.type === 'text') headers['Content-Type'] = 'text/plain';
  else if (req.body.type === 'html') headers['Content-Type'] = 'text/html';
  else if (req.body.type === 'xml') headers['Content-Type'] = 'application/xml';
  return headers;
}

function buildUrl(req: ApiRequest, resolve: (s: string) => string): string {
  let url = resolve(req.url);
  if (!url.startsWith('http')) url = `http://${url}`;
  const params = req.params.filter(p => p.enabled && p.key);
  if (params.length > 0) {
    const qs = params.map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(resolve(p.value))}`).join('&');
    url += (url.includes('?') ? '&' : '?') + qs;
  }
  return url;
}

function getBody(req: ApiRequest, resolve: (s: string) => string): string | null {
  if (['GET', 'HEAD'].includes(req.method) || req.body.type === 'none') return null;
  if (req.body.type === 'json' || req.body.type === 'text' || req.body.type === 'html' || req.body.type === 'xml') {
    return resolve(req.body.raw) || null;
  }
  if (req.body.type === 'x-www-form-urlencoded') {
    return req.body.urlencoded
      .filter(p => p.enabled && p.key)
      .map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(resolve(p.value))}`)
      .join('&') || null;
  }
  return null;
}

function generateCurl(req: ApiRequest, resolve: (s: string) => string): string {
  const url = buildUrl(req, resolve);
  const headers = getHeaders(req, resolve);
  const body = getBody(req, resolve);
  const lines: string[] = [`curl -X ${req.method} '${url}'`];
  Object.entries(headers).forEach(([k, v]) => lines.push(`  -H '${k}: ${v}'`));
  if (body) lines.push(`  -d '${body.replace(/'/g, "\\'")}'`);
  return lines.join(' \\\n');
}

function generateFetch(req: ApiRequest, resolve: (s: string) => string): string {
  const url = buildUrl(req, resolve);
  const headers = getHeaders(req, resolve);
  const body = getBody(req, resolve);
  const opts: string[] = [`  method: '${req.method}'`];
  if (Object.keys(headers).length > 0) {
    const hLines = Object.entries(headers).map(([k, v]) => `    '${k}': '${v}'`).join(',\n');
    opts.push(`  headers: {\n${hLines}\n  }`);
  }
  if (body) opts.push(`  body: \`${body.replace(/`/g, '\\`')}\``);
  return `const response = await fetch('${url}', {\n${opts.join(',\n')}\n});\nconst data = await response.json();\nconsole.log(data);`;
}

function generateAxios(req: ApiRequest, resolve: (s: string) => string): string {
  const url = buildUrl(req, resolve);
  const headers = getHeaders(req, resolve);
  const body = getBody(req, resolve);
  const opts: string[] = [];
  if (Object.keys(headers).length > 0) {
    const hLines = Object.entries(headers).map(([k, v]) => `    '${k}': '${v}'`).join(',\n');
    opts.push(`  headers: {\n${hLines}\n  }`);
  }
  if (body) {
    try {
      opts.push(`  data: ${JSON.stringify(JSON.parse(body), null, 4).split('\n').join('\n  ')}`);
    } catch {
      opts.push(`  data: \`${body.replace(/`/g, '\\`')}\``);
    }
  }
  const method = req.method.toLowerCase();
  const optsStr = opts.length > 0 ? `, {\n${opts.join(',\n')}\n}` : '';
  return `const { data } = await axios.${method}('${url}'${optsStr});\nconsole.log(data);`;
}

function generatePython(req: ApiRequest, resolve: (s: string) => string): string {
  const url = buildUrl(req, resolve);
  const headers = getHeaders(req, resolve);
  const body = getBody(req, resolve);
  const lines: string[] = ['import requests', ''];
  const hStr = Object.entries(headers).map(([k, v]) => `    "${k}": "${v}"`).join(',\n');
  if (hStr) lines.push(`headers = {\n${hStr}\n}`, '');
  else lines.push('headers = {}', '');
  let dataArg = '';
  if (body) {
    lines.push(`payload = """${body}"""`, '');
    dataArg = ', data=payload';
  }
  lines.push(`response = requests.${req.method.toLowerCase()}("${url}", headers=headers${dataArg})`);
  lines.push('print(response.json())');
  return lines.join('\n');
}

function generateGo(req: ApiRequest, resolve: (s: string) => string): string {
  const url = buildUrl(req, resolve);
  const headers = getHeaders(req, resolve);
  const body = getBody(req, resolve);
  const lines = [
    'package main',
    '',
    'import (',
    '\t"fmt"',
    '\t"io"',
    '\t"net/http"',
    ...(body ? ['\t"strings"'] : []),
    ')',
    '',
    'func main() {',
  ];
  if (body) {
    lines.push(`\tbody := strings.NewReader(\`${body}\`)`);
    lines.push(`\treq, _ := http.NewRequest("${req.method}", "${url}", body)`);
  } else {
    lines.push(`\treq, _ := http.NewRequest("${req.method}", "${url}", nil)`);
  }
  Object.entries(headers).forEach(([k, v]) => {
    lines.push(`\treq.Header.Set("${k}", "${v}")`);
  });
  lines.push(
    '',
    '\tclient := &http.Client{}',
    '\tresp, _ := client.Do(req)',
    '\tdefer resp.Body.Close()',
    '\tbody2, _ := io.ReadAll(resp.Body)',
    '\tfmt.Println(string(body2))',
    '}',
  );
  return lines.join('\n');
}

function generateHttpie(req: ApiRequest, resolve: (s: string) => string): string {
  const url = buildUrl(req, resolve);
  const headers = getHeaders(req, resolve);
  const body = getBody(req, resolve);
  const parts = ['http', req.method, `'${url}'`];
  Object.entries(headers).forEach(([k, v]) => parts.push(`'${k}:${v}'`));
  if (body) parts.push(`<<<'${body.replace(/'/g, "\\'")}'`);
  return parts.join(' ');
}

const GENERATORS: Record<Lang, (req: ApiRequest, resolve: (s: string) => string) => string> = {
  curl:   generateCurl,
  fetch:  generateFetch,
  axios:  generateAxios,
  python: generatePython,
  go:     generateGo,
  httpie: generateHttpie,
};

export default function CodeGenerator({ request, resolveVariables }: Props) {
  const [lang, setLang] = useState<Lang>('curl');
  const [copied, setCopied] = useState(false);

  const code = useMemo(() => {
    try { return GENERATORS[lang](request, resolveVariables); }
    catch { return '// Error generating code'; }
  }, [lang, request, resolveVariables]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--surface-0)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <Code2 size={14} style={{ color: 'var(--primary)' }} />
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--on-surface-variant)', letterSpacing: '0.06em' }}>CODE GENERATOR</span>
        <div style={{ flex: 1 }} />
        <button
          onClick={handleCopy}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '5px 12px', borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border)', background: copied ? 'rgba(16,185,129,0.1)' : 'var(--surface-2)',
            color: copied ? 'var(--success)' : 'var(--on-surface-variant)',
            fontSize: 11, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
          }}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      {/* Language Selector */}
      <div style={{ display: 'flex', gap: 6, padding: '8px 14px', borderBottom: '1px solid var(--border)', background: 'var(--surface-1)', flexShrink: 0, overflowX: 'auto' }}>
        {LANGS.map(l => (
          <button
            key={l.id}
            onClick={() => setLang(l.id)}
            className={`body-type-btn ${lang === l.id ? 'active' : ''}`}
          >
            {l.label}
          </button>
        ))}
      </div>

      {/* Code Display */}
      <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
        <pre style={{
          margin: 0,
          fontFamily: 'var(--font-mono)',
          fontSize: 12,
          lineHeight: 1.7,
          color: '#d4d4d4',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-all',
        }}>
          {code}
        </pre>
      </div>
    </div>
  );
}
