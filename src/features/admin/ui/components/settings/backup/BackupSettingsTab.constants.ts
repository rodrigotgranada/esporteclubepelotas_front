export const BACKUP_SETTINGS_TEXTS = {
  TITLE: 'Backup Manual do Banco de Dados',
  OWNER_BADGE: 'Exclusivo OWNER',
  SUBTITLE:
    'Gere um dump completo do PostgreSQL sob demanda e receba o arquivo compactado diretamente no e-mail usando o provedor configurado na aba E-mail & Disparos.',
  FIELD_TARGET_EMAIL_LABEL: 'E-mail de Destino do Backup',
  FIELD_TARGET_EMAIL_PLACEHOLDER: 'Ex: esporteclubepelotasadmin@gmail.com',
  FIELD_TARGET_EMAIL_HINT:
    'Dica: se o Resend ainda estiver em modo onboarding sem domínio verificado, envie para o e-mail dono da conta Resend ou configure seu SMTP na aba E-mail.',
  BUTTON_TRIGGER: 'Gerar Backup e Enviar por E-mail',
  BUTTON_SENDING: 'Gerando dump e enviando...',
  NOTE_TITLE: 'Escopo e Limites',
  NOTE_BODY:
    'Este botão exporta e compacta exclusivamente o banco PostgreSQL (limite de até 24 MB para anexo de e-mail). As mídias enviadas em /app/uploads continuam protegidas pelo cron diário local na VPS.',
  LAST_RESULT_TITLE: 'Último Backup Enviado com Sucesso',
  LAST_RESULT_FILE: 'Arquivo:',
  LAST_RESULT_EMAIL: 'Enviado para:',
  LAST_RESULT_PROVIDER: 'Motor:',
  LAST_RESULT_DATE: 'Executado em:',
  TOAST_SUCCESS: 'Backup gerado e enviado para o e-mail informado!',
  TOAST_ERROR_FALLBACK: 'Não foi possível gerar e enviar o backup do banco.',
} as const;
