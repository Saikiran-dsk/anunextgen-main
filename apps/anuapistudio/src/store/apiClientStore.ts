import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type {
  ApiRequest, Collection, Environment, Tab, HistoryEntry,
  HttpMethod, KeyValuePair, ApiResponse, RunnerResult, RunnerStatus
} from '../types';
import {
  pickDirectory, loadCollectionFromHandle, saveRequestToFile, deleteRequestFile,
  deleteCollectionFolder, loadCollectionMetadata, saveCollectionMetadata,
  saveCollectionConfig,
  loadWorkspaceCollections, createCollectionInWorkspace, saveWorkspaceMetadata
} from '../utils/fileSystem';
import { saveWorkspaceHandle, loadWorkspaceHandle, verifyWorkspaceHandle, clearWorkspaceHandle } from '../utils/workspaceStorage';
import { resolveTextWithEnvironments } from '../utils/requestExecutor';

// ─── Default Script Templates ────────────────────────────────────────

/** Shown in the PRE-REQUEST SCRIPT editor for every new endpoint. */
const DEFAULT_PRE_REQUEST_SCRIPT = `
// ─── PRE-REQUEST SCRIPT ───────────────────────────────────────────────
// This script runs BEFORE the request is sent.
// Use it to set / modify environment variables, add dynamic headers, etc.
//
// Available globals:
//   env.get(key)        → read a variable from the active environment
//   env.set(key, val)   → write a variable to the active environment
//   env.unset(key)      → delete a variable from the active environment
//   request.url         → the resolved request URL (string)
//   request.method      → HTTP method string  ("GET", "POST", …)
//   request.headers     → key→value object of request headers
//
// Example — attach a timestamp header:
// request.headers["X-Request-Time"] = new Date().toISOString();
//
// Example — generate a Bearer token from env variables:
// const token = env.get("auth_token");
// if (token) request.headers["Authorization"] = "Bearer " + token;
`.trimStart();

/** Shown in the TESTS / POST-RESPONSE editor for every new endpoint. */
const DEFAULT_TEST_SCRIPT = `
// ─── TESTS / POST-RESPONSE SCRIPT ────────────────────────────────────
// This script runs AFTER the response is received.
// Use it to assert response values and extract data into env variables.
//
// Available globals:
//   response.status        → HTTP status code  (number)
//   response.statusText    → e.g. "OK", "Not Found"
//   response.headers       → key→value object of response headers
//   response.time          → round-trip time in milliseconds
//   response.size          → response body size in bytes
//   response.json()        → parsed JSON body (or null if not JSON)
//   response.text()        → raw response body string
//   request.url / .method  → echoed request info
//   env.get / .set / .unset → environment variable helpers
//   test(name, fn)         → register a named test assertion
//   expect(val)            → chainable assertion helper
//     .toBe(expected)      → strict equality
//     .toEqual(expected)   → deep equality
//     .toContain(expected) → string / array contains
//     .toBeTruthy()        → truthy check

// ── 1. Status checks ─────────────────────────────────────────────────
test("Status is 200 OK", () => {
  expect(response.status).toBe(200);
});

test("Status is in the 2xx range", () => {
  if (response.status < 200 || response.status >= 300) {
    throw new Error("Expected a 2xx status, got " + response.status);
  }
});

// ── 2. Response-time check ───────────────────────────────────────────
test("Response time is under 2 000 ms", () => {
  if (response.time > 2000) {
    throw new Error("Response took " + response.time + "ms (limit: 2000ms)");
  }
});

// ── 3. Content-Type header ───────────────────────────────────────────
test("Content-Type includes application/json", () => {
  const ct = response.headers["content-type"] || "";
  expect(ct).toContain("application/json");
});

// ── 4. Body is valid JSON ────────────────────────────────────────────
test("Response body is valid JSON", () => {
  const body = response.json();
  if (body === null) throw new Error("Body is not valid JSON");
});

// ── 5. Body is not empty ─────────────────────────────────────────────
test("Response body is not empty", () => {
  const text = response.text();
  if (!text || text.trim() === "") throw new Error("Response body is empty");
});

// ── 6. Extract & store a value in the environment ───────────────────
// Uncomment and adjust the key path to suit your API:
// const body = response.json();
// if (body && body.data && body.data.token) {
//   env.set("auth_token", body.data.token);
// }
`.trimStart();

