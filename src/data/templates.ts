import type { POPDocument, POPTemplateOption } from '../types/pop';
import { createId, getNextYearISO, getTodayISO } from '../utils/id';

function baseDocument(overrides: Partial<POPDocument>): POPDocument {
  const nowIso = new Date().toISOString();
  return {
    id: createId('pop'),
    updatedAt: nowIso,
    layoutId: 'classic-institutional',
    primaryColor: '#1E3A8A',
    logoBase64: null,
    organizationName: 'Organização Corporativa S.A.',
    code: 'POP-GER-001',
    title: 'Novo Procedimento Operacional Padrão',
    version: '1.0',
    status: 'Rascunho',
    effectiveDate: getTodayISO(),
    reviewDate: getNextYearISO(),
    department: 'Operações',
    author: '',
    approver: '',
    classification: 'Uso Interno',
    objective: '',
    applicability: '',
    prerequisites: [],
    steps: [
      {
        id: createId('step'),
        title: 'Etapa Inicial',
        role: '',
        action: '',
        substeps: [],
        callouts: [],
      },
    ],
    exceptions: [],
    completionCriteria: '',
    ...overrides,
  };
}

export function createBlankPOP(): POPDocument {
  return baseDocument({
    code: 'POP-001',
    title: 'Título do Procedimento Operacional Padrão',
    organizationName: 'Nome da Instituição',
    department: 'Área Responsável',
    author: 'Nome do Elaborador',
    approver: 'Nome do Aprovador',
    effectiveDate: '',
    reviewDate: '',
    objective: 'Descrever o propósito deste procedimento e o resultado esperado ao final da execução.',
    applicability: 'Aplica-se aos colaboradores da área responsáveis por esta rotina.',
    prerequisites: ['Acesso autenticado ao sistema corporativo'],
    steps: [
      {
        id: createId('step'),
        title: 'Conferir pré-condições iniciais',
        role: 'Responsável pela execução',
        action: 'Validar que todos os insumos, permissões e informações necessárias estão disponíveis antes de iniciar.',
        substeps: ['Verificar disponibilidade do ambiente ou formulário'],
        callouts: [
          {
            id: createId('callout'),
            type: 'tip',
            content: 'Mantenha o registro do protocolo aberto para documentar cada evidência durante o processo.',
          },
        ],
      },
    ],
    exceptions: [
      {
        id: createId('exc'),
        scenario: 'Indisponibilidade de sistema ou dado divergente',
        action: 'Interromper a execução imediata e registrar evidência da ocorrência.',
        escalation: 'Gestor da Área / Suporte Interno',
      },
    ],
    completionCriteria: 'Execução integral das etapas validadas e registro das evidências no repositório oficial.',
  });
}

