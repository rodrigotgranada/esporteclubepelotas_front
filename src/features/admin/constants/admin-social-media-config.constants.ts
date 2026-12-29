import type { SocialPlatform } from '../services/admin-social-media.service';

export interface PlatformConfigLabels {
  TAB_LABEL: string;
  TITLE: string;
  SUBTITLE: string;
  APP_ID_LABEL: string;
  APP_ID_PLACEHOLDER: string;
  APP_SECRET_LABEL: string;
  APP_SECRET_PLACEHOLDER: string;
  EXTERNAL_ACCOUNT_LABEL: string;
  EXTERNAL_ACCOUNT_PLACEHOLDER: string;
  EXTERNAL_ACCOUNT_HINT: string;
  TOKEN_LABEL: string;
  TOKEN_PLACEHOLDER: string;
  DEFAULT_API_VERSION: string;
  DEFAULT_CALLBACK_PATH: string;
}

export const SOCIAL_PLATFORM_CONFIG_META: Record<SocialPlatform, PlatformConfigLabels> = {
  FACEBOOK: {
    TAB_LABEL: 'Facebook (Meta)',
    TITLE: 'Facebook Oficial — Meta Pages API',
    SUBTITLE:
      'Cadastre o App ID / App Secret criados no Meta for Developers, o ID da Página oficial e o Page Access Token.',
    APP_ID_LABEL: 'Meta App ID',
    APP_ID_PLACEHOLDER: 'Ex: 1234567890123456',
    APP_SECRET_LABEL: 'Meta App Secret',
    APP_SECRET_PLACEHOLDER: 'Informe um novo App Secret para atualizar',
    EXTERNAL_ACCOUNT_LABEL: 'ID da Página do Facebook (Page ID)',
    EXTERNAL_ACCOUNT_PLACEHOLDER: 'Ex: 109876543210987',
    EXTERNAL_ACCOUNT_HINT: 'ID numérico da página oficial do E.C. Pelotas vinculada ao Meta Business Suite.',
    TOKEN_LABEL: 'Page Access Token (Longa Duração)',
    TOKEN_PLACEHOLDER: 'Cole o Page Access Token gerado para a página',
    DEFAULT_API_VERSION: 'v21.0',
    DEFAULT_CALLBACK_PATH: '/gestao/redes-sociais/callback/meta',
  },
  INSTAGRAM: {
    TAB_LABEL: 'Instagram (Meta)',
    TITLE: 'Instagram Oficial — Instagram Graph API',
    SUBTITLE:
      'Configure a conta Profissional (@ecpelotas) vinculada à Página do Facebook. Você pode usar o mesmo Meta App ou informar outro app separado.',
    APP_ID_LABEL: 'Meta App ID',
    APP_ID_PLACEHOLDER: 'Ex: 1234567890123456',
    APP_SECRET_LABEL: 'Meta App Secret',
    APP_SECRET_PLACEHOLDER: 'Informe um novo App Secret para atualizar',
    EXTERNAL_ACCOUNT_LABEL: 'IG Business Account ID',
    EXTERNAL_ACCOUNT_PLACEHOLDER: 'Ex: 17841405793187218',
    EXTERNAL_ACCOUNT_HINT: 'ID da conta Instagram Comercial obtido via Graph API (/me/accounts?fields=instagram_business_account).',
    TOKEN_LABEL: 'Access Token (Instagram / Meta Graph)',
    TOKEN_PLACEHOLDER: 'Cole o Access Token com instagram_content_publish',
    DEFAULT_API_VERSION: 'v21.0',
    DEFAULT_CALLBACK_PATH: '/gestao/redes-sociais/callback/meta',
  },
  TIKTOK: {
    TAB_LABEL: 'TikTok Oficial',
    TITLE: 'TikTok — Content Posting API',
    SUBTITLE:
      'Cadastre o Client Key e Client Secret do TikTok for Developers e controle o nível de privacidade exigido pela auditoria.',
    APP_ID_LABEL: 'TikTok Client Key',
    APP_ID_PLACEHOLDER: 'Ex: awxxxxxxxxxxxxxx',
    APP_SECRET_LABEL: 'TikTok Client Secret',
    APP_SECRET_PLACEHOLDER: 'Informe um novo Client Secret para atualizar',
    EXTERNAL_ACCOUNT_LABEL: 'TikTok Open ID / Conta Criador (Opcional)',
    EXTERNAL_ACCOUNT_PLACEHOLDER: 'Ex: _000abc...',
    EXTERNAL_ACCOUNT_HINT: 'Identificador Open ID retornado pelo Login Kit do TikTok (opcional em modo prévia).',
    TOKEN_LABEL: 'TikTok User Access Token',
    TOKEN_PLACEHOLDER: 'Cole o Access Token do app no TikTok for Developers',
    DEFAULT_API_VERSION: 'v2',
    DEFAULT_CALLBACK_PATH: '/gestao/redes-sociais/callback/tiktok',
  },
};

