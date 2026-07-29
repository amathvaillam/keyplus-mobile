export type AnnouncementCategory = 'security' | 'maintenance' | 'community' | 'events' | 'general' | 'poll';

export interface AnnouncementAuthor {
  id: string;
  name: string;
  role: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'video' | 'pdf' | 'document';
  url: string;
  mimeType?: string;
  fileSize?: number;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  category: AnnouncementCategory;
  imageUrl?: string | null;
  image?: string;
  attachments: Attachment[];
  publishDate: string;
  author: AnnouncementAuthor;
  authorName: string;
  isPinned: boolean;
  isPublished: boolean;
  requiresAcknowledgement: boolean;
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
  isAcknowledged: boolean;
  isRead: boolean;
  isNew: boolean;
  poll?: {
    id: string;
    question: string;
    options: { id: string; label: string; votes: number; percentage: number }[];
    totalVotes: number;
    userVote?: string | null;
    allowMultiple?: boolean;
    endsAt?: string | null;
  };
  maintenanceTicket?: {
    id: string;
    title: string;
    type: string;
    status: string;
  } | null;
}

export interface HubComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ToggleReactionResponse {
  isLiked: boolean;
  likesCount: number;
}

export interface AcknowledgeResponse {
  isAcknowledged: boolean;
}
