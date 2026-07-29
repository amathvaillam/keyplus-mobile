import { useEffect, useMemo, useCallback, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { announcementRepository } from '../repositories/AnnouncementRepository';
import type { AnnouncementFilters } from '../repositories/AnnouncementRepository';
import { socketService } from '../services/socket.service';
import type { Announcement, HubComment } from '../types/announcement.types';

const ANNOUNCEMENTS_KEY = 'announcements';
const COMMENTS_KEY = 'announcement-comments';

export const useAnnouncements = (filters?: AnnouncementFilters) => {
  const queryClient = useQueryClient();
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  // ============ QUERY ============

  const {
    data: rawAnnouncements,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [ANNOUNCEMENTS_KEY, filters],
    queryFn: () => announcementRepository.getAll(filters),
    staleTime: 60 * 1000,
  });

  // ============ SOCKET LISTENERS ============

  useEffect(() => {
    const handleRefresh = () => {
      queryClient.invalidateQueries({ queryKey: [ANNOUNCEMENTS_KEY] });
    };
    const handleReactionUpdated = (event: any) => {
      const { postId, likesCount } = event?.data || {};
      if (postId) {
        queryClient.setQueryData(
          [ANNOUNCEMENTS_KEY, filters],
          (old: Announcement[] | undefined) =>
            old?.map((a) => (a.id === postId ? { ...a, likesCount } : a))
        );
      }
    };
    const handleNewComment = (event: any) => {
      const { postId, commentsCount } = event?.data || {};
      if (postId) {
        queryClient.setQueryData(
          [ANNOUNCEMENTS_KEY, filters],
          (old: Announcement[] | undefined) =>
            old?.map((a) => (a.id === postId ? { ...a, commentsCount } : a))
        );
        queryClient.invalidateQueries({ queryKey: [COMMENTS_KEY, postId] });
      }
    };

    const handlePollVoted = (event: any) => {
      const { postId } = event?.data || {};
      if (postId) {
        queryClient.invalidateQueries({ queryKey: [ANNOUNCEMENTS_KEY] });
      }
    };

    socketService.on('hub:announcement:new', handleRefresh);
    socketService.on('hub:announcement:updated', handleRefresh);
    socketService.on('hub:announcement:deleted', handleRefresh);
    socketService.on('hub:reaction:updated', handleReactionUpdated);
    socketService.on('hub:comment:new', handleNewComment);
    socketService.on('hub:poll:voted', handlePollVoted);

    return () => {
      socketService.off('hub:announcement:new', handleRefresh);
      socketService.off('hub:announcement:updated', handleRefresh);
      socketService.off('hub:announcement:deleted', handleRefresh);
      socketService.off('hub:reaction:updated', handleReactionUpdated);
      socketService.off('hub:comment:new', handleNewComment);
      socketService.off('hub:poll:voted', handlePollVoted);
    };
  }, [queryClient, filters]);

  // ============ COMPUTED ============

  const announcements = useMemo((): Announcement[] => {
    if (!rawAnnouncements?.length) return [];
    const now = Date.now();
    const ONE_DAY = 24 * 60 * 60 * 1000;
    return rawAnnouncements.map((a) => ({
      ...a,
      isRead: readIds.has(a.id),
      isNew: !readIds.has(a.id) && (now - new Date(a.publishDate).getTime()) < ONE_DAY,
    }));
  }, [rawAnnouncements, readIds]);

  const unreadCount = useMemo(
    () => announcements.filter((a) => !a.isRead).length,
    [announcements]
  );

  const pinnedAnnouncements = useMemo(
    () => announcements.filter((a) => a.isPinned),
    [announcements]
  );

  const getAnnouncementById = useCallback(
    (id: string) => announcements.find((a) => a.id === id),
    [announcements]
  );

  const markAsRead = useCallback((id: string) => {
    setReadIds((prev) => new Set(prev).add(id));
  }, []);

  // ============ MUTATIONS ============

  const toggleLikeMutation = useMutation({
    mutationFn: (id: string) => announcementRepository.toggleReaction(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: [ANNOUNCEMENTS_KEY] });
      const previous = queryClient.getQueryData<Announcement[]>([ANNOUNCEMENTS_KEY, filters]);
      queryClient.setQueryData(
        [ANNOUNCEMENTS_KEY, filters],
        (old: Announcement[] | undefined) =>
          old?.map((a) =>
            a.id === id
              ? { ...a, isLiked: !a.isLiked, likesCount: a.isLiked ? a.likesCount - 1 : a.likesCount + 1 }
              : a
          )
      );
      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData([ANNOUNCEMENTS_KEY, filters], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [ANNOUNCEMENTS_KEY] });
    },
  });

  const acknowledgeMutation = useMutation({
    mutationFn: (id: string) => announcementRepository.acknowledge(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: [ANNOUNCEMENTS_KEY] });
      const previous = queryClient.getQueryData<Announcement[]>([ANNOUNCEMENTS_KEY, filters]);
      queryClient.setQueryData(
        [ANNOUNCEMENTS_KEY, filters],
        (old: Announcement[] | undefined) =>
          old?.map((a) => (a.id === id ? { ...a, isAcknowledged: true } : a))
      );
      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData([ANNOUNCEMENTS_KEY, filters], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [ANNOUNCEMENTS_KEY] });
    },
  });

  const votePollMutation = useMutation({
    mutationFn: ({ announcementId, optionId }: { announcementId: string; optionId: string }) =>
      announcementRepository.votePoll(announcementId, optionId),
    onMutate: async ({ announcementId, optionId }) => {
      await queryClient.cancelQueries({ queryKey: [ANNOUNCEMENTS_KEY] });
      const previous = queryClient.getQueryData<Announcement[]>([ANNOUNCEMENTS_KEY, filters]);
      queryClient.setQueryData(
        [ANNOUNCEMENTS_KEY, filters],
        (old: Announcement[] | undefined) =>
          old?.map((a) => {
            if (a.id !== announcementId || !a.poll) return a;
            const newTotalVotes = a.poll.userVote ? a.poll.totalVotes : a.poll.totalVotes + 1;
            return {
              ...a,
              poll: {
                ...a.poll,
                userVote: optionId,
                totalVotes: newTotalVotes,
                options: a.poll.options.map((opt) => ({
                  ...opt,
                  votes: opt.id === optionId ? opt.votes + (a.poll!.userVote ? 0 : 1) : opt.votes,
                  percentage: newTotalVotes > 0
                    ? Math.round(((opt.id === optionId ? opt.votes + (a.poll!.userVote ? 0 : 1) : opt.votes) / newTotalVotes) * 100)
                    : 0,
                })),
              },
            };
          })
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData([ANNOUNCEMENTS_KEY, filters], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [ANNOUNCEMENTS_KEY] });
    },
  });

  return {
    announcements,
    isLoading,
    error,
    refetch,
    unreadCount,
    pinnedAnnouncements,
    getAnnouncementById,
    markAsRead,
    toggleLike: toggleLikeMutation.mutate,
    acknowledge: acknowledgeMutation.mutateAsync,
    votePoll: (announcementId: string, optionId: string) =>
      votePollMutation.mutate({ announcementId, optionId }),
  };
};

