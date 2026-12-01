import { Metadata } from 'next';
import { AdminWorkflowsFeature } from '@/features/admin/ui/pages/workflows/AdminWorkflowsFeature';

export const metadata: Metadata = {
  title: 'Workflows & Dead Letter | Painel Administrativo | E.C. Pelotas',
  description: 'Monitoramento de execuções assíncronas, checkpoints e reprocessamento manual.',
};

export default function GestaoWorkflowsPage() {
  return <AdminWorkflowsFeature />;
}