export function createTIInfraPOP(): POPDocument {
  return baseDocument({
    layoutId: 'classic-institutional',
    primaryColor: '#1E3A8A',
    organizationName: 'Diretoria de Tecnologia e Segurança',
    code: 'POP-TI-001',
    title: 'Provisionamento de Acessos e Validação de Backup Crítico',
    version: '1.0',
    status: 'Vigente',
    department: 'Infraestrutura e Segurança da Informação',
    author: 'Carlos Mendes (Coord. Infraestrutura)',
    approver: 'Fernanda Ribeiro (CISO / TI)',
    classification: 'Uso Interno',
    objective:
      'Padronizar a criação segura de acessos administrativos em servidores de produção e garantir a verificação prévia de integridade dos backups antes de alterações em janela de manutenção.',
    applicability:
      'Obrigatório para Analistas de Infraestrutura N2/N3 e Engenheiros de Plataforma sempre que houver solicitação formal de acesso elevado ou mudança programada (GMUD).',
    prerequisites: [
      'Chamado aprovado no ITSM com assinatura do gestor solicitante',
      'Conexão ativa via VPN corporativa com MFA habilitado',
      'Credencial nominal no cofre de senhas (PAM) — proibido uso de contas genéricas',
      'Janela de manutenção validada no calendário operacional',
    ],
    steps: [
      {
        id: createId('step'),
        title: 'Validar aprovação formal e escopo do acesso',
        role: 'Analista de Infraestrutura N2',
        action:
          'Conferir o número do ticket no sistema de chamados, garantindo que o perfil solicitado respeita o princípio do menor privilégio e possui data de expiração definida.',
        substeps: [
          'Confirmar aprovação do gestor imediato no histórico do ticket',
          'Verificar se o usuário solicitante concluiu o treinamento de segurança vigente',
        ],
        callouts: [
          {
            id: createId('callout'),
            type: 'warning',
            content:
              'Nunca conceder privilégio administrativo permanente sem aprovação explícita do Comitê de Segurança da Informação.',
          },
        ],
      },
      {
        id: createId('step'),
        title: 'Verificar integridade do último snapshot antes da alteração',
        role: 'Analista de Infraestrutura N2',
        action:
          'Executar a checagem do último snapshot/backup consistente do servidor ou banco de dados alvo e validar o checksum antes de aplicar qualquer modificação.',
        substeps: [
          'Conferir horário da última cópia bem-sucedida (máximo 24h)',
          'Registrar o identificador do snapshot no campo de notas técnicas do chamado',
        ],
        callouts: [
          {
            id: createId('callout'),
            type: 'example',
            content: 'backup-cli verify --host srv-prod-01 --latest --check-integrity',
          },
        ],
      },
      {
        id: createId('step'),
        title: 'Provisionar acesso via grupo de diretório e notificar',
        role: 'Engenheiro de Plataforma',
        action:
          'Executar a inclusão da conta nominal no grupo de acesso específico via ferramenta de gestão de identidade, registrar o log de auditoria e notificar o solicitante por canal corporativo.',
        substeps: [
          'Aplicar regra de expiração automática conforme prazo da GMUD',
          'Validar login de teste com MFA ativo junto ao solicitante',
        ],
        callouts: [
          {
            id: createId('callout'),
            type: 'tip',
            content:
              'Utilize grupos baseados em função (RBAC) em vez de atribuir permissões diretamente ao usuário.',
          },
        ],
      },
    ],
    exceptions: [
      {
        id: createId('exc'),
        scenario: 'Backup ausente ou com falha de integridade nas últimas 24h',
        action: 'Abortar imediatamente a mudança e disparar job manual de backup antes de prosseguir.',
        escalation: 'Líder de Infraestrutura / Plantão N3',
      },
      {
        id: createId('exc'),
        scenario: 'Falha na autenticação MFA após provisionamento',
        action: 'Revogar temporariamente a sessão, redefinir fator no provedor de identidade e retestar.',
        escalation: 'Equipe de Segurança da Informação (IAM)',
      },
    ],
    completionCriteria:
      'Acesso validado em produção com MFA funcional, log de auditoria anexado ao ticket ITSM e encerramento formal confirmado pelo solicitante.',
  });
}

