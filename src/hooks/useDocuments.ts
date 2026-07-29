import { useState, useEffect, useMemo, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { socketService } from '@/services/socket.service';
import { documentRepository, GedDocument } from '@/repositories/DocumentRepository';

const DOCUMENTS_KEY = 'documents';

export const useDocuments = () => {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'residence' | 'myDocs'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  const { data: documents = [], isLoading, refetch } = useQuery({
    queryKey: [DOCUMENTS_KEY],
    queryFn: () => documentRepository.getAll(),
    staleTime: 60 * 1000,
  });

  // Socket listeners pour mise à jour temps réel
  useEffect(() => {
    const handleRefresh = () => {
      queryClient.invalidateQueries({ queryKey: [DOCUMENTS_KEY] });
    };

    socketService.on('document:created', handleRefresh);
    socketService.on('document:updated', handleRefresh);
    socketService.on('document:deleted', handleRefresh);

    return () => {
      socketService.off('document:created', handleRefresh);
      socketService.off('document:updated', handleRefresh);
      socketService.off('document:deleted', handleRefresh);
    };
  }, [queryClient]);

  // Séparer par visibilité
  const publicDocs = useMemo(
    () => documents.filter((d) => d.visibility === 'public' || d.isPublic),
    [documents]
  );

  const myDocs = useMemo(
    () => documents.filter((d) => d.visibility === 'unit' || d.visibility === 'private'),
    [documents]
  );

  // Documents filtrés selon onglet + catégorie + recherche
  const filteredDocuments = useMemo(() => {
    let filtered =
      activeTab === 'residence' ? publicDocs :
      activeTab === 'myDocs' ? myDocs :
      documents;

    if (categoryFilter) {
      filtered = filtered.filter((d) => d.category === categoryFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          (d.description && d.description.toLowerCase().includes(q))
      );
    }

    return filtered;
  }, [documents, publicDocs, myDocs, activeTab, categoryFilter, searchQuery]);

  // Catégories disponibles (dynamiques depuis les données)
  const categories = useMemo(() => {
    const source =
      activeTab === 'residence' ? publicDocs :
      activeTab === 'myDocs' ? myDocs :
      documents;
    const cats = new Set(source.map((d) => d.category));
    return Array.from(cats).sort();
  }, [documents, publicDocs, myDocs, activeTab]);

  // 3 fichiers les plus récents
  const recentFiles = useMemo(() => {
    return [...documents]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 3);
  }, [documents]);

  const getDocumentById = useCallback(
    (id: string) => documents.find((d) => d.id === id),
    [documents]
  );

  const getDownloadUrl = useCallback(
    (id: string) => documentRepository.getDownloadUrl(id),
    []
  );

  return {
    documents,
    publicDocs,
    myDocs,
    filteredDocuments,
    recentFiles,
    categories,
    isLoading,
    refetch,
    searchQuery,
    setSearchQuery,
    activeTab,
    setActiveTab,
    categoryFilter,
    setCategoryFilter,
    getDocumentById,
    getDownloadUrl,
  };
};
