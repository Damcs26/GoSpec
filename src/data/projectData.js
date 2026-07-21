export const defaultProjects = [
  {
    id: "proj_1",
    title: "Prevenção de Dupla Medição Híbrida (FDV)",
    companyName: "Construtora Alfa S.A.",
    projectNumber: "P-2026-0042",
    requestingSector: "Engenharia e Qualidade",
    requestDate: "2026-06-10",
    planningStartDate: "2026-06-10",
    planningEndDate: "2026-06-14",
    devStartDate: "2026-06-15",
    devEndDate: "2026-07-29",
    revisions: [
      { id: "rev_1", description: "Emissão inicial", author: "Felipe Silva", reviewer: "Mariana Costa", date: "2026-06-12" },
      { id: "rev_2", description: "Revisão de escopo técnico", author: "Felipe Silva", reviewer: "Gustavo Santos", date: "2026-06-18" }
    ],
    hourValue: 120,
    allocatedDevs: 3,
    personas: [
      {
        id: "per_1",
        sector: "Engenharia Obra",
        objectives: "* Validar medições físicas no canteiro de obras\n* Confirmar andamento de fases e apartamentos antes da liberação"
      },
      {
        id: "per_2",
        sector: "DAE",
        objectives: "* Auditar boletins de medição liberados\n* Prevenir duplicidade de pagamentos e inconsistências financeiras"
      }
    ],
    approvers: "Dâmaris Venâncio (Mais que dev junior com certeza), Leydiane Viana (Product Owner)",
    currentScenarioUser: "O engenheiro de medição na obra consegue selecionar e aprovar o pagamento de um mesmo apartamento físico mais de uma vez, pois o sistema legado FDV não se comunica com as validações da nova FVS.",
    currentScenarioDevs: "O banco de dados legado salva as medições nas tabelas FichaPreenchida e MedicaoFichaPreenchida sem popular a nova tabela indexada MedicaoLocal. O validador moderno consulta apenas MedicaoLocal, ficando cego para o histórico FDV.",
    toBeScenario: "Implementar uma query agregadora no backend que consulta as duas fontes de dados em paralelo. Se a soma do FDV legada + FVS moderna atingir 100% (1.0), o sistema bloqueia e risca visualmente a unidade na tela de seleção.",
    businessRules: "1. A soma total de medições acumuladas para a mesma unidade não pode exceder 1.0 (100%).\n2. Se a unidade já estiver com 100% de medição, o botão de seleção deve ser desabilitado na UI.\n3. O cálculo híbrido deve ser executado no carregamento da tela de seleção de locais.",
    roiFrequency: 50,
    roiTimeSaved: 30,
    roiCostError: 150,
    roiErrorRateBefore: 10,
    roiErrorRateAfter: 0,
    questionsAndAnswers: [
      { id: "qa_1", question: "Como serão tratadas medições antigas com valores maiores que 100% devido a erros do passado?", answer: "Será aplicada uma regra de teto na migração para truncar as medições em exatamente 100%, gerando um log de auditoria no histórico." }
    ],
    tasks: [
      { id: "t_org", category: "architecture", title: "Organização do projeto, planejamento de sprints e governança ágil (PERT)", hours: 9, optimisticHours: 6, mostLikelyHours: 8, pessimisticHours: 16, difficulty: "low", sprint: 1, completed: true },
      { id: "t_1", category: "architecture", title: "Modelagem da arquitetura de consulta híbrida unificada", hours: 16, optimisticHours: 12, mostLikelyHours: 15, pessimisticHours: 24, difficulty: "high", sprint: 1, completed: true },
      { id: "t_2", category: "db", title: "Criação de índices na tabela FichaPreenchida", hours: 8, optimisticHours: 6, mostLikelyHours: 8, pessimisticHours: 10, difficulty: "medium", sprint: 1, completed: true },
      { id: "t_3", category: "backend", title: "Desenvolvimento da API LocalFoiMedidoViaFDV()", hours: 24, optimisticHours: 16, mostLikelyHours: 24, pessimisticHours: 32, difficulty: "high", sprint: 1, completed: false }, // Incomplete task in past sprint -> triggers delay alert!
      { id: "t_4", category: "frontend", title: "Implementação do traço visual de bloqueio na UI", hours: 16, optimisticHours: 12, mostLikelyHours: 15, pessimisticHours: 24, difficulty: "medium", sprint: 2, completed: false },
      { id: "t_5", category: "backend", title: "Testes automatizados da API do validador", hours: 12, optimisticHours: 8, mostLikelyHours: 12, pessimisticHours: 16, difficulty: "low", sprint: 2, completed: false }
    ],
    sprintsConfig: [
      { sprintNumber: 1, startDate: "2026-06-15", endDate: "2026-06-29", extended: false, status: "concluida" },
      { sprintNumber: 2, startDate: "2026-06-30", endDate: "2026-07-14", extended: false, status: "em_andamento" },
      { sprintNumber: 3, startDate: "2026-07-15", endDate: "2026-07-29", extended: false, status: "nao_iniciada" }
    ]
  },
  {
    id: "proj_2",
    title: "Módulo de Relatórios de Engenharia",
    companyName: "Incorporadora Beta Ltda.",
    projectNumber: "P-2026-0089",
    requestingSector: "Planejamento e Orçamento",
    requestDate: "2026-06-20",
    planningStartDate: "2026-06-20",
    planningEndDate: "2026-06-24",
    devStartDate: "2026-06-25",
    devEndDate: "2026-07-14",
    revisions: [
      { id: "rev_3", description: "Emissão inicial", author: "Mariana Costa", reviewer: "Gustavo Santos", date: "2026-06-22" }
    ],
    hourValue: 100,
    allocatedDevs: 3,
    personas: [
      {
        id: "per_3",
        sector: "Chefe de Escritório",
        objectives: "* Acompanhar o orçamento e custos acumulados das obras\n* Exportar relatórios analíticos consolidando 3 sistemas"
      }
    ],
    approvers: "Romana (Gerente de Qualidade)",
    currentScenarioUser: "Os gestores de planejamento precisam extrair relatórios manualmente em planilhas Excel, cruzando dados de 3 sistemas diferentes, o que leva cerca de 4 horas por semana por obra.",
    currentScenarioDevs: "Não há um repositório centralizado de relatórios consolidados. Os dados estão espalhados em instâncias diferentes de bancos de dados. Precisamos criar uma View centralizadora que consolide o andamento físico-financeiro.",
    toBeScenario: "Um painel integrado (Dashboard) com gráficos de pizza e barras, atualizado a cada hora, com possibilidade de exportação em PDF e Excel em menos de 10 segundos.",
    businessRules: "1. Apenas usuários com permissão de 'Gestor de Planejamento' podem ver o custo total das obras.\n2. O tempo máximo aceitável para geração de relatórios de histórico completo é de 15 segundos.",
    roiFrequency: 50,
    roiTimeSaved: 30,
    roiCostError: 150,
    roiErrorRateBefore: 10,
    roiErrorRateAfter: 0,
    questionsAndAnswers: [
      { id: "qa_2", question: "Os dados consolidados devem incluir obras inativas/finalizadas?", answer: "Sim, os relatórios históricos devem permitir filtrar por status da obra (Ativa, Pausada, Finalizada)." }
    ],
    tasks: [
      { id: "t_org_2", category: "architecture", title: "Organização e planejamento do roadmap analítico e validação de KPIs (PERT)", hours: 11, optimisticHours: 8, mostLikelyHours: 10, pessimisticHours: 18, difficulty: "low", sprint: 1, completed: true },
      { id: "t_6", category: "db", title: "Criação da View consolidada físico-financeira", hours: 12, optimisticHours: 8, mostLikelyHours: 12, pessimisticHours: 16, difficulty: "medium", sprint: 1, completed: true },
      { id: "t_7", category: "backend", title: "Endpoint de agregação e cache de relatórios", hours: 16, optimisticHours: 12, mostLikelyHours: 15, pessimisticHours: 24, difficulty: "high", sprint: 1, completed: true },
      { id: "t_8", category: "frontend", title: "Painel de gráficos e tabelas reativas", hours: 24, optimisticHours: 16, mostLikelyHours: 24, pessimisticHours: 32, difficulty: "medium", sprint: 2, completed: false },
      { id: "t_9", category: "frontend", title: "Botões de exportação para Excel e PDF", hours: 8, optimisticHours: 4, mostLikelyHours: 8, pessimisticHours: 12, difficulty: "low", sprint: 2, completed: false }
    ],
    sprintsConfig: [
      { sprintNumber: 1, startDate: "2026-06-15", endDate: "2026-06-29", extended: false, status: "concluida" },
      { sprintNumber: 2, startDate: "2026-06-30", endDate: "2026-07-14", extended: false, status: "em_andamento" }
    ]
  }
];
