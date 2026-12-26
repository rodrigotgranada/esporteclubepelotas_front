import { z } from 'zod';

export const storeSettingsSchema = z
  .object({
    storeIsOnlineActive: z.boolean(),
    storeExternalUrl: z
      .string()
      .trim()
      .refine((val) => !val || /^https?:\/\/.+/.test(val), {
        message: 'Insira uma URL válida iniciando com http:// ou https://',
      }),
  })
  .superRefine((data, ctx) => {
    if (data.storeIsOnlineActive && !data.storeExternalUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['storeExternalUrl'],
        message: 'Informe o link da loja contratada para ativar os redirecionamentos.',
      });
    }
  });

export type StoreSettingsFormData = z.infer<typeof storeSettingsSchema>;
