import { Metadata } from 'next';
import { AdminAiAssistantFeature } from '@/features/admin/ui/pages/ai/AdminAiAssistantFeature';

export const metadata: Metadata = {
  title: 'Assistente do Lobão & IA | Painel Administrativo | E.C. Pelotas',
  description: 'Copiloto editorial pós-jogo (Human-in-the-Loop), guardrails e métricas de IA.',
};

export default function GestaoAiAssistantPage() {
  return <AdminAiAssistantFeature />;
}
