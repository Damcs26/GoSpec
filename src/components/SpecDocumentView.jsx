import React, { useState } from 'react'
import {
  FileText,
  Printer,
  Copy,
  Check,
  BookOpen,
  Layers,
  Database,
  Calendar,
  AlertCircle,
  Download
} from 'lucide-react'

const formatDateToBR = (dateStr) => {
  if (!dateStr) return 'A definir'
  const parts = dateStr.split('-')
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`
  }
  return dateStr
}

export function SpecDocumentView({ project }) {
  const [copied, setCopied] = useState(false)

  // Calcs
  const tasks = project.tasks || []
  const totalHours = tasks.reduce((sum, t) => sum + t.hours, 0)
  const totalCost = totalHours * project.hourValue
  const maxSprint = tasks.length > 0 ? Math.max(...tasks.map(t => t.sprint)) : 1

  const handlePrint = () => {
    window.print()
  }

  // Generates Markdown formatting for coping to clipboard
  const generateMarkdown = () => {
    return `# ESPECIFICAÇÃO TÉCNICA DE PROJETO: ${project.title}
**Número do Projeto:** ${project.projectNumber || 'N/A'}
**Empresa:** ${project.companyName || 'N/A'}
**Setor Solicitante:** ${project.requestingSector || 'N/A'}
**Data da Solicitação:** ${project.requestDate || 'N/A'}

---

## 1. HISTÓRICO DE REVISÕES
${project.revisions?.map(r => `* **${r.date}** - ${r.description} (Autor: ${r.author} / Verificador: ${r.reviewer})`).join('\n') || 'Nenhuma revisão cadastrada.'}

## 2. APROVADORES
* **Aprovadores autorizados:** ${project.approvers || 'Não definido'}
* *Nota de Segurança:* Integração AD Microsoft preparada para homologação de assinaturas eletrônicas.

---

## 3. CRONOGRAMA MACRO DO PROJETO
* **Início do Planejamento:** ${project.planningStartDate || project.requestDate || 'N/A'}
* **Término do Planejamento:** ${project.planningEndDate || 'N/A'}
* **Início do Desenvolvimento:** ${project.devStartDate || 'N/A'}
* **Término do Desenvolvimento:** ${project.devEndDate || 'N/A'}

---

## 4. ESCOPO DO PROJETO (AS IS / TO BE)

### 4.1 Cenário Atual (AS IS) - Visão do Usuário
${project.currentScenarioUser || 'Não preenchido'}

### 4.2 Cenário Atual (AS IS) - Entendimento de Engenharia
${project.currentScenarioDevs || 'Não preenchido'}

${project.asIsDiagram ? `#### Fluxograma AS IS Anexado
![Fluxograma AS IS](${project.asIsDiagram})
` : ''}
### 4.3 Cenário Futuro Proposto (TO BE)
${project.toBeScenario || 'Não preenchido'}

${project.toBeDiagram ? `#### Fluxograma TO BE Anexado
![Fluxograma TO BE](${project.toBeDiagram})
` : ''}

---

## 5. REGRAS DE NEGÓCIO
${project.businessRules || 'Não preenchido'}

---

## 6. PERGUNTAS E RESPOSTAS DE REQUISITOS (MITIGAÇÃO DE RISCOS)
${project.questionsAndAnswers?.map((qa, i) => `### P${i + 1}: ${qa.question}\n**R:** ${qa.answer || '[Resposta pendente]'}`).join('\n\n') || 'Nenhuma pergunta gerada.'}

---

## 7. PLANEJAMENTO DE ATIVIDADES KANBAN (HORAS E SPRINTS - MÉTODO PERT)
*As estimativas de esforço das atividades foram calculadas utilizando o Método PERT (Program Evaluation and Review Technique), que utiliza a média ponderada de três pontos: Esperado = (Otimista + 4 * Provável + Pessimista) / 6.*

**Valor da Hora do Projeto:** R$ ${project.hourValue}/h
**Desenvolvedores Alocados:** ${project.allocatedDevs || 3} dev(s) (Capacidade: ${(project.allocatedDevs || 3) * 50}h por Sprint de 2 semanas)
**Total de Horas Estimadas (PERT):** ${totalHours}h
**Prazo Estimado de Entrega:** Sprint ${maxSprint} (${maxSprint * 2} semanas)
**Custo Estimado do Desenvolvimento:** R$ ${totalCost.toLocaleString('pt-BR')}

| ID | Categoria | Atividade | Sprint | Horas (PERT) | Otimista | Provável | Pessimista | Dificuldade | Status |
|----|-----------|-----------|--------|--------------|----------|----------|------------|-------------|--------|
${tasks.map(t => {
      const opt = t.optimisticHours !== undefined ? t.optimisticHours : t.hours;
      const ml = t.mostLikelyHours !== undefined ? t.mostLikelyHours : t.hours;
      const pess = t.pessimisticHours !== undefined ? t.pessimisticHours : t.hours;
      return `| ${t.id} | ${t.category.toUpperCase()} | ${t.title} | Sprint ${t.sprint} | ${t.hours}h | ${opt}h | ${ml}h | ${pess}h | ${t.difficulty.toUpperCase()} | ${t.completed ? 'CONCLUÍDA' : 'PENDENTE'} |`;
    }).join('\n') || 'Nenhuma tarefa de engenharia cadastrada.'}
`
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(generateMarkdown())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const downloadMarkdown = () => {
    const element = document.createElement("a")
    const file = new Blob([generateMarkdown()], { type: 'text/markdown;charset=utf-8' })
    element.href = URL.createObjectURL(file)
    const sanitizedTitle = (project.title || "especificacao").toLowerCase().replace(/[^a-z0-9]+/g, "_")
    element.download = `${sanitizedTitle}_plano_engenharia.md`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const generateHTML = () => {
    const optTasks = project.tasks || []
    const totalHours = optTasks.reduce((sum, t) => sum + t.hours, 0)
    const totalCost = totalHours * project.hourValue
    const maxSprint = optTasks.length > 0 ? Math.max(...optTasks.map(t => t.sprint)) : 1

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Especificação Técnica: ${project.title}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background-color: #0f172a;
      color: #cbd5e1;
      line-height: 1.6;
      padding: 40px 20px;
      max-width: 900px;
      margin: 0 auto;
    }
    h1, h2, h3, h4 {
      color: #ffffff;
      font-weight: 800;
    }
    h1 {
      font-size: 24px;
      border-bottom: 2px solid #334155;
      padding-bottom: 12px;
      margin-bottom: 24px;
    }
    h2 {
      font-size: 16px;
      border-bottom: 1px solid #1e293b;
      padding-bottom: 8px;
      margin-top: 32px;
      margin-bottom: 16px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #f59e0b;
    }
    h3 {
      font-size: 13px;
      margin-top: 20px;
      margin-bottom: 8px;
      color: #f8fafc;
    }
    p, li {
      font-size: 12px;
      color: #94a3b8;
    }
    ul {
      padding-left: 20px;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
      margin-bottom: 24px;
    }
    @media (min-width: 600px) {
      .grid-2 { grid-template-columns: repeat(2, 1fr); }
      .grid-4 { grid-template-columns: repeat(4, 1fr); }
    }
    .card {
      background-color: #1e293b;
      border: 1px solid #334155;
      padding: 16px;
      border-radius: 12px;
      margin-bottom: 12px;
    }
    .card-label {
      font-size: 9px;
      text-transform: uppercase;
      color: #64748b;
      font-weight: bold;
      display: block;
      margin-bottom: 4px;
    }
    .card-value {
      font-size: 13px;
      color: #ffffff;
      font-weight: bold;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 16px;
      margin-bottom: 24px;
      font-size: 11px;
    }
    th, td {
      padding: 10px;
      text-align: left;
      border-bottom: 1px solid #334155;
    }
    th {
      background-color: #1e293b;
      color: #ffffff;
      font-weight: bold;
    }
    tr:hover {
      background-color: rgba(30, 41, 59, 0.5);
    }
    .badge {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 10px;
      font-weight: bold;
    }
    .badge-success { background-color: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.2); }
    .badge-pending { background-color: rgba(245, 158, 11, 0.1); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.2); }
    .badge-info { background-color: rgba(99, 102, 241, 0.1); color: #6366f1; border: 1px solid rgba(99, 102, 241, 0.2); }
    .header-meta {
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      color: #64748b;
      margin-bottom: 20px;
    }
    .footer-note {
      margin-top: 48px;
      font-size: 10px;
      color: #475569;
      text-align: center;
      border-top: 1px solid #1e293b;
      padding-top: 16px;
    }
  </style>
</head>
<body>
  <div class="header-meta">
    <div><strong>GoSpec Document Generator</strong></div>
    <div>Nº Projeto: ${project.projectNumber || 'A definir'}</div>
  </div>

  <h1>ESPECIFICAÇÃO TÉCNICA: ${project.title}</h1>

  <div class="grid grid-2 grid-4">
    <div class="card">
      <span class="card-label">Empresa / Cliente</span>
      <span class="card-value">${project.companyName || 'N/A'}</span>
    </div>
    <div class="card">
      <span class="card-label">Setor Solicitante</span>
      <span class="card-value">${project.requestingSector || 'N/A'}</span>
    </div>
    <div class="card">
      <span class="card-label">Estimativa Sprints</span>
      <span class="card-value">${maxSprint} sprints (${maxSprint * 2} semanas)</span>
    </div>
    <div class="card">
      <span class="card-label">Data de Solicitação</span>
      <span class="card-value">${formatDateToBR(project.requestDate)}</span>
    </div>
  </div>

  <h2>1. Histórico de Revisões</h2>
  <table>
    <thead>
      <tr>
        <th>Data</th>
        <th>Descrição da Revisão</th>
        <th>Autor</th>
        <th>Verificador</th>
      </tr>
    </thead>
    <tbody>
      ${project.revisions?.map(r => `
        <tr>
          <td><strong>${r.date}</strong></td>
          <td>${r.description}</td>
          <td>${r.author}</td>
          <td>${r.reviewer}</td>
        </tr>
      `).join('') || '<tr><td colspan="4">Nenhuma revisão cadastrada.</td></tr>'}
    </tbody>
  </table>

  <h2>2. Aprovadores</h2>
  <div class="card">
    <p><strong>Aprovadores autorizados:</strong> ${project.approvers || 'Não definido'}</p>
    <p style="font-size: 10px; color: #64748b; margin-top: 8px;"><em>* Nota de Segurança: Integração AD Microsoft preparada para homologação de assinaturas eletrônicas.</em></p>
  </div>

  <h2>3. Cronograma Macro do Projeto</h2>
  <div class="grid grid-2">
    <div class="card">
      <span class="card-label">Fase de Planejamento</span>
      <span class="card-value">${formatDateToBR(project.planningStartDate)} até ${formatDateToBR(project.planningEndDate)}</span>
    </div>
    <div class="card">
      <span class="card-label">Fase de Desenvolvimento (Sprints)</span>
      <span class="card-value">${formatDateToBR(project.devStartDate)} até ${formatDateToBR(project.devEndDate)}</span>
    </div>
  </div>

  <h2>4. Escopo do Projeto (AS IS / TO BE)</h2>
  <h3>4.1 Cenário Atual (AS IS) - Visão do Usuário</h3>
  <div class="card" style="white-space: pre-wrap;">${project.currentScenarioUser || 'Não preenchido'}</div>
  
  <h3>4.2 Cenário Atual (AS IS) - Entendimento de Engenharia</h3>
  <div class="card" style="white-space: pre-wrap;">${project.currentScenarioDevs || 'Não preenchido'}</div>
  
  ${project.asIsDiagram ? `
    <h3>4.2.1 Fluxograma do Processo Atual (AS IS)</h3>
    <div class="card" style="text-align: center; background-color: #0f172a; padding: 16px;">
      <img src="${project.asIsDiagram}" alt="Fluxograma AS IS" style="max-width: 100%; max-height: 450px; border-radius: 8px; border: 1px solid #334155;" />
    </div>
  ` : ''}

  <h3>4.3 Cenário Futuro Proposto (TO BE)</h3>
  <div class="card" style="white-space: pre-wrap;">${project.toBeScenario || 'Não preenchido'}</div>

  ${project.toBeDiagram ? `
    <h3>4.3.1 Fluxograma da Solução Futura (TO BE)</h3>
    <div class="card" style="text-align: center; background-color: #0f172a; padding: 16px;">
      <img src="${project.toBeDiagram}" alt="Fluxograma TO BE" style="max-width: 100%; max-height: 450px; border-radius: 8px; border: 1px solid #334155;" />
    </div>
  ` : ''}

  <h2>5. Regras de Negócio</h2>
  <div class="card" style="white-space: pre-wrap;">${project.businessRules || 'Não preenchido'}</div>

  <h2>6. Perguntas e Respostas de Requisitos (Mitigação de Riscos)</h2>
  ${project.questionsAndAnswers?.map((qa, i) => `
    <div class="card">
      <p><strong>P${i + 1}: ${qa.question}</strong></p>
      <p style="margin-top: 8px; color: #e2e8f0;">R: ${qa.answer || '<em>[Resposta pendente]</em>'}</p>
    </div>
  `).join('') || '<p>Nenhuma pergunta de mitigação de risco gerada.</p>'}

  <h2>7. Planejamento de Atividades Kanban (PERT)</h2>
  <p><em>As estimativas de esforço das atividades foram calculadas utilizando o Método PERT (Esperado = (Otimista + 4 * Provável + Pessimista) / 6).</em></p>
  
  <div class="grid grid-2" style="margin-top: 16px;">
    <div class="card">
      <span class="card-label">Custo Estimado Dev</span>
      <span class="card-value">R$ ${totalCost.toLocaleString('pt-BR')}</span>
    </div>
    <div class="card">
      <span class="card-label">Esforço Total Estimado</span>
      <span class="card-value">${totalHours}h (PERT)</span>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Categoria</th>
        <th>Atividade</th>
        <th>Sprint</th>
        <th>Horas (PERT)</th>
        <th>Otimista</th>
        <th>Provável</th>
        <th>Pessimista</th>
        <th>Dificuldade</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${optTasks.map(t => {
      const opt = t.optimisticHours !== undefined ? t.optimisticHours : t.hours;
      const ml = t.mostLikelyHours !== undefined ? t.mostLikelyHours : t.hours;
      const pess = t.pessimisticHours !== undefined ? t.pessimisticHours : t.hours;
      return `
          <tr>
            <td><span class="badge badge-info">${t.category.toUpperCase()}</span></td>
            <td>${t.title}</td>
            <td>Sprint ${t.sprint}</td>
            <td><strong>${t.hours}h</strong></td>
            <td>${opt}h</td>
            <td>${ml}h</td>
            <td>${pess}h</td>
            <td>${t.difficulty.toUpperCase()}</td>
            <td><span class="badge ${t.completed ? 'badge-success' : 'badge-pending'}">${t.completed ? 'CONCLUÍDA' : 'PENDENTE'}</span></td>
          </tr>
        `;
    }).join('') || '<tr><td colspan="9">Nenhuma atividade cadastrada.</td></tr>'}
    </tbody>
  </table>

  <h2>8. Detalhamento Técnico (Personas & Histórias de Usuário)</h2>
  <h3>8.1 Matriz de Personas</h3>
  <table>
    <thead>
      <tr>
        <th>Nome da Persona</th>
        <th>Papel no Sistema</th>
        <th>Dores / Necessidades</th>
      </tr>
    </thead>
    <tbody>
      ${project.personas?.map(p => `
        <tr>
          <td><strong>${p.name}</strong></td>
          <td>${p.role}</td>
          <td>${p.pains}</td>
        </tr>
      `).join('') || '<tr><td colspan="3">Nenhuma persona cadastrada.</td></tr>'}
    </tbody>
  </table>

  <h3>8.2 Histórias de Usuário (User Stories)</h3>
  ${project.userStories?.map((us, i) => `
    <div class="card">
      <p><strong>US${i + 1} (${us.id}): ${us.title}</strong></p>
      <p style="margin-top: 6px;"><strong>Como:</strong> ${us.asA}</p>
      <p><strong>Quero:</strong> ${us.iWantTo}</p>
      <p><strong>Para:</strong> ${us.soThat}</p>
      <div style="margin-top: 10px; padding-top: 8px; border-top: 1px dashed #334155; font-size: 11px; color: #94a3b8;">
        <strong>Critérios de Aceitação:</strong>
        <div style="white-space: pre-wrap; margin-top: 4px;">${us.acceptanceCriteria || 'Não especificados'}</div>
      </div>
    </div>
  `).join('') || '<p>Nenhuma história de usuário especificada.</p>'}

  <div class="footer-note">
    Este documento foi gerado pelo GoSpec Board. Não há códigos de script ativos neste arquivo estático.
  </div>
</body>
</html>`
  }

  const downloadHTML = () => {
    const element = document.createElement("a")
    const file = new Blob([generateHTML()], { type: 'text/html;charset=utf-8' })
    element.href = URL.createObjectURL(file)
    const sanitizedTitle = (project.title || "especificacao").toLowerCase().replace(/[^a-z0-9]+/g, "_")
    element.download = `${sanitizedTitle}_plano_engenharia.html`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 text-left flex flex-col justify-between flex-1 min-h-[500px]">

      {/* Estilos de Impressão Refinados para PDF Nativo */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          /* Esconder tudo no corpo do sistema */
          body * {
            visibility: hidden;
          }
          /* Mostrar apenas a folha do documento e seus filhos */
          #printable-doc-area, #printable-doc-area * {
            visibility: visible;
          }
          /* Posicionar a folha no topo esquerdo absoluto do papel A4 */
          #printable-doc-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          /* Resetar cores para preto e branco na impressão */
          h1, h2, h3, h4, p, span, td, th, strong, em {
            color: black !important;
          }
          h1 {
            font-size: 20px !important;
            border-bottom: 2.5px solid #0f172a !important;
            margin-bottom: 20px !important;
            padding-bottom: 10px !important;
          }
          h2 {
            font-size: 14px !important;
            border-bottom: 2px solid #0f172a !important;
            margin-top: 30px !important;
            padding-bottom: 5px !important;
            page-break-before: auto;
            page-break-after: avoid;
            break-after: avoid;
          }
          h3 {
            font-size: 11px !important;
            margin-top: 15px !important;
            page-break-after: avoid;
            break-after: avoid;
          }
          /* Ajustar containers e tabelas para impressão com contraste reforçado */
          div[class*="bg-slate-900"], .card, .grid > div {
            background: white !important;
            border: 1.5px solid #475569 !important;
            color: black !important;
            margin-bottom: 12px !important;
            page-break-inside: avoid;
            break-inside: avoid;
            border-radius: 8px !important;
            padding: 12px !important;
          }
          table {
            width: 100% !important;
            border-collapse: collapse !important;
            margin-top: 15px !important;
            margin-bottom: 20px !important;
            page-break-inside: auto;
          }
          tr {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          th {
            background: #e2e8f0 !important;
            color: black !important;
            border-bottom: 2.5px solid #0f172a !important;
          }
          td, th {
            border-bottom: 1.5px solid #475569 !important;
            padding: 6px 8px !important;
          }
          /* Ajustar badges das tabelas */
          .badge {
            background: transparent !important;
            border: 1px solid #475569 !important;
            color: black !important;
            padding: 1px 4px !important;
          }
        }
      `}} />

      {/* Header operations */}
      <div className="flex justify-between items-center border-b border-slate-900 pb-3 flex-wrap gap-2 flex-shrink-0">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-amber-500" />
            Especificação Técnica Gerada
          </h3>
          <p className="text-xs text-slate-550 mt-0.5">Especificacao Tecnica pronto para impressão ou importação no Azure DevOps.</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleCopy}
            className="text-xs text-slate-350 hover:text-white bg-slate-900 border border-slate-850 px-3 py-1.5 rounded-lg flex items-center gap-1 active:scale-95 transition-all"
            title="Copiar texto em formato Markdown para área de transferência"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Copiado!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copiar Markdown
              </>
            )}
          </button>

          <button
            onClick={downloadMarkdown}
            className="text-xs text-slate-350 hover:text-white bg-slate-900 border border-slate-850 px-3 py-1.5 rounded-lg flex items-center gap-1 active:scale-95 transition-all"
            title="Baixar especificação técnica em arquivo .md (Markdown)"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            Baixar .MD
          </button>

          <button
            onClick={downloadHTML}
            className="text-xs text-slate-350 hover:text-white bg-slate-900 border border-slate-850 px-3 py-1.5 rounded-lg flex items-center gap-1 active:scale-95 transition-all"
            title="Baixar especificação em arquivo HTML autônomo e estático (seguro)"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            Baixar HTML
          </button>

          <button
            onClick={handlePrint}
            className="text-xs text-slate-950 bg-amber-500 hover:bg-amber-600 px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold active:scale-95 transition-all"
            title="Imprimir ou gerar PDF direto pelo navegador"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir
          </button>
        </div>
      </div>

      {/* Main rendered document preview */}
      <div
        id="printable-doc-area"
        className="flex-1 mt-6 overflow-y-auto pr-1 space-y-8 bg-slate-900/10 p-5 border border-slate-900 rounded-xl leading-relaxed text-xs text-slate-300 print:bg-white print:text-black"
      >

        {/* Document Header */}
        <div className="border-b-2 border-slate-800 pb-4 flex justify-between items-start">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-amber-500 tracking-wider block uppercase">Especificação de Requisitos</span>
            <h1 className="text-lg font-extrabold text-white">{project.title}</h1>
            <p className="text-[10px] text-slate-500">Documento de Alinhamento Técnico & Engenharia de Software</p>
          </div>
          <div className="text-right text-[10px] space-y-0.5 text-slate-400 font-mono">
            <p><b>Nº Projeto:</b> {project.projectNumber || 'A definir'}</p>
            <p><b>Data:</b> {formatDateToBR(project.requestDate)}</p>
          </div>
        </div>

        {/* Identification Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-900/30 p-4 rounded-xl border border-slate-850">
          <div>
            <span className="text-[9px] text-slate-500 block uppercase font-mono">Empresa / Cliente</span>
            <span className="font-bold text-white block mt-0.5">{project.companyName}</span>
          </div>
          <div>
            <span className="text-[9px] text-slate-500 block uppercase font-mono">Setor Solicitante</span>
            <span className="font-bold text-white block mt-0.5">{project.requestingSector}</span>
          </div>
          <div>
            <span className="text-[9px] text-slate-500 block uppercase font-mono">Estimativa Sprints</span>
            <span className="font-bold text-amber-400 block mt-0.5">Sprint {maxSprint} ({maxSprint * 2} sem.)</span>
          </div>
          <div>
            <span className="text-[9px] text-slate-500 block uppercase font-mono">Custo Estimado</span>
            <span className="font-bold text-emerald-400 block mt-0.5">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalCost)}
            </span>
          </div>
        </div>

        {/* Revision History */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-white uppercase tracking-wide border-b border-slate-900 pb-1.5">1. Histórico de Revisões</h4>
          <table className="w-full text-[10px] text-left border-collapse border border-slate-850 bg-slate-950/20 rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-slate-900/60 font-bold text-slate-400">
                <th className="p-2 border border-slate-850">Revisão / Descrição</th>
                <th className="p-2 border border-slate-850">Autor</th>
                <th className="p-2 border border-slate-850">Verificador</th>
                <th className="p-2 border border-slate-850">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {project.revisions?.map(r => (
                <tr key={r.id} className="text-slate-350 hover:bg-slate-900/10">
                  <td className="p-2 border border-slate-850 font-medium text-white">{r.description}</td>
                  <td className="p-2 border border-slate-850">{r.author}</td>
                  <td className="p-2 border border-slate-850">{r.reviewer}</td>
                  <td className="p-2 border border-slate-850 font-mono">{formatDateToBR(r.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Approvers */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-white uppercase tracking-wide border-b border-slate-900 pb-1.5">2. Aprovadores do Escopo</h4>
          <div className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl space-y-1.5">
            <p className="text-slate-350"><b>Nomes dos Aprovadores:</b> {project.approvers || 'Não definido'}</p>
            <p className="text-[10px] text-slate-500 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              Preparado para sincronização de chaves Microsoft Azure Active Directory (AD).
            </p>
          </div>
        </div>

        {/* Macro Schedule */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-white uppercase tracking-wide border-b border-slate-900 pb-1.5">3. Cronograma Macro do Projeto</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-950/40 border border-slate-850 p-4 rounded-xl">
            <div>
              <span className="text-[9px] text-slate-500 block uppercase font-mono">Início do Planejamento</span>
              <span className="font-bold text-white block mt-0.5">{formatDateToBR(project.planningStartDate || project.requestDate)}</span>
            </div>
            <div>
              <span className="text-[9px] text-slate-500 block uppercase font-mono">Término do Planejamento</span>
              <span className="font-bold text-white block mt-0.5">{formatDateToBR(project.planningEndDate)}</span>
            </div>
            <div>
              <span className="text-[9px] text-slate-500 block uppercase font-mono">Início do Desenvolvimento</span>
              <span className="font-bold text-white block mt-0.5">{formatDateToBR(project.devStartDate)}</span>
            </div>
            <div>
              <span className="text-[9px] text-slate-500 block uppercase font-mono">Término do Desenvolvimento</span>
              <span className="font-bold text-white block mt-0.5">{formatDateToBR(project.devEndDate)}</span>
            </div>
          </div>
        </div>

        {/* Scope (AS IS / TO BE) */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-wide border-b border-slate-900 pb-1.5">4. Pilares de Conteúdo</h4>

          <div className="space-y-3">
            {project.personas && project.personas.length > 0 && (
              <div className="bg-slate-950/20 border border-slate-850 p-4 rounded-xl space-y-2">
                <span className="text-[9px] font-mono font-bold text-amber-500 uppercase tracking-wider block">Personas / Setores Envolvidos</span>
                <div className="divide-y divide-slate-850">
                  {project.personas.map(p => (
                    <div key={p.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        <span className="font-bold text-white text-xs">{p.sector}</span>
                      </div>
                      <p className="text-slate-300 text-xs whitespace-pre-wrap pl-4 font-mono leading-relaxed">{p.objectives}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-slate-950/20 border border-slate-850 p-4 rounded-xl space-y-1">
              <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Cenário Atual (AS IS) - Visão do Usuário</span>
              <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">{project.currentScenarioUser || 'Não preenchido'}</p>
            </div>

            <div className="bg-slate-950/20 border border-slate-850 p-4 rounded-xl space-y-1">
              <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Diagnóstico de Engenharia (Devs / Projetos)</span>
              <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">{project.currentScenarioDevs || 'Não preenchido'}</p>
            </div>

            {project.asIsDiagram && (
              <div className="bg-slate-950/20 border border-slate-850 p-4 rounded-xl space-y-2">
                <span className="text-[9px] font-mono font-bold text-amber-500 uppercase tracking-wider block">Fluxograma do Processo Atual (AS IS)</span>
                <div className="rounded-xl overflow-hidden bg-slate-900 border border-slate-800 p-2 flex justify-center">
                  <img
                    src={project.asIsDiagram}
                    alt="Diagrama AS IS"
                    className="max-h-96 object-contain rounded-lg"
                  />
                </div>
              </div>
            )}

            <div className="bg-slate-950/20 border border-slate-850 p-4 rounded-xl space-y-1">
              <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Solução Futura Proposta (TO BE)</span>
              <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">{project.toBeScenario || 'Não preenchido'}</p>
            </div>

            {project.toBeDiagram && (
              <div className="bg-slate-950/20 border border-slate-850 p-4 rounded-xl space-y-2">
                <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-wider block">Fluxograma da Solução Futura (TO BE)</span>
                <div className="rounded-xl overflow-hidden bg-slate-900 border border-slate-800 p-2 flex justify-center">
                  <img
                    src={project.toBeDiagram}
                    alt="Diagrama TO BE"
                    className="max-h-96 object-contain rounded-lg"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Business Rules */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-white uppercase tracking-wide border-b border-slate-900 pb-1.5">5. Regras de Negócio</h4>
          <div className="p-4 bg-slate-950/20 border border-slate-850 rounded-xl">
            <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">{project.businessRules || 'Nenhuma regra de negócio especificada.'}</p>
          </div>
        </div>

        {/* Smart Q&A Riscos */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-white uppercase tracking-wide border-b border-slate-900 pb-1.5">6. Resoluções Técnicas e Casos de Exceção (Perguntas Inteligentes)</h4>

          <div className="space-y-3">
            {!project.questionsAndAnswers || project.questionsAndAnswers.length === 0 ? (
              <p className="text-slate-500 italic">Nenhum caso de exceção de arquitetura registrado.</p>
            ) : (
              project.questionsAndAnswers.map((qa, i) => (
                <div key={qa.id} className="p-3.5 bg-slate-950/60 border border-slate-850 rounded-xl space-y-2">
                  <div className="flex gap-2">
                    <span className="font-bold text-amber-500 font-mono">P{i + 1}:</span>
                    <span className="font-bold text-white">{qa.question}</span>
                  </div>
                  <div className="flex gap-2 text-slate-300 border-l border-slate-800 pl-3">
                    <span className="font-bold text-slate-500 font-mono">R:</span>
                    <span>{qa.answer || <span className="text-rose-400 italic font-normal">[Resposta de negócio pendente no assistente]</span>}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Tasks Table Kanban Ready */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-white uppercase tracking-wide border-b border-slate-900 pb-1.5">7. Detalhamento de Atividades e Estimativas (Método PERT)</h4>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-900/40 p-3 rounded-xl border border-slate-850 text-[10px] text-slate-400">
            <div>
              <b>Valor Hora:</b> R$ {project.hourValue}/h
            </div>
            <div>
              <b>Equipe:</b> {project.allocatedDevs || 3} Devs alocados
            </div>
            <div>
              <b>Capacidade Sprint:</b> {(project.allocatedDevs || 3) * 50}h
            </div>
            <div>
              <b className="text-amber-400">Total Horas (PERT):</b> {totalHours}h
            </div>
          </div>

          <div className="p-3.5 bg-slate-950/60 border border-slate-850 rounded-xl text-slate-400 text-[10px] leading-relaxed">
            💡 <b>Uso Explícito do Método PERT:</b> As durações das atividades foram calculadas utilizando a técnica PERT baseada em estimativas de três pontos:
            <code className="text-amber-400 font-bold ml-1.5 bg-slate-900 px-1.5 py-0.5 rounded font-mono">T_esperado = (Otimista + 4 * Provável + Pessimista) / 6</code>.
            Isso permite uma estimativa de esforço mais realista, mitigando riscos de desvios no cronograma.
          </div>

          <table className="w-full text-[10px] text-left border-collapse border border-slate-850 bg-slate-950/20 rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-slate-900/60 font-bold text-slate-400">
                <th className="p-2 border border-slate-850 print:hidden">ID</th>
                <th className="p-2 border border-slate-850">Frente</th>
                <th className="p-2 border border-slate-850">Atividade / Tarefa</th>
                <th className="p-2 border border-slate-850">Sprint</th>
                <th className="p-2 border border-slate-850 text-right">Esforço (PERT)</th>
                <th className="p-2 border border-slate-850 text-center">O / M / P</th>
                <th className="p-2 border border-slate-850 text-center">Dificuldade</th>
                <th className="p-2 border border-slate-850 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-4 text-center text-slate-500">Nenhuma tarefa associada a esta especificação.</td>
                </tr>
              ) : (
                tasks.map(t => {
                  const opt = t.optimisticHours !== undefined ? t.optimisticHours : t.hours;
                  const ml = t.mostLikelyHours !== undefined ? t.mostLikelyHours : t.hours;
                  const pess = t.pessimisticHours !== undefined ? t.pessimisticHours : t.hours;

                  return (
                    <tr key={t.id} className="text-slate-300 hover:bg-slate-900/10">
                      <td className="p-2 border border-slate-850 font-mono text-[9px] text-slate-500 print:hidden">{t.id}</td>
                      <td className="p-2 border border-slate-850 font-bold text-slate-400">
                        {t.category === 'architecture' ? 'ARQ/INFRA' : t.category === 'db' ? 'BANCO/DB' : t.category === 'frontend' ? 'FRONT-END' : 'BACK-END'}
                      </td>
                      <td className="p-2 border border-slate-850 font-medium text-white">{t.title}</td>
                      <td className="p-2 border border-slate-850 font-semibold font-mono text-slate-400">Sprint {t.sprint}</td>
                      <td className="p-2 border border-slate-850 text-right font-mono font-bold text-amber-400">{t.hours}h</td>
                      <td className="p-2 border border-slate-850 text-center font-mono text-slate-500 text-[9px]">{opt}h / {ml}h / {pess}h</td>
                      <td className="p-2 border border-slate-850 text-center uppercase text-[9px] font-bold">
                        {t.difficulty === 'low' ? 'Baixo' : t.difficulty === 'medium' ? 'Médio' : 'Alto'}
                      </td>
                      <td className="p-2 border border-slate-850 text-center text-[9px] font-bold">
                        {t.completed ? (
                          <span className="text-emerald-400 bg-emerald-500/10 px-1 py-0.2 rounded border border-emerald-500/10">Concluído</span>
                        ) : (
                          <span className="text-amber-400 bg-amber-500/10 px-1 py-0.2 rounded border border-amber-500/10">Pendente</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