// ─── Default Request Factory ────────────────────────────────────────
const makeRequest = (partial?: Partial<ApiRequest>): ApiRequest => ({
  id: uuidv4(),
  name: 'Untitled Request',
  method: 'GET',
  url: '',
  params: [],
  headers: [],
  body: { type: 'none', raw: '', formData: [], urlencoded: [] },
  auth: { type: 'none' },
  preRequestScript: DEFAULT_PRE_REQUEST_SCRIPT,
  testScript: DEFAULT_TEST_SCRIPT,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  ...partial
});

const makeTab = (partial?: Partial<Tab>): Tab => ({
  id: uuidv4(),
  name: 'Untitled Request',
  isDirty: false,
  request: makeRequest(),
  response: null,
  isLoading: false,
  ...partial
});

const ensureUniqueName = (name: string, environments: Environment[], excludeId?: string) => {
  const existingNames = environments
    .filter(e => e.id !== excludeId)
    .map(e => e.name);
  
  if (!existingNames.includes(name)) return name;
  
  let counter = 1;
  let newName = `${name} (${counter})`;
  while (existingNames.includes(newName)) {
    counter++;
    newName = `${name} (${counter})`;
  }
  return newName;
};

interface ApiClientState {
  // Workspace
  workspaceHandle: FileSystemDirectoryHandle | null;  // in-memory only
  workspaceReady: boolean;
  workspaceName: string | null;  // persisted so we can show it on reload
  workspaceLoading: boolean;
  workspaceError: string | null;

  // Collections
  collections: Collection[];
  activeCollectionId: string | null;
  directoryHandles: Record<string, FileSystemDirectoryHandle>; // Non-serializable

  // Environments
  environments: Environment[];
  activeEnvironmentId: string | null;

  // Tabs
  tabs: Tab[];
  activeTabId: string | null;

  // History
  history: HistoryEntry[];
  maxHistory: number;

  // UI State
  activeView: 'request' | 'environments' | 'history' | 'runner' | 'settings' | 'collection';
  sidebarWidth: number;

  sidebarPanel: 'collections' | 'environments' | 'history';
  showRunner: boolean;
  expandedFolders: Set<string>;

  // Runner State
  runnerStatus: RunnerStatus;
  runnerResults: RunnerResult[];
  runnerCollectionId: string | null;

  // Settings
  requestTimeout: number;
  proxyEnabled: boolean;
  proxyHost: string;
  proxyPort: number;
  sslVerify: boolean;
  fontSize: number;
  theme: 'anu-dark' | 'bruno-light' | 'midnight' | 'dracula' | 'nord' | 'solarized';

  // Actions — Tabs
  addTab: (request?: Partial<ApiRequest>) => string;
  closeTab: (tabId: string) => void;
  setActiveTab: (tabId: string) => void;
  updateTabRequest: (tabId: string, partial: Partial<ApiRequest>) => void;
  saveTab: (tabId: string) => void;  // clears isDirty without re-marking it
  setTabResponse: (tabId: string, response: ApiResponse | null) => void;
  setTabLoading: (tabId: string, loading: boolean) => void;
  openRequestInTab: (request: ApiRequest) => void;

  // Actions — Collections
  openCollection: () => Promise<void>;
  addCollection: (name: string, description?: string) => Promise<Collection>;
  updateCollection: (collectionId: string, partial: Partial<Collection>) => void;
  deleteCollection: (collectionId: string) => void;
  addRequestToCollection: (collectionId: string, request?: Partial<ApiRequest>) => Promise<ApiRequest>;
  updateRequest: (collectionId: string, requestId: string, partial: Partial<ApiRequest>) => Promise<void>;
  deleteRequest: (collectionId: string, requestId: string) => void;

