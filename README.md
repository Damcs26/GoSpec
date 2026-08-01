# ⚙️ Sistema de Geração e Acompanhamento de Especificações Técnicas de Projetos (React + Vite)

Este repositório contém uma plataforma integrada para gestão de múltiplos projetos de engenharia de software e geração guiada de especificações técnicas (Especificacao Tecnica + alinhamento de PMO), suportando controle ágil de sprints e simulação de protótipo de tela.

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
  * **O que faz:** Exibe a visão executiva macro com KPIs agregados (custos previstos, esforço planejado, projetos ativos e contagem de atrasos). Renderiza o portfólio de projetos em cards dinâmicos que adaptam seu status e datas críticas conforme a fase atual do projeto (Concepção, Dev, Homologação HML, Operação Assistida, Concluído).
  * **Guia de Manutenção:** Para adicionar novos indicadores financeiros globais (ex: margem de lucro), implemente as queries de agregação nesta classe usando funções de redução (`reduce()`) no array de projetos.
* **[src/components/ProjectDashboard.jsx](./src/components/ProjectDashboard.jsx)**: Dashboard do Projeto Selecionado.
  * **O que faz:** Exibe o Kanban reativo de tarefas, o cronograma visual em Gantt de sprints, e o validador de sobrecarga/atrasos.
  * **Guia de Manutenção:** Se precisar alterar as colunas do Kanban, modifique as condicionais de mapeamento de status e de arrastar/soltar nesta view.
* **[src/components/ProjectWizard.jsx](./src/components/ProjectWizard.jsx)**: Assistente Guiado de Especificações (Formulário de 4 Passos).
  * **O que faz:** Conduz o usuário pelas etapas de preenchimento (Passo 1: Cabeçalho e Histórico; Passo 2: Cenários AS-IS/TO-BE com 6 perguntas guiadas e regras de negócio; Passo 3: Perguntas Inteligentes de Mitigação de Riscos com integração opcional à API do Gemini; Passo 4: Kanban/PERT para dimensionamento de backlog e otimização matemática de sprints).
  * **Guia de Manutenção:** Se novas sugestões de tarefas ou faixas de esforço precisarem ser acionadas, edite as regras internas da função `handleSuggestEstimate()`.
* **[src/components/SpecDocumentView.jsx](./src/components/SpecDocumentView.jsx)**: Gerador do Documento Técnico da Especificação.
  * **O que faz:** Compila as informações cadastradas em uma folha estruturada com suporte à impressão formatada (CSS Print) e exportação em código limpo Markdown. Exibe todas as datas formatadas no padrão brasileiro `DD/MM/AAAA`.
  * **Guia de Manutenção:** Se a gerência solicitar uma nova seção formal no documento de entrega, inclua-a no modelo de concatenação textual desta view.
* **[src/components/AssistedOperationPanel.jsx](./src/components/AssistedOperationPanel.jsx)**: Painel de Homologação HML, Operação Assistida e Fechamento.
  * **O que faz:** Permite o controle de datas de homologação (HML) e pós Go-Live (Operação Assistida). Contém uma planilha dinâmica baseada em CSS Grid (idêntica ao histórico de revisões) para registro de bugs filtrados por ambiente (HML vs. PRD). Apresenta métricas automáticas de assertividade de prazo (desvio em dias) e de esforço (PERT vs. real executado), além de consolidar as lições aprendidas.
  * **Guia de Manutenção:** Para adicionar novas colunas de metadados de bugs (ex: responsável pela correção), altere a grid de cabeçalho e de linha neste componente.
* **[src/components/Header.jsx](./src/components/Header.jsx)**: Barra de navegação e menu superior. Permite trocar de projeto ativo e gerenciar as abas de trabalho (`Dashboard`, `Especificar Requisitos`, `Especificacao Tecnica`, `Operação Assistida & HML`), além de conter o modal de configurações da chave API do Gemini.
* **[src/components/Toast.jsx](./src/components/Toast.jsx)**: Sistema leve e reativo de alertas/notificações no canto inferior do app.

