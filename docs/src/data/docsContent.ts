export type DocPageId =
  | 'introduction'
  | 'quickstart'
  | 'full-reference'
  | 'api-overview'
  | 'endpoint-health'
  | 'endpoint-templates'
  | 'endpoint-pop'
  | 'endpoint-pdf'
  | 'endpoint-validate'
  | 'mcp-setup'
  | 'mcp-tools'
  | 'schema-pop';

export interface NavGroup {
  title: string;
  items: Array<{
    id: DocPageId;
    label: string;
    method?: 'GET' | 'POST';
    badge?: string;
  }>;
}

export interface ParamSpec {
  name: string;
  type: string;
  required?: boolean;
  defaultValue?: string;
  description: string;
}

export const DOCS_CANONICAL_URL = 'https://docs.pop.eipiai.uk';
export const WEB_APP_URL = 'https://pop.eipiai.uk';
export const API_BASE_URL = 'https://pop.eipiai.uk/api';

export const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Primeiros Passos',
    items: [
      { id: 'introduction', label: 'Introdução' },
      { id: 'quickstart', label: 'Início Rápido' },
      { id: 'full-reference', label: 'Referência Completa', badge: '1 página' },
    ],
  },
  {
    title: 'API HTTP',
    items: [
      { id: 'api-overview', label: 'Visão Geral & Erros' },
      { id: 'endpoint-health', label: 'Status da API', method: 'GET' },
      { id: 'endpoint-templates', label: 'Listar Modelos', method: 'GET' },
      { id: 'endpoint-pop', label: 'Criar / Normalizar POP', method: 'POST' },
      { id: 'endpoint-pdf', label: 'Gerar PDF Binário', method: 'POST' },
      { id: 'endpoint-validate', label: 'Validar POP', method: 'POST' },
    ],
  },
  {
    title: 'MCP Server Local',
    items: [
      { id: 'mcp-setup', label: 'Instalação & Clientes' },
      { id: 'mcp-tools', label: 'Tools Disponíveis', badge: '5 tools' },
    ],
  },
  {
    title: 'Referência de Dados',
    items: [{ id: 'schema-pop', label: 'Schema POPDocument' }],
  },
];

