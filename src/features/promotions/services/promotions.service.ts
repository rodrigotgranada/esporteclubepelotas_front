import { api } from '@/services/api';
import { PromotionItem } from '../types/promotions.types';

export const promotionsService = {
  getActivePromotion: async (): Promise<PromotionItem | null> => {
    const response = await api.get<PromotionItem>('/promotions/public/active', {
      validateStatus: (status) => status === 200 || status === 204,
    });
    if (response.status === 204 || !response.data || !response.data.imageUrl) {
      return null;
    }
    return response.data;
  },
};
