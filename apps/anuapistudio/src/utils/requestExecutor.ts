import { v4 as uuidv4 } from 'uuid';
import type { ApiRequest, ApiResponse, Environment, KeyValuePair, TestResult } from '../types';

interface ExecuteRequestOptions {
  request: ApiRequest;
  environments: Environment[];
  activeEnvironmentId: string | null;
  requestTimeout: number;
  signal?: AbortSignal;
  resolveVariables: (text: string) => string;
  updateEnvironment: (envId: string, partial: Partial<Environment>) => void;
}

interface ScriptEnvironment {
  get: (key: string) => string | undefined;
  set: (key: string, value: unknown) => void;
  unset: (key: string) => void;
}

const BODY_CONTENT_TYPES: Partial<Record<ApiRequest['body']['type'], string>> = {
  json: 'application/json',
  text: 'text/plain',
  html: 'text/html',
  xml: 'application/xml',
  'x-www-form-urlencoded': 'application/x-www-form-urlencoded',
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function resolveTextWithEnvironments(
  text: string,
  environments: Environment[],
  activeEnvironmentId: string | null
) {
  if (!text) return text;
  const activeEnv = environments.find(e => e.id === activeEnvironmentId);
  const commonEnv = environments.find(e => e.isGlobal);
  const mergedVars: Record<string, string> = {};

  commonEnv?.variables.forEach(v => {
    if (v.enabled && v.key) mergedVars[v.key] = v.value;
  });
  activeEnv?.variables.forEach(v => {
    if (v.enabled && v.key) mergedVars[v.key] = v.value;
  });

  return Object.entries(mergedVars).reduce(
    (resolved, [key, value]) => resolved.replace(new RegExp(`{{\\s*${escapeRegExp(key)}\\s*}}`, 'g'), value),
    text
  );
}

function createScriptEnvironment(
  environments: Environment[],
  activeEnvironmentId: string | null,
  updateEnvironment: (envId: string, partial: Partial<Environment>) => void
): ScriptEnvironment {
  const activeEnv = environments.find(e => e.id === activeEnvironmentId);
  const commonEnv = environments.find(e => e.isGlobal);

  return {
    get: (key) => {
      const activeValue = activeEnv?.variables.find(v => v.enabled && v.key === key)?.value;
      if (activeValue !== undefined) return activeValue;
      return commonEnv?.variables.find(v => v.enabled && v.key === key)?.value;
    },
    set: (key, value) => {
      if (!activeEnv || !key) return;
      const variables = [...activeEnv.variables];
      const idx = variables.findIndex(v => v.key === key);
      const nextValue = String(value);
      if (idx >= 0) variables[idx] = { ...variables[idx], value: nextValue, enabled: true };
      else variables.push({ id: uuidv4(), key, value: nextValue, enabled: true });
      updateEnvironment(activeEnv.id, { variables });
    },
    unset: (key) => {
      if (!activeEnv || !key) return;
      updateEnvironment(activeEnv.id, { variables: activeEnv.variables.filter(v => v.key !== key) });
    },
  };
}

function enabledPairs(pairs: KeyValuePair[]) {
  return pairs.filter(p => p.enabled && p.key);
}

function applyAuth(request: ApiRequest, url: URL, headers: Record<string, string>, resolve: (s: string) => string) {
  if (request.auth.type === 'bearer' && request.auth.bearer?.token) {
    headers.Authorization = `Bearer ${resolve(request.auth.bearer.token)}`;
  }
  if (request.auth.type === 'oauth2' && request.auth.oauth2?.accessToken) {
    headers.Authorization = `${request.auth.oauth2.tokenType || 'Bearer'} ${resolve(request.auth.oauth2.accessToken)}`;
  }
  if (request.auth.type === 'basic' && request.auth.basic) {
    const username = resolve(request.auth.basic.username || '');
    const password = resolve(request.auth.basic.password || '');
    headers.Authorization = `Basic ${btoa(`${username}:${password}`)}`;
  }
  if (request.auth.type === 'api-key' && request.auth.apiKey?.key) {
    const key = resolve(request.auth.apiKey.key);
    const value = resolve(request.auth.apiKey.value || '');
    if (request.auth.apiKey.addTo === 'query') url.searchParams.set(key, value);
    else headers[key] = value;
  }
}

function buildBody(request: ApiRequest, headers: Record<string, string>, resolve: (s: string) => string) {
  if (['GET', 'HEAD'].includes(request.method) || request.body.type === 'none') return undefined;

  const contentType = BODY_CONTENT_TYPES[request.body.type];
  if (contentType && !Object.keys(headers).some(h => h.toLowerCase() === 'content-type')) {
    headers['Content-Type'] = contentType;
  }

  if (['json', 'text', 'html', 'xml'].includes(request.body.type)) {
    return resolve(request.body.raw);
  }

  if (request.body.type === 'x-www-form-urlencoded') {
    return enabledPairs(request.body.urlencoded)
      .map(p => `${encodeURIComponent(resolve(p.key))}=${encodeURIComponent(resolve(p.value))}`)
      .join('&');
  }

  if (request.body.type === 'form-data') {
    delete headers['Content-Type'];
    const form = new FormData();
    enabledPairs(request.body.formData).forEach(p => form.append(resolve(p.key), resolve(p.value)));
    return form;
  }

  return undefined;
}

function runScripts(
  request: ApiRequest,
  response: ApiResponse,
  env: ScriptEnvironment,
  requestContext: { url: string; method: string; headers: Record<string, string> }
): TestResult[] {
  const tests: TestResult[] = [];
  if (!request.testScript) return tests;

  let parsedJson: unknown = null;
  try { parsedJson = JSON.parse(response.body); } catch {}

  const responseContext = {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
    time: response.time,
    size: response.size,
    json: () => parsedJson,
    text: () => response.body,
  };

  const test = (name: string, fn: () => void) => {
    try {
      fn();
      tests.push({ name, passed: true });
    } catch (err) {
      tests.push({ name, passed: false, error: err instanceof Error ? err.message : String(err) });
    }
  };

  const expect = (actual: unknown) => ({
    toBe: (expected: unknown) => {
      if (actual !== expected) throw new Error(`Expected ${String(actual)} to be ${String(expected)}`);
    },
    toEqual: (expected: unknown) => {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error('Expected values to be deeply equal');
    },
    toContain: (expected: unknown) => {
      if (!String(actual).includes(String(expected))) throw new Error(`Expected ${String(actual)} to contain ${String(expected)}`);
    },
    toBeTruthy: () => {
      if (!actual) throw new Error(`Expected ${String(actual)} to be truthy`);
    },
  });

  try {
    new Function('env', 'request', 'response', 'test', 'expect', request.testScript)(
      env,
      requestContext,
      responseContext,
      test,
      expect
    );
  } catch (err) {
    tests.push({ name: 'Script execution', passed: false, error: err instanceof Error ? err.message : String(err) });
  }

  return tests;
}

export async function executeApiRequest(options: ExecuteRequestOptions): Promise<ApiResponse> {
  const { request, environments, activeEnvironmentId, requestTimeout, signal, updateEnvironment } = options;
  const env = createScriptEnvironment(environments, activeEnvironmentId, updateEnvironment);
  const resolve = options.resolveVariables;
  const requestContext = {
    url: request.url,
    method: request.method,
    headers: enabledPairs(request.headers).reduce<Record<string, string>>((acc, h) => {
      acc[resolve(h.key)] = resolve(h.value);
      return acc;
    }, {}),
  };

  if (request.preRequestScript) {
    new Function('env', 'request', request.preRequestScript)(env, requestContext);
  }

  const resolved = resolve(requestContext.url);
  const url = new URL(resolved.startsWith('http') ? resolved : `http://${resolved}`);
  enabledPairs(request.params).forEach(p => url.searchParams.set(resolve(p.key), resolve(p.value)));

  const headers = { ...requestContext.headers };
  applyAuth(request, url, headers, resolve);
  const body = buildBody(request, headers, resolve);

  const controller = new AbortController();
  const relayAbort = () => controller.abort();
  signal?.addEventListener('abort', relayAbort, { once: true });
  const timer = setTimeout(() => controller.abort(), requestTimeout || 30000);
  const startTime = Date.now();

  try {
    const res = await fetch(url.toString(), { method: request.method, headers, body, signal: controller.signal });
    const bodyText = await res.text();
    const responseHeaders: Record<string, string> = {};
    res.headers.forEach((value, key) => { responseHeaders[key] = value; });
    const response: ApiResponse = {
      status: res.status,
      statusText: res.statusText,
      headers: responseHeaders,
      body: bodyText,
      size: new Blob([bodyText]).size,
      time: Date.now() - startTime,
      timestamp: Date.now(),
    };
    response.tests = runScripts(request, response, env, { ...requestContext, url: url.toString() });
    return response;
  } catch (err) {
    const isTimeout = err instanceof DOMException && err.name === 'AbortError' && !signal?.aborted;
    if (signal?.aborted) throw err;
    return {
      status: 0,
      statusText: isTimeout ? 'Request Timeout' : 'Network Error',
      headers: {},
      body: isTimeout ? `Request timed out after ${requestTimeout || 30000}ms` : err instanceof Error ? err.message : String(err),
      size: 0,
      time: Date.now() - startTime,
      timestamp: Date.now(),
      tests: [],
    };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', relayAbort);
  }
}
