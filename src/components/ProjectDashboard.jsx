import React from 'react'
import { 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  TrendingUp, 
  Layers,
  Database,
  Monitor,
  Cpu
} from 'lucide-react'

const formatDateToBR = (dateStr) => {
  if (!dateStr) return 'A definir'
  const parts = dateStr.split('-')
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`
  }
  return dateStr
}

export function ProjectDashboard({ project, onSaveProject }) {
  const today = new Date().toISOString().split('T')[0]

  // Cálculo das estatísticas do projeto ativo (tarefas totais, concluídas e barra de progresso)
  const tasks = project.tasks || []
  const totalTasks = tasks.length
  const completedTasks = tasks.filter(t => t.completed).length
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const totalHours = tasks.reduce((sum, t) => sum + t.hours, 0)
  const completedHours = tasks.filter(t => t.completed).reduce((sum, t) => sum + t.hours, 0)

  // Datas padrão de fallback caso o usuário não tenha definido o cronograma macro
  const getMacroDates = () => {
    const planStart = project.planningStartDate || project.requestDate || today
    const planEnd = project.planningEndDate || new Date(new Date(planStart).getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const devStart = project.devStartDate || new Date(new Date(planEnd).getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const defaultDevDuration = (project.sprintsConfig?.length || 2) * 14 * 24 * 60 * 60 * 1000
    const devEnd = project.devEndDate || new Date(new Date(devStart).getTime() + defaultDevDuration).toISOString().split('T')[0]
    return { planStart, planEnd, devStart, devEnd }
  }

  const { planStart, planEnd, devStart, devEnd } = getMacroDates()

  const getPhaseStatus = (start, end) => {
    if (today < start) return { label: 'Não Iniciado', color: 'bg-slate-800 text-slate-400 border-slate-700' }
    if (today > end) return { label: 'Concluído', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' }
    return { label: 'Em Andamento', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse' }
  }

  const planStatus = getPhaseStatus(planStart, planEnd)
  const devStatus = getPhaseStatus(devStart, devEnd)

  const sprints = project.sprintsConfig || []

  const handleSprintStatusChange = (sprintNumber, newStatus) => {
    const updatedSprints = sprints.map(s => 
      s.sprintNumber === sprintNumber ? { ...s, status: newStatus } : s
    )
    if (onSaveProject) {
      onSaveProject({
        ...project,
        sprintsConfig: updatedSprints
      })
    }
  }

  // Agrupamento de tarefas por categoria técnica para exibir no painel lateral (uso do Lucide Icons)
  const categoryStats = {
    architecture: { label: 'Arq / Infra', count: 0, completed: 0, icon: <Layers className="w-4 h-4 text-indigo-400" /> },
    db: { label: 'Banco / DB', count: 0, completed: 0, icon: <Database className="w-4 h-4 text-amber-400" /> },
    frontend: { label: 'Front-end', count: 0, completed: 0, icon: <Monitor className="w-4 h-4 text-sky-400" /> },
    backend: { label: 'Back-end', count: 0, completed: 0, icon: <Cpu className="w-4 h-4 text-rose-400" /> }
  }

  tasks.forEach(t => {
    if (categoryStats[t.category]) {
      categoryStats[t.category].count += 1
      if (t.completed) {
        categoryStats[t.category].completed += 1
      }
    }
  })

  const devsCount = project.allocatedDevs || 3
  const sprintCapacity = devsCount * 50

  const sprintData = sprints.map(sprint => {
    const sprintTasks = tasks.filter(t => t.sprint === sprint.sprintNumber)
    const sTotalTasks = sprintTasks.length
    const sCompletedTasks = sprintTasks.filter(t => t.completed).length
    const sTotalHours = sprintTasks.reduce((sum, t) => sum + t.hours, 0)
    const sCompletedHours = sprintTasks.filter(t => t.completed).reduce((sum, t) => sum + t.hours, 0)

    const isPast = sprint.endDate < today
    const hasUnfinished = sprintTasks.some(t => !t.completed)
    const isDelayed = sprint.status !== 'concluida' && isPast && hasUnfinished
    const isOverloaded = sTotalHours > sprintCapacity

    return {
      ...sprint,
      totalTasks: sTotalTasks,
      completedTasks: sCompletedTasks,
      totalHours: sTotalHours,
      completedHours: sCompletedHours,
      isDelayed,
      isOverloaded,
      isCurrent: today >= sprint.startDate && today <= sprint.endDate
    }
  })

  const delayedSprints = sprintData.filter(s => s.isDelayed)

  return (
    <div className="space-y-6 text-left flex-1 flex flex-col justify-start">
      {/* Delayed alert banner */}
      {delayedSprints.length > 0 && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex gap-3 text-left animate-pulse">
          <AlertTriangle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider">Atenção: Sprints em Atraso Detectadas!</h4>
            <div className="text-[11px] text-rose-300/80 mt-1 space-y-1">
              {delayedSprints.map(s => (
                <p key={s.sprintNumber}>
                  · A **Sprint {s.sprintNumber}** expirou em **{formatDateToBR(s.endDate)}** e ainda contém **{s.totalTasks - s.completedTasks}** tarefas pendentes de conclusão.
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl text-left">
          <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider font-mono">Progresso Físico</span>
          <span className="text-xl font-extrabold text-white font-mono mt-1.5 block">{progress}%</span>
          <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden mt-2">
            <div className="h-full bg-amber-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl text-left">
          <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider font-mono">Horas Concluídas</span>
          <span className="text-xl font-extrabold text-emerald-400 font-mono mt-1.5 block">{completedHours}h / {totalHours}h</span>
          <span className="text-[9px] text-slate-400 mt-1 block">Esforço físico realizado</span>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl text-left">
          <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider font-mono">Backlog Kanban</span>
          <span className="text-xl font-extrabold text-slate-200 font-mono mt-1.5 block">{completedTasks} / {totalTasks}</span>
          <span className="text-[9px] text-slate-400 mt-1 block">Tarefas concluídas</span>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl text-left">
          <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider font-mono">Equipe & Capacidade</span>
          <span className="text-xl font-extrabold text-amber-500 font-mono mt-1.5 block">
            {devsCount} Devs ({sprintCapacity}h)
          </span>
          <span className="text-[9px] text-slate-400 mt-1 block">Capacidade total da Sprint</span>
        </div>
      </div>

      {/* Visual Macro Timeline Section */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex justify-between items-center flex-wrap gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-amber-400" />
            Cronograma Macro do Projeto
          </h3>
          <span className="text-[10px] text-slate-500 font-mono">
            Hoje: <b className="text-white">{formatDateToBR(today)}</b>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Planejamento Phase */}
          <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl flex flex-col justify-between gap-3">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Fase 1: Planejamento</span>
                <span className="text-xs font-semibold text-slate-300 font-mono mt-1 block">
                  {formatDateToBR(planStart)} a {formatDateToBR(planEnd)}
                </span>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${planStatus.color}`}>
                {planStatus.label}
              </span>
            </div>
            
            {/* Simple progress visual for Planning */}
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-900">
              <div 
                className={`h-full transition-all duration-500 ${
                  today > planEnd ? 'bg-emerald-500' : today >= planStart ? 'bg-amber-500' : 'bg-slate-800'
                }`}
                style={{
                  width: today > planEnd 
                    ? '100%' 
                    : today >= planStart 
                      ? `${Math.round(((new Date(today) - new Date(planStart)) / (new Date(planEnd) - new Date(planStart))) * 100)}%` 
                      : '0%'
                }}
              />
            </div>
          </div>

          {/* Desenvolvimento Phase */}
          <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl flex flex-col justify-between gap-3">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Fase 2: Desenvolvimento</span>
                <span className="text-xs font-semibold text-slate-300 font-mono mt-1 block">
                  {formatDateToBR(devStart)} a {formatDateToBR(devEnd)}
                </span>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${devStatus.color}`}>
                {devStatus.label}
              </span>
            </div>

            {/* Simple progress visual for Development */}
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-900">
              <div 
                className={`h-full transition-all duration-500 ${
                  today > devEnd ? 'bg-emerald-500' : today >= devStart ? 'bg-amber-500' : 'bg-slate-800'
                }`}
                style={{
                  width: today > devEnd 
                    ? '100%' 
                    : today >= devStart 
                      ? `${Math.min(100, Math.max(0, Math.round(((new Date(today) - new Date(devStart)) / (new Date(devEnd) - new Date(devStart))) * 100)))}%` 
                      : '0%'
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main visual sprint chart + stats layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Sprint Timeline Visual Chart (lg:col-span-8) */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              Andamento por Sprint
            </h3>

            {/* Sprints columns chart */}
            <div className="space-y-5 py-2">
              {sprintData.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-12">Nenhuma sprint configurada no momento.</p>
              ) : (
                sprintData.map(s => {
                  const sprintProgress = s.totalHours > 0 ? Math.round((s.completedHours / s.totalHours) * 100) : 0
                  
                  let barColor = 'bg-amber-500'
                  let borderColor = 'border-slate-850'
                  let bgColor = 'bg-slate-900/40'

                  if (s.isDelayed) {
                    barColor = 'bg-rose-500'
                    borderColor = 'border-rose-500/20'
                    bgColor = 'bg-rose-500/5'
                  } else if (s.status === 'concluida' || (sprintProgress === 100 && s.totalHours > 0)) {
                    barColor = 'bg-emerald-500'
                    borderColor = 'border-emerald-500/20'
                    bgColor = 'bg-emerald-500/5'
                  } else if (s.status === 'em_andamento') {
                    borderColor = 'border-amber-500/20'
                    bgColor = 'bg-amber-500/5'
                  }

                  return (
                    <div 
                      key={s.sprintNumber} 
                      className={`p-4 rounded-xl border flex flex-col gap-2.5 transition-all ${borderColor} ${bgColor}`}
                    >
                      <div className="flex justify-between items-center flex-wrap gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${s.status === 'concluida' ? 'bg-emerald-500' : s.isDelayed ? 'bg-rose-500 animate-ping' : s.status === 'em_andamento' ? 'bg-amber-400 animate-pulse' : 'bg-slate-500'}`} />
                          <span className="font-bold text-white">Sprint {s.sprintNumber}</span>
                          <span className="text-[10px] text-slate-500">({s.startDate} a {s.endDate})</span>
                        </div>

                        <div className="flex items-center gap-2">
                          {s.isOverloaded && (
                            <span className="px-1.5 py-0.2 rounded text-[8px] font-extrabold uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse">
                              Sobrecarga
                            </span>
                          )}
                          {s.isDelayed && (
                            <span className="px-1.5 py-0.2 rounded text-[8px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                              Atrasada
                            </span>
                          )}
                          {s.isCurrent && !s.isDelayed && s.status !== 'concluida' && (
                            <span className="px-1.5 py-0.2 rounded text-[8px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                              Atual
                            </span>
                          )}

                          {/* Interactive status selector */}
                          <select
                            value={s.status || 'nao_iniciada'}
                            onChange={(e) => handleSprintStatusChange(s.sprintNumber, e.target.value)}
                            className="bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-[10px] text-slate-300 font-semibold focus:outline-none focus:border-amber-500 cursor-pointer"
                          >
                            <option value="nao_iniciada">⚪ Não Iniciada</option>
                            <option value="em_andamento">🟡 Em Andamento</option>
                            <option value="concluida">🟢 Concluída</option>
                          </select>

                          <span className="text-slate-400 font-mono font-semibold">
                            {s.completedHours}h / {s.totalHours}h ({sprintProgress}%)
                          </span>
                        </div>
                      </div>

                      {/* Progress bar container */}
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                        <div 
                          className={`h-full ${barColor} transition-all duration-500`}
                          style={{ width: `${sprintProgress}%` }}
                        />
                      </div>

                      <div className="flex justify-between items-center text-[9px] text-slate-500">
                        <span>Tarefas: {s.completedTasks} concluídas de {s.totalTasks} | Limite: {sprintCapacity}h ({devsCount} devs)</span>
                        {s.isDelayed && <span className="text-rose-400 font-bold">Fim do prazo expirou</span>}
                        {s.isOverloaded && <span className="text-amber-500 font-semibold font-mono">Excedeu limite (+{s.totalHours - sprintCapacity}h)</span>}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

        {/* Categorized Backlog Health (lg:col-span-4) */}
        <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-400" />
              Frentes de Engenharia
            </h3>

            <div className="space-y-3 pt-1">
              {Object.entries(categoryStats).map(([key, stat]) => {
                const perc = stat.count > 0 ? Math.round((stat.completed / stat.count) * 100) : 0
                return (
                  <div key={key} className="bg-slate-900/30 border border-slate-850 p-3 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        {stat.icon}
                        <span className="font-bold text-white">{stat.label}</span>
                      </div>
                      <span className="text-slate-400 font-mono font-semibold">{stat.completed} / {stat.count} ({perc}%)</span>
                    </div>
                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-900/60">
                      <div 
                        className={`h-full bg-amber-500`}
                        style={{ width: `${perc}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
