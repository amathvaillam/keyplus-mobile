import { apiClient } from '../api/client';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
const API_HOST = API_BASE_URL.replace(/\/api\/v1$/, '');

export interface GedDocument {
  id: string;
  title: string;
  description: string | null;
  category: string;
  filename: string;
  mimeType: string;
  fileSize: number;
  url: string;
  typeLabel: string;
  isPublic: boolean;
  visibility: 'public' | 'unit' | 'private';
  unitId: string | null;
  downloadCount: number;
  createdAt: string;
}

export class DocumentRepository {
  async getAll(filters?: { category?: string; search?: string; visibility?: string }): Promise<GedDocument[]> {
    const response = await apiClient.get<GedDocument[]>('/documents', { params: filters });
    return (response.data ?? []).map((doc: any) => ({
      ...doc,
      url: doc.url?.startsWith('http') ? doc.url : `${API_HOST}${doc.url}`,
    }));
  }

  getDownloadUrl(id: string): string {
    return `${API_HOST}/api/v1/documents/${id}/download`;
  }
}

export const documentRepository = new DocumentRepository();
