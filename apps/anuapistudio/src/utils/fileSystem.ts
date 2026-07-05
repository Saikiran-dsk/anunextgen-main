import YAML from 'yaml';
import { v4 as uuidv4 } from 'uuid';
import type { ApiRequest, Collection, RequestFolder, Environment, HistoryEntry } from '../types';

const SKIPPED_DIRS = new Set([
  '.anu',
  'node_modules',
  '.git',
  '.vscode',
  '.idea',
  'dist',
  'build',
  'target',
  'bin',
  'obj',
  'venv',
  '.venv',
  'env',
  '.env'
]);

/**
 * UTILITY: FILE SYSTEM ACCESS (BRUNO-LIKE)
 * Maps local folders to Collections and .anu files to Requests.
 */

export interface FileSystemCollection extends Collection {
  handle: FileSystemDirectoryHandle;
}

export async function pickDirectory(): Promise<FileSystemDirectoryHandle | null> {
  try {
    const handle = await window.showDirectoryPicker({ mode: 'readwrite' });
    return handle;
  } catch (err) {
    console.error('Failed to pick directory:', err);
    return null;
  }
}

export async function loadCollectionFromHandle(handle: FileSystemDirectoryHandle): Promise<Collection> {
  // Try reading manifest for stable ID; write it on first encounter if missing
  let id = uuidv4();
  let name = handle.name;
  let createdAt = Date.now();
  let manifestFound = false;
  let collectionConfig: Partial<Collection> = {};
  try {
    const metaDir = await handle.getDirectoryHandle('.anu', { create: true });
    try {
      const manifestHandle = await metaDir.getFileHandle('collection.yaml');
      const text = await (await manifestHandle.getFile()).text();
      const manifest = YAML.parse(text);
      if (manifest?.id) { id = manifest.id; manifestFound = true; }
      if (manifest?.name) name = manifest.name;
      if (manifest?.createdAt) createdAt = manifest.createdAt;
      collectionConfig = manifest?.config || {};
    } catch {}

    // Persist stable ID immediately so future scans reuse same ID
    if (!manifestFound) {
      try {
        const mh = await metaDir.getFileHandle('collection.yaml', { create: true });
        const w = await mh.createWritable();
        await w.write(YAML.stringify({ id, name, createdAt }));
        await w.close();
      } catch {}
    }
  } catch {}

  const collection: Collection = {
    id,
    name,
    requests: [],
    folders: [],
    createdAt,
    updatedAt: Date.now(),
    ...collectionConfig,
  };

  try {
    await scanDirectory(handle, collection);
  } catch (err) {
    console.error(`Failed to scan directory ${handle.name}:`, err);
  }
  return collection;
}


async function scanDirectory(
  dirHandle: FileSystemDirectoryHandle,
  collection: Collection,
  currentFolder?: RequestFolder
) {
  try {
    for await (const entry of dirHandle.values()) {
      try {
        if (entry.kind === 'file' && entry.name.endsWith('.anu')) {
          const file = await (entry as FileSystemFileHandle).getFile();
          const text = await file.text();
          try {
            const data = YAML.parse(text);
            const request: ApiRequest = {
              ...data,
              id: data.id || uuidv4(),
              collectionId: collection.id,
            };
            collection.requests.push(request);
            if (currentFolder) currentFolder.requestIds.push(request.id);
          } catch (err) {
            console.error(`Failed to parse ${entry.name}:`, err);
          }
        } else if (entry.kind === 'directory' && !SKIPPED_DIRS.has(entry.name)) {
          const subFolder: RequestFolder = {
            id: uuidv4(),
            name: entry.name,
            requestIds: [],
            subFolders: [],
          };
          if (currentFolder) currentFolder.subFolders.push(subFolder);
          else collection.folders.push(subFolder);
          await scanDirectory(entry as FileSystemDirectoryHandle, collection, subFolder);
        }
      } catch (entryErr) {
        console.error(`Error processing directory entry ${entry.name || 'unknown'}:`, entryErr);
      }
    }
  } catch (loopErr) {
    console.error(`Generator error while listing directory ${dirHandle.name}:`, loopErr);
  }
}

