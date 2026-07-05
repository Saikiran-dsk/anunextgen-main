const BASE_URL = 'http://localhost:8092/api/sharepoint';

export const sharepointApiService = {
  async listWorkspaces(userId: string) {
    const res = await fetch(`${BASE_URL}/workspaces?userId=${userId}`);
    return res.json();
  },

  async listLibraries(workspaceId: number) {
    const res = await fetch(`${BASE_URL}/workspaces/${workspaceId}/libraries`);
    return res.json();
  },

  async listDocuments(libraryId: number) {
    const res = await fetch(`${BASE_URL}/libraries/${libraryId}/documents`);
    return res.json();
  },

  async createWorkspace(name: string, ownerId: string) {
    const res = await fetch(`${BASE_URL}/workspaces`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, ownerId })
    });
    return res.json();
  },

  async createLibrary(workspaceId: number, name: string) {
    const res = await fetch(`${BASE_URL}/libraries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workspaceId, name })
    });
    return res.json();
  },

  async uploadDocument(libraryId: number, name: string, storageKey: string) {
    const res = await fetch(`${BASE_URL}/documents/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ libraryId, name, storageKey })
    });
    return res.json();
  }
};
