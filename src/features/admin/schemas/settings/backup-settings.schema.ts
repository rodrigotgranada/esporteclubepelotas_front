import { z } from 'zod';

export const backupSettingsSchema = z.object({
  targetEmail: z
    .string({ required_error: 'Informe o e-mail de destino.' })
    .trim()
    .min(1, 'Informe o e-mail de destino.')
    .email('Informe um e-mail válido.'),
});

export type BackupSettingsFormData = z.infer<typeof backupSettingsSchema>;
