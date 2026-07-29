import { apiClient } from '../api/client';
import type {
  Announcement,
  HubComment,
  ToggleReactionResponse,
  AcknowledgeResponse,
  AnnouncementCategory,
} from '../types/announcement.types';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
const API_HOST = API_BASE_URL.replace(/\/api\/v1$/, '');

export interface AnnouncementFilters {
  category?: AnnouncementCategory;
  isPinned?: boolean;
}

export class AnnouncementRepository {
  async getAll(filters?: AnnouncementFilters): Promise<Announcement[]> {
    const response = await apiClient.get<Announcement[]>('/announcements', {
      params: filters,
    });
    return (response.data ?? []).map(this.mapAnnouncement);
  }

  async getById(id: string): Promise<Announcement> {
    const response = await apiClient.get<Announcement>(`/announcements/${id}`);
    return this.mapAnnouncement(response.data!);
  }

  async toggleReaction(id: string, type: string = 'like'): Promise<ToggleReactionResponse> {
    const response = await apiClient.post<ToggleReactionResponse>(
      `/announcements/${id}/react`,
      { type }
    );
    return response.data!;
  }

  async getComments(id: string, params?: { limit?: number; offset?: number }): Promise<HubComment[]> {
    const response = await apiClient.get<HubComment[]>(
      `/announcements/${id}/comments`,
      { params }
    );
    return response.data ?? [];
  }

  async addComment(id: string, content: string): Promise<HubComment> {
    const response = await apiClient.post<HubComment>(
      `/announcements/${id}/comments`,
      { content }
    );
    return response.data!;
  }

  async acknowledge(id: string): Promise<AcknowledgeResponse> {
    const response = await apiClient.post<AcknowledgeResponse>(
      `/announcements/${id}/acknowledge`
    );
    return response.data!;
  }

  async votePoll(announcementId: string, optionId: string): Promise<any> {
    const response = await apiClient.post<any>(
      `/announcements/${announcementId}/poll/vote`,
      { optionId }
    );
    return response.data;
  }

  private mapAnnouncement(raw: any): Announcement {
    // Build full URLs for attachments
    const attachments = (raw.attachments || []).map((att: any) => ({
      ...att,
      url: att.url?.startsWith('http') ? att.url : `${API_HOST}${att.url}`,
    }));

    // Set hero image from first image attachment or legacy imageUrl
    const firstImage = attachments.find((a: any) => a.type === 'image');
    const image = firstImage?.url || raw.imageUrl || raw.image || undefined;

    return {
      ...raw,
      image,
      authorName: raw.author?.name || raw.authorName || 'Unknown',
      attachments,
      poll: raw.poll || undefined,
      isRead: false,
      isNew: false,
      isPublished: raw.isPublished ?? true,
      likesCount: raw.likesCount ?? 0,
      commentsCount: raw.commentsCount ?? 0,
      isLiked: raw.isLiked ?? false,
      isAcknowledged: raw.isAcknowledged ?? false,
    };
  }
}

export const announcementRepository = new AnnouncementRepository();
