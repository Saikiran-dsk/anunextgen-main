import { v4 as uuidv4 } from 'uuid';
import type { AuthConfig, BodyType, Collection, ApiRequest, HttpMethod, KeyValuePair, RequestFolder } from '../types';

const now = () => Date.now();
const methods = new Set<HttpMethod>(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']);

const pair = (key = '', value = '', enabled = true, description?: string): KeyValuePair => ({
  id: uuidv4(),
  key: String(key ?? ''),
  value: String(value ?? ''),
  enabled,
  description,
});

const methodOf = (value: unknown): HttpMethod => {
  const upper = String(value || 'GET').toUpperCase() as HttpMethod;
  return methods.has(upper) ? upper : 'GET';
};

const emptyBody = (): ApiRequest['body'] => ({ type: 'none', raw: '', formData: [], urlencoded: [] });

const makeRequest = (collectionId: string, partial: Partial<ApiRequest>): ApiRequest => ({
  id: uuidv4(),
  collectionId,
  name: 'Imported Request',
  method: 'GET',
  url: '',
  params: [],
  headers: [],
  body: emptyBody(),
  auth: { type: 'none' },
  createdAt: now(),
  updatedAt: now(),
  ...partial,
});

function postmanAuth(auth: any): AuthConfig {
  if (!auth?.type) return { type: 'none' };
  const values = Object.fromEntries((auth[auth.type] || []).map((item: any) => [item.key, item.value]));
  if (auth.type === 'bearer') return { type: 'bearer', bearer: { token: values.token || '' } };
  if (auth.type === 'basic') return { type: 'basic', basic: { username: values.username || '', password: values.password || '' } };
  if (auth.type === 'apikey') {
    return { type: 'api-key', apiKey: { key: values.key || '', value: values.value || '', addTo: values.in === 'query' ? 'query' : 'header' } };
  }
  if (auth.type === 'oauth2') return { type: 'oauth2', oauth2: { accessToken: values.accessToken || '', tokenType: 'Bearer' } };
  return { type: 'none' };
}

function postmanBody(body: any): ApiRequest['body'] {
  if (!body?.mode) return emptyBody();
  if (body.mode === 'raw') {
    const language = body.options?.raw?.language;
    const type: BodyType = language === 'xml' ? 'xml' : language === 'html' ? 'html' : language === 'text' ? 'text' : 'json';
    return { ...emptyBody(), type, raw: body.raw || '' };
  }
  if (body.mode === 'urlencoded') {
    return { ...emptyBody(), type: 'x-www-form-urlencoded', urlencoded: (body.urlencoded || []).map((p: any) => pair(p.key, p.value, !p.disabled, p.description)) };
  }
  if (body.mode === 'formdata') {
    return { ...emptyBody(), type: 'form-data', formData: (body.formdata || []).map((p: any) => pair(p.key, p.value ?? p.src ?? '', !p.disabled, p.description)) };
  }
  return emptyBody();
}

function parsePostmanItems(items: any[], collectionId: string, requests: ApiRequest[], folders: RequestFolder[], parent?: RequestFolder) {
  items.forEach(item => {
    if (item.request) {
      const req = makeRequest(collectionId, {
        name: item.name || 'Postman Request',
        method: methodOf(item.request.method),
        url: typeof item.request.url === 'string' ? item.request.url : item.request.url?.raw || '',
        headers: (item.request.header || []).map((h: any) => pair(h.key, h.value, !h.disabled, h.description)),
        params: (item.request.url?.query || []).map((q: any) => pair(q.key, q.value, !q.disabled, q.description)),
        body: postmanBody(item.request.body),
        auth: postmanAuth(item.request.auth),
        preRequestScript: (item.event || []).find((e: any) => e.listen === 'prerequest')?.script?.exec?.join('\n') || '',
        testScript: (item.event || []).find((e: any) => e.listen === 'test')?.script?.exec?.join('\n') || '',
      });
      requests.push(req);
      parent?.requestIds.push(req.id);
      return;
    }
    if (item.item) {
      const folder: RequestFolder = { id: uuidv4(), name: item.name || 'Folder', requestIds: [], subFolders: [] };
      if (parent) parent.subFolders.push(folder);
      else folders.push(folder);
      parsePostmanItems(item.item, collectionId, requests, folders, folder);
    }
  });
}

function insomniaAuth(res: any): AuthConfig {
  const auth = res.authentication || {};
  if (auth.type === 'bearer') return { type: 'bearer', bearer: { token: auth.token || '' } };
  if (auth.type === 'basic') return { type: 'basic', basic: { username: auth.username || '', password: auth.password || '' } };
  if (auth.type === 'apikey') return { type: 'api-key', apiKey: { key: auth.key || '', value: auth.value || '', addTo: auth.addTo === 'queryParams' ? 'query' : 'header' } };
  return { type: 'none' };
}

function insomniaBody(body: any): ApiRequest['body'] {
  if (!body) return emptyBody();
  if (body.mimeType?.includes('json')) return { ...emptyBody(), type: 'json', raw: body.text || '' };
  if (body.mimeType?.includes('xml')) return { ...emptyBody(), type: 'xml', raw: body.text || '' };
  if (body.mimeType?.includes('x-www-form-urlencoded')) return { ...emptyBody(), type: 'x-www-form-urlencoded', urlencoded: (body.params || []).map((p: any) => pair(p.name, p.value, !p.disabled)) };
  if (body.mimeType?.includes('multipart/form-data')) return { ...emptyBody(), type: 'form-data', formData: (body.params || []).map((p: any) => pair(p.name, p.value, !p.disabled)) };
  if (body.text) return { ...emptyBody(), type: 'text', raw: body.text };
  return emptyBody();
}

function bruBlock(text: string, blockName: string) {
  const match = text.match(new RegExp(`${blockName}\\s*\\{([\\s\\S]*?)\\n\\}`, 'i'));
  return match?.[1] || '';
}

function bruKeyValues(block: string) {
  return block
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const disabled = line.startsWith('~');
      const clean = disabled ? line.slice(1).trim() : line;
      const idx = clean.indexOf(':');
      return idx >= 0 ? pair(clean.slice(0, idx).trim(), clean.slice(idx + 1).trim(), !disabled) : null;
    })
    .filter((item): item is KeyValuePair => Boolean(item));
}

