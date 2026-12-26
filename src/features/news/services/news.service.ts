import { api } from '@/services/api';
import { NewsArticleData, NewsCategoryData, GetAdminNewsResponse } from '@/features/admin/services/admin-news.service';

export type GetPublicNewsResponse = GetAdminNewsResponse;

export interface NewsPrevNextData {
  previous: {
    title: string;
    slug: string;
    coverImage: string;
    publishedAt: string;
  } | null;
  next: {
    title: string;
    slug: string;
    coverImage: string;
    publishedAt: string;
  } | null;
}

export const newsService = {
  getNews: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    tag?: string;
    isFeatured?: boolean;
    featuredSlot?: 'MAIN' | 'SECONDARY' | 'NONE';
    isPinned?: boolean;
    isYouth?: boolean;
    isFemale?: boolean;
    showOnHomepage?: boolean;
  }): Promise<GetPublicNewsResponse> => {
    const response = await api.get('/news', { params });
    return response.data;
  },

  getFeaturedNews: async (limit = 4): Promise<NewsArticleData[]> => {
    const response = await api.get('/news/featured', { params: { limit } });
    return response.data;
  },

  getCategories: async (): Promise<NewsCategoryData[]> => {
    const response = await api.get('/news/categories');
    return response.data;
  },

  getNewsBySlug: async (slug: string): Promise<NewsArticleData> => {
    const response = await api.get(`/news/${slug}`);
    return response.data;
  },

  getPrevNext: async (slug: string): Promise<NewsPrevNextData> => {
    const response = await api.get(`/news/${slug}/prev-next`);
    return response.data;
  },
};
