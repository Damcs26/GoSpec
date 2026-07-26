export const defaultProjects = [
  {
    id: "proj_golive_demo",
    title: "Plataforma de Gestão Go-Live e Engenharia Técnica (GoSpec)",
    companyName: "GoSpec Corp",
    projectNumber: "P-2026-GOLIVE",
    requestingSector: "Diretoria de Tecnologia e Operações",
    requestDate: "2026-06-01",
    planningStartDate: "2026-06-01",
    planningEndDate: "2026-06-05",
    devStartDate: "2026-06-06",
    devEndDate: "2026-07-20",
    revisions: [
      { id: "rev_g1", description: "Definição inicial do escopo do GoSpec", author: "Marcela Torres", reviewer: "Dâmaris Venâncio", date: "2026-06-03" },
      { id: "rev_g2", description: "Refinamento técnico das métricas de ROI", author: "Dâmaris Venâncio", reviewer: "Felipe Silva", date: "2026-06-05" }
    ],
    hourValue: 150,
    allocatedDevs: 2,
    personas: [
      {
        id: "per_g1",
        sector: "Gerência de Projetos / PMO",
        objectives: "* Monitorar prazos e desvios de desenvolvimento em tempo real\n* Analisar o ROI das automações entregues"
      },
      {
        id: "per_g2",
        sector: "Líder Técnico / QA",
        objectives: "* Registrar falhas encontradas em homologação e produção\n* Controlar a estabilidade da operação assistida pós-implantação"
      }
    ],
    approvers: "Dâmaris Venâncio (Tech Lead), Marcela Torres (PO)",
    currentScenarioUser: "Os gerentes de projeto preenchem planilhas manuais para acompanhar datas de homologação, go-live e controle de bugs, resultando em dados descentralizados, erros de cálculo de ROI e falta de visibilidade do histórico de lições aprendidas.",
    currentScenarioDevs: "Não há um local único para registrar pendências de homologação. Os cronogramas de implantação são salvos em arquivos de texto soltos, e o cálculo de assertividade das estimativas é feito manualmente no fim de cada trimestre.",
    toBeScenario: "Criar um painel unificado (GoSpec Board) contendo Cronograma de Homologação, Métricas de Fechamento de Desenvolvimento, Simulador de ROI Financeiro e uma planilha reativa de controle de bugs integrada por ambiente (HML/PRD).",
    businessRules: "1. A data estimada de término do Go-Live é calculada somando o Início da Operação Assistida e a Duração estimada em dias.\n2. O índice de assertividade deve decair proporcionalmente ao desvio entre as horas reais gastas e o total de horas planejadas nas tarefas das sprints.\n3. O simulador de ROI deve exibir ganhos anuais e estimar o tempo de payback com base no custo de desenvolvimento e economia gerada.",
    roiHoursSpentBefore: 120,
    roiOperatorHourRate: 75,
    roiHoursSpentAfter: 30,
    roiCostError: 200,
    roiErrorRateBefore: 15,
    roiErrorRateAfter: 2,
    questionsAndAnswers: [
      { id: "qa_g1", question: "Como os bugs são diferenciados por ambiente?", answer: "Através da propriedade 'environment', que é definida como 'HML' ou 'PRD' de acordo com a aba selecionada no painel." },
      { id: "qa_g2", question: "Os dados de ROI são salvos automaticamente?", answer: "Sim, ao desfocar (onBlur) de qualquer campo do simulador de ROI, os parâmetros são atualizados e salvos no banco local." }
    ],
    tasks: [
      { id: "t_g_1", category: "architecture", title: "Configuração do projeto com React, Vite, Tailwind CSS e Lucide-react", hours: 10, optimisticHours: 8, mostLikelyHours: 10, pessimisticHours: 14, difficulty: "low", sprint: 1, completed: true },
      { id: "t_g_2", category: "frontend", title: "Componente ProjectWizard para especificação interativa guiada por IA", hours: 24, optimisticHours: 16, mostLikelyHours: 24, pessimisticHours: 32, difficulty: "high", sprint: 1, completed: true },
      { id: "t_g_3", category: "frontend", title: "Painel de Acompanhamento Pós-Especificação e Go-Live (AssistedOperationPanel)", hours: 20, optimisticHours: 14, mostLikelyHours: 20, pessimisticHours: 28, difficulty: "medium", sprint: 2, completed: true },
      { id: "t_g_4", category: "backend", title: "Desenvolvimento da API mock em LocalStorage para persistência dos dados", hours: 8, optimisticHours: 6, mostLikelyHours: 8, pessimisticHours: 12, difficulty: "medium", sprint: 2, completed: true }
    ],
    sprintsConfig: [
      { sprintNumber: 1, startDate: "2026-06-06", endDate: "2026-06-20", extended: false, status: "concluida" },
      { sprintNumber: 2, startDate: "2026-06-21", endDate: "2026-07-05", extended: false, status: "concluida" }
    ],
    goLiveDate: "2026-07-20",
    hmlPublishDate: "2026-07-10",
    hmlTestStartDate: "2026-07-12",
    hmlSimulationDate: "2026-07-18",
    assistedStart: "2026-07-21",
    assistedDuration: 15,
    assistedEnd: "2026-08-05",
    actualDevEndDate: "2026-07-19",
    actualHoursSpent: 42,
    lessonsLearned: "A centralização do painel Go-Live reduziu a burocracia de alinhamento em 80%. Os desenvolvedores e QAs puderam alimentar a mesma fonte da verdade de bugs, otimizando o ciclo de correção. O simulador de ROI provou a viabilidade financeira da automação.",
    bugs: [
      {
        id: "bug_g_1",
        environment: "HML",
        screen: "Login/Autenticação",
        reporter: "Aline Souza (QA)",
        title: "Token expira precocemente",
        description: "Sessão do usuário está sendo encerrada após 5 minutos de inatividade, ao invés de 1 hora conforme especificado.",
        severity: "!!",
        status: "Em Andamento",
        published: "NÃO",
        observation: "Ajustando parâmetro de TTL na integração com o Redis."
      },
      {
        id: "bug_g_2",
        environment: "HML",
        screen: "Simulação ROI",
        reporter: "Tiago Ramos (Dev)",
        title: "Erro de arredondamento no payback",
        description: "O cálculo de payback exibe 1.3333333 meses em vez de arredondar para 1.3.",
        severity: "!",
        status: "Concluído",
        published: "SIM",
        observation: "Aplicado método toFixed(1) no cálculo final de meses."
      },
      {
        id: "bug_g_3",
        environment: "PRD",
        screen: "Dashboard Consolidado",
        reporter: "Roberto Alves (Operador)",
        title: "Exportação para CSV corrompe caracteres especiais",
        description: "Ao exportar a tabela de bugs para Excel, letras com acentuação e cedilha ficam ilegíveis.",
        severity: "!!",
        status: "Concluído",
        published: "SIM",
        observation: "Adicionado Byte Order Mark (BOM) UTF-8 no início do arquivo CSV exportado."
      }
    ]
  }
];
