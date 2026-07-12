export const defaultSpecs = [
  {
    id: "spec_1",
    title: "Prevenção de Dupla Medição Híbrida (Legado FDV)",
    currentScenarioUser: "O engenheiro na obra consegue re-medir e faturar o mesmo apartamento físico. Isso gera erros de contabilidade e pagamentos duplicados aos empreiteiros sem que o sistema acuse.",
    currentScenarioDevs: "O banco de dados legado armazena medições nas tabelas FichaPreenchida e MedicaoFichaPreenchida. A validação moderna busca apenas na tabela MedicaoLocal, que fica vazia para dados antigos. Precisamos criar uma consulta dupla (híbrida) que some o histórico do FDV legado.",
    toBeScenario: "Nova rotina 'LocalFoiMedidoViaFDV()' executada em paralelo. Se a soma do FDV legada + FVS moderna atingir 100% (1.0), o sistema bloqueia e risca visualmente a unidade na tela de seleção.",
    status: "in_progress",
    sprintHours: [
      { id: "h_1", sprint: 1, dev: "Felipe Silva", task: "Desenvolvimento da query profunda no banco legado", hours: 24 },
      { id: "h_2", sprint: 1, dev: "Mariana Costa", task: "Integração do motor de soma de quantidades", hours: 16 },
      { id: "h_3", sprint: 2, dev: "Lucas Rocha", task: "Desenvolvimento do traço visual de bloqueio na UI", hours: 12 }
    ]
  },
  {
    id: "spec_2",
    title: "Otimização de Performance da Árvore de Locais",
    currentScenarioUser: "A tela de seleção de apartamentos demora quase 5 segundos para carregar em grandes empreendimentos (com mais de 600 apartamentos/lotes), gerando lentidão e reclamações dos engenheiros.",
    currentScenarioDevs: "O endpoint da árvore de locais executa um Table Scan na tabela FichaPreenchida, que cresceu significativamente. Não existem índices adequados cobrindo os IDs físicos dos locais de obra.",
    toBeScenario: "Implementação de índices não-clustered na tabela FichaPreenchida cobrindo os campos de chaves físicas de locais. O tempo médio de resposta deve cair de 4.8s para cerca de 200ms.",
    status: "done",
    sprintHours: [
      { id: "h_4", sprint: 1, dev: "Felipe Silva", task: "Database Tuning e criação dos índices específicos", hours: 8 },
      { id: "h_5", sprint: 1, dev: "Gustavo Santos", task: "Análise de logs de slow queries pós-index", hours: 4 }
    ]
  }
];
