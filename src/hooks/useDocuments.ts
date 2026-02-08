import { useState, useCallback, useMemo } from 'react';
import { ResidenceDocument, DocumentCategory } from '@/types/document.types';

const MOCK_DOCUMENTS: ResidenceDocument[] = [
  {
    id: 'doc-1',
    name: 'Homeowners Handbook',
    description: 'Scheduled HVAC maintenance this coming Monday...',
    category: 'residence',
    fileType: 'pdf',
    fileSize: '5.2 MB',
    uploadDate: new Date().toISOString(),
  },
  {
    id: 'doc-2',
    name: '2024 Association Fees',
    description: 'Annual association fee breakdown and payment schedule',
    category: 'payments',
    fileType: 'pdf',
    fileSize: '0.8 MB',
    uploadDate: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'doc-3',
    name: 'Lease Agreement',
    description: 'Residential lease agreement for unit 352A',
    category: 'residence',
    fileType: 'pdf',
    fileSize: '0.68 MB',
    uploadDate: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  {
    id: 'doc-4',
    name: 'Visitor Rules and Policies',
    description: 'Guidelines for visitors and guest access',
    category: 'residence',
    fileType: 'pdf',
    fileSize: '0.68 MB',
    uploadDate: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  {
    id: 'doc-5',
    name: 'Pet Registration',
    description: 'Pet registration form and policies',
    category: 'residence',
    fileType: 'pdf',
    fileSize: '0.4 MB',
    uploadDate: new Date(Date.now() - 60 * 86400000).toISOString(),
  },
  {
    id: 'doc-6',
    name: 'Utilities Payment Receipt',
    description: 'Monthly utilities payment confirmation',
    category: 'payments',
    fileType: 'pdf',
    fileSize: '2.4 MB',
    uploadDate: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
];

export const useDocuments = () => {
  const [documents] = useState<ResidenceDocument[]>(MOCK_DOCUMENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | DocumentCategory>('all');

  const filteredDocuments = useMemo(() => {
    let filtered = documents;
    if (activeTab !== 'all') {
      filtered = filtered.filter(d => d.category === activeTab);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(d =>
        d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [documents, activeTab, searchQuery]);

  const recentFiles = useMemo(() => {
    return [...documents]
      .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime())
      .slice(0, 3);
  }, [documents]);

  const getDocumentById = useCallback(
    (id: string) => documents.find(d => d.id === id),
    [documents]
  );

  return {
    documents,
    filteredDocuments,
    recentFiles,
    searchQuery,
    setSearchQuery,
    activeTab,
    setActiveTab,
    getDocumentById,
  };
};