export async function loadCollectionMetadata(
  handle: FileSystemDirectoryHandle
): Promise<{ environments: Environment[]; history: HistoryEntry[] }> {
  const result = { environments: [] as Environment[], history: [] as HistoryEntry[] };
  try {
    const metaDir = await handle.getDirectoryHandle('.anu');
    try {
      const envFile = await metaDir.getFileHandle('environments.yaml');
      result.environments = YAML.parse(await (await envFile.getFile()).text()) || [];
    } catch {}
    try {
      const histFile = await metaDir.getFileHandle('history.yaml');
      result.history = YAML.parse(await (await histFile.getFile()).text()) || [];
    } catch {}
  } catch {}
  return result;
}

export async function saveRequestToFile(handle: FileSystemDirectoryHandle, request: ApiRequest) {
  const fileName = `${request.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.anu`;
  const fileHandle = await handle.getFileHandle(fileName, { create: true });
  const writable = await fileHandle.createWritable();
  const { collectionId, ...storageData } = request;
  await writable.write(YAML.stringify(storageData));
  await writable.close();
}

export async function saveCollectionConfig(
  handle: FileSystemDirectoryHandle,
  collection: Collection
): Promise<void> {
  try {
    const metaDir = await handle.getDirectoryHandle('.anu', { create: true });
    const manifestHandle = await metaDir.getFileHandle('collection.yaml', { create: true });
    const writable = await manifestHandle.createWritable();
    const {
      id, name, createdAt, description, auth, headers, variables,
      preRequestScript, testScript, clientCertificates,
    } = collection;
    await writable.write(YAML.stringify({
      id,
      name,
      createdAt,
      config: {
        description,
        auth,
        headers,
        variables,
        preRequestScript,
        testScript,
        clientCertificates,
      },
    }));
    await writable.close();
  } catch (err) {
    console.error('Failed to save collection configuration:', err);
  }
}

/**
 * Deletes the .anu file for a request from disk.
 * Scans all .anu files in the directory and removes the one whose `id` matches.
 * This is resilient to request renames (filename may differ from current name).
 */
export async function deleteRequestFile(
  handle: FileSystemDirectoryHandle,
  requestId: string
): Promise<void> {
  try {
    for await (const entry of handle.values()) {
      if (entry.kind === 'file' && entry.name.endsWith('.anu')) {
        try {
          const file = await (entry as FileSystemFileHandle).getFile();
          const text = await file.text();
          const data = YAML.parse(text);
          if (data?.id === requestId) {
            await handle.removeEntry(entry.name);
            return;
          }
        } catch {
          // Skip unreadable/unparseable files
        }
      }
    }
  } catch (err) {
    console.error('deleteRequestFile error:', err);
  }
}

/**
 * Permanently deletes a collection folder from the workspace directory.
 * Uses recursive removal to delete all .anu files and subdirectories inside it.
 */
export async function deleteCollectionFolder(
  workspaceHandle: FileSystemDirectoryHandle,
  collectionFolderName: string
): Promise<void> {
  try {
    await workspaceHandle.removeEntry(collectionFolderName, { recursive: true });
  } catch (err) {
    console.error('deleteCollectionFolder error:', err);
  }
}

export async function saveCollectionMetadata(
  handle: FileSystemDirectoryHandle,
  environments: Environment[],
  history: HistoryEntry[]
) {
  try {
    const metaDir = await handle.getDirectoryHandle('.anu', { create: true });
    const envHandle = await metaDir.getFileHandle('environments.yaml', { create: true });
    const envWritable = await envHandle.createWritable();
    await envWritable.write(YAML.stringify(environments));
    await envWritable.close();
    const histHandle = await metaDir.getFileHandle('history.yaml', { create: true });
    const histWritable = await histHandle.createWritable();
    await histWritable.write(YAML.stringify(history.slice(0, 50)));
    await histWritable.close();
  } catch (err) {
    console.error('Failed to save collection metadata:', err);
  }
}

