export interface PromotionItem {
  id: string;
  _id?: string;
  title: string;
  imageUrl: string;
  targetUrl?: string | null;
  buttonLabel?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePromotionPayload {
  title: string;
  imageUrl: string;
  targetUrl?: string | null;
  buttonLabel?: string | null;
  isActive?: boolean;
}

export type UpdatePromotionPayload = Partial<CreatePromotionPayload>;
