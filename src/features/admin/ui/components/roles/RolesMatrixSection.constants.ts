export interface RolePermissionRow {
  resource: string;
  category: string;
  owner: 'FULL' | 'PARTIAL' | 'NONE';
  admin: 'FULL' | 'PARTIAL' | 'NONE';
  editor: 'FULL' | 'PARTIAL' | 'NONE';
  socio: 'FULL' | 'PARTIAL' | 'NONE';
  user: 'FULL' | 'PARTIAL' | 'NONE';
  notes?: string;
}

export interface RoleUseCaseCard {
  role: string;
  title: string;
  badge: string;
  badgeVariant: 'primary' | 'default';
  description: string;
  examples: string[];
}

export const ROLES_MATRIX_TEXTS = {
  TITLE: 'Matriz Comparativa de Acesso & Casos de Uso',
  SUBTITLE: 'Visão consolidada de direitos, fronteiras de segurança e responsabilidades por perfil de usuário.',
  LIVE_SECTION_TITLE: 'Cargos & Grupos Ativos no Banco de Dados',
  LIVE_SECTION_SUBTITLE:
    'Resumo em tempo real das permissões reais cadastradas para cada Cargo e Grupo de Permissões do portal.',
  COL_ITEM: 'Identificador / Rótulo',
  COL_KIND: 'Tipo',
  COL_ADMIN_ACCESS: 'Acesso /gestao',
  COL_PERMISSIONS: 'Permissões Concedidas',
  KIND_ROLE: 'Cargo',
  KIND_GROUP: 'Grupo',
  ADMIN_YES: 'Liberado',
  ADMIN_NO: 'Público',
  ALL_ACCESS: 'Acesso Total (*)',
  NO_PERMS: 'Sem permissões de módulo',
  LIVE_EMPTY: 'Nenhum cargo ou grupo carregado.',
  TAB_ROLES: 'Gestão de Perfis',
  TAB_MATRIX: 'Matriz de Permissões & Casos de Uso',
  COL_RESOURCE: 'Funcionalidade / Módulo',
  COL_OWNER: 'OWNER',
  COL_ADMIN: 'ADMIN',
  COL_EDITOR: 'EDITOR',
  COL_SOCIO: 'SÓCIO',
  COL_USER: 'TORCEDOR',
  STATUS_FULL: 'Total',
  STATUS_PARTIAL: 'Parcial',
  STATUS_NONE: 'Sem Acesso',
};

export const ROLES_PERMISSIONS_DATA: RolePermissionRow[] = [
  {
    resource: 'Gestão de Módulos (Feature Flags Globais)',
    category: 'Governança & TI',
    owner: 'FULL',
    admin: 'NONE',
    editor: 'NONE',
    socio: 'NONE',
    user: 'NONE',
    notes: 'Exclusivo do Owner para ativar/desativar seções do portal.',
  },
  {
    resource: 'Cargos e Permissões do Sistema',
    category: 'Governança & TI',
    owner: 'FULL',
    admin: 'NONE',
    editor: 'NONE',
    socio: 'NONE',
    user: 'NONE',
    notes: 'Apenas o Owner cria novos cargos e gerencia permissões de alto nível.',
  },
  {
    resource: 'Trilha de Auditoria & Histórico de Logs',
    category: 'Governança & TI',
    owner: 'FULL',
    admin: 'FULL',
    editor: 'NONE',
    socio: 'NONE',
    user: 'NONE',
    notes: 'Consulta de auditoria para compliance e segurança operacional.',
  },
  {
    resource: 'Gestão de Usuários e Ativação de Contas',
    category: 'Operações',
    owner: 'FULL',
    admin: 'FULL',
    editor: 'NONE',
    socio: 'NONE',
    user: 'NONE',
    notes: 'Criar, banir, verificar e redefinir senhas de torcedores e staff.',
  },
  {
    resource: 'Promoções & Banners do Portal',
    category: 'Marketing & Comercial',
    owner: 'FULL',
    admin: 'FULL',
    editor: 'NONE',
    socio: 'NONE',
    user: 'NONE',
    notes: 'Gestão de artes promocionais e popups ativos na abertura do portal.',
  },
  {
    resource: 'Matérias, Notícias, Categorias & Vitrine',
    category: 'Comunicação',
    owner: 'FULL',
    admin: 'FULL',
    editor: 'FULL',
    socio: 'NONE',
    user: 'NONE',
    notes: 'Assessoria de imprensa publica e edita todas as matérias.',
  },
  {
    resource: 'Jogos, Campeonatos & Clubes Adversários',
    category: 'Futebol',
    owner: 'FULL',
    admin: 'FULL',
    editor: 'FULL',
    socio: 'NONE',
    user: 'NONE',
    notes: 'Cadastro de partidas, placares, súmulas e links de transmissão.',
  },
  {
    resource: 'Elencos (Profissional, Base & Feminino)',
    category: 'Futebol',
    owner: 'FULL',
    admin: 'FULL',
    editor: 'FULL',
    socio: 'NONE',
    user: 'NONE',
    notes: 'Gestão completa de atletas, comissão técnica e estatísticas.',
  },
  {
    resource: 'Memorial, Ídolos, Mantos, Hino & Símbolos',
    category: 'Patrimônio',
    owner: 'FULL',
    admin: 'FULL',
    editor: 'FULL',
    socio: 'NONE',
    user: 'NONE',
    notes: 'Manutenção da história e acervo centenário do Lobo.',
  },
  {
    resource: 'Patrocinadores & Segmentação de Apoio',
    category: 'Marketing',
    owner: 'FULL',
    admin: 'FULL',
    editor: 'PARTIAL',
    socio: 'NONE',
    user: 'NONE',
    notes: 'Cadastro de parceiros comerciais para principal, base e feminino.',
  },
  {
    resource: 'Quadro Social (Planos & Benefícios)',
    category: 'Sócios',
    owner: 'FULL',
    admin: 'FULL',
    editor: 'NONE',
    socio: 'PARTIAL',
    user: 'NONE',
    notes: 'Sócio acessa seu próprio plano e carteirinha digital.',
  },
  {
    resource: 'Enquetes da Torcida & Interação',
    category: 'Interação Pública',
    owner: 'FULL',
    admin: 'FULL',
    editor: 'FULL',
    socio: 'PARTIAL',
    user: 'PARTIAL',
    notes: 'Torcedores e sócios logados participam de enquetes oficiais abertas no portal.',
  },
  {
    resource: 'Link da Loja Oficial (E-Commerce Externo)',
    category: 'Marketing & Comercial',
    owner: 'FULL',
    admin: 'FULL',
    editor: 'NONE',
    socio: 'NONE',
    user: 'NONE',
    notes: 'Controle do botão/redirecionamento para a plataforma externa contratada pelo clube.',
  },
];

