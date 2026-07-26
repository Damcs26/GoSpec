import React, { useState } from 'react'
import {
  Plus,
  Folder,
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  Briefcase,
  TrendingUp,
  ChevronRight,
  PlusCircle,
  ArrowRight
} from 'lucide-react'

const formatDateToBR = (dateStr) => {
  if (!dateStr) return 'A definir'
  const parts = dateStr.split('-')
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`
  }
  return dateStr
}

export function ConsolidatedDashboard({ projects, onSelectProject, onCreateProject }) {
  const [showNewModal, setShowNewModal] = useState(false)
  const [newProj, setNewProj] = useState({
    title: '',
    companyName: '',
    projectNumber: '',
    requestingSector: '',
    hourValue: '100',
    allocatedDevs: '3'
  })

  // Pegamos a data atual formatada como AAAA-MM-DD para poder comparar com prazos
  const today = new Date().toISOString().split('T')[0]

  // Métricas acumuladas de todos os projetos ativos
  const totalProjects = projects.length

  // Somando todas as horas estimadas de todas as tarefas usando reduce encadeado (estudei no MDN sobre reduce!)
  const totalHours = projects.reduce((sum, p) => {
    return sum + (p.tasks?.reduce((tSum, t) => tSum + t.hours, 0) || 0)
  }, 0)

  // Calculando o custo acumulado de desenvolvimento com base nas horas e valor por hora
  const totalCost = projects.reduce((sum, p) => {
    const hours = p.tasks?.reduce((tSum, t) => tSum + t.hours, 0) || 0
    return sum + (hours * p.hourValue)
  }, 0)

  // Filtra projetos atrasados: verifica se a data de fim da sprint passou e ainda há tarefas pendentes
  const delayedProjectsCount = projects.filter(p => {
    return p.sprintsConfig?.some(s => {
      const isPast = s.endDate < today
      const hasUnfinishedTasks = p.tasks?.some(t => t.sprint === s.sprintNumber && !t.completed)
      return isPast && hasUnfinishedTasks && s.status !== 'concluida'
    })
  }).length

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!newProj.title.trim() || !newProj.companyName.trim()) return

    // Estruturando o objeto do novo projeto com dados iniciais padrão
    const created = {
      id: 'proj_' + Date.now(),
      title: newProj.title,
      companyName: newProj.companyName,
      projectNumber: newProj.projectNumber || 'P-' + Math.floor(1000 + Math.random() * 9000),
      requestingSector: newProj.requestingSector || 'Geral',
      requestDate: today,
      planningStartDate: today,
      planningEndDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      devStartDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      devEndDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      goLiveDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      hmlPublishDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      hmlTestStartDate: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      hmlSimulationDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      assistedStart: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      assistedDuration: 10,
      assistedEnd: new Date(Date.now() + 32 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      actualDevEndDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      actualHoursSpent: 0,
      bugs: [],
      lessonsLearned: '',
      revisions: [
        { id: 'rev_' + Date.now(), description: 'Emissão inicial', author: 'Usuário', reviewer: 'A definir', date: today }
      ],
      hourValue: parseFloat(newProj.hourValue) || 100,
      allocatedDevs: parseInt(newProj.allocatedDevs) || 3,
      approvers: 'A definir',
      currentScenarioUser: '',
      currentScenarioDevs: '',
      toBeScenario: '',
      businessRules: '',
      questionsAndAnswers: [],
      tasks: [],
      sprintsConfig: [
        { sprintNumber: 1, startDate: today, endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], extended: false, status: 'nao_iniciada' }
      ]
    }

    onCreateProject(created)
    setShowNewModal(false)
    setNewProj({
      title: '',
      companyName: '',
      projectNumber: '',
      requestingSector: '',
      hourValue: '100',
      allocatedDevs: '3'
    })
  }

  return (
    <div className="space-y-6 text-left flex-1 flex flex-col justify-start">
      {/* Upper header */}
      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Folder className="w-5 h-5 text-amber-500" />
            Visão Geral Consolidada
          </h2>
          <p className="text-xs text-slate-400">Monitore o custo, prazos e andamento de todas as especificações de engenharia ativas.</p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/10 active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          Novo Projeto
        </button>
      </div>

      {/* Global KPIs Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 relative overflow-hidden group shadow-lg">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Briefcase className="w-20 h-20 text-white" />
          </div>
          <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider font-mono">Projetos Ativos</span>
          <span className="text-2xl font-extrabold text-white block mt-2 font-mono">{totalProjects}</span>
          <span className="text-[9px] text-slate-400 mt-1 block">Total de escopos cadastrados</span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 relative overflow-hidden group shadow-lg">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Clock className="w-20 h-20 text-white" />
          </div>
          <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider font-mono">Esforço Total</span>
          <span className="text-2xl font-extrabold text-amber-400 block mt-2 font-mono">{totalHours}h</span>
          <span className="text-[9px] text-slate-400 mt-1 block">Horas estimadas acumuladas</span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 relative overflow-hidden group shadow-lg">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <DollarSign className="w-20 h-20 text-white" />
          </div>
          <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider font-mono">Investimento Previsto</span>
          <span className="text-2xl font-extrabold text-emerald-400 block mt-2 font-mono">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalCost)}
          </span>
          <span className="text-[9px] text-slate-400 mt-1 block">Cálculo de Horas × Valor Hora</span>
        </div>

        <div className={`border rounded-2xl p-5 relative overflow-hidden group shadow-lg transition-all ${delayedProjectsCount > 0
            ? 'bg-rose-500/5 border-rose-500/20'
            : 'bg-slate-950 border-slate-800'
          }`}>
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <AlertTriangle className="w-20 h-20 text-white" />
          </div>
          <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider font-mono">Projetos em Atraso</span>
          <span className={`text-2xl font-extrabold block mt-2 font-mono ${delayedProjectsCount > 0 ? 'text-rose-500 animate-pulse' : 'text-slate-300'}`}>
            {delayedProjectsCount}
          </span>
          <span className="text-[9px] text-slate-400 mt-1 block">Projetos com sprints em atraso</span>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Portfólio de Projetos</h3>

        {projects.length === 0 ? (
          <div className="bg-slate-955 border border-slate-850 p-16 rounded-2xl text-center text-slate-500 space-y-4">
            <Folder className="w-12 h-12 stroke-current mx-auto text-slate-700 animate-bounce" />
            <p className="text-sm font-medium">Nenhum projeto cadastrado no sistema.</p>
            <button
              onClick={() => setShowNewModal(true)}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[3px]" />
              Criar Primeiro Projeto
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((p) => {
              // Calculate completion percentage
              const totalTasks = p.tasks?.length || 0
              const completedTasks = p.tasks?.filter(t => t.completed).length || 0
              const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
              const pCost = (p.tasks?.reduce((sum, t) => sum + t.hours, 0) || 0) * p.hourValue

              // Verify delay status
              const hasDelay = p.sprintsConfig?.some(s => {
                const isPast = s.endDate < today
                const hasUnfinishedTasks = p.tasks?.some(t => t.sprint === s.sprintNumber && !t.completed)
                return isPast && hasUnfinishedTasks && s.status !== 'concluida'
              })

              const maxSprint = p.sprintsConfig && p.sprintsConfig.length > 0
                ? Math.max(...p.sprintsConfig.map(s => s.sprintNumber))
                : 1

              return (
                <div
                  key={p.id}
                  onClick={() => onSelectProject(p.id)}
                  className={`bg-slate-950/80 border rounded-2xl p-5 hover:bg-slate-950 transition-all duration-200 cursor-pointer text-left flex flex-col justify-between group gap-4 relative ${hasDelay ? 'border-rose-500/20 hover:border-rose-500/40' : 'border-slate-800 hover:border-slate-700'
                    }`}
                >
                  <div className="space-y-3">
                    {/* Upper row */}
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <span className="text-[9px] font-mono font-bold text-slate-500 block mb-1">
                          {p.projectNumber} · {p.requestingSector}
                        </span>
                        <h4 className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-1 leading-snug">
                          {p.title}
                        </h4>
                        <span className="text-[11px] text-slate-400 mt-1 block">{p.companyName}</span>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                        {hasDelay ? (
                          <span className="px-2 py-0.5 rounded text-[8px] font-extrabold uppercase bg-rose-500/10 text-rose-400 border border-rose-500/20 animate-pulse flex items-center gap-0.5">
                            <AlertTriangle className="w-2.5 h-2.5" />
                            Atraso
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[8px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            No Prazo
                          </span>
                        )}

                        {(() => {
                          let label = 'Concepção'
                          let color = 'bg-slate-900 border-slate-800 text-slate-500'
                          if (progress > 0 && progress < 100) {
                            label = 'Dev'
                            color = 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                          } else if (progress === 100 && today < p.goLiveDate) {
                            label = 'Homologação (HML)'
                            color = 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                          } else if (today >= p.goLiveDate && today <= (p.assistedEnd || today)) {
                            label = 'Op. Assistida'
                            color = 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          } else if (today > (p.assistedEnd || today)) {
                            label = 'Concluído'
                            color = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }
                          return (
                            <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase border ${color}`}>
                              {label}
                            </span>
                          )
                        })()}
                      </div>
                    </div>

                    {/* Cost and Sprint metrics */}
                    <div className="grid grid-cols-3 gap-2 border-t border-slate-900 pt-3 text-[10px]">
                      <div>
                        <span className="text-slate-500 block font-mono uppercase tracking-wide text-[8px]">Horas Totais</span>
                        <span className="text-xs font-bold text-slate-200">
                          {p.tasks?.reduce((sum, t) => sum + t.hours, 0) || 0}h
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block font-mono uppercase tracking-wide text-[8px]">Custo Total</span>
                        <span className="text-xs font-bold text-emerald-400">
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(pCost)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block font-mono uppercase tracking-wide text-[8px]">Prazo Sprint</span>
                        <span className="text-xs font-bold text-slate-200">Sprint {maxSprint}</span>
                      </div>
                    </div>

                    {/* Dynamic Dates Timeline depending on Phase */}
                    {(() => {
                      let phase = 'concepcao'
                      if (progress > 0 && progress < 100) phase = 'dev'
                      else if (progress === 100 && today < p.goLiveDate) phase = 'hml'
                      else if (today >= p.goLiveDate && today <= (p.assistedEnd || today)) phase = 'assistida'
                      else if (today > (p.assistedEnd || today)) phase = 'concluido'

                      return (
                        <div className="text-[9px] font-mono text-slate-500 bg-slate-900/35 border border-slate-900 p-2.5 rounded-xl flex justify-between gap-2 mt-1">
                          {phase === 'concepcao' || phase === 'dev' ? (
                            <>
                              <span>🏁 Dev Fim: <b className="text-slate-300">{formatDateToBR(p.devEndDate)}</b></span>
                              <span>🚀 Go Live: <b className="text-amber-400">{formatDateToBR(p.goLiveDate)}</b></span>
                            </>
                          ) : phase === 'hml' ? (
                            <>
                              <span>🧪 Testes HML: <b className="text-purple-400">{formatDateToBR(p.hmlTestStartDate)}</b></span>
                              <span>🎭 Simulação: <b className="text-slate-300">{formatDateToBR(p.hmlSimulationDate)}</b></span>
                            </>
                          ) : (
                            <>
                              <span>🛡️ Op. Assistida: <b className="text-amber-400">{formatDateToBR(p.assistedStart)}</b></span>
                              <span>🏁 Fim: <b className="text-slate-300">{formatDateToBR(p.assistedEnd)}</b></span>
                            </>
                          )}
                        </div>
                      )
                    })()}
                  </div>

                  {/* Progress indicator */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500">Progresso Físico:</span>
                      <span className={`font-mono font-bold ${progress === 100 ? 'text-emerald-400' : 'text-slate-300'}`}>
                        {progress}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${progress === 100 ? 'bg-emerald-500' : hasDelay ? 'bg-rose-500' : 'bg-amber-500'
                          }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Hover indicator link */}
                  <div className="flex justify-end items-center text-[10px] text-amber-500 font-bold opacity-0 group-hover:opacity-100 transition-opacity mt-1">
                    <span>Acessar Detalhes</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* New Project Modal Overlay */}
      {showNewModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-white">Criar Novo Projeto</h3>
                <p className="text-xs text-slate-500 mt-0.5">Cadastre os dados de cabeçalho iniciais do projeto.</p>
              </div>
              <button
                onClick={() => setShowNewModal(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Título do Projeto *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Módulo de Relatórios Consolidados"
                  value={newProj.title}
                  onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Nome da Empresa / Cliente *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Construtora Alfa S.A."
                  value={newProj.companyName}
                  onChange={(e) => setNewProj({ ...newProj, companyName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Setor Solicitante</label>
                  <input
                    type="text"
                    placeholder="Ex: Engenharia"
                    value={newProj.requestingSector}
                    onChange={(e) => setNewProj({ ...newProj, requestingSector: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Valor da Hora (BRL)</label>
                  <input
                    type="number"
                    value={newProj.hourValue}
                    onChange={(e) => setNewProj({ ...newProj, hourValue: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Número do Projeto (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Ex: P-2026-0045"
                    value={newProj.projectNumber}
                    onChange={(e) => setNewProj({ ...newProj, projectNumber: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Devs Alocados *</label>
                  <select
                    value={newProj.allocatedDevs}
                    onChange={(e) => setNewProj({ ...newProj, allocatedDevs: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-250 focus:outline-none focus:border-amber-500 font-bold"
                  >
                    <option value="1">1 Dev (50h/sprint)</option>
                    <option value="2">2 Devs (100h/sprint)</option>
                    <option value="3">3 Devs (150h/sprint)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 py-2.5 rounded-xl font-bold transition-all active:scale-95"
              >
                Cadastrar Projeto
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