/**
 * Hook for comments on a specific announcement
 */
export const useAnnouncementComments = (announcementId: string) => {
  const queryClient = useQueryClient();

  const {
    data: comments,
    isLoading,
    error,
  } = useQuery({
    queryKey: [COMMENTS_KEY, announcementId],
    queryFn: () => announcementRepository.getComments(announcementId),
    enabled: !!announcementId,
    staleTime: 30 * 1000,
  });

  useEffect(() => {
    const handleNewComment = (event: any) => {
      if (event?.data?.postId === announcementId) {
        queryClient.invalidateQueries({ queryKey: [COMMENTS_KEY, announcementId] });
      }
    };
    socketService.on('hub:comment:new', handleNewComment);
    return () => {
      socketService.off('hub:comment:new', handleNewComment);
    };
  }, [announcementId, queryClient]);

  const addCommentMutation = useMutation({
    mutationFn: (content: string) =>
      announcementRepository.addComment(announcementId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [COMMENTS_KEY, announcementId] });
      queryClient.invalidateQueries({ queryKey: [ANNOUNCEMENTS_KEY] });
    },
  });

  return {
    comments: comments ?? [],
    isLoadingComments: isLoading,
    commentsError: error,
    addComment: addCommentMutation.mutateAsync,
    isAddingComment: addCommentMutation.isPending,
  };
};
