// ============================================================
// ANU API STUDIO — CORE TYPES
// ============================================================

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

export interface KeyValuePair {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
  description?: string;
}

export interface ApiRequest {
  id: string;
  name: string;
  method: HttpMethod;
  url: string;
  params: KeyValuePair[];
  headers: KeyValuePair[];
  body: RequestBody;
  auth: AuthConfig;
  preRequestScript?: string;
  testScript?: string;
  collectionId?: string;
  folderId?: string;
  createdAt: number;
  updatedAt: number;
}

export type BodyType = 'none' | 'json' | 'text' | 'html' | 'xml' | 'form-data' | 'x-www-form-urlencoded';

export interface RequestBody {
  type: BodyType;
  raw: string;
  formData: KeyValuePair[];
  urlencoded: KeyValuePair[];
}

export type AuthType = 'none' | 'bearer' | 'basic' | 'api-key' | 'oauth2';

export interface AuthConfig {
  type: AuthType;
  bearer?: { token: string };
  basic?: { username: string; password: string };
  apiKey?: { key: string; value: string; addTo: 'header' | 'query' };
  oauth2?: { accessToken: string; tokenType: string };
}

export interface RequestFolder {
  id: string;
  name: string;
  requestIds: string[];
  subFolders: RequestFolder[];
}

export type ClientCertificateType = 'cert' | 'pfx';

export interface ClientCertificate {
  id: string;
  domain: string;
  type: ClientCertificateType;
  certFileName?: string;
  certFileData?: string;
  keyFileName?: string;
  keyFileData?: string;
  pfxFileName?: string;
  pfxFileData?: string;
  passphrase?: string;
  enabled: boolean;
}

export interface Collection {
  id: string;
  name: string;
  description?: string;
  requests: ApiRequest[];
  folders: RequestFolder[];
  auth?: AuthConfig;
  headers?: KeyValuePair[];       // sent with every request in this collection
  variables?: KeyValuePair[];     // accessible via {{varName}} in all requests
  preRequestScript?: string;      // runs before every request in this collection
  testScript?: string;            // runs after every request in this collection
  clientCertificates?: ClientCertificate[];
  createdAt: number;
  updatedAt: number;
}

export interface Environment {
  id: string;
  name: string;
  variables: KeyValuePair[];
  isGlobal?: boolean;
  createdAt: number;
}

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  size: number;
  time: number;
  timestamp: number;
  tests?: TestResult[];
}

export interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

export interface Tab {
  id: string;
  requestId?: string;
  name: string;
  isDirty: boolean;
  request: ApiRequest;
  response: ApiResponse | null;
  isLoading: boolean;
  error?: string;
}

export interface HistoryEntry {
  id: string;
  request: ApiRequest;
  response: ApiResponse | null;
  timestamp: number;
}

// --- Runner Types ---
export type RunnerStatus = 'idle' | 'running' | 'done';

export interface RunnerResult {
  requestId: string;
  requestName: string;
  method: HttpMethod;
  url: string;
  status?: number;
  time?: number;
  error?: string;
  passed: boolean;
  tests?: TestResult[];
}

export interface CollectionRunConfig {
  collectionId: string;
  environmentId?: string;
  delay: number;
  iterations: number;
}