export const ROLE_USE_CASES: RoleUseCaseCard[] = [
  {
    role: 'OWNER',
    title: 'Proprietário Master (Presidente / Diretoria de TI)',
    badge: 'Poder Máximo',
    badgeVariant: 'primary',
    description:
      'Responsável legal e administrativo supremo pela plataforma do clube. Possui custódia de todas as permissões críticas do sistema.',
    examples: [
      'Ativar e desativar módulos globais (ex: futebol feminino, base ou redirecionamento da loja).',
      'Criar cargos personalizados, gerenciar grupos de permissões e definir acessos por módulo.',
      'Auditar o histórico de qualquer mutação crítica realizada por qualquer administrador.',
      'Gerenciar configurações institucionais e créditos de desenvolvimento do rodapé.',
    ],
  },
  {
    role: 'ADMIN',
    title: 'Administrador (Gerência Geral / Operações do Clube)',
    badge: 'Gestão Operacional',
    badgeVariant: 'primary',
    description:
      'Braço executivo do clube para o dia a dia. Gerencia usuários, planos de sócios, parceiros, promoções e configurações visuais.',
    examples: [
      'Aprovar ou banir cadastros de usuários e atribuir múltiplos cargos setoriais.',
      'Cadastrar e organizar patrocinadores oficiais divididos por modalidades.',
      'Gerenciar campanhas promocionais e popup de entrada do portal.',
      'Configurar dados institucionais da Boca do Lobo, redes sociais e link da loja oficial.',
    ],
  },
  {
    role: 'EDITOR',
    title: 'Editor (Assessoria de Imprensa / Comunicação)',
    badge: 'Jornalismo & Mídia',
    badgeVariant: 'default',
    description:
      'Equipe de comunicação oficial do Pelotas encarregada de manter o torcedor informado com agilidade e qualidade.',
    examples: [
      'Redigir, diagramar e publicar matérias do futebol profissional, base e feminino.',
      'Atualizar o tempo real de jogos (placar, lances e links de transmissão oficial).',
      'Cadastrar novos atletas no elenco e enriquecer a biografia dos ídolos centenários.',
      'Subir fotos oficiais dos mantos da temporada e uniformes históricos.',
    ],
  },
  {
    role: 'SOCIO',
    title: 'Sócio Áureo-Cerúleo (Associado do Clube)',
    badge: 'Torcedor Sócio',
    badgeVariant: 'primary',
    description:
      'Torcedor que apoia financeiramente o Pelotas mensalmente e possui status VIP na comunidade áureo-cerúlea.',
    examples: [
      'Acessar a área do associado, acompanhar situação cadastral e planos vigentes.',
      'Votar nas enquetes oficiais do portal com conta verificada.',
      'Receber boletins exclusivos via newsletter oficial do clube.',
      'Acessar rapidamente o portal de ingressos e o link da loja oficial.',
    ],
  },
  {
    role: 'USER',
    title: 'Torcedor Cadastrado (Comunidade do Lobo)',
    badge: 'Público Geral',
    badgeVariant: 'default',
    description:
      'Torcedor que criou sua conta no portal para acompanhar as novidades e participar das enquetes oficiais.',
    examples: [
      'Personalizar seu perfil de torcedor com avatar, preferências e dados de contato.',
      'Participar das enquetes oficiais da torcida.',
      'Assinar a newsletter oficial e acompanhar jogos ao vivo no portal.',
      'Acessar links oficiais de ingressos, planos de sócios e loja contratada.',
    ],
  },
];