export const POP_CREATE_PARAMS: ParamSpec[] = [
  {
    name: 'templateId',
    type: "'blank' | 'ti-infra' | 'admin-rh' | 'operacoes-atendimento' | 'manual-blank' | 'manual-sistema' | 'manual-onboarding'",
    description:
      'Modelo inicial opcional (POP ou Manual) usado como base antes de aplicar os campos enviados.',
  },
  {
    name: 'documentType',
    type: "'pop' | 'manual'",
    defaultValue: '"pop"',
    description:
      'Define o modo do documento: POP institucional ou Manual/Guia prático.',
  },
  {
    name: 'code',
    type: 'string',
    defaultValue: '"POP-001"',
    description: 'Código identificador do documento (ex: POP-TI-001; opcional no modo Manual).',
  },
  {
    name: 'title',
    type: 'string',
    required: true,
    description: 'Título institucional do Procedimento Operacional Padrão ou Manual.',
  },
  {
    name: 'subtitle',
    type: 'string',
    description: 'Subtítulo ou resumo curto opcional para o cabeçalho editorial do Manual.',
  },
  {
    name: 'layoutId',
    type: "'classic-institutional' | 'modern-cards' | 'manual-editorial' | 'manual-modern'",
    defaultValue: '"classic-institutional"',
    description: 'Template visual aplicado na geração do PDF A4.',
  },
  {
    name: 'primaryColor',
    type: 'string (hex)',
    defaultValue: '"#1E3A8A"',
    description: 'Cor institucional em formato hexadecimal (#RRGGBB).',
  },
  {
    name: 'version',
    type: 'string',
    defaultValue: '"1.0"',
    description: 'Versão controlada do documento.',
  },
  {
    name: 'status',
    type: "'Rascunho' | 'Em Revisão' | 'Vigente' | 'Obsoleto'",
    defaultValue: '"Rascunho"',
    description: 'Estado atual do ciclo de aprovação do POP.',
  },
  {
    name: 'organizationName',
    type: 'string',
    description: 'Nome da instituição/empresa (omitido no PDF se vazio).',
  },
  {
    name: 'department',
    type: 'string',
    description: 'Área ou departamento responsável pela execução.',
  },
  {
    name: 'author',
    type: 'string',
    description: 'Responsável pela elaboração do procedimento.',
  },
  {
    name: 'approver',
    type: 'string',
    description: 'Responsável pela aprovação formal.',
  },
  {
    name: 'effectiveDate',
    type: 'string (YYYY-MM-DD)',
    description: 'Data opcional de início da vigência.',
  },
  {
    name: 'reviewDate',
    type: 'string (YYYY-MM-DD)',
    description: 'Data opcional prevista para próxima revisão.',
  },
  {
    name: 'classification',
    type: 'string',
    defaultValue: '"Uso Interno"',
    description: 'Classificação da informação (ex: Uso Interno, Restrito, Confidencial).',
  },
  {
    name: 'objective',
    type: 'string',
    description: 'Objetivo opcional do procedimento e resultado esperado.',
  },
  {
    name: 'applicability',
    type: 'string',
    description: 'Escopo opcional: quando utilizar e quem deve executar.',
  },
  {
    name: 'prerequisites',
    type: 'string[]',
    defaultValue: '[]',
    description: 'Lista dinâmica de acessos, insumos ou condições iniciais.',
  },
  {
    name: 'steps',
    type: 'StepBlock[]',
    defaultValue: '[]',
    description:
      'Etapas sequenciais contendo title, role (opcional), action, substeps[] e callouts[].',
  },
  {
    name: 'exceptions',
    type: 'ExceptionItem[]',
    defaultValue: '[]',
    description:
      'Tabela de contingência contendo scenario, action e escalation.',
  },
  {
    name: 'completionCriteria',
    type: 'string',
    description: 'Critério de conclusão e local de registro de evidências.',
  },
];

export const SAMPLE_CREATE_BODY = {
  code: 'POP-TI-042',
  title: 'Rotação Trimestral de Chaves e Credenciais de Serviço',
  department: 'Infraestrutura & Segurança',
  layoutId: 'classic-institutional',
  primaryColor: '#1E3A8A',
  version: '1.0',
  status: 'Vigente',
  author: 'André Souza',
  approver: 'Comitê de Segurança',
  prerequisites: [
    'Acesso autenticado ao cofre de segredos corporativo',
    'Janela de manutenção aprovada em GMUD',
  ],
  steps: [
    {
      title: 'Inventariar chaves elegíveis para rotação',
      role: 'Analista SecOps',
      action:
        'Listar todas as credenciais com idade superior a 90 dias no painel de auditoria.',
      substeps: [
        'Identificar serviços consumidores ativos',
        'Validar responsável técnico por cada integração',
      ],
      callouts: [
        {
          type: 'warning',
          content: 'Nunca revogar a chave anterior antes de confirmar a propagação da nova.',
        },
      ],
    },
    {
      title: 'Emitir nova credencial e validar conectividade',
      role: 'Engenheiro de Plataforma',
      action: 'Gerar o novo segredo, atualizar os serviços dependentes e conferir os logs.',
      callouts: [
        {
          type: 'example',
          content: 'vault-cli rotate --service billing-worker --verify-health',
        },
      ],
    },
  ],
  exceptions: [
    {
      scenario: 'Serviço consumidor falha após atualização da credencial',
      action: 'Reativar chave anterior em modo de contingência e inspecionar variável de ambiente.',
      escalation: 'Plantão N3 / Engenharia de Plataforma',
    },
  ],
  completionCriteria:
    'Chave antiga revogada, serviços operando com status 200 e evidência anexada ao ticket.',
};

