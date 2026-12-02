export const ADMIN_PROMOTIONS_TEXTS = {
  PAGE_TITLE: 'Promoções & Banners do Portal',
  PAGE_SUBTITLE:
    'Cadastre artes promocionais e ative apenas uma campanha por vez para exibição automática ao abrir o portal.',
  BTN_NEW: 'Nova Promoção',
  NOTICE_SINGLE_ACTIVE:
    'Apenas 1 promoção pode ficar ativa no portal por vez. Ao ativar uma promoção, qualquer outra ativa é desativada automaticamente.',
  LOADING: 'Carregando promoções...',
  EMPTY_TITLE: 'Nenhuma promoção cadastrada',
  EMPTY_DESC:
    'Cadastre a primeira arte promocional para exibir um popup central aos torcedores ao acessarem o portal.',
  STATUS_ACTIVE: 'Ativa no Portal',
  STATUS_INACTIVE: 'Inativa',
  SWITCH_LABEL: 'Exibir ao abrir o portal',
  BTN_EDIT: 'Editar',
  BTN_DELETE: 'Excluir',
  NO_LINK: 'Sem link de redirecionamento',
  DEFAULT_CTA_PREVIEW: 'Botão padrão: Saiba mais',

  DRAWER: {
    TITLE_CREATE: 'Nova Promoção',
    TITLE_EDIT: 'Editar Promoção',
    LABEL_TITLE: 'Título da Promoção',
    PLACEHOLDER_TITLE: 'Ex: Feirão Sócio Áureo-Cerúleo 2026',
    LABEL_ARTWORK: 'Arte da Promoção (Banner / Popup)',
    ARTWORK_HINT: 'Clique ou arraste a arte promocional (PNG ou JPG). O recorte pode ser livre ou proporcional.',
    ARTWORK_REQUIRED_ERROR: 'Selecione e recorte a imagem da arte promocional antes de salvar.',
    LABEL_TARGET_URL: 'Link de Destino ao Clicar (Opcional)',
    PLACEHOLDER_TARGET_URL: 'Ex: https://loja.esporteclubepelotas.com.br ou /socios',
    HINT_TARGET_URL: 'Informe uma URL completa (https://...) ou rota interna (/socios, /ingressos).',
    LABEL_BUTTON_LABEL: 'Texto do Botão (Opcional)',
    PLACEHOLDER_BUTTON_LABEL: 'Ex: Quero ser Sócio',
    LABEL_IS_ACTIVE: 'Ativar imediatamente no Portal',
    DESC_IS_ACTIVE: 'Se habilitado, esta arte será exibida ao abrir o portal e desativará a promoção anterior.',
    BUTTON_CANCEL: 'Cancelar',
    BUTTON_SAVE: 'Salvar Promoção',
    BUTTON_UPLOADING: 'Enviando arte...',
    BUTTON_SAVING: 'Salvando no banco...',
  },

  DELETE_MODAL: {
    TITLE: 'Excluir Promoção',
    DESC: (title: string) =>
      `Tem certeza que deseja excluir a promoção "${title}"? Caso esteja ativa, ela deixará de ser exibida imediatamente no portal.`,
    CONFIRM: 'Excluir Promoção',
    CANCEL: 'Cancelar',
  },

  TOAST: {
    LOAD_ERROR: 'Erro ao carregar a lista de promoções.',
    CREATED: 'Promoção cadastrada com sucesso!',
    UPDATED: 'Promoção atualizada com sucesso!',
    ACTIVATED: 'Promoção ativada! Já está no ar ao abrir o portal.',
    DEACTIVATED: 'Promoção desativada com sucesso.',
    DELETED: 'Promoção removida com sucesso.',
    SAVE_ERROR: 'Não foi possível salvar a promoção.',
    STATUS_ERROR: 'Erro ao atualizar o status da promoção.',
    DELETE_ERROR: 'Erro ao excluir a promoção.',
  },
};
