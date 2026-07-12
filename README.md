# 🚧 Sistema de Geração e Acompanhamento de Especificações Técnicas de Projetos (React + Vite)

Este repositório contém uma plataforma integrada para gestão de múltiplos projetos de engenharia de software e geração guiada de especificações técnicas (plano de engenharia + alinhamento de PMO), suportando controle ágil de sprints e simulação de protótipo de tela.

---

## 🛠️ Guia de Instalação e Execução

### Pré-requisitos
* **Node.js** (versão 18 ou superior).

### Passos para Desenvolvimento
1. Abra o terminal e navegue até a pasta raiz do projeto no seu computador:
   ```bash
   cd [pasta-do-projeto]
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor de desenvolvimento local:
   ```bash
   npm run dev
   ```
   *Por padrão, a aplicação estará rodando no endereço `http://localhost:3000`.*

---

## 📂 Guia Completo e Arquitetura de Arquivos (Diretório `src`)

Para facilitar a manutenção e garantir que o projeto seja portátil e de fácil compreensão para qualquer desenvolvedor, segue o mapeamento de arquivos e a responsabilidade de cada diretório no sistema:

### 💼 1. Pasta Raiz (`src/`)
* **[src/App.jsx](./src/App.jsx)**: Componente orquestrador central do sistema.
  * **O que faz:** Controla o roteamento de abas individuais do projeto (`dashboard`, `wizard`, `document`, `mockup`), gerencia o estado do projeto selecionado e lida com ações globais (criar, salvar e excluir projetos).
  * **Guia de Manutenção:** Mantenha esta rota o mais limpa possível. Evite adicionar lógica pesada de cálculo aqui; delegue-a para os hooks ou serviços.
* **[src/main.jsx](./src/main.jsx)**: Ponto de entrada do React 18. Inicializa o aplicativo e o acopla ao DOM (`index.html`).
* **[src/index.css](./src/index.css)**: Importações globais do Tailwind CSS e definições de fontes/estilos de reset globais.

---

### 🧩 2. Pasta de Componentes (`src/components/`)

Esta pasta contém as views e os componentes reativos de controle visual e lógico:

* **[src/components/ConsolidatedDashboard.jsx](./src/components/ConsolidatedDashboard.jsx)**: Painel Consolidador do Portfólio de Projetos.
  * **O que faz:** Exibe a visão executiva macro com KPIs agregados (custo total previsto de todos os projetos, total de horas estimadas, total de projetos ativos e número de projetos com atraso crítico). Contém a tabela de atalhos rápidos e o modal de criação de projetos.
  * **Guia de Manutenção:** Para adicionar novos indicadores financeiros globais (ex: margem de lucro), implemente as queries de agregação nesta classe usando funções de redução (`reduce()`) no array de projetos.
* **[src/components/ProjectDashboard.jsx](./src/components/ProjectDashboard.jsx)**: Dashboard do Projeto Selecionado.
  * **O que faz:** Exibe o Kanban reativo de tarefas, o cronograma visual em Gantt, o histórico de revisões técnicas e o validador de sobrecarga/atrasos.
  * **Guia de Manutenção:** Se precisar alterar as colunas do Kanban (To Do, Doing, Done), modifique as condicionais de mapeamento de status e de arrastar/soltar nesta view.
* **[src/components/ProjectWizard.jsx](./src/components/ProjectWizard.jsx)**: Assistente Guiado de Especificações (Formulário).
  * **O que faz:** Conduz o usuário pelas etapas de preenchimento (Passo 1: Cabeçalho, Aprovadores e Histórico de Revisões; Passo 2: Diagnóstico AS-IS / TO-BE; Passo 3: Perguntas de Risco Inteligentes; Passo 4: Dimensionamento do Backlog). Gera automaticamente tarefas sugeridas e faz a otimização matemática das sprints com base no time.
  * **Guia de Manutenção:** Se novas perguntas automáticas precisarem ser acionadas, edite as regras internas da função `analyzeAndGenerateQuestions()`.
* **[src/components/SpecDocumentView.jsx](./src/components/SpecDocumentView.jsx)**: Gerador do Documento Técnico da Especificação.
  * **O que faz:** Compila as informações cadastradas em uma folha estruturada com suporte à impressão formatada (CSS Print) e exportação em código limpo Markdown.
  * **Guia de Manutenção:** Se a gerência solicitar uma nova seção formal no documento de entrega, inclua-a no modelo de concatenação textual desta view.
