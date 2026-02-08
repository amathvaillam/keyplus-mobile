export type DocumentCategory = 'residence' | 'payments' | 'legal' | 'other';

export interface ResidenceDocument {
  id: string;
  name: string;
  description: string;
  category: DocumentCategory;
  fileType: 'pdf' | 'doc' | 'image';
  fileSize: string;
  uploadDate: string;
  downloadUrl?: string;
}
