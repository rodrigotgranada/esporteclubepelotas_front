export const PERMISSION_GROUP_TEXTS = {
  TAB_TITLE: 'Grupos de Permissões Setoriais',
  TAB_SUBTITLE:
    'Crie pacotes reutilizáveis de permissões para vincular diretamente a usuários em /gestao/users ou usar como atalho ao criar cargos.',
  OWNER_ONLY_NOTICE:
    'Apenas o Proprietário (OWNER) pode criar, editar ou excluir grupos de permissões. Gestores (ADMIN) podem visualizar os pacotes.',
  LOADING: 'Carregando grupos de permissões...',
  EMPTY_STATE: 'Nenhum grupo de permissões cadastrado.',
  PERMISSIONS_COUNT: (count: number) => `${count} permissão(ões)`,
  DRAWER: {
    TITLE_CREATE: 'Novo Grupo de Permissões',
    TITLE_EDIT: 'Editar Grupo de Permissões',
    LABEL_NAME: 'Chave Técnica do Grupo',
    PLACEHOLDER_NAME: 'Ex: COMUNICACAO_IMPRENSA',
    HINT_NAME_IMMUTABLE: 'A chave técnica não pode ser alterada após a criação.',
    LABEL_LABEL: 'Nome de Exibição',
    PLACEHOLDER_LABEL: 'Ex: Comunicação e Imprensa',
    LABEL_DESCRIPTION: 'Descrição',
    PLACEHOLDER_DESCRIPTION: 'Ex: Pacote para equipe de imprensa editar notícias, banners e promoções.',
    LABEL_CAN_ACCESS_ADMIN: 'Permitir login no Painel /gestao',
    DESC_CAN_ACCESS_ADMIN: 'Se marcado, qualquer usuário vinculado a este grupo passa a poder logar em /adm/login mesmo que seu cargo principal seja Torcedor (USER).',
    PERMISSIONS_TITLE: 'Permissões incluídas no pacote',
    BUTTON_ALL: 'Marcar todos',
    BUTTON_CLEAR: 'Limpar',
    BUTTON_CANCEL: 'Cancelar',
    BUTTON_SAVE: 'Salvar Grupo',
  },
  BADGE_ADMIN_ACCESS: 'Painel /gestao',
  CARD_ACTIONS: {
    EDIT: 'Editar',
    DELETE: 'Excluir',
  },
  DELETE_MODAL: {
    TITLE: 'Excluir Grupo de Permissões',
    DESCRIPTION: (label: string) =>
      `Tem certeza que deseja excluir o grupo "${label}"? Cargos existentes mantêm suas permissões atuais, mas o pacote deixará de aparecer nos presets.`,
    CONFIRM: 'Excluir Grupo',
    CANCEL: 'Cancelar',
  },
  MESSAGES: {
    ERROR_LOAD: 'Erro ao carregar grupos de permissões',
    SUCCESS_CREATE: 'Grupo de permissões criado com sucesso!',
    SUCCESS_UPDATE: 'Grupo de permissões atualizado com sucesso!',
    SUCCESS_DELETE: 'Grupo de permissões excluído com sucesso!',
    ERROR_SAVE: 'Erro ao salvar grupo de permissões',
    ERROR_DELETE: 'Erro ao excluir grupo de permissões',
  },
};
