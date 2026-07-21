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
  AlertCircle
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

### 4.3 Cenário Futuro Proposto (TO BE)
${project.toBeScenario || 'Não preenchido'}

---

## 5. REGRAS DE NEGÓCIO
${project.businessRules || 'Não preenchido'}

---

## 6. PERGUNTAS E RESPOSTAS DE REQUISITOS (MITIGAÇÃO DE RISCOS)
${project.questionsAndAnswers?.map((qa, i) => `### P${i+1}: ${qa.question}\n**R:** ${qa.answer || '[Resposta pendente]'}`).join('\n\n') || 'Nenhuma pergunta gerada.'}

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

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 text-left flex flex-col justify-between flex-1 min-h-[500px]">
      
      {/* Header operations */}
      <div className="flex justify-between items-center border-b border-slate-900 pb-3 flex-wrap gap-2 flex-shrink-0">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-amber-500" />
            Especificação Técnica Gerada
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Plano de engenharia pronto para impressão ou importação no Azure DevOps.</p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleCopy}
            className="text-xs text-slate-350 hover:text-white bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg flex items-center gap-1 active:scale-95 transition-all"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Copiado Markdown!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copiar Markdown
              </>
            )}
          </button>
          
          <button 
            onClick={handlePrint}
            className="text-xs text-slate-950 bg-amber-500 hover:bg-amber-600 px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold active:scale-95 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir Documento
          </button>
        </div>
      </div>

      {/* Main rendered document preview */}
      <div className="flex-1 mt-6 overflow-y-auto pr-1 space-y-8 bg-slate-900/10 p-5 border border-slate-900 rounded-xl leading-relaxed text-xs text-slate-300 print:bg-white print:text-black">
        
        {/* Document Header */}
        <div className="border-b-2 border-slate-800 pb-4 flex justify-between items-start">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-amber-500 tracking-wider block uppercase">Especificação de Requisitos</span>
            <h2 className="text-lg font-extrabold text-white">{project.title}</h2>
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
                    <span className="font-bold text-amber-500 font-mono">P{i+1}:</span>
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
                <th className="p-2 border border-slate-850">ID</th>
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
                      <td className="p-2 border border-slate-850 font-mono text-[9px] text-slate-500">{t.id}</td>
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
