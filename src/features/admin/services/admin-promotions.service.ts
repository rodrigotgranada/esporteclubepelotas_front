import { api } from '@/services/api';
import { uploadMedia } from '@/shared/services/media-upload.service';
import {
  PromotionItem,
  CreatePromotionPayload,
  UpdatePromotionPayload,
} from '@/features/promotions/types/promotions.types';

export const adminPromotionsService = {
  listPromotions: async (): Promise<PromotionItem[]> => {
    const response = await api.get<PromotionItem[]>('/admin/promotions');
    return response.data;
  },

  getPromotionById: async (id: string): Promise<PromotionItem> => {
    const response = await api.get<PromotionItem>(`/admin/promotions/${id}`);
    return response.data;
  },

  uploadImage: async (file: File): Promise<string> => {
    const result = await uploadMedia(file, {
      endpoint: '/admin/promotions/upload-image',
      folder: 'promotions',
      prefix: 'promo',
      legacyFieldName: 'image',
    });
    return result.url;
  },

  createPromotion: async (payload: CreatePromotionPayload): Promise<PromotionItem> => {
    const response = await api.post<PromotionItem>('/admin/promotions', payload);
    return response.data;
  },

  updatePromotion: async (id: string, payload: UpdatePromotionPayload): Promise<PromotionItem> => {
    const response = await api.put<PromotionItem>(`/admin/promotions/${id}`, payload);
    return response.data;
  },

  toggleStatus: async (id: string, isActive: boolean): Promise<PromotionItem> => {
    const response = await api.patch<PromotionItem>(`/admin/promotions/${id}/status`, { isActive });
    return response.data;
  },

  deletePromotion: async (id: string): Promise<void> => {
    await api.delete(`/admin/promotions/${id}`);
  },
};