* **[src/components/SimulatorMockup.jsx](./src/components/SimulatorMockup.jsx)**: Protótipo Sandbox do cliente final e Ordem de Execução para Devs.
  * **O que faz:** Contém um `iframe` que carrega dinamicamente a simulação da tela final do projeto (Kicker de acessos, medições físicas FVS ou gráficos/Excel) e expõe a aba contendo a ordem técnica de tarefas que os desenvolvedores devem seguir.
  * **Guia de Manutenção:** Se quiser criar uma nova tela de simulação para um novo escopo, inclua o template HTML correspondente dentro da função `generateHTMLCode()`.
* **[src/components/Header.jsx](./src/components/Header.jsx)**: Barra de navegação e menu superior. Permite trocar de projeto ativo a qualquer momento e gerenciar as abas.
* **[src/components/Toast.jsx](./src/components/Toast.jsx)**: Sistema leve e reativo de alertas/notificações no canto inferior do app.

#### 🗂️ Arquivos Legados / Limpos (Legados do Sistema de Incidentes anterior):
* **`AgileSpecsPanel.jsx`**, **`DiagramContainer.jsx`**, **`IncidentForm.jsx`**, **`NodeDetails.jsx`**, **`ProjectMockup.jsx`**, **`SidebarLeft.jsx`**: Arquivos limpos ou legados mantidos apenas para evitar quebras de importação de diretórios históricos. Podem ser desconsiderados em novas manutenções.

---

### 💾 3. Pasta de Dados (`src/data/`)

* **[src/data/projectData.js](./src/data/projectData.js)**: Configuração de Projetos Iniciais.
  * **O que faz:** Define a base de dados em formato JSON que será gravada no LocalStorage na primeira execução do sistema. Contém o projeto de "Prevenção de Dupla Medição (FVS)" e o "Módulo de Relatórios de Engenharia".
  * **Guia de Manutenção:** Se quiser adicionar mais projetos de teste padrão, insira os novos objetos seguindo o esquema de campos deste arquivo.
* **`flowData.js`**, **`specData.js`**: Legados estruturais do módulo antigo de mapeamento de fluxos.

---

### ⚓ 4. Pasta de Hooks Customizados (`src/hooks/`)

* **[src/hooks/useLocalStorage.js](./src/hooks/useLocalStorage.js)**: Hook customizado de persistência.
  * **O que faz:** Estende o estado padrão do React (`useState`) para salvar e carregar valores diretamente no cache do navegador (`LocalStorage`) de forma reativa e transparente.
  * **Guia de Manutenção:** Se precisar implementar encriptação de dados local para segurança de auditoria, faça o tratamento JSON neste arquivo.

---

### 🔌 5. Pasta de Integração e APIs (`src/services/`)

* **[src/services/api.js](./src/services/api.js)**: Mapeamento de Integrações de Rede.
  * **O que faz:** Gerencia o carregamento de dados. Contém os mocks que lêem/escrevem no `LocalStorage` e possui as assinaturas HTTP (com cabeçalhos e métodos assíncronos prontos) para chaveamento rápido para servidores REST reais.
  * **Guia de Manutenção:** Para integrar a ferramenta ao seu banco de dados corporativo real, mude a constante `USE_REAL_DATABASE` para `true` e especifique a URL base da sua API em `API_URL`.

---

## 📐 Regras de Capacidade Ágil & Otimização de Recursos

Ao programar modificações nos algoritmos de cálculo, respeite o seguinte modelo operacional:
* **Capacidade Fixa:** Cada desenvolvedor alocado fornece exatamente **25 horas semanais** de esforço. Como as sprints são de **2 semanas**, a capacidade útil por dev é de **50 horas por Sprint**.
* **Distribuição de Carga:** 
  * 1 Dev = 50h por Sprint.
  * 2 Devs = 100h por Sprint.
  * 3 Devs = 150h por Sprint.
* **Prazo Físico Estimado:** Calculado como `Sprints = Math.ceil(TotalHoras / (Devs * 50))`.
* **Fluxo de Otimização do Backlog:** A ordenação técnica das atividades segue a sequência: `architecture` (Arquitetura) ➔ `db` (Banco de Dados) ➔ `backend` (Back-end) ➔ `frontend` (Front-end). Se houver sobrecarga de horas em uma sprint, o motor empurra automaticamente a tarefa excedente para a próxima sprint.

### ⏱️ Dimensionamento de Tarefas via Método PERT

