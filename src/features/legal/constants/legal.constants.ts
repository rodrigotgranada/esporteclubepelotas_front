export interface LegalSectionItem {
  id: string;
  heading: string;
  paragraphs: string[];
}

export interface LegalDocumentContent {
  badge: string;
  title: string;
  subtitle: string;
  updatedAtLabel: string;
  controllerInfo: string;
  sections: LegalSectionItem[];
  crossLinkLabel: string;
  crossLinkHref: string;
}

export const LEGAL_COMMON_TEXTS = {
  BACK_HOME: 'Voltar ao início',
  CONTACT_SECTION_LABEL: 'Canal oficial de atendimento e Encarregado de Dados (LGPD):',
  DEFAULT_EMAIL: 'atendimento@ecpelotas.com.br',
  CNPJ_ADDRESS:
    'Esporte Clube Pelotas — CNPJ 92.213.238/0001-90 — Estádio Boca do Lobo, Av. Bento Gonçalves esquina Parque Dom Antônio Zattera, Pelotas/RS, CEP 96015-140.',
} as const;

export const PRIVACY_POLICY_DOCUMENT: LegalDocumentContent = {
  badge: 'Privacidade & LGPD (Lei nº 13.709/2018)',
  title: 'Política de Privacidade',
  subtitle:
    'Transparência sobre como o Portal Oficial do Esporte Clube Pelotas coleta, protege e utiliza informações de torcedores, sócios e colaboradores.',
  updatedAtLabel: 'Última atualização: 30 de dezembro de 2026',
  controllerInfo: LEGAL_COMMON_TEXTS.CNPJ_ADDRESS,
  crossLinkLabel: 'Ler os Termos de Uso',
  crossLinkHref: '/termos-de-uso',
  sections: [
    {
      id: 'coleta',
      heading: '1. Quais dados podemos coletar',
      paragraphs: [
        'Coletamos apenas os dados estritamente necessários para operar as funcionalidades do portal oficial do Esporte Clube Pelotas, como nome, e-mail, CPF, telefone e endereço quando você realiza cadastro voluntário de torcedor/sócio (quando o cadastro público estiver habilitado), assina a newsletter de notícias ou entra em contato com o clube.',
        'Em enquetes abertas à torcida e na navegação geral, podemos utilizar identificadores técnicos anônimos (cookies essenciais e hash criptográfico unidirecional em memória/servidor) exclusivamente para manter a sessão segura, lembrar preferências de tema (claro/escuro) e prevenir votos duplicados ou spam.',
      ],
    },
    {
      id: 'uso',
      heading: '2. Finalidade do tratamento dos dados',
      paragraphs: [
        'Os dados fornecidos são utilizados exclusivamente para: (i) autenticar acessos ao portal e ao quadro social; (ii) enviar comunicados oficiais e boletins informativos solicitados via newsletter (com opção imediata de descadastro em cada e-mail); (iii) gerenciar acessos administrativos internos; e (iv) cumprir obrigações legais e de transparência institucional.',
        'O Esporte Clube Pelotas não comercializa, aluga ou compartilha dados pessoais de seus torcedores com terceiros para fins publicitários externos.',
      ],
    },
    {
      id: 'redes-sociais',
      heading: '3. Integrações Oficiais com Meta (Facebook e Instagram) e TikTok',
      paragraphs: [
        'O painel administrativo do portal utiliza integrações autorizadas pelas APIs oficiais da Meta Platforms (Facebook Pages API e Instagram Graph API) e do TikTok (Content Posting API) exclusivamente para publicar notícias, artes, vídeos e avisos oficiais nos perfis pertencentes ao próprio Esporte Clube Pelotas.',
        'As credenciais administrativas conectadas permanecem armazenadas de forma criptografada (AES-256) e não são expostas publicamente. Caso deseje solicitar revogação ou exclusão de quaisquer dados vinculados a acessos ou aplicativos integrados, entre em contato pelo canal oficial listado abaixo.',
      ],
    },
    {
      id: 'seguranca',
      heading: '4. Armazenamento, cookies e segurança',
      paragraphs: [
        'Adotamos medidas técnicas e administrativas de segurança da informação, incluindo comunicação criptografada via HTTPS/TLS, hash seguro de senhas (BCrypt), tokens de sessão em cookies HttpOnly e trilha de auditoria administrativa.',
        'Cookies estritamente necessários garantem o funcionamento seguro da autenticação e das preferências visuais do portal, podendo ser gerenciados diretamente nas configurações do seu navegador.',
      ],
    },
    {
      id: 'direitos',
      heading: '5. Seus direitos como titular (LGPD) e exclusão de dados',
      paragraphs: [
        'Nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você pode solicitar a qualquer momento a confirmação da existência de tratamento, o acesso, a correção de dados incompletos ou desatualizados, a revogação de consentimento (inclusive cancelamento da newsletter) ou a eliminação definitiva de seus dados pessoais mantidos pelo portal.',
        'Para exercer qualquer direito ou solicitar a exclusão de dados relacionados ao portal ou às integrações oficiais, envie sua solicitação para o e-mail de atendimento oficial indicado ao final desta página.',
      ],
    },
  ],
};

