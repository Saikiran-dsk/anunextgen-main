import { create } from 'zustand';

export interface SignDocument {
  id: number;
  name: string;
  status: 'DRAFT' | 'SENT' | 'COMPLETED' | 'DECLINED';
  updatedAt: string;
}

export interface SignatureField {
  id: number;
  pageNumber: number;
  x: number;
  y: number;
  width: number;
  height: number;
  fieldType: string;
  assignedSignerEmail: string;
}

interface SignState {
  documents: SignDocument[];
  currentDocId: number | null;
  fields: SignatureField[];
  
  setDocuments: (docs: SignDocument[]) => void;
  setCurrentDocId: (id: number | null) => void;
  setFields: (fields: SignatureField[]) => void;
  addField: (field: SignatureField) => void;
}

export const useSignStore = create<SignState>((set) => ({
  documents: [],
  currentDocId: null,
  fields: [],
  
  setDocuments: (documents) => set({ documents }),
  setCurrentDocId: (currentDocId) => set({ currentDocId, fields: [] }),
  setFields: (fields) => set({ fields }),
  addField: (field) => set((state) => ({ fields: [...state.fields, field] })),
}));