  // Actions — Folders (sub-collections)
  addFolder: (collectionId: string, name: string, parentFolderId?: string) => void;
  renameFolder: (collectionId: string, folderId: string, name: string) => void;
  deleteFolder: (collectionId: string, folderId: string) => void;
  addRequestToFolder: (collectionId: string, folderId: string, request?: Partial<ApiRequest>) => Promise<ApiRequest>;

  // Actions — Environments
  addEnvironment: (name: string) => Environment;
  updateEnvironment: (envId: string, partial: Partial<Environment>) => void;
  deleteEnvironment: (envId: string) => void;
  setActiveEnvironment: (envId: string | null) => void;
  setCommonEnvironment: (envId: string | null) => void;

  // UI Actions
  resolveVariables: (text: string) => string;
  // Layout State
  layoutMode: 'horizontal' | 'vertical';
  setLayoutMode: (mode: 'horizontal' | 'vertical') => void;

  // Pane View State
  paneMode: 'split' | 'request' | 'response';
  setPaneMode: (mode: 'split' | 'request' | 'response') => void;

  setSidebarWidth: (width: number) => void;


  setSidebarPanel: (panel: 'collections' | 'environments' | 'history') => void;
  setActiveView: (view: 'request' | 'environments' | 'history' | 'runner' | 'settings' | 'collection') => void;
  viewCollection: (collectionId: string) => void;  // open collection detail page
  toggleRunner: () => void;

  addToHistory: (entry: Omit<HistoryEntry, 'id'>) => void;
  clearHistory: () => void;
  importCollection: (collection: Collection) => void;

  // Runner Actions
  setRunnerStatus: (status: RunnerStatus) => void;
  addRunnerResult: (result: RunnerResult) => void;
  clearRunnerResults: () => void;
  setRunnerCollectionId: (id: string | null) => void;

  // Settings Actions
  updateSettings: (settings: Partial<{
    requestTimeout: number;
    proxyEnabled: boolean;
    proxyHost: string;
    proxyPort: number;
    sslVerify: boolean;
    fontSize: number;
    theme: ApiClientState['theme'];
  }>) => void;

  // Actions — Workspace
  initWorkspace: () => Promise<void>;   // called on app mount — tries to restore saved handle
  pickWorkspace: () => Promise<void>;   // user picks a new folder
  changeWorkspace: () => Promise<void>; // explicit workspace change

  syncMetadata: () => Promise<void>;
}


