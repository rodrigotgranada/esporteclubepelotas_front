import { z } from 'zod';

export const permissionGroupSchema = z.object({
  name: z
    .string({ required_error: 'A chave técnica do grupo é obrigatória.' })
    .trim()
    .min(2, 'A chave técnica deve ter no mínimo 2 caracteres.')
    .max(60, 'A chave técnica deve ter no máximo 60 caracteres.'),
  label: z
    .string({ required_error: 'O nome de exibição do grupo é obrigatório.' })
    .trim()
    .min(2, 'O nome deve ter no mínimo 2 caracteres.')
    .max(100, 'O nome deve ter no máximo 100 caracteres.'),
  description: z.string().trim().max(240, 'A descrição deve ter no máximo 240 caracteres.').optional(),
  canAccessAdmin: z.boolean(),
  permissions: z.array(z.string()),
});

export type PermissionGroupFormData = z.infer<typeof permissionGroupSchema>;
