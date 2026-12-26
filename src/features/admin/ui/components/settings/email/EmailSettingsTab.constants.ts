export const EMAIL_SETTINGS_TEXTS = {
  TITLE: 'Configuração de Disparo de E-mails',
  DESCRIPTION:
    'Defina exclusivamente pelo Proprietário (OWNER) como o portal dispara e-mails transacionais e newsletters, sem depender de variáveis de ambiente.',
  LOADING: 'Carregando configurações de e-mail...',
  BADGE_RESEND: 'Motor Ativo: Resend API',
  BADGE_SMTP: 'Motor Ativo: Servidor SMTP',
  BADGE_MOCK: 'Modo Simulação (Mock)',
  ENV_FALLBACK_NOTICE:
    'Atualmente utilizando variáveis de ambiente (.env) como fallback. Ao salvar abaixo, a configuração do painel passa a prevalecer com credenciais criptografadas.',

  SECTION_PROVIDER_LABEL: 'Provedor / Motor de Disparo',
  SECTION_PROVIDER_DESC:
    'Escolha entre API transacional Resend, servidor SMTP direto do domínio do clube ou modo simulação (sem envios externos).',
  PROVIDER_MOCK: 'Desativado / Simulação (Apenas Log)',
  PROVIDER_RESEND: 'Resend (API HTTPS Transacional — Recomendado)',
  PROVIDER_SMTP: 'Servidor SMTP Direto (Microsoft 365, Gmail ou Customizado)',

  SECTION_SENDER_TITLE: 'Identidade do Remetente',
  FIELD_FROM_NAME_LABEL: 'Nome de Exibição',
  FIELD_FROM_NAME_PLACEHOLDER: 'Ex: Esporte Clube Pelotas',
  FIELD_FROM_EMAIL_LABEL: 'E-mail Remetente',
  FIELD_FROM_EMAIL_PLACEHOLDER: 'Ex: contato@ecpelotas.com.br',
  FIELD_REPLY_TO_LABEL: 'E-mail de Resposta (Reply-To) — Opcional',
  FIELD_REPLY_TO_PLACEHOLDER: 'Ex: atendimento@ecpelotas.com.br',

  SECTION_RESEND_TITLE: 'Credenciais Resend API',
  SECTION_RESEND_DESC:
    'Você pode manter sua caixa de entrada na Microsoft/Google e ainda assim enviar pelo Resend verificando o domínio @ecpelotas.com.br via DNS.',
  FIELD_RESEND_KEY_LABEL: 'Resend API Key',
  FIELD_RESEND_KEY_PLACEHOLDER: 're_xxxxxxxxxxxxxxxxxxxxxxxxxx',
  KEY_SAVED_HINT: 'Chave salva e criptografada no banco:',
  KEY_KEEP_OR_REPLACE: 'Deixe em branco para manter a chave atual ou digite uma nova para substituir.',
  BTN_CLEAR_KEY: 'Remover chave salva',
  KEY_WILL_CLEAR: 'A chave atual será removida ao salvar.',

  SECTION_SMTP_TITLE: 'Configurações do Servidor SMTP',
  FIELD_SMTP_PRESET_LABEL: 'Preset Rápido do Provedor',
  PRESET_MICROSOFT_365: 'Microsoft 365 / Outlook (@ecpelotas.com.br)',
  PRESET_GMAIL: 'Google Workspace / Gmail',
  PRESET_CUSTOM: 'Outro Servidor SMTP (Personalizado)',
  FIELD_SMTP_HOST_LABEL: 'Servidor (Host SMTP)',
  FIELD_SMTP_HOST_PLACEHOLDER: 'Ex: smtp.office365.com',
  FIELD_SMTP_PORT_LABEL: 'Porta',
  FIELD_SMTP_PORT_PLACEHOLDER: '587',
  FIELD_SMTP_SECURITY_LABEL: 'Segurança / Criptografia',
  SECURITY_STARTTLS: 'STARTTLS (Porta 587 — Recomendado)',
  SECURITY_SSL: 'SSL / TLS Direto (Porta 465)',
  SECURITY_NONE: 'Sem TLS (Porta 25)',
  FIELD_SMTP_USER_LABEL: 'Usuário / E-mail de Autenticação',
  FIELD_SMTP_USER_PLACEHOLDER: 'Ex: contato@ecpelotas.com.br',
  FIELD_SMTP_PASS_LABEL: 'Senha ou App Password SMTP',
  FIELD_SMTP_PASS_PLACEHOLDER: 'Digite a senha SMTP ou senha de aplicativo',
  PASS_SAVED_HINT: 'Senha SMTP salva e criptografada no banco. Deixe em branco para mantê-la.',
  BTN_CLEAR_PASS: 'Remover senha salva',
  PASS_WILL_CLEAR: 'A senha SMTP atual será removida ao salvar.',
  MS365_HINT:
    'Atenção para Microsoft 365: habilite "SMTP autenticado (Authenticated SMTP)" para esta conta no Centro de Administração da Microsoft e use Senha de Aplicativo se houver MFA.',

  MOCK_INFO_BOX:
    'No modo Simulação (Mock), nenhum e-mail real é enviado para os usuários — todos os disparos ficam registrados apenas nos logs do servidor.',

  BTN_SAVE: 'Salvar Configurações de E-mail',
  SAVING: 'Salvando...',
  SAVE_SUCCESS: 'Configurações de e-mail salvas e criptografadas com sucesso!',
  SAVE_ERROR: 'Não foi possível salvar as configurações de e-mail.',
  LOAD_ERROR: 'Não foi possível carregar as configurações de e-mail.',

  TEST_SECTION_TITLE: 'Testar Disparo de E-mail',
  TEST_SECTION_DESC:
    'Salve suas configurações acima e envie um e-mail real de verificação para conferir se as credenciais estão funcionando.',
  TEST_UNSAVED_WARNING:
    'Você possui alterações não salvas acima. Salve as configurações antes de testar o disparo.',
  TEST_EMAIL_LABEL: 'E-mail de Destino para Teste',
  TEST_EMAIL_PLACEHOLDER: 'seu-email@ecpelotas.com.br',
  BTN_SEND_TEST: 'Enviar E-mail de Teste',
  TESTING: 'Disparando...',
  TEST_REQUIRED: 'Informe um endereço de e-mail válido para teste.',
  TEST_SUCCESS: 'E-mail de teste disparado com sucesso!',
  TEST_ERROR: 'Falha ao enviar e-mail de teste.',
} as const;
