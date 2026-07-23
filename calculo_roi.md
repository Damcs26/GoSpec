Para calcular o ROI e o Payback do projeto, você deve preencher os seguintes dados no card Simulação de Ganhos & ROI (dentro da aba Gerenciamento de Métricas):

1. Dados que você preenche na tela:
Frequência/mês: Quantas vezes essa atividade ou processo de negócio é executado mensalmente.
Exemplo: Se os operadores realizam o processo 100 vezes por dia útil, seriam cerca de 2.000 vezes por mês.
Min. Salvos/Proc: Quantos minutos são economizados por processo com a nova automação/sistema.
Exemplo: Se a tarefa levava 45 minutos e agora leva 15, a economia é de 30 minutos por processo.
% Erro AS IS (Antes): A taxa de erro/retrabalho que ocorria no processo manual antes do sistema.
Exemplo: 10% das vezes o preenchimento vinha com erro de digitação.
% Erro TO BE (Depois): A taxa de erro estimada/real esperada após a implantação do sistema (devido a validações automáticas, travas, etc).
Exemplo: 1% de taxa residual de erros.
Custo Unitário de um Erro (R$): O custo financeiro que o negócio tem quando ocorre uma falha operacional (incluindo retrabalho, multas ou hora-homem para corrigir).
Exemplo: Cada erro operacional custa R$ 150,00 para ser solucionado.
2. Dados herdados automaticamente do escopo/projeto:
Valor da Hora de Desenvolvimento: Configurado na criação do projeto (padrão R$ 120,00/h).
Custo Dev (Investimento): Calculado automaticamente multiplicando as Horas Reais Gastas (preenchidas no card ao lado) pelo valor da hora de desenvolvimento. Se você não preencheu as horas reais, o sistema assume as horas estimadas no PERT (planejado).
3. O que o sistema calcula na hora (Fórmula):
Economia de Tempo/mês: (Frequência * Minutos Salvos / 60) * (Valor da Hora do Operador). Nota: A hora do operador é calculada como 50% da hora do desenvolvedor.
Prevenção de Erros/mês: ((% Erro AS IS - % Erro TO BE) / 100) * Frequência * Custo Unitário do Erro.
Ganho Mensal Total: Economia de Tempo + Prevenção de Erros.
Payback (Meses): Custo de Desenvolvimento / Ganho Mensal. (Quantos meses leva para o projeto se pagar).
ROI Anual (%): ((Ganho Mensal * 12 - Custo Dev) / Custo Dev) * 100. (Retorno percentual sobre o investimento após 1 ano).