import { z } from 'zod';

export const emailSettingsSchema = z
  .object({
    provider: z.enum(['MOCK', 'RESEND', 'SMTP']),
    fromName: z
      .string()
      .trim()
      .min(1, 'Informe o nome do remetente.')
      .max(150, 'Máximo de 150 caracteres.'),
    fromEmail: z
      .string()
      .trim()
      .min(1, 'Informe o e-mail remetente.')
      .email('Informe um e-mail remetente válido.'),
    replyToEmail: z
      .string()
      .trim()
      .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
        message: 'Informe um e-mail Reply-To válido.',
      }),
    resendApiKey: z.string().trim().max(300),
    hasExistingResendKey: z.boolean(),
    clearResendApiKey: z.boolean(),
    smtpPreset: z.enum(['MICROSOFT_365', 'GMAIL', 'CUSTOM']),
    smtpHost: z.string().trim().max(200),
    smtpPort: z.coerce
      .number()
      .int('Porta inválida')
      .min(1, 'Porta deve estar entre 1 e 65535')
      .max(65535, 'Porta deve estar entre 1 e 65535'),
    smtpSecurity: z.enum(['STARTTLS', 'SSL_TLS', 'NONE']),
    smtpUsername: z.string().trim().max(200),
    smtpPassword: z.string().max(300),
    hasExistingSmtpPassword: z.boolean(),
    clearSmtpPassword: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.provider === 'RESEND') {
      const hasResend = Boolean(data.resendApiKey) || (data.hasExistingResendKey && !data.clearResendApiKey);
      if (!hasResend) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['resendApiKey'],
          message: 'Informe a API Key do Resend para ativar este provedor.',
        });
      }
    }

    if (data.provider === 'SMTP') {
      if (!data.smtpHost) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['smtpHost'],
          message: 'Informe o host do servidor SMTP.',
        });
      }
      if (!data.smtpUsername) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['smtpUsername'],
          message: 'Informe o usuário/login SMTP.',
        });
      }
      const hasSmtpPwd = Boolean(data.smtpPassword) || (data.hasExistingSmtpPassword && !data.clearSmtpPassword);
      if (!hasSmtpPwd) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['smtpPassword'],
          message: 'Informe a senha ou App Password SMTP.',
        });
      }
    }
  });

export type EmailSettingsFormData = z.infer<typeof emailSettingsSchema>;