export async function syncCollectionToDisk(
  handle: FileSystemDirectoryHandle,
  collection: Collection,
  environments: Environment[],
  history: HistoryEntry[]
) {
  for (const req of collection.requests) {
    await saveRequestToFile(handle, req);
  }
  await saveCollectionMetadata(handle, environments, history);
}

// ─────────────────────────────────────────────────────────────────────────────
// WORKSPACE-LEVEL OPERATIONS
// A workspace is a top-level directory. Each subfolder = one collection.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Scans the workspace directory. Each direct subdirectory (except .anu) = one collection.
 */
export async function loadWorkspaceCollections(
  workspaceHandle: FileSystemDirectoryHandle
): Promise<{ collections: Collection[]; handles: Record<string, FileSystemDirectoryHandle> }> {
  const collections: Collection[] = [];
  const handles: Record<string, FileSystemDirectoryHandle> = {};

  try {
    for await (const entry of workspaceHandle.values()) {
      if (entry.kind === 'directory' && !SKIPPED_DIRS.has(entry.name)) {
        try {
          const collHandle = entry as FileSystemDirectoryHandle;
          const collection = await loadCollectionFromHandle(collHandle);
          collections.push(collection);
          handles[collection.id] = collHandle;
        } catch (err) {
          console.error(`Failed to load collection from ${entry.name}:`, err);
        }
      }
    }
  } catch (loopErr) {
    console.error(`Generator error while listing workspace collections:`, loopErr);
  }

  return { collections, handles };
}

/**
 * Creates a new collection as a subfolder inside the workspace.
 */
export async function createCollectionInWorkspace(
  workspaceHandle: FileSystemDirectoryHandle,
  name: string
): Promise<{ collection: Collection; handle: FileSystemDirectoryHandle }> {
  // Collect existing subfolder names to deduplicate
  const existingNames: string[] = [];
  try {
    for await (const entry of workspaceHandle.values()) {
      if (entry.kind === 'directory') existingNames.push(entry.name);
    }
  } catch (loopErr) {
    console.error(`Generator error while listing existing folders:`, loopErr);
  }

  // Deduplicate: if "Test1" exists try "Test1 (1)", "Test1 (2)" etc.
  let finalName = name.replace(/[<>:"/\\|?*]/g, '_').trim() || 'New Collection';
  if (existingNames.includes(finalName)) {
    let counter = 1;
    while (existingNames.includes(`${finalName} (${counter})`)) counter++;
    finalName = `${finalName} (${counter})`;
  }

  const collHandle = await workspaceHandle.getDirectoryHandle(finalName, { create: true });

  const collection: Collection = {
    id: uuidv4(),
    name: finalName,   // display name matches disk folder name
    requests: [],
    folders: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  // Write manifest with stable ID
  const metaDir = await collHandle.getDirectoryHandle('.anu', { create: true });
  const manifestHandle = await metaDir.getFileHandle('collection.yaml', { create: true });
  const writable = await manifestHandle.createWritable();
  await writable.write(
    YAML.stringify({ id: collection.id, name: collection.name, createdAt: collection.createdAt })
  );
  await writable.close();

  return { collection, handle: collHandle };
}


export async function loadWorkspaceMetadata(workspaceHandle: FileSystemDirectoryHandle) {
  return loadCollectionMetadata(workspaceHandle);
}

export async function saveWorkspaceMetadata(
  workspaceHandle: FileSystemDirectoryHandle,
  environments: Environment[],
  history: HistoryEntry[]
) {
  return saveCollectionMetadata(workspaceHandle, environments, history);
}
