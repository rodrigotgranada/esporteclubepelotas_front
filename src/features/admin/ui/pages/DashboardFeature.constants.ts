export const DASHBOARD_FEATURE_TEXTS = {
  TITLE: 'Dashboard',
  SUBTITLE: 'Centro executivo do portal, comunicação e operações do Esporte Clube Pelotas.',
  LOADING: 'Carregando panorama do portal...',
  REFRESH_BUTTON: 'Atualizar',
  ERROR_LOAD: 'Não foi possível carregar o resumo da Dashboard.',
  RETRY_BUTTON: 'Tentar novamente',

  KPI: {
    NEWS_TITLE: 'Matérias Publicadas',
    NEWS_SUBTITLE: (drafts: number, scheduled: number, views: number) =>
      `${drafts} rascunhos • ${scheduled} agendadas • ${views} views`,
    NEWSLETTER_TITLE: 'Inscritos na Newsletter',
    NEWSLETTER_SUBTITLE: (active: boolean) =>
      active ? 'Captação ativa no portal' : 'Captação pausada no portal',
    MEMBERSHIP_TITLE: 'Quadro Social & Planos',
    MEMBERSHIP_SUBTITLE: (plans: number, leads: number, socios: number) =>
      `${plans} planos • ${leads} leads • ${socios} sócios`,
    FOOTBALL_TITLE: 'Elenco & Competições',
    FOOTBALL_SUBTITLE: (youth: number, female: number, champs: number) =>
      `${youth} base • ${female} feminino • ${champs} ligas ativas`,
    COMMERCIAL_TITLE: 'Patrocinadores Ativos',
    COMMERCIAL_SUBTITLE: (promos: number) =>
      promos > 0 ? `${promos} popup promocional ativo` : 'Nenhum popup ativo no momento',
    USERS_TITLE: 'Usuários Cadastrados',
    USERS_SUBTITLE: (active: number, blocked: number, pending: number) =>
      `${active} ativos • ${blocked} bloq. • ${pending} pend.`,
  },

  OPERATIONS: {
    MATCH_SECTION_TITLE: 'Próximo Jogo / Em Campo',
    MATCH_LIVE_BADGE: 'AO VIVO',
    MATCH_SCHEDULED_BADGE: 'AGENDADO',
    MATCH_HOME_LABEL: 'Em casa',
    MATCH_AWAY_LABEL: 'Visitante',
    MATCH_CTA_NARRADOR: 'Abrir Narrador Ao Vivo',
    MATCH_CTA_MANAGE: 'Gerenciar Jogos',
    MATCH_EMPTY_TITLE: 'Nenhum jogo agendado ou ao vivo no momento',
    MATCH_EMPTY_DESC: 'Cadastre uma partida em Campeonatos & Jogos para ativar o placar na Home.',
    MATCH_EMPTY_CTA: 'Cadastrar / Ver Jogos',

    QUICK_ACTIONS_TITLE: 'Acesso Rápido',
    QUICK_ACTIONS_SUBTITLE: 'Atalhos diretos para as rotinas principais conforme seu nível de acesso.',
    ACTION_NEWS: 'Gerenciar Matérias',
    ACTION_MATCHES: 'Campeonatos & Jogos',
    ACTION_PROMOTIONS: 'Promoções & Popups',
    ACTION_NEWSLETTER: 'Base de Newsletter',
    ACTION_SPONSORS: 'Patrocinadores',
    ACTION_USERS: 'Usuários',
    ACTION_BACKUP_OWNER: 'Disparar Backup',
    ACTION_EMAIL_OWNER: 'Configurar E-mails',
    OWNER_BADGE: 'OWNER',
  },

  INSIGHTS: {
    TOP_NEWS_TITLE: 'Matérias Mais Lidas',
    TOP_NEWS_EMPTY: 'Nenhuma matéria publicada ainda.',
    TOP_NEWS_VIEWS: (views: number) => `${views} views`,
    POLL_TITLE: 'Enquete Oficial da Torcida',
    POLL_VOTES: (votes: number) => `${votes} votos computados`,
    POLL_ONLY_MEMBERS: 'Exclusiva para Sócios',
    POLL_PUBLIC: 'Aberta à Torcida',
    POLL_EMPTY: 'Nenhuma enquete ativa no momento.',
    CAMPAIGN_TITLE: 'Campanha Visual & Popup Vigentes',
    CAMPAIGN_THEME_LABEL: 'Tema Sazonal:',
    CAMPAIGN_PROMO_LABEL: 'Popup Ativo:',
    CAMPAIGN_NONE: 'Padrão Áureo-Cerúleo',
    PROMO_NONE: 'Nenhum',

    PORTAL_HEALTH_TITLE: 'Saúde do Portal',
    STATUS_PUBLIC_AUTH: 'Login Público',
    STATUS_ACTIVE: 'Ativo',
    STATUS_ADMIN_ONLY: 'Somente Gestão (/adm/login)',
    STATUS_NEWSLETTER: 'Captação Newsletter',
    STATUS_PAUSED: 'Pausada',
    STATUS_MODULES: 'Módulos Públicos',
    STATUS_MODULES_VALUE: (active: number, total: number) => `${active} de ${total} ativos`,

    OWNER_EMAIL_TITLE: 'Motor de E-mails & Disparos',
    OWNER_EMAIL_SENT: (count: number) => `${count} enviados`,
    OWNER_EMAIL_FAILED: (count: number) => `${count} falhos`,
    OWNER_EMAIL_ONBOARDING: 'Resend em modo onboarding (@resend.dev)',
    OWNER_EMAIL_CONFIGURE: 'Abrir E-mails',

    AUDIT_TITLE: 'Atividade Recente no Painel',
    AUDIT_EMPTY: 'Nenhuma ação registrada ainda.',
    AUDIT_VIEW_ALL: 'Ver Trilha Completa',
  },

  HERITAGE: {
    TITLE: 'Acervo Histórico & Governança',
    IDOLS: 'Ídolos',
    TIMELINE: 'Linha do Tempo',
    KITS: 'Mantos',
    SYMBOLS: 'Símbolos',
    TRANSPARENCY: 'Transparência',
  },
};