export function createAdminRHPOP(): POPDocument {
  return baseDocument({
    layoutId: 'modern-cards',
    primaryColor: '#0F4C5C',
    organizationName: 'Diretoria de Pessoas e Governança',
    code: 'POP-RH-004',
    title: 'Admissão Digital e Integração de Novos Colaboradores (Onboarding)',
    version: '2.1',
    status: 'Vigente',
    department: 'Recursos Humanos & Departamento Pessoal',
    author: 'Mariana Souza (Analista de DP)',
    approver: 'Ricardo Almeida (Gerente de Gente e Gestão)',
    classification: 'Uso Interno',
    objective:
      'Assegurar que todas as etapas contratuais, legais, de saúde ocupacional e preparação de estação de trabalho sejam concluídas até 48 horas antes da data de início do colaborador.',
    applicability:
      'Equipe de Departamento Pessoal, Business Partners de RH, TI Corporativa e Gestor Direto da vaga.',
    prerequisites: [
      'Proposta formal aceita e assinada pelo candidato',
      'Requisição de vaga aprovada no sistema de gestão de pessoas',
      'Atestado de Saúde Ocupacional (ASO) admissional agendado',
    ],
    steps: [
      {
        id: createId('step'),
        title: 'Conferir documentação admissional e envio ao eSocial',
        role: 'Analista de Departamento Pessoal',
        action:
          'Validar todos os documentos obrigatórios enviados pelo candidato no portal de admissão e conferir a qualificação cadastral antes do registro oficial.',
        substeps: [
          'Validar RG, CPF, comprovante de residência e dados bancários',
          'Conferir emissão do ASO com resultado "Apto"',
          'Transmitir evento preliminar S-2200 no prazo legal',
        ],
        callouts: [
          {
            id: createId('callout'),
            type: 'warning',
            content:
              'Nenhum colaborador pode iniciar atividades presenciais ou remotas sem ASO admissional emitido e registro prévio transmitido.',
          },
        ],
      },
      {
        id: createId('step'),
        title: 'Solicitar kit de TI e acessos por perfil da vaga',
        role: 'Business Partner de RH',
        action:
          'Abrir solicitação padronizada para TI com no mínimo 5 dias úteis de antecedência informando centro de custo, cargo e sistemas necessários.',
        substeps: [
          'Informar endereço de entrega caso o modelo seja remoto/híbrido',
          'Confirmar criação do e-mail corporativo e licença de produtividade',
        ],
        callouts: [
          {
            id: createId('callout'),
            type: 'example',
            content: 'Assunto padrão do chamado: [ONBOARDING] Nome Completo — Cargo — Início DD/MM/AAAA',
          },
        ],
      },
      {
        id: createId('step'),
        title: 'Realizar integração institucional e arquivar termos',
        role: 'RH & Gestor Direto',
        action:
          'Executar a agenda de boas-vindas no primeiro dia, apresentar o Código de Conduta e Políticas de Segurança e coletar assinaturas eletrônicas dos termos obrigatórios.',
        substeps: [
          'Apresentar trilha de integração dos primeiros 30 dias',
          'Arquivar contrato de trabalho e termo de responsabilidade de equipamentos',
        ],
        callouts: [
          {
            id: createId('callout'),
            type: 'tip',
            content:
              'Envie o guia de boas-vindas com links da agenda e contatos de apoio na véspera do início.',
          },
        ],
      },
    ],
    exceptions: [
      {
        id: createId('exc'),
        scenario: 'Pendência de documento obrigatório ou divergência cadastral',
        action: 'Notificar imediatamente o candidato com lista objetiva e sinalizar risco de adiamento de início.',
        escalation: 'Coordenação de DP e Gestor Contratante',
      },
      {
        id: createId('exc'),
        scenario: 'Equipamento de TI não entregue até a véspera do início',
        action: 'Acionar contingência de máquina reserva local ou ajustar trilha teórica inicial.',
        escalation: 'Coordenação de Suporte TI',
      },
    ],
    completionCriteria:
      'Contrato assinado e arquivado no prontuário digital, evento trabalhista transmitido, equipamento entregue com termo assinado e checklist de integração 100% concluído.',
  });
}

