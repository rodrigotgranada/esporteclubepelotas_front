import { z } from 'zod';

const hexRegex = /^#[0-9a-fA-F]{6}$/;

function isForbiddenRedColor(hex: string): boolean {
  if (!hexRegex.test(hex.trim())) return false;
  const clean = hex.trim().toLowerCase();
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);
  return r >= 150 && g <= 90 && b <= 90;
}

const safeHexColorSchema = z
  .string()
  .trim()
  .regex(hexRegex, 'Cor inválida. Use o formato #RRGGBB.')
  .refine((val) => !isForbiddenRedColor(val), {
    message:
      'A cor vermelha é estritamente proibida por identidade áureo-cerúlea. Use azul, dourado, ardósia ou laranja (#ea580c).',
  });

export const emailTemplateSchema = z.object({
  subject: z.string().trim().min(1, 'O assunto é obrigatório').max(255, 'Máximo de 255 caracteres'),
  preheader: z.string().max(255, 'Máximo de 255 caracteres').optional().or(z.literal('')),
  headerBgColor: safeHexColorSchema,
  accentColor: safeHexColorSchema,
  headerTitle: z.string().trim().min(1, 'O título do cabeçalho é obrigatório').max(160),
  headerSubtitle: z.string().max(160).optional().or(z.literal('')),
  logoUrl: z.string().max(500).optional().nullable(),
  bannerUrl: z.string().max(500).optional().nullable(),
  heading: z.string().trim().min(1, 'O título principal é obrigatório').max(200),
  bodyHtml: z.string().trim().min(1, 'O conteúdo HTML do e-mail é obrigatório'),
  ctaLabel: z.string().max(80).optional().or(z.literal('')),
  ctaUrlPlaceholder: z.string().max(160).optional().or(z.literal('')),
  footerText: z.string().max(500).optional().or(z.literal('')),
  active: z.boolean(),
});

export type EmailTemplateFormValues = z.infer<typeof emailTemplateSchema>;
