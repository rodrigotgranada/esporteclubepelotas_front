export type PromotionClickMode = 'BUTTON_ONLY' | 'FULL_IMAGE';

export interface PromotionItem {
  id: string;
  _id?: string;
  title: string;
  imageUrl: string;
  targetUrl?: string | null;
  buttonLabel?: string | null;
  clickMode?: PromotionClickMode;
  showButton?: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePromotionPayload {
  title: string;
  imageUrl: string;
  targetUrl?: string | null;
  buttonLabel?: string | null;
  clickMode: PromotionClickMode;
  showButton: boolean;
  isActive?: boolean;
}

export type UpdatePromotionPayload = Partial<CreatePromotionPayload>;