As estimativas de esforço de cada tarefa são calculadas usando a técnica **PERT** (Program Evaluation and Review Technique), baseada em estimativas de três pontos (Otimista, Mais Provável e Pessimista).

* **Fórmula Aplicada:**
  $$\text{Horas Estimadas} = \frac{\text{Otimista} + 4 \times \text{Provável} + \text{Pessimista}}{6}$$
  Onde:
  * **Otimista** = Estimativa em cenário ideal (`optimisticHours`).
  * **Provável** = Estimativa mais realista (`mostLikelyHours`).
  * **Pessimista** = Estimativa em cenário de imprevistos (`pessimisticHours`).
* **Arredondamento:** O resultado final é arredondado para uma casa decimal: `Math.round(resultado * 10) / 10`.
* **Mapeamento de Lógica no Código:**
  * **Função de Cálculo:** [calculatePert](file:///c:/workspace/controleGOLIVE/src/components/ProjectWizard.jsx#L50-L56) no componente [ProjectWizard.jsx](file:///c:/workspace/controleGOLIVE/src/components/ProjectWizard.jsx) encapsula a fórmula matemática básica.
  * **Sincronização em Tempo Real:** A função `handlePertChange` (linhas 58-67) no [ProjectWizard.jsx](file:///c:/workspace/controleGOLIVE/src/components/ProjectWizard.jsx) recalcula as horas estimadas à medida que o usuário ajusta os campos de input de 3 pontos no formulário.
  * **Gravação de Backlog:** Ao submeter a criação de tarefas no `handleSubmit` (linhas 201-204) do [ProjectWizard.jsx](file:///c:/workspace/controleGOLIVE/src/components/ProjectWizard.jsx), o valor final estimado é gravado no campo `hours` do objeto de tarefa.
  * **Visualização da Estimativa:** Exibido em tempo real na UI de adição de tarefas no [ProjectWizard.jsx](file:///c:/workspace/controleGOLIVE/src/components/ProjectWizard.jsx#L909) e no layout impresso/documento técnico gerado pelo [SpecDocumentView.jsx](file:///c:/workspace/controleGOLIVE/src/components/SpecDocumentView.jsx#L70-L86) (linhas 70-86 e 286).

---

## 🎨 Simulador de Telas & Regras de Auto-Detecção

O arquivo **`SimulatorMockup.jsx`** detecta dinamicamente a natureza do projeto ativo e altera o protótipo exibido no `iframe`:
* **Bypass de Acessos (Kicker):** Se o título ou escopo do projeto contiver termos como `kicker`, `acesso`, `segurança` ou `bypass`, o sistema ativa o simulador de solicitações de liberação rápida com formulário de justificativa e workflow de aprovadores.
* **Portal de Obras (Medição):** Se o projeto contiver termos como `medição`, `obra` ou `dupla`, exibe a grid de apartamentos físicos integrada com a validação anti-duplicidade legado/moderna.
* **Dashboard Analítico:** Se o projeto contiver termos como `relatório` ou `dashboard`, exibe gráficos e o botão exportador para Excel.
* **Configuração Customizada:** Os ajustes dinâmicos do protótipo são persistidos em `project.prototypeConfig`. Se o desenvolvedor alterar as opções na barra de ajustes lateral do simulador, o sistema ativa a flag `userOverridden: true` para respeitar as preferências manuais do usuário.

---

## 💡 Dicas Importantes de Desenvolvimento (Evite Bugs Comuns)

* **Sincronização de Formulários (Evitar Bug do Backspace):** Nunca vincule um `useEffect` de reset ou atualização de dados diretamente às alterações de campos de texto individuais (`AS IS` / `TO BE`) em tempo de digitação (*keystrokes*). Caso contrário, o componente sofrerá re-renderizações indesejadas, fazendo com que inputs percam o foco e o navegador interprete o pressionamento do `Backspace` como comando de voltar histórico. Mantenha os estados locais no componente de formulário e persista apenas ao salvar ou mudar de aba.
* **Cores Dinâmicas no Tailwind:** O compilador do Tailwind CSS faz purga (varredura estática) dos estilos. Classes como `bg-${color}` não serão compiladas caso não apareçam de forma literal no código. Sempre utilize mapas de strings fixas (`bg-amber-500`, `bg-emerald-500`, etc.) no `colorMap` de temas para evitar que elementos selecionados percam o fundo e fiquem invisíveis.
