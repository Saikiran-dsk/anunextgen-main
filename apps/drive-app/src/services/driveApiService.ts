import { ENDPOINTS } from '../../../../shared-endpoints';

export const driveApiService = {
  async listFiles(userId: string, folderId: number | null) {
    const url = folderId ? `${ENDPOINTS.DRIVE.BASE}/files?userId=${userId}&folderId=${folderId}` : `${ENDPOINTS.DRIVE.BASE}/files?userId=${userId}`;
    const res = await fetch(url);
    return res.json();
  },

  async listFolders(userId: string, parentId: number | null) {
    const url = parentId ? `${ENDPOINTS.DRIVE.BASE}/folders?userId=${userId}&parentId=${parentId}` : `${ENDPOINTS.DRIVE.BASE}/folders?userId=${userId}`;
    const res = await fetch(url);
    return res.json();
  },

  async uploadFile(userId: string, folderId: number | null, file: File) {
    // Mocking storageKey for now
    const payload = {
      userId,
      folderId,
      name: file.name,
      storageKey: `drive/${userId}/${Date.now()}_${file.name}`,
      size: file.size,
      mimeType: file.type
    };
    const res = await fetch(`${ENDPOINTS.DRIVE.BASE}/files/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.json();
  },

  async createFolder(userId: string, parentId: number | null, name: string) {
    const res = await fetch(`${ENDPOINTS.DRIVE.BASE}/folders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, parentId, name })
    });
    return res.json();
  },

  async deleteFile(id: number) {
    await fetch(`${ENDPOINTS.DRIVE.BASE}/files/${id}`, { method: 'DELETE' });
  }
};
