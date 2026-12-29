import type { Metadata } from 'next';
import { AdminSocialMediaFeature } from '@/features/admin/ui/pages/social-media/AdminSocialMediaFeature';

export const metadata: Metadata = {
  title: 'Redes Sociais | Painel Administrativo',
};

export default function GestaoRedesSociaisPage() {
  return <AdminSocialMediaFeature />;
}