export const ADMIN_SOCIAL_MEDIA_CONFIG_TEXTS = {
  PAGE_TITLE: 'Configurações & Credenciais — Redes Sociais',
  PAGE_SUBTITLE:
    'Gerencie de forma dinâmica os aplicativos da Meta (Facebook e Instagram) e do TikTok. Para trocar o app de disparo no futuro, basta substituir as credenciais aqui sem alterar código ou variáveis do servidor.',
  BADGE_SECURITY: 'AES-256 · Exclusivo OWNER',
  BACK_TO_PUBLISHER: 'Voltar ao Publicador',
  LOADING: 'Carregando credenciais das redes sociais...',
  LOAD_ERROR: 'Não foi possível carregar as credenciais das redes sociais.',
  SAVE_SUCCESS: 'Credenciais salvas e criptografadas com sucesso!',
  SAVE_ERROR: 'Não foi possível salvar as credenciais.',
  VALIDATE_ERROR: 'Não foi possível executar a validação das credenciais.',

  STATUS_ENABLED: 'Submódulo Ativo',
  STATUS_DISABLED: 'Submódulo Desativado',
  MODE_PREVIEW: 'Simulação (Prévia)',
  MODE_LIVE: 'Produção (API Real)',
  CONNECTED: 'Token Configurado',
  DISCONNECTED: 'Sem Token',

  SECTION_CHANNEL_STATUS: 'Status e Modo de Operação',
  FIELD_ENABLED_LABEL: 'Habilitar rede no Publicador',
  FIELD_ENABLED_DESC: 'Controla se esta rede aparece ativa para os editores em /gestao/redes-sociais.',
  FIELD_PUBLISH_MODE_LABEL: 'Modo de Publicação',
  FIELD_PUBLISH_MODE_DESC: 'Use Simulação enquanto aguarda aprovação da Meta/TikTok; troque para Produção quando os tokens oficiais estiverem prontos.',
  OPTION_MODE_PREVIEW: 'Simulação / Prévia (Não dispara para a rede real)',
  OPTION_MODE_LIVE: 'Produção / LIVE (Disparo via credenciais cadastradas)',

  SECTION_PROFILE: 'Identificação & Comportamento Editorial',
  FIELD_DISPLAY_NAME: 'Nome do Canal no Gestão',
  FIELD_HANDLE: 'Perfil / @Handle de Exibição',
  FIELD_BIO_CTA: 'Chamada de Link / CTA Padrão',

  SECTION_CREDENTIALS: 'Credenciais do Aplicativo (Criptografadas em Banco)',
  SECURITY_NOTICE:
    'Todos os segredos (App Secret, Client Secret, Access Token e Refresh Token) são gravados com criptografia AES-256 usando APP_ENCRYPTION_SECRET. Deixe o campo de senha em branco para manter o valor atual.',
  BTN_COPY_META_FROM_FB: 'Copiar App ID do Facebook',
  COPY_META_SUCCESS: 'App ID do Facebook preenchido no formulário. Salve para confirmar.',

  SECRET_SAVED_HINT: 'Valor salvo e criptografado:',
  SECRET_KEEP_OR_REPLACE: 'Deixe em branco para manter ou digite um novo para substituir.',
  SECRET_WILL_CLEAR: 'Será removido ao salvar as alterações.',
  BTN_CLEAR_SECRET: 'Remover',

  FIELD_API_VERSION: 'Versão da API',
  FIELD_REDIRECT_URI: 'Redirect URI (Callback OAuth)',
  BTN_FILL_SUGGESTED_URI: 'Usar URL sugerida do portal',
  FIELD_REFRESH_TOKEN: 'Refresh Token (Opcional)',
  FIELD_REFRESH_TOKEN_PLACEHOLDER: 'Cole o Refresh Token quando disponível (ex: TikTok)',
  FIELD_PRIVACY_LEVEL: 'Privacidade Padrão (TikTok Audit)',
  PRIVACY_SELF_ONLY: 'Somente eu (SELF_ONLY — Obrigatório antes da auditoria TikTok)',
  PRIVACY_MUTUAL: 'Amigos / Seguidores Mútuos (MUTUAL_FOLLOW_FRIENDS)',
  PRIVACY_PUBLIC: 'Público para Todos (PUBLIC_TO_EVERYONE — Pós-auditoria)',
  LAST_VALIDATED_PREFIX: 'Última validação bem-sucedida em:',

  BTN_SAVE: 'Salvar Credenciais',
  BTN_SAVING: 'Salvando...',
  BTN_VALIDATE: 'Validar / Testar Conexão',
  BTN_VALIDATING: 'Validando...',
} as const;