export function createOperacoesPOP(): POPDocument {
  return baseDocument({
    layoutId: 'modern-cards',
    primaryColor: '#1E293B',
    organizationName: 'Central de Operações e Atendimento',
    code: 'POP-OP-012',
    title: 'Triagem, Classificação e Escalonamento de Incidentes Críticos',
    version: '1.2',
    status: 'Vigente',
    department: 'Operações / Service Desk N1',
    author: 'Juliana Costa (Supervisora de Operações)',
    approver: 'Eduardo Lima (Diretor de Operações)',
    classification: 'Uso Interno',
    objective:
      'Garantir atendimento ágil, padronizado e rastreável para incidentes reportados por clientes internos ou externos, assegurando cumprimento dos acordos de nível de serviço (SLA).',
    applicability:
      'Todos os operadores de Atendimento N1 durante os turnos comercial e plantão.',
    prerequisites: [
      'Acesso ativo à fila de atendimentos no sistema de tickets',
      'Matriz atualizada de contatos de plantão N2/N3',
      'Painel de monitoramento de disponibilidade aberto em segunda tela',
    ],
    steps: [
      {
        id: createId('step'),
        title: 'Registrar atendimento e classificar severidade',
        role: 'Operador N1',
        action:
          'Verificar se há incidente massivo em aberto no painel de status; caso não haja, registrar novo ticket classificando impacto e urgência nos primeiros 5 minutos.',
        substeps: [
          'Coletar horário exato da falha, módulo afetado e mensagem de erro',
          'Associar cliente/unidade solicitante e definir prioridade (P1 a P4)',
        ],
        callouts: [
          {
            id: createId('callout'),
            type: 'warning',
            content:
              'Chamados com paralisação total de faturamento ou operação devem ser classificados imediatamente como Prioridade P1 (SLA de resposta: 10 minutos).',
          },
        ],
      },
      {
        id: createId('step'),
        title: 'Executar checklist inicial de diagnóstico N1',
        role: 'Operador N1',
        action:
          'Conferir conectividade, status do serviço e logs básicos de erro conforme roteiro de triagem antes de escalonar.',
        substeps: [
          'Validar se o erro é reproduzível em outro perfil/navegador',
          'Anexar captura de tela ou código de erro retornado pelo sistema',
        ],
        callouts: [
          {
            id: createId('callout'),
            type: 'example',
            content: 'Modelo de registro: [P1][Módulo Fiscal] Erro HTTP 503 desde 14:10 BRT — 12 usuários impactados.',
          },
        ],
      },
      {
        id: createId('step'),
        title: 'Encaminhar para N2 ou acompanhar resolução até confirmação',
        role: 'Operador N1 / Especialista N2',
        action:
          'Encaminhar o ticket com pacote completo de evidências quando não resolvido em N1, notificar o solicitante a cada atualização relevante e validar o restabelecimento antes de encerrar.',
        substeps: [
          'Em incidentes P1, acionar contato telefônico do plantão N2 além da fila',
          'Registrar causa raiz resumida e confirmação do usuário ao encerrar',
        ],
        callouts: [
          {
            id: createId('callout'),
            type: 'tip',
            content:
              'Nunca encerre um incidente crítico sem evidência explícita de validação do solicitante.',
          },
        ],
      },
    ],
    exceptions: [
      {
        id: createId('exc'),
        scenario: 'Plantonista N2 não responde em até 10 minutos em incidente P1',
        action: 'Acionar imediatamente o segundo contato da escala de plantão e notificar a supervisão.',
        escalation: 'Supervisor de Operações / Gerente de Plantão',
      },
      {
        id: createId('exc'),
        scenario: 'Indisponibilidade simultânea do sistema de chamados',
        action: 'Registrar ocorrências na planilha offline de contingência e migrar assim que restabelecido.',
        escalation: 'Coordenação de Operações',
      },
    ],
    completionCriteria:
      'Serviço restabelecido e validado pelo solicitante, tempo de atendimento dentro do SLA e ticket encerrado com categorização final de causa.',
  });
}

export const POP_TEMPLATES: POPTemplateOption[] = [
  {
    id: 'blank',
    name: 'Em Branco',
    subtitle: 'Estrutura institucional mínima pronta para preenchimento do zero.',
    badge: 'Base Limpa',
    create: createBlankPOP,
  },
  {
    id: 'ti-infra',
    name: 'TI & Infraestrutura',
    subtitle: 'Provisionamento de acessos, verificação de backup e comandos técnicos.',
    badge: 'POP-TI-001',
    create: createTIInfraPOP,
  },
  {
    id: 'admin-rh',
    name: 'Administrativo / RH',
    subtitle: 'Admissão digital, compliance trabalhista e onboarding estruturado.',
    badge: 'POP-RH-004',
    create: createAdminRHPOP,
  },
  {
    id: 'operacoes-atendimento',
    name: 'Atendimento / Operações',
    subtitle: 'Triagem de incidentes, checklists de SLA e escalonamento N1/N2.',
    badge: 'POP-OP-012',
    create: createOperacoesPOP,
  },
];
