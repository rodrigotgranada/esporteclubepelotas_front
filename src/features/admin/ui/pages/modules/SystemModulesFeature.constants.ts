export const SYSTEM_MODULES_FEATURE_TEXTS = {
  TITLE: 'Módulos do Sistema',
  SUBTITLE: 'Gerencie quais módulos estão ativos na plataforma.',
  OWNER_HINT: 'Clique em um módulo ou em "Configurar Acessos" para definir quais cargos podem ler, criar, editar ou excluir.',
  LOADING: 'Carregando módulos...',
  TABLE_HEADERS: {
    MODULE: 'Módulo',
    DESCRIPTION: 'Descrição',
    KEY: 'Chave',
    STATUS: 'Status',
    ACTIONS: 'Ações',
  },
  STATUS: {
    ACTIVE: 'Ativo',
    INACTIVE: 'Inativo',
  },
  ACTIONS: {
    DEACTIVATE: 'Desativar',
    ACTIVATE: 'Ativar',
    CONFIGURE_ACCESS: 'Configurar Acessos',
  },
  EMPTY_STATE: 'Nenhum módulo encontrado.',
  MESSAGES: {
    ERROR_LOAD: 'Erro ao carregar módulos do sistema',
    ERROR_TOGGLE: 'Erro ao atualizar status do módulo',
    ACTIVATED: 'ativado',
    DEACTIVATED: 'desativado',
    SUCCESS_TOGGLE: (moduleName: string, actionText: string) => `Módulo ${moduleName} ${actionText} com sucesso`,
  }
};