#### 🗂️ Arquivos Desativados / Seguros para Exclusão:
* **`AgileSpecsPanel.jsx`**, **`DiagramContainer.jsx`**, **`IncidentForm.jsx`**, **`NodeDetails.jsx`**, **`ProjectMockup.jsx`**, **`SidebarLeft.jsx`**, **`SimulatorMockup.jsx`**: Componentes obsoletos esvaziados e inativos que podem ser deletados manualmente a qualquer momento, pois não possuem dependências ou imports no projeto.

---

### 💾 3. Pasta de Dados (`src/data/`)

* **[src/data/projectData.js](./src/data/projectData.js)**: Configuração de Projetos Iniciais.
  * **O que faz:** Define a base de dados em formato JSON que será gravada no LocalStorage na primeira execução do sistema. Contém o projeto padrão "Plataforma de Gestão Go-Live e Engenharia Técnica (GoSpec)".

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
  * **Função de Cálculo:** [calculatePert](./src/components/ProjectWizard.jsx#L50-L56) no componente [ProjectWizard.jsx](./src/components/ProjectWizard.jsx) encapsula a fórmula matemática básica.
  * **Sincronização em Tempo Real:** A função `handlePertChange` (linhas 58-67) no [ProjectWizard.jsx](./src/components/ProjectWizard.jsx) recalcula as horas estimadas à medida que o usuário ajusta os campos de input de 3 pontos no formulário.
  * **Gravação de Backlog:** Ao submeter a criação de tarefas no `handleSubmit` (linhas 201-204) do [ProjectWizard.jsx](./src/components/ProjectWizard.jsx), o valor final estimado é gravado no campo `hours` do objeto de tarefa.
  * **Visualização da Estimativa:** Exibido em tempo real na UI de adição de tarefas no [ProjectWizard.jsx](./src/components/ProjectWizard.jsx#L909) e no layout impresso/documento técnico gerado pelo [SpecDocumentView.jsx](./src/components/SpecDocumentView.jsx#L70-L86) (linhas 70-86 e 286).

---

## 🧪 Ciclo de Vida do Projeto & Acompanhamento Pós Go-Live

O sistema gerencia todo o ciclo de vida do projeto de ponta a ponta:
1. **Especificação (Wizard de 4 Passos):** Concepção e refinamento de requisitos.
2. **Desenvolvimento (Kanban & Sprints):** Acompanhamento do progresso das tarefas e do cronograma.
3. **Homologação HML (🧪 Testes HML):** Publicação em ambiente de homologação, testes de usuários, simulações e planilha de bugs HML.
4. **Produção (🚀 Operação Assistida PRD):** Garantia técnica pós Go-Live por período de dias personalizável, planilha de bugs de produção, métricas de assertividade (PERT planejado vs. real executado), atraso de datas reais e fechamento de lições aprendidas.

---

## 💡 Dicas Importantes de Desenvolvimento (Evite Bugs Comuns)

* **Sincronização de Formulários (Evitar Bug do Backspace):** Nunca vincule um `useEffect` de reset ou atualização de dados diretamente às alterações de campos de texto individuais (`AS IS` / `TO BE`) em tempo de digitação (*keystrokes*). Caso contrário, o componente sofrerá re-renderizações indesejadas, fazendo com que inputs percam o foco e o navegador interprete o pressionamento do `Backspace` como comando de voltar histórico. Mantenha os estados locais no componente de formulário e persista apenas ao salvar ou mudar de aba.
* **Cores Dinâmicas no Tailwind:** O compilador do Tailwind CSS faz purga (varredura estática) dos estilos. Classes como `bg-${color}` não serão compiladas caso não apareçam de forma literal no código. Sempre utilize mapas de strings fixas (`bg-amber-500`, `bg-emerald-500`, etc.) no `colorMap` de temas para evitar que elementos selecionados percam o fundo e fiquem invisíveis.

---

## ⚖️ Licença

Este projeto está licenciado sob a licença **GNU General Public License v3.0 (GPL v3)** - veja o arquivo [LICENSE](./LICENSE) para mais detalhes. 

Isso significa que o software é livre para uso, modificação e distribuição de forma gratuita por qualquer pessoa ou empresa, porém qualquer trabalho derivado ou modificado que seja distribuído deve obrigatoriamente manter a mesma licença e ter seu código-fonte disponibilizado publicamente de forma gratuita.

