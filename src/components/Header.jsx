import React, { useState, useEffect } from 'react'
import { Folder, ArrowLeft, Layers, ShieldAlert, FileText, Settings, Activity, TrendingUp } from 'lucide-react'

export function Header({ 
  currentTab, 
  onTabChange, 
  projects = [], 
  activeProjectId, 
  onSelectProject 
}) {
  // Controla se o modal de configurações da chave de API do Gemini está visível
  const [showSettings, setShowSettings] = useState(false)
  const [apiKey, setApiKey] = useState(localStorage.getItem('golive_gemini_api_key') || '')
  
  // Controla o fator de escala de fonte (acessibilidade para telas maiores)
  const [fontScale, setFontScale] = useState(() => {
    const saved = localStorage.getItem('golive_font_scale')
    return saved ? parseFloat(saved) : 1.1 // se não tiver salvo, define o padrão em 1.1 (110%)
  })

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', fontScale.toString())
    localStorage.setItem('golive_font_scale', fontScale.toString())
  }, [fontScale])

  const activeProject = projects.find(p => p.id === activeProjectId)

  const getTabStatus = (tabId) => {
    if (!activeProject) return 'empty'
    
    switch (tabId) {
      case 'dashboard': {
        const p = activeProject
        const fields = [p.description, p.leader, p.health, p.hourValue]
        const filledCount = fields.filter(f => f !== undefined && f !== null && String(f).trim() !== '').length
        
        const hasTasks = p.tasks && p.tasks.length > 0
        const hasSprints = p.sprints && p.sprints.length > 0
        
        const totalChecks = fields.length + 2
        const actualFilled = filledCount + (hasTasks ? 1 : 0) + (hasSprints ? 1 : 0)
        
        if (actualFilled === 0) return 'empty'
        if (actualFilled === totalChecks) return 'complete'
        return 'partial'
      }
      case 'wizard': {
        const p = activeProject
        const hasPersonas = p.personas && p.personas.length > 0
        const hasRules = p.businessRules && p.businessRules.length > 0
        const hasStories = p.userStories && p.userStories.length > 0
        
        const count = (hasPersonas ? 1 : 0) + (hasRules ? 1 : 0) + (hasStories ? 1 : 0)
        
        if (count === 0) return 'empty'
        if (count === 3) return 'complete'
        return 'partial'
      }
      case 'document': {
        const p = activeProject
        const hasPersonas = p.personas && p.personas.length > 0
        const hasRules = p.businessRules && p.businessRules.length > 0
        const hasStories = p.userStories && p.userStories.length > 0
        
        const count = (hasPersonas ? 1 : 0) + (hasRules ? 1 : 0) + (hasStories ? 1 : 0)
        
        if (count === 0) return 'empty'
        if (count === 3) return 'complete'
        return 'partial'
      }
      case 'management': {
        const p = activeProject
        const fields = [
          p.roiHoursSpentBefore,
          p.roiOperatorHourRate,
          p.roiHoursSpentAfter,
          p.roiCostError,
          p.roiErrorRateBefore,
          p.roiErrorRateAfter,
          p.actualDevEndDate,
          p.actualHoursSpent,
          p.lessonsLearned
        ]
        const filledCount = fields.filter(f => f !== undefined && f !== null && String(f).trim() !== '').length
        
        if (filledCount === 0) return 'empty'
        if (filledCount === fields.length) return 'complete'
        return 'partial'
      }
      case 'assisted': {
        const p = activeProject
        const fields = [
          p.hmlPublishDate,
          p.hmlTestStartDate,
          p.hmlSimulationDate,
          p.prdGoLiveDate,
          p.prdAssistedStartDate,
          p.prdAssistedEndDate
        ]
        const filledCount = fields.filter(f => f !== undefined && f !== null && String(f).trim() !== '').length
        const hasBugs = p.bugs && p.bugs.length > 0
        
        const totalChecks = fields.length + 1
        const actualFilled = filledCount + (hasBugs ? 1 : 0)
        
        if (actualFilled === 0) return 'empty'
        if (actualFilled === totalChecks) return 'complete'
        return 'partial'
      }
      default:
        return 'empty'
    }
  }

  const renderStatusDot = (status) => {
    if (status === 'complete') {
      return <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" title="100% Preenchido" />
    }
    if (status === 'partial') {
      return <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" title="Incompleto / Pendente" />
    }
    return <span className="w-1.5 h-1.5 rounded-full bg-slate-700 inline-block" title="Vazio / Não Preenchido" />
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard & Sprints', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'wizard', label: 'Especificar Requisitos', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
    { id: 'document', label: 'Plano de Engenharia (Documento)', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'management', label: 'Custos & Viabilidade', icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { id: 'assisted', label: 'Operação Assistida & HML', icon: <Activity className="w-3.5 h-3.5" /> }
  ]

  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-40 px-6 py-4 text-left">
      <div className="max-w-[1600px] w-full mx-auto flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        
        {/* Left branding area */}
        <div className="flex items-center gap-3">
          {activeProjectId && (
            <button
              onClick={() => onSelectProject(null)}
              className="p-2 bg-slate-950 border border-slate-850 hover:border-slate-700 text-slate-400 hover:text-white rounded-xl transition-all active:scale-95 flex items-center justify-center"
              title="Voltar para a Visão Consolidada"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[9px] font-bold rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider font-mono">
                Go Spec Board
              </span>
              <span className="text-slate-500 text-[10px]">v3.0</span>
            </div>
            
            <h1 className="text-lg font-extrabold mt-0.5 bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent flex items-center gap-1.5">
              {!activeProject ? (
                <>
                  <Folder className="w-5 h-5 text-amber-500" />
                  Gestão Multiprojeto e Engenharia Técnica
                </>
              ) : (
                activeProject.title
              )}
            </h1>
          </div>
        </div>

        {/* Navigation control options */}
        <div className="flex flex-wrap items-center gap-3 self-stretch lg:self-auto w-full lg:w-auto">
          {/* Project switcher dropdown */}
          {projects.length > 0 && (
            <select
              value={activeProjectId || ''}
              onChange={(e) => onSelectProject(e.target.value || null)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 font-bold focus:outline-none focus:border-amber-500 h-10 w-full sm:w-auto"
            >
              <option value="">📁 Visão Geral Consolidada</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>
                  📄 {p.title}
                </option>
              ))}
            </select>
          )}

          {/* Project-specific tab selection */}
          {activeProjectId && (
            <div className="flex p-1 bg-slate-950 rounded-xl border border-slate-800 gap-1 w-full sm:w-auto overflow-x-auto">
              {tabs.map((tab) => {
                const isActive = currentTab === tab.id
                const status = getTabStatus(tab.id)
                let tabClass = ''

                if (isActive) {
                  if (status === 'complete') {
                    tabClass = 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/10 border border-emerald-400/20'
                  } else if (status === 'partial') {
                    tabClass = 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10 border border-amber-400/20'
                  } else {
                    tabClass = 'bg-slate-800 text-white shadow-md border border-slate-700/50'
                  }
                } else {
                  if (status === 'complete') {
                    tabClass = 'border border-emerald-500/20 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/5 bg-slate-900/20'
                  } else if (status === 'partial') {
                    tabClass = 'border border-amber-500/20 text-amber-400 hover:text-amber-300 hover:bg-amber-500/5 bg-slate-900/20'
                  } else {
                    tabClass = 'border border-transparent text-slate-400 hover:text-slate-200'
                  }
                }
                return (
                  <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={`px-3 py-2 text-xs font-bold rounded-lg transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap ${tabClass}`}
                  >
                    {tab.icon}
                    {tab.label}
                    {renderStatusDot(status)}
                  </button>
                )
              })}
            </div>
          )}

          {/* Font scale dynamic controller */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl px-2 h-10 gap-1" title="Ajustar tamanho da fonte do sistema">
            <button
              onClick={() => setFontScale(prev => Math.max(0.85, parseFloat((prev - 0.05).toFixed(2))))}
              className="w-7 h-7 bg-slate-900 border border-slate-850 hover:border-slate-700 text-slate-400 hover:text-white rounded-lg active:scale-95 transition-all font-extrabold flex items-center justify-center text-xs"
              title="Diminuir Fonte"
            >
              A-
            </button>
            <span className="text-[10px] text-slate-400 font-bold px-1 select-none font-mono min-w-[36px] text-center">
              {Math.round(fontScale * 100)}%
            </span>
            <button
              onClick={() => setFontScale(prev => Math.min(1.4, parseFloat((prev + 0.05).toFixed(2))))}
              className="w-7 h-7 bg-slate-900 border border-slate-850 hover:border-slate-700 text-slate-400 hover:text-white rounded-lg active:scale-95 transition-all font-extrabold flex items-center justify-center text-xs"
              title="Aumentar Fonte"
            >
              A+
            </button>
          </div>

          {/* Settings button */}
          <button
            onClick={() => setShowSettings(true)}
            className="p-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded-xl transition-all active:scale-95 flex items-center justify-center h-10 w-10 sm:self-auto self-end"
            title="Configurações da API Key"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Modal de configurações de IA (Gemini API Key) */}
      {showSettings && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-white">Configurações de IA</h3>
                <p className="text-xs text-slate-500 mt-0.5">Chave API pessoal do Google Gemini</p>
              </div>
              <button 
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <p className="text-slate-400 leading-relaxed">
                Esta chave de API é salva <b>somente no seu navegador</b> (localStorage) e é enviada diretamente para o Google. Nenhum dado é armazenado em servidores externos.
              </p>
              
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Gemini API Key</label>
                <input
                  type="password"
                  placeholder="Insira sua AIzaSy..."
                  value={apiKey}
                  onChange={(e) => {
                    const val = e.target.value
                    setApiKey(val)
                    if (val) {
                      localStorage.setItem('golive_gemini_api_key', val)
                      window.dispatchEvent(new Event('storage'))
                    } else {
                      localStorage.removeItem('golive_gemini_api_key')
                      window.dispatchEvent(new Event('storage'))
                    }
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl text-slate-400 leading-relaxed text-[11px]">
                💡 <b>Obtenha uma chave grátis:</b> Você pode criar uma chave API do Gemini gratuita em 1 clique acessando o <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-amber-400 font-bold hover:underline">Google AI Studio</a>.
              </div>

              <button
                onClick={() => setShowSettings(false)}
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 py-2.5 rounded-xl font-bold transition-all active:scale-95"
              >
                Salvar e Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
