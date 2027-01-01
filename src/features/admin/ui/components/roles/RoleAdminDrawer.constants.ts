export type RoleCrudAction = 'read' | 'create' | 'update' | 'delete';

export interface CoreModuleOption {
  slug: string;
  name: string;
  allowedActions?: RoleCrudAction[];
}

export const ROLE_ADMIN_DRAWER_TEXTS = {
  TITLE_EDIT: 'Editar Cargo',
  TITLE_VIEW: 'Visualizar Cargo',
  TITLE_CREATE: 'Criar Novo Cargo',
  LABEL_NAME: 'Chave Técnica do Cargo',
  PLACEHOLDER_NAME: 'Ex: MODERADOR',
  LABEL_LABEL: 'Nome de Exibição (Label)',
  PLACEHOLDER_LABEL: 'Ex: Moderador da Comunidade',
  LABEL_DESCRIPTION: 'Descrição',
  PLACEHOLDER_DESCRIPTION: 'Ex: Pode gerenciar notícias e usuários.',
  LABEL_CAN_ACCESS_ADMIN: 'Permite acessar o Painel de Gestão (/gestao)',
  DESC_CAN_ACCESS_ADMIN: 'Habilite para cargos setoriais ou administrativos que devem entrar no portal /gestao.',
  PERMISSIONS_TITLE: 'Permissões de Acesso',
  OWNER_WARNING: 'O cargo OWNER possui acesso total ao sistema de forma nativa e suas permissões não podem ser removidas.',
  IMMUTABLE_WARNING: 'Cargos nativos do sistema são imutáveis para preservar a integridade e segurança do portal.',
  READ_ONLY_WARNING: 'Modo somente leitura: apenas o Proprietário (OWNER) pode criar ou editar cargos e permissões.',
  BUTTON_MODULE_ALL: 'Marcar todos',
  BUTTON_MODULE_CLEAR: 'Limpar',
  PRESETS: {
    TITLE: 'Aplicar Grupo Pré-Cadastrado',
    SUBTITLE: 'Clique em um grupo para adicionar todas as permissões do pacote a este cargo.',
    APPLIED_TOAST: (label: string) => `Permissões do grupo "${label}" adicionadas ao cargo!`,
  },
  BUTTON_CANCEL: 'Cancelar',
  BUTTON_CLOSE: 'Fechar',
  BUTTON_SAVE: 'Salvar',
  MESSAGES: {
    SUCCESS_UPDATE: 'Cargo atualizado com sucesso!',
    SUCCESS_CREATE: 'Cargo criado com sucesso!',
    ERROR_SAVE: 'Erro ao salvar cargo',
  },
  CORE_MODULES: [
    { slug: 'users', name: 'Usuários & Contas', allowedActions: ['read', 'create', 'update', 'delete'] },
    { slug: 'settings', name: 'Configurações Globais & Temas', allowedActions: ['read', 'update'] },
    { slug: 'audit', name: 'Trilha de Auditoria (Leitura)', allowedActions: ['read'] },
    { slug: 'roles', name: 'Cargos & Grupos (Leitura)', allowedActions: ['read'] },
  ] as CoreModuleOption[],
  CRUD_ACTIONS: [
    { action: 'read' as RoleCrudAction, label: 'Ler' },
    { action: 'create' as RoleCrudAction, label: 'Criar' },
    { action: 'update' as RoleCrudAction, label: 'Editar' },
    { action: 'delete' as RoleCrudAction, label: 'Excluir' },
  ],
};
