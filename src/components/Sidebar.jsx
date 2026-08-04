import React, { useState, useEffect } from 'react'
import { Folder, ChevronRight, ChevronDown, Layers, PlayCircle, Calendar, CheckCircle2 } from 'lucide-react'

export function Sidebar({ projects = [], activeProjectId, onSelectProject }) {
  const today = new Date().toISOString().split('T')[0]

  // Grouping projects by lifecycle dates
  const emPlanejamento = projects.filter(p => {
    if (p.status === 'encerrado') return false
    if (!p.planningStartDate) return true
    const planStarted = p.planningStartDate <= today
    const devStarted = p.devStartDate && p.devStartDate <= today
    return planStarted && !devStarted
  })

  const emDesenvolvimento = projects.filter(p => {
    if (p.status === 'encerrado') return false
    const devStarted = p.devStartDate && p.devStartDate <= today
    const ended = p.assistedEnd && p.assistedEnd <= today
    return devStarted && !ended
  })

  const encerrados = projects.filter(p => {
    if (p.status === 'encerrado') return true
    const ended = p.assistedEnd && p.assistedEnd <= today
    return ended
  })

  // Collapsible state (collapsed by default)
  const [expanded, setExpanded] = useState({
    planejamento: false,
    desenvolvimento: false,
    encerrados: false
  })

  // Auto-expand section containing the active project
  useEffect(() => {
    if (activeProjectId) {
      const isPlanejamento = emPlanejamento.some(p => p.id === activeProjectId)
      const isDesenvolvimento = emDesenvolvimento.some(p => p.id === activeProjectId)
      const isEncerrado = encerrados.some(p => p.id === activeProjectId)

      setExpanded(prev => ({
        ...prev,
        planejamento: isPlanejamento ? true : prev.planejamento,
        desenvolvimento: isDesenvolvimento ? true : prev.desenvolvimento,
        encerrados: isEncerrado ? true : prev.encerrados
      }))
    }
  }, [activeProjectId, projects])

  const toggleSection = (sectionKey) => {
    setExpanded(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }))
  }

  const renderProjectList = (sectionKey, title, list, icon, activeId) => {
    const isExpanded = expanded[sectionKey]

    return (
      <div className="space-y-2">
        <button
          onClick={() => toggleSection(sectionKey)}
          className="w-full flex justify-between items-center px-3 border-b border-slate-900 pb-1.5 hover:text-white transition-colors"
        >
          <div className="flex items-center gap-1.5">
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            )}
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
              {title}
            </h4>
          </div>
          <span className="bg-slate-900 border border-slate-800 text-slate-400 text-[9px] font-bold px-1.5 py-0.25 rounded-md font-mono">
            {list.length}
          </span>
        </button>

        {isExpanded && (
          <>
            {list.length === 0 ? (
              <p className="text-[11px] text-slate-600 px-3 py-1 italic">Nenhum projeto cadastrado</p>
            ) : (
              <ul className="space-y-0.5 transition-all">
                {list.map(p => {
                  const isActive = p.id === activeId
                  return (
                    <li key={p.id}>
                      <button
                        onClick={() => onSelectProject(p.id)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center justify-between group ${
                          isActive
                            ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10 font-bold'
                            : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate pr-2">
                          {icon}
                          <span className="truncate">{p.title}</span>
                        </div>
                        <ChevronRight className={`w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity ${
                          isActive ? 'text-slate-950' : 'text-slate-500'
                        }`} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </>
        )}
      </div>
    )
  }

  return (
    <aside className="w-[260px] bg-slate-950 border-r border-slate-900 flex flex-col justify-between flex-shrink-0 text-left h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        
        {/* Navigation - Visão Geral Master */}
        <div className="space-y-1">
          <button
            onClick={() => onSelectProject(null)}
            className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 border ${
              !activeProjectId
                ? 'bg-amber-500 border-amber-400/20 text-slate-950 shadow-md shadow-amber-500/10'
                : 'bg-slate-900/20 border-transparent text-slate-350 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <Layers className="w-4 h-4" />
            Visão Geral Master
          </button>
        </div>

        {/* Categorized Lists */}
        {renderProjectList(
          "planejamento",
          "Projetos em Andamento", 
          emPlanejamento, 
          <Calendar className="w-3.5 h-3.5 text-purple-400 shrink-0" />, 
          activeProjectId
        )}
        {renderProjectList(
          "desenvolvimento",
          "Projetos Iniciados", 
          emDesenvolvimento, 
          <PlayCircle className="w-3.5 h-3.5 text-blue-400 shrink-0" />, 
          activeProjectId
        )}
        {renderProjectList(
          "encerrados",
          "Projetos Encerrados", 
          encerrados, 
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />, 
          activeProjectId
        )}

      </div>
      
      {/* Branding / Footer info inside Sidebar */}
      <div className="p-4 border-t border-slate-900 bg-slate-950/80">
        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
          <span>WORKSPACE</span>
          <span className="font-bold text-amber-500">GoSpec Board</span>
        </div>
      </div>
    </aside>
  )
}
