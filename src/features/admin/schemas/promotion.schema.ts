import { z } from 'zod';

export const promotionSchema = z.object({
  title: z
    .string({ required_error: 'O título da promoção é obrigatório.' })
    .trim()
    .min(2, 'O título deve ter no mínimo 2 caracteres.')
    .max(160, 'O título deve ter no máximo 160 caracteres.'),
  imageUrl: z.string().optional(),
  targetUrl: z
    .string()
    .trim()
    .max(500, 'O link de destino deve ter no máximo 500 caracteres.')
    .refine(
      (val) => !val || val.startsWith('https://') || val.startsWith('http://') || val.startsWith('/'),
      'Informe uma URL válida iniciando com https://, http:// ou /.',
    )
    .optional(),
  buttonLabel: z
    .string()
    .trim()
    .max(80, 'O texto do botão deve ter no máximo 80 caracteres.')
    .optional(),
  clickMode: z.enum(['BUTTON_ONLY', 'FULL_IMAGE']),
  showButton: z.boolean(),
  isActive: z.boolean(),
});

export type PromotionFormData = z.infer<typeof promotionSchema>;
