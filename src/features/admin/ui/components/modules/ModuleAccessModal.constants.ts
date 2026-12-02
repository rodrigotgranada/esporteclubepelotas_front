export const MODULE_ACCESS_MODAL_TEXTS = {
  TITLE: 'Configurar Acesso do Módulo',
  LOADING: 'Carregando matriz de acesso do módulo...',
  SECTION_STATUS_TITLE: 'Status Público do Módulo',
  SWITCH_ACTIVE_LABEL: 'Módulo ativo no portal público',
  SWITCH_ACTIVE_DESC: 'Quando desativado, as rotas e seções públicas deste módulo ficam ocultas para visitantes.',
  SECTION_ROLES_TITLE: 'Permissões Granulares por Cargo',
  SECTION_ROLES_DESC:
    'Defina exatamente o que cada cargo pode executar neste módulo. Alterações revogam sessões ativas desses cargos automaticamente.',
  LABEL_ADMIN_ACCESS: 'Acesso ao /gestao',
  NATIVE_BADGE: 'Acesso Nativo Total',
  SYSTEM_BADGE: 'Sistema',
  CUSTOM_BADGE: 'Customizado',
  BUTTON_SELECT_ALL: 'Todos',
  BUTTON_CLEAR_ALL: 'Limpar',
  BUTTON_CANCEL: 'Cancelar',
  BUTTON_SAVE: 'Salvar Acessos do Módulo',
  CRUD_ACTIONS: [
    { action: 'read', label: 'Ler' },
    { action: 'create', label: 'Criar' },
    { action: 'update', label: 'Editar' },
    { action: 'delete', label: 'Excluir' },
  ] as const,
  MESSAGES: {
    ERROR_LOAD: 'Erro ao carregar permissões do módulo',
    SUCCESS_SAVE: 'Permissões do módulo atualizadas e sessões revalidadas!',
    ERROR_SAVE: 'Erro ao salvar permissões do módulo',
  },
};