export const useApiClientStore = create<ApiClientState>()(
  persist(
    (set, get) => ({
      collections: [],
      activeCollectionId: null,
      directoryHandles: {},
      environments: [],
      activeEnvironmentId: null,
      tabs: [],
      activeTabId: null,
      history: [],
      maxHistory: 100,
      sidebarWidth: 304,
      activeView: 'request',
      sidebarPanel: 'collections',
      showRunner: false,
      expandedFolders: new Set(),
      runnerStatus: 'idle',
      runnerResults: [],
      runnerCollectionId: null,
      layoutMode: 'horizontal',
      paneMode: 'split',

      // Workspace
      workspaceHandle: null,
      workspaceReady: false,
      workspaceName: null,
      workspaceLoading: false,
      workspaceError: null,

      // Settings defaults
      requestTimeout: 30000,
      proxyEnabled: false,
      proxyHost: '',
      proxyPort: 8080,
      sslVerify: true,
      fontSize: 13,
      theme: 'anu-dark',

      // ── Actions ──────────────────────────────────────────────────
      setActiveView: (view) => set({ activeView: view }),
      setLayoutMode: (mode) => set({ layoutMode: mode, paneMode: 'split' }),
      setPaneMode: (mode) => set({ paneMode: mode }),


      addTab: (requestPartial) => {
        const request = makeRequest(requestPartial);
        const tab = makeTab({ request, name: request.name });
        set(s => ({ tabs: [...s.tabs, tab], activeTabId: tab.id }));
        return tab.id;
      },

      closeTab: (tabId) => {
        const { tabs, activeTabId } = get();
        const next = tabs.filter(t => t.id !== tabId);
        let newActiveId = activeTabId;
        if (activeTabId === tabId) {
          const idx = tabs.findIndex(t => t.id === tabId);
          newActiveId = next[Math.min(idx, next.length - 1)]?.id ?? null;
        }
        set({ tabs: next, activeTabId: newActiveId });
      },

      setActiveTab: (tabId) => set({ activeTabId: tabId }),

      updateTabRequest: (tabId, partial) => {
        set(s => ({
          tabs: s.tabs.map(t =>
            t.id === tabId
              ? { ...t, isDirty: true, request: { ...t.request, ...partial, updatedAt: Date.now() }, name: (partial.name ?? t.request.name) || t.name }
              : t
          )
        }));
        
        // Auto-save if it belongs to a FS collection
        const tab = get().tabs.find(t => t.id === tabId);
        if (tab?.request.collectionId) {
          get().updateRequest(tab.request.collectionId, tab.request.id, partial);
        }
      },

      // Marks tab as clean (saved) — does NOT trigger isDirty=true
      saveTab: (tabId) => {
        const tab = get().tabs.find(t => t.id === tabId);
        if (!tab) return;
        set(s => ({
          tabs: s.tabs.map(t =>
            t.id === tabId ? { ...t, isDirty: false } : t
          )
        }));
        // Persist to collection if backed by one
        if (tab.request.collectionId) {
          get().updateRequest(tab.request.collectionId, tab.request.id, tab.request);
        }
      },

      setTabResponse: (tabId, response) => set(s => ({ tabs: s.tabs.map(t => t.id === tabId ? { ...t, response } : t) })),
      setTabLoading: (tabId, isLoading) => set(s => ({ tabs: s.tabs.map(t => t.id === tabId ? { ...t, isLoading } : t) })),

      openRequestInTab: (request) => {
        const existing = get().tabs.find(t => t.request.id === request.id);
        if (existing) set({ activeTabId: existing.id, activeView: 'request' });
        else {
          const tab = makeTab({ request, name: request.name });
          set(s => ({ tabs: [...s.tabs, tab], activeTabId: tab.id, activeView: 'request' }));
        }
      },

      openCollection: async () => {
        const handle = await pickDirectory();
        if (!handle) return;
        const collection = await loadCollectionFromHandle(handle);
        const metadata = await loadCollectionMetadata(handle);
        
        set(s => ({
          collections: [...s.collections, collection],
          directoryHandles: { ...s.directoryHandles, [collection.id]: handle },
          activeCollectionId: collection.id,
          environments: [...s.environments, ...metadata.environments.filter(e => !s.environments.find(se => se.id === e.id))],
          history: [...metadata.history, ...s.history].slice(0, 100)
        }));
      },

      addCollection: async (name, description) => {
        const { workspaceHandle } = get();
        if (workspaceHandle) {
          // Create as a real folder inside the workspace
          try {
            const { collection, handle } = await createCollectionInWorkspace(workspaceHandle, name);
            if (description) collection.description = description;
            set(s => ({
              collections: [...s.collections, collection],
              directoryHandles: { ...s.directoryHandles, [collection.id]: handle },
              activeCollectionId: collection.id,
            }));
            return collection;
          } catch (err) {
            console.error('Failed to create collection in workspace:', err);
          }
        }
        // Fallback: in-memory only
        const coll: Collection = { id: uuidv4(), name, description, requests: [], folders: [], createdAt: Date.now(), updatedAt: Date.now() };
        set(s => ({ collections: [...s.collections, coll], activeCollectionId: coll.id }));
        return coll;
      },

      updateCollection: (id, partial) => {
        let updated: Collection | undefined;
        set(s => ({
          collections: s.collections.map(c => {
            if (c.id !== id) return c;
            updated = { ...c, ...partial };
            return updated;
          }),
        }));
        const handle = get().directoryHandles[id];
        if (handle && updated) void saveCollectionConfig(handle, updated);
      },
      deleteCollection: (id) => {
        // Capture workspace handle and collection folder name BEFORE clearing state
        const { workspaceHandle, directoryHandles } = get();
        const collHandle = directoryHandles[id];

        set(s => {
          const requestIds = new Set(
            (s.collections.find(c => c.id === id)?.requests || []).map(r => r.id)
          );
          const remainingTabs = s.tabs.filter(t => !requestIds.has(t.request.id));
          const activeStillExists = remainingTabs.find(t => t.id === s.activeTabId);
          const newActiveTabId = activeStillExists
            ? s.activeTabId
            : remainingTabs[remainingTabs.length - 1]?.id ?? null;
          const nextHandles = { ...s.directoryHandles };
          delete nextHandles[id];
          return {
            collections: s.collections.filter(c => c.id !== id),
            tabs: remainingTabs,
            activeTabId: newActiveTabId,
            directoryHandles: nextHandles,
          };
        });

        // Permanently remove the folder from the workspace on disk
        if (workspaceHandle && collHandle) {
          deleteCollectionFolder(workspaceHandle, collHandle.name);
        }
      },

      addRequestToCollection: async (collectionId, partial) => {
        const request = makeRequest({ ...partial, collectionId });
        set(s => ({
          collections: s.collections.map(c => c.id === collectionId ? { ...c, requests: [...c.requests, request] } : c)
        }));
        
        const handle = get().directoryHandles[collectionId];
        if (handle) await saveRequestToFile(handle, request);
        return request;
      },

      updateRequest: async (collectionId, requestId, partial) => {
        let updatedRequest: ApiRequest | undefined;
        set(s => ({
          collections: s.collections.map(c => {
            if (c.id !== collectionId) return c;
            return {
              ...c,
              requests: c.requests.map(r => {
                if (r.id !== requestId) return r;
                updatedRequest = { ...r, ...partial, updatedAt: Date.now() };
                return updatedRequest;
              }),
            };
          }),
          tabs: s.tabs.map(t => {
            if (t.request.id !== requestId) return t;
            const nextRequest = { ...t.request, ...partial, updatedAt: Date.now() };
            return { ...t, request: nextRequest, name: nextRequest.name };
          }),
        }));

        const handle = get().directoryHandles[collectionId];
        if (handle && updatedRequest) await saveRequestToFile(handle, updatedRequest);
      },

      deleteRequest: (collectionId, requestId) => {
        set(s => {
          const remainingTabs = s.tabs.filter(t => t.request.id !== requestId);
          const activeStillExists = remainingTabs.find(t => t.id === s.activeTabId);
          const newActiveTabId = activeStillExists
            ? s.activeTabId
            : remainingTabs[remainingTabs.length - 1]?.id ?? null;
          return {
            collections: s.collections.map(c =>
              c.id === collectionId
                ? { ...c, requests: c.requests.filter(r => r.id !== requestId) }
                : c
            ),
            tabs: remainingTabs,
            activeTabId: newActiveTabId,
          };
        });
        // Permanently delete the file from disk if backed by a workspace
        const handle = get().directoryHandles[collectionId];
        if (handle) deleteRequestFile(handle, requestId);
      },

      addFolder: (collectionId, name, parentFolderId) => {
        const newFolder = { id: uuidv4(), name, requestIds: [], subFolders: [] };
        set(s => ({
          collections: s.collections.map(c => {
            if (c.id !== collectionId) return c;
            if (!parentFolderId) {
              return { ...c, folders: [...c.folders, newFolder] };
            }
            // Recursively add to parent folder
            const addToFolder = (folders: typeof c.folders): typeof c.folders =>
              folders.map(f => f.id === parentFolderId
                ? { ...f, subFolders: [...f.subFolders, newFolder] }
                : { ...f, subFolders: addToFolder(f.subFolders) }
              );
            return { ...c, folders: addToFolder(c.folders) };
          })
        }));
      },

      renameFolder: (collectionId, folderId, name) => {
        set(s => ({
          collections: s.collections.map(c => {
            if (c.id !== collectionId) return c;
            const renameInFolders = (folders: typeof c.folders): typeof c.folders =>
              folders.map(f => f.id === folderId
                ? { ...f, name }
                : { ...f, subFolders: renameInFolders(f.subFolders) }
              );
            return { ...c, folders: renameInFolders(c.folders) };
          })
        }));
      },

      deleteFolder: (collectionId, folderId) => {
        set(s => ({
          collections: s.collections.map(c => {
            if (c.id !== collectionId) return c;
            const removeFolder = (folders: typeof c.folders): typeof c.folders =>
              folders.filter(f => f.id !== folderId).map(f => ({ ...f, subFolders: removeFolder(f.subFolders) }));
            return { ...c, folders: removeFolder(c.folders) };
          })
        }));
      },

      addRequestToFolder: async (collectionId, folderId, partial) => {
        const request = makeRequest({ ...partial, collectionId, folderId });
        set(s => ({
          collections: s.collections.map(c => {
            if (c.id !== collectionId) return c;
            const addToFolder = (folders: typeof c.folders): typeof c.folders =>
              folders.map(f => f.id === folderId
                ? { ...f, requestIds: [...f.requestIds, request.id] }
                : { ...f, subFolders: addToFolder(f.subFolders) }
              );
            return { ...c, requests: [...c.requests, request], folders: addToFolder(c.folders) };
          })
        }));
        return request;
      },

      addEnvironment: (name) => {
        const uniqueName = ensureUniqueName(name, get().environments);
        const env: Environment = { id: uuidv4(), name: uniqueName, variables: [], createdAt: Date.now() };
        set(s => ({ environments: [...s.environments, env] }));
        get().syncMetadata();
        return env;
      },
      updateEnvironment: (id, partial) => {
        set(s => {
          let updatedName = partial.name;
          if (updatedName !== undefined) {
             updatedName = ensureUniqueName(updatedName, s.environments, id);
          }
          return {
            environments: s.environments.map(e => e.id === id ? { ...e, ...partial, ...(updatedName !== undefined ? { name: updatedName } : {}) } : e)
          };
        });
        get().syncMetadata();
      },
      deleteEnvironment: (id) => {
        set(s => ({ environments: s.environments.filter(e => e.id !== id) }));
        get().syncMetadata();
      },
      setActiveEnvironment: (id) => set({ activeEnvironmentId: id }),
      setCommonEnvironment: (id) => {
        set(s => ({
          environments: s.environments.map(e => ({ ...e, isGlobal: e.id === id }))
        }));
        get().syncMetadata();
      },

      addToHistory: (entry) => {
        const newEntry: HistoryEntry = { ...entry, id: uuidv4() };
        set(s => ({ history: [newEntry, ...s.history].slice(0, s.maxHistory) }));
        get().syncMetadata();
      },
      clearHistory: () => {
        set({ history: [] });
        get().syncMetadata();
      },
      importCollection: (collection) => set(s => {
        // Always generate a fresh collection ID
        const newCollId = uuidv4();
        
        // Deduplicate name: if "dev-collection" exists → "dev-collection (1)", etc.
        const existingNames = s.collections.map(c => c.name);
        let finalName = collection.name;
        if (existingNames.includes(finalName)) {
          let counter = 1;
          while (existingNames.includes(`${collection.name} (${counter})`)) counter++;
          finalName = `${collection.name} (${counter})`;
        }

        // Remap all requests to the new collection ID with fresh IDs
        const remappedRequests = (collection.requests || []).map(r => ({
          ...r,
          id: uuidv4(),
          collectionId: newCollId,
        }));

        const importedCollection = {
          ...collection,
          id: newCollId,
          name: finalName,
          requests: remappedRequests,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        return {
          collections: [...s.collections, importedCollection],
          activeCollectionId: newCollId,
        };
      }),


      syncMetadata: async () => {
        const { workspaceHandle, activeCollectionId, directoryHandles, environments, history } = get();
        // Save workspace-level metadata (environments, history)
        if (workspaceHandle) {
          await saveWorkspaceMetadata(workspaceHandle, environments, history);
        }
        // Also save per-collection if handle exists
        if (activeCollectionId) {
          const handle = directoryHandles[activeCollectionId];
          if (handle) await saveCollectionMetadata(handle, environments, history);
        }
      },

      // ── Workspace Actions ─────────────────────────────────────────
      initWorkspace: async () => {
        set({ workspaceLoading: true, workspaceError: null });
        try {
          const savedHandle = await loadWorkspaceHandle();
          if (savedHandle) {
            const validHandle = await verifyWorkspaceHandle(savedHandle);
            if (validHandle) {
              const { collections, handles } = await loadWorkspaceCollections(validHandle);
              const metadata = await loadCollectionMetadata(validHandle);
              set({
                workspaceHandle: validHandle,
                workspaceReady: true,
                workspaceName: validHandle.name,
                workspaceLoading: false,
                collections,
                directoryHandles: handles,
                environments: metadata.environments.length > 0 ? metadata.environments : get().environments,
                history: metadata.history.length > 0 ? metadata.history : get().history,
              });
              return;
            }
            // Handle exists but permission lost — show setup with remembered name
            set({ workspaceLoading: false, workspaceName: savedHandle.name });
          } else {
            set({ workspaceLoading: false });
          }
        } catch (err) {
          console.error('initWorkspace error:', err);
          const errMsg = err instanceof Error ? err.message : String(err);
          set({ workspaceLoading: false, workspaceError: `Failed to load workspace: ${errMsg}` });
        }
      },

      pickWorkspace: async () => {
        set({ workspaceLoading: true, workspaceError: null });
        try {
          const handle = await pickDirectory();
          if (!handle) {
            set({ workspaceLoading: false });
            return;
          }
          try {
            await saveWorkspaceHandle(handle);
          } catch (dbErr) {
            console.warn('Failed to persist workspace handle in IndexedDB:', dbErr);
          }
          const { collections, handles } = await loadWorkspaceCollections(handle);
          const metadata = await loadCollectionMetadata(handle);
          set({
            workspaceHandle: handle,
            workspaceReady: true,
            workspaceName: handle.name,
            workspaceLoading: false,
            workspaceError: null,
            collections,
            directoryHandles: handles,
            environments: metadata.environments.length > 0 ? metadata.environments : get().environments,
            history: metadata.history.length > 0 ? metadata.history : get().history,
          });
        } catch (err) {
          console.error('pickWorkspace error:', err);
          const errMsg = err instanceof Error ? err.message : String(err);
          set({ workspaceLoading: false, workspaceError: `Could not open the selected folder: ${errMsg}. Please try again.` });
        }
      },

      changeWorkspace: async () => {
        await clearWorkspaceHandle();
        set({
          workspaceHandle: null,
          workspaceReady: false,
          workspaceName: null,
          collections: [],
          directoryHandles: {},
        });
        await get().pickWorkspace();
      },

      resolveVariables: (text) => {
        const { environments, activeEnvironmentId } = get();
        return resolveTextWithEnvironments(text, environments, activeEnvironmentId);
      },

      setSidebarWidth: (width) => set({ sidebarWidth: Math.max(200, Math.min(600, width)) }),

      setSidebarPanel: (panel) => set({ sidebarPanel: panel }),
      viewCollection: (collectionId) => set({ activeCollectionId: collectionId, activeView: 'collection' }),
      toggleRunner: () => set(s => ({ showRunner: !s.showRunner })),

      // Runner actions
      setRunnerStatus: (status) => set({ runnerStatus: status }),
      addRunnerResult: (result) => set(s => ({ runnerResults: [...s.runnerResults, result] })),
      clearRunnerResults: () => set({ runnerResults: [], runnerStatus: 'idle' }),
      setRunnerCollectionId: (id) => set({ runnerCollectionId: id }),

      // Settings
      updateSettings: (settings) => set(s => ({
        requestTimeout: settings.requestTimeout ?? s.requestTimeout,
        proxyEnabled: settings.proxyEnabled ?? s.proxyEnabled,
        proxyHost: settings.proxyHost ?? s.proxyHost,
        proxyPort: settings.proxyPort ?? s.proxyPort,
        sslVerify: settings.sslVerify ?? s.sslVerify,
        fontSize: settings.fontSize ?? s.fontSize,
        theme: settings.theme ?? s.theme,
      })),
    }),
    {
      name: 'anu-api-studio-storage',
      partialize: (state) => ({
        workspaceName: state.workspaceName,
        environments: state.environments,
        activeEnvironmentId: state.activeEnvironmentId,
        history: state.history,
        sidebarWidth: state.sidebarWidth,
        requestTimeout: state.requestTimeout,
        proxyEnabled: state.proxyEnabled,
        proxyHost: state.proxyHost,
        proxyPort: state.proxyPort,
        sslVerify: state.sslVerify,
        fontSize: state.fontSize,
        theme: state.theme,
        // Persist tabs so URLs / request state survive page refresh.
        // ONLY persist tabs that have real content — skip blank untitled tabs
        // (no URL and no collection backing) so they don't pollute restores.
        tabs: state.tabs
          .filter(t => t.request.url !== '' || !!t.request.collectionId)
          .map(t => ({ ...t, response: null, isLoading: false })),
        activeTabId: state.activeTabId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setLayoutMode('horizontal');
        state?.setPaneMode('split');

        if (state) {
          // ── Reset runtime-only tab fields + strip blank tabs after rehydration ─
          // Filter out blank untitled tabs (no URL, no collection) that may have
          // been saved from an older session before this filtering was added.
          const restoredTabs = (state.tabs || [])
            .filter(t => t.request.url !== '' || !!t.request.collectionId)
            .map(t => ({
              ...t,
              response: null,
              isLoading: false,
              isDirty: false,  // persisted tabs are considered clean on reload
            }));
          state.tabs = restoredTabs;

          // If the previously active tab was filtered out, clear activeTabId
          if (state.activeTabId && !restoredTabs.find(t => t.id === state.activeTabId)) {
            state.activeTabId = restoredTabs[restoredTabs.length - 1]?.id ?? null;
          }

          // ── One-time dedup pass: fix stale duplicate IDs / names ──────
          const seenIds = new Set<string>();
          const seenNames: string[] = [];
          const cleaned = state.collections.map(coll => {
            // Remap if ID is already used
            let id = coll.id;
            if (seenIds.has(id)) {
              id = uuidv4();
            }
            seenIds.add(id);

            // Deduplicate name
            let name = coll.name;
            if (seenNames.includes(name)) {
              let counter = 1;
              while (seenNames.includes(`${coll.name} (${counter})`)) counter++;
              name = `${coll.name} (${counter})`;
            }
            seenNames.push(name);

            return {
              ...coll,
              id,
              name,
              requests: (coll.requests || []).map(r => ({
                ...r,
                collectionId: id,
                // Only remap request IDs if the collection ID changed
                id: coll.id !== id ? uuidv4() : r.id,
              })),
            };
          });
          state.collections = cleaned;
        }
      },
    }
  )
);
