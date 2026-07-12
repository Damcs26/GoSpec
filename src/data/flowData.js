export const flows = {
  asis: {
    title: "As-Is (FDV Legado)",
    metrics: {
      complexity: "Alta (Joins Cruzados)",
      performance: "Lenta (Varredura Física)",
      errorRate: "Alta (Falta de ID Direto)",
      type: "Legado"
    },
    nodes: [
      {
        id: "asis_1",
        title: "1. Planeamento do Trabalho",
        entity: "FichaVerificacaoEmpreendimento",
        type: "process",
        desc: "O planeador define as atividades de verificação por tipo de local genérico na obra (ex: pintura por andar), sem mapear a nível de apartamento físico único.",
        impact: "Permite duplicar a ficha de verificação no sistema porque as amarrações são virtuais.",
        badge: "Início",
        badgeClass: "bg-slate-800 text-slate-400 border border-slate-700",
        mapping: "IdTipoLocal"
      },
      {
        id: "asis_2",
        title: "2. Execução / Campo",
        entity: "FichaPreenchida",
        type: "db",
        desc: "O técnico em campo preenche a ficha atribuindo o valor diretamente a um local mapeado por tipo de local físico (`IdLocalApartamento` ou `IdLocalBloco`).",
        impact: "Os dados do local real começam a ser mapeados, mas de forma fragmentada entre tabelas auxiliares.",
        badge: "Registo",
        badgeClass: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
        mapping: "IdLocalXxx"
      },
      {
        id: "asis_3",
        title: "3. Liberação para Medição",
        entity: "MedicaoFichaPreenchida",
        type: "db",
        desc: "A ficha que obteve aprovação técnica é associada a uma medição para posterior faturamento e pagamento ao empreiteiro.",
        impact: "Nó crucial de ligação indireta. No entanto, o ID do local físico não é promovido para a tabela de faturamento.",
        badge: "Mapeamento",
        badgeClass: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
        mapping: "IdMedicaoItem"
      },
      {
        id: "asis_4",
        title: "4. Registo de Medição",
        entity: "MedicaoItemEmpreendimento",
        type: "db",
        desc: "A medição do item é processada no banco de dados para aprovação final.",
        impact: "O local físico é guardado apenas como texto livre `'-'` ou texto formatado no campo de texto `LocalExecucao`.",
        badge: "Registo",
        badgeClass: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
        mapping: "LocalExecucao"
      },
      {
        id: "asis_5",
        title: "5. O Ponto de Falha (Gargalo)",
        entity: "MedicaoLocal (Tabela Vazia)",
        type: "error",
        desc: "Como a medição FDV não insere nenhuma linha na nova tabela estruturada `MedicaoLocal`, as validações modernas da FVS não conseguem detetar que o apartamento já foi pago.",
        impact: "Origem do Bug de Re-medição. O validador moderno lê esta tabela vazia e assume que o local está 100% livre para ser medido novamente.",
        badge: "Gargalo Crítico",
        badgeClass: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
        mapping: "null"
      }
    ]
  },
  tobe: {
    title: "To-Be (FVS Moderno)",
    metrics: {
      complexity: "Baixa (Amarração Nativa)",
      performance: "Excelente (Query Direta)",
      errorRate: "Mínima / Zero",
      type: "Moderno"
    },
    nodes: [
      {
        id: "tobe_1",
        title: "1. Registo de FVS",
        entity: "FvsItemEmpreendimento",
        type: "process",
        desc: "A Ficha de Verificação de Serviço (FVS) é criada nativamente amarrada a um ID único de local físico do empreendimento.",
        impact: "Garante que o escopo físico da verificação é perfeitamente delimitado no momento de partida.",
        badge: "Início",
        badgeClass: "bg-slate-800 text-slate-400 border border-slate-700",
        mapping: "IdItemEmpreendimento"
      },
      {
        id: "tobe_2",
        title: "2. Verificação Física FVS",
        entity: "FvsPreenchida",
        type: "db",
        desc: "Preenchimento da ficha no local. Aponta diretamente para o `IdLocal` em uma única chave unificada.",
        impact: "Padronização de chaves para apartamentos, blocos, escadas ou pavimentos de forma consistente.",
        badge: "Registo",
        badgeClass: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
        mapping: "IdLocal"
      },
      {
        id: "tobe_3",
        title: "3. Criação de Medição",
        entity: "MedicaoLocal",
        type: "db",
        desc: "O motor de medição cria uma linha específica na tabela indexada `MedicaoLocal` amarrando o `IdLocal` medido diretamente à medição do item.",
        impact: "Rastreabilidade total e indexada. É esta linha que os motores de validação consultam rapidamente no banco.",
        badge: "Segurança",
        badgeClass: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
        mapping: "IdLocal, IdMedicaoItem"
      },
      {
        id: "tobe_4",
        title: "4. Bloqueio Concluído",
        entity: "PodeMedir() = false",
        type: "success",
        desc: "Ao carregar a listagem, o validador encontra o ID do local na tabela `MedicaoLocal` e bloqueia instantaneamente a seleção (traço visual).",
        impact: "Zero chance de duplicar faturamento para o mesmo local de obra.",
        badge: "Sucesso",
        badgeClass: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
        mapping: "PodeMedir"
      }
    ]
  },
  hybrid: {
    title: "Modelo de Coexistência Híbrida",
    metrics: {
      complexity: "Média-Alta (Busca Dupla)",
      performance: "Controlada (Query Otimizada)",
      errorRate: "Corrigida para Zero",
      type: "Híbrido"
    },
    nodes: [
      {
        id: "hyb_1",
        title: "1. Carregar Locais",
        entity: "AtualizarLocaisMedidos()",
        type: "process",
        desc: "A tela de medição é solicitada pelo utilizador. O sistema prepara-se para processar as regras de bloqueio físico.",
        impact: "Entrada do fluxo unificado.",
        badge: "Disparo",
        badgeClass: "bg-slate-800 text-slate-400 border border-slate-700",
        mapping: "IdItemEmpreendimento"
      },
      {
        id: "hyb_2",
        title: "2. Consulta FVS (Paralela)",
        entity: "LocalFoiMedido()",
        type: "db",
        desc: "Query rápida à tabela moderna `MedicaoLocal`. Procura correspondências para saber se há registo de medição nativa para o `IdLocal`.",
        impact: "Cobre 100% do histórico recente lançado pelo modelo novo.",
        badge: "Consulta 1",
        badgeClass: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
        mapping: "MedicaoLocal"
      },
      {
        id: "hyb_3",
        title: "3. Consulta FDV (Solução do Bug)",
        entity: "LocalFoiMedidoViaFDV() [NOVO]",
        type: "db",
        desc: "Query profunda no histórico antigo: liga `FichaPreenchida` à `MedicaoFichaPreenchida` correspondente àquele local físico.",
        impact: "Cobre o histórico legado. Resolve a 'cegueira' do sistema ao resgatar medições anteriores que nunca geraram MedicaoLocal.",
        badge: "Consulta 2",
        badgeClass: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
        mapping: "FichaPreenchida"
      },
      {
        id: "hyb_4",
        title: "4. Agregação e Validação",
        entity: "Soma das Quantidades",
        type: "process",
        desc: "Soma o valor líquido encontrado em ambas as fontes (Medições FVS + Medições Legadas FDV).",
        impact: "Se o total for maior ou igual a 1.0 (ou 100%), o sistema sabe que o local está pago, independentemente de quem o pagou.",
        badge: "Fusão",
        badgeClass: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
        mapping: "QtdFvs + QtdFdv"
      },
      {
        id: "hyb_5",
        title: "5. Traço Visual de Bloqueio",
        entity: "PodeMedir() = false",
        type: "success",
        desc: "A View do front-end risca o local e impede nova seleção. A segurança da transição de sistemas é garantida com integridade.",
        impact: "Coexistência segura e transparente para o engenheiro na obra.",
        badge: "Concluído",
        badgeClass: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
        mapping: "Bloqueado"
      }
    ]
  }
};