export const TERMS_OF_USE_DOCUMENT: LegalDocumentContent = {
  badge: 'Regras de Utilização do Portal',
  title: 'Termos de Uso',
  subtitle:
    'Condições gerais que regem o acesso e a utilização do site oficial, serviços digitais e áreas informativas do Esporte Clube Pelotas.',
  updatedAtLabel: 'Última atualização: 30 de dezembro de 2026',
  controllerInfo: LEGAL_COMMON_TEXTS.CNPJ_ADDRESS,
  crossLinkLabel: 'Ler a Política de Privacidade',
  crossLinkHref: '/politica-de-privacidade',
  sections: [
    {
      id: 'aceite',
      heading: '1. Aceitação e objeto',
      paragraphs: [
        'Ao acessar ou utilizar o portal oficial do Esporte Clube Pelotas, o usuário concorda com as regras estabelecidas nestes Termos de Uso e na Política de Privacidade associada.',
        'O portal tem caráter informativo, institucional e de relacionamento com a torcida áureo-cerúlea, reunindo notícias, agenda de jogos, elencos, história, transparência, loja oficial e serviços do quadro social.',
      ],
    },
    {
      id: 'propriedade',
      heading: '2. Propriedade intelectual e identidade do clube',
      paragraphs: [
        'O nome Esporte Clube Pelotas, seus escudos, distintivos, hino, mascote, fotografias, textos jornalísticos, vídeos e elementos visuais do portal constituem patrimônio e propriedade intelectual protegidos pela legislação vigente.',
        'É proibida a reprodução, modificação ou utilização comercial indevida de marcas e materiais do clube sem autorização prévia e expressa da diretoria.',
      ],
    },
    {
      id: 'conduta',
      heading: '3. Uso adequado e segurança',
      paragraphs: [
        'O usuário compromete-se a utilizar o portal de forma lícita, ética e respeitosa, sendo vedada qualquer tentativa de acesso não autorizado, automação abusiva, manipulação de enquetes ou comprometimento da disponibilidade do serviço.',
        'Contas cadastradas no portal ou no painel administrativo são pessoais e intransferíveis, cabendo ao titular zelar pela confidencialidade de sua senha.',
      ],
    },
    {
      id: 'terceiros',
      heading: '4. Links externos, integrações e alterações',
      paragraphs: [
        'O portal pode conter links para canais oficiais externos do clube (como loja oficial, compra de ingressos, Facebook, Instagram, YouTube e TikTok), cujas políticas e termos próprios são geridos pelas respectivas plataformas.',
        'O Esporte Clube Pelotas reserva-se o direito de atualizar conteúdos, funcionalidades e estes Termos de Uso a qualquer momento, publicando a versão atualizada nesta página.',
      ],
    },
    {
      id: 'foro',
      heading: '5. Legislação aplicável e foro',
      paragraphs: [
        'Estes Termos de Uso são regidos pelas leis da República Federativa do Brasil, ficando eleito o foro da Comarca de Pelotas/RS para dirimir eventuais controvérsias que não sejam resolvidas amigavelmente pelos canais oficiais do clube.',
      ],
    },
  ],
};