export const CollectionConverter = {
  fromPostman: (json: any): Collection => {
    const collId = uuidv4();
    const requests: ApiRequest[] = [];
    const folders: RequestFolder[] = [];
    if (json.item) parsePostmanItems(json.item, collId, requests, folders);
    return {
      id: collId,
      name: json.info?.name || 'Imported Postman',
      description: typeof json.info?.description === 'string' ? json.info.description : '',
      requests,
      folders,
      auth: postmanAuth(json.auth),
      createdAt: now(),
      updatedAt: now(),
    };
  },

  fromInsomnia: (json: any): Collection => {
    const collId = uuidv4();
    const requests = (json.resources || [])
      .filter((res: any) => res._type === 'request')
      .map((res: any) => makeRequest(collId, {
        name: res.name || 'Insomnia Request',
        method: methodOf(res.method),
        url: res.url || '',
        headers: (res.headers || []).map((h: any) => pair(h.name, h.value, !h.disabled)),
        params: (res.parameters || []).map((p: any) => pair(p.name, p.value, !p.disabled)),
        body: insomniaBody(res.body),
        auth: insomniaAuth(res),
      }));

    return {
      id: collId,
      name: json.name || json.__export_format || 'Imported Insomnia',
      requests,
      folders: [],
      createdAt: now(),
      updatedAt: now(),
    };
  },

  fromBruno: (text: string, filename: string): Collection => {
    const collId = uuidv4();
    const meta = bruBlock(text, 'meta');
    const requestBlock = bruBlock(text, 'get|post|put|patch|delete|head|options') || bruBlock(text, 'http');
    const methodMatch = text.match(/\b(get|post|put|patch|delete|head|options)\s*\{/i);
    const url = requestBlock.match(/url\s*:\s*(.+)/i)?.[1]?.trim() || '';
    const rawJson = bruBlock(text, 'body:json') || bruBlock(text, 'body');
    const rawText = rawJson.trim();
    const request = makeRequest(collId, {
      name: meta.match(/name\s*:\s*(.+)/i)?.[1]?.trim() || filename.replace(/\.bru$/i, ''),
      method: methodOf(methodMatch?.[1] || requestBlock.match(/method\s*:\s*(.+)/i)?.[1]),
      url,
      headers: bruKeyValues(bruBlock(text, 'headers')),
      params: bruKeyValues(bruBlock(text, 'params:query') || bruBlock(text, 'query')),
      body: rawText ? { ...emptyBody(), type: 'json', raw: rawText } : emptyBody(),
      auth: { type: 'none' },
      preRequestScript: bruBlock(text, 'script:pre-request'),
      testScript: bruBlock(text, 'tests'),
    });

    return {
      id: collId,
      name: filename.replace(/\.(bru|anu)$/i, '') || 'Imported Bruno',
      requests: [request],
      folders: [],
      createdAt: now(),
      updatedAt: now(),
    };
  },

  fromSoapUI: (text: string): Collection => {
    const collId = uuidv4();
    const doc = new DOMParser().parseFromString(text, 'text/xml');
    const nodes = Array.from(doc.querySelectorAll('request'));
    const requests = nodes.map((node, idx) => makeRequest(collId, {
      name: node.getAttribute('name') || `SOAP Request ${idx + 1}`,
      method: 'POST',
      url: node.querySelector('endpoint')?.textContent || '',
      headers: [pair('Content-Type', 'text/xml')],
      body: { ...emptyBody(), type: 'xml', raw: node.querySelector('request')?.textContent || '' },
      auth: { type: 'none' },
    }));
    return { id: collId, name: 'Imported SoapUI', requests, folders: [], createdAt: now(), updatedAt: now() };
  },

  toPostman: (collection: Collection) => ({
    info: {
      name: collection.name,
      description: collection.description || '',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    },
    item: collection.requests.map(req => ({
      name: req.name,
      request: {
        method: req.method,
        header: req.headers.map(h => ({ key: h.key, value: h.value, disabled: !h.enabled, description: h.description })),
        url: { raw: req.url, query: req.params.map(p => ({ key: p.key, value: p.value, disabled: !p.enabled, description: p.description })) },
        auth: req.auth.type === 'none' ? undefined : req.auth,
        body: ['json', 'text', 'html', 'xml'].includes(req.body.type)
          ? { mode: 'raw', raw: req.body.raw, options: { raw: { language: req.body.type } } }
          : req.body.type === 'x-www-form-urlencoded'
            ? { mode: 'urlencoded', urlencoded: req.body.urlencoded.map(p => ({ key: p.key, value: p.value, disabled: !p.enabled })) }
            : req.body.type === 'form-data'
              ? { mode: 'formdata', formdata: req.body.formData.map(p => ({ key: p.key, value: p.value, disabled: !p.enabled })) }
              : undefined,
      },
      event: [
        req.preRequestScript ? { listen: 'prerequest', script: { type: 'text/javascript', exec: req.preRequestScript.split('\n') } } : null,
        req.testScript ? { listen: 'test', script: { type: 'text/javascript', exec: req.testScript.split('\n') } } : null,
      ].filter(Boolean),
    })),
  }),
};