export const defaultIncidents = [
  {
    id: "inc_1",
    title: "Prevenção de Dupla Medição via FDV (qtdMedidaFDV)",
    entity: "ValidacaoMedicaoService",
    category: "Crítico",
    date: "2026-06-28",
    desc: "Durante a fase piloto do Go-Live, identificou-se que locais já medidos na antiga arquitetura FDV podiam ser faturados novamente na FVS porque o validador procurava apenas registos na nova tabela MedicaoLocal.",
    solution: "Criação do método 'LocalFoiMedidoViaFDV()' que interseta e soma as quantidades históricas extraídas diretamente das tabelas legadas.",
    impact: "Bloqueio imediato de pagamentos duplicados de 142 apartamentos em 3 obras ativas, mitigando um risco financeiro estimado em R$ 450.000,00.",
    mapping: "qtdMedidaFDV",
    status: "Concluído",
    type: "Atividade/Ajuste",
    updates: [
      { id: "up_1", date: "2026-06-28 09:12", text: "Problema levantado pela P.O Leydiane Viana." },
      { id: "up_2", date: "2026-06-28 15:45", text: "Código desenvolvido, testado localmente e submetido para validação." },
      { id: "up_3", date: "2026-06-29 11:30", text: "Patch publicado em produção com validação positiva em 100% dos cenários." }
    ]
  },
  {
    id: "inc_2",
    title: "Gargalo no Tempo de Resposta da Árvore de Locais",
    entity: "Database Query Tuning",
    category: "Alta",
    date: "2026-06-29",
    desc: "Tempo de carregamento no endpoint de listagem de unidades subiu de 400ms para 4.8s em empreendimentos com mais de 600 apartamentos.",
    solution: "Criação de índices não-clustered na tabela FichaPreenchida cobrindo os IDs físicos dos locais de obra e otimização das subqueries.",
    impact: "Tempo de carregamento reduzido de volta para 210ms (melhoria de ~95% em performance).",
    mapping: "Query Indexing",
    status: "Concluído",
    type: "Atividade/Ajuste",
    updates: [
      { id: "up_4", date: "2026-06-29 14:00", text: "Identificado Table Scan na tabela FichaPreenchida." },
      { id: "up_5", date: "2026-06-29 17:15", text: "Índice estruturado aplicado e testado em homologação." }
    ]
  },
  {
    id: "inc_3",
    title: "Mapeamento Incompleto de Áreas Comuns (Hall / Escada)",
    entity: "FichaPreenchida Mapping",
    category: "Média",
    date: "2026-06-30",
    desc: "O switch-case de tipagem do validador desconsiderava os campos legados 'IdLocalHall' e 'IdLocalEscada', expondo estas áreas a riscos de faturamento repetido.",
    solution: "Mapeamento explícito das áreas comuns do legado para os IDs unificados na rotina do novo agregador de medições.",
    impact: "Garantia de integridade de validação estendida a 100% da área útil e comum mapeada nos empreendimentos.",
    mapping: "Switch Case Map",
    status: "Em Validação",
    type: "Atividade/Ajuste",
    updates: [
      { id: "up_6", date: "2026-06-30 10:20", text: "Desenvolvimento da lógica do switch completo finalizado." },
      { id: "up_7", date: "2026-07-01 09:00", text: "Submetido a homologação assistida com a equipe de campo." }
    ]
  },
  {
    id: "inc_4",
    title: "Interessante: Curva de Aprendizado dos Operadores com FVS",
    entity: "Treinamento / UX",
    category: "Baixa",
    date: "2026-07-01",
    desc: "Observou-se que os encarregados de obra demoram cerca de 3 dias para se habituarem com o novo fluxo de traço visual de bloqueio físico.",
    solution: "Nenhum código necessário. Sugerido criar um micro-vídeo de 1 minuto para onboarding dentro da plataforma para novos usuários.",
    impact: "Redução de chamados de suporte técnico de dúvida operacional em até 80%.",
    mapping: "Nota UX",
    status: "Em Andamento",
    type: "Observação/Nota",
    updates: [
      { id: "up_8", date: "2026-07-01 14:22", text: "Registado insight após entrevista com 4 encarregados na obra modelo." }
    ]
  }
];
