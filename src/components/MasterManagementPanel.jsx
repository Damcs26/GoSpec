import React, { useState, useRef, useEffect } from 'react'
import { 
  Folder, Plus, Briefcase, Clock, DollarSign, AlertTriangle, 
  Search, Filter, Save, FileText, CheckCircle2, ListFilter, Sparkles, TrendingUp
} from 'lucide-react'
import { Workbook } from '@fortune-sheet/react'
import '@fortune-sheet/react/dist/index.css'
import * as XLSX from 'xlsx'

// Helper function to format dates to Brazilian style
const formatDateToBR = (dateStr) => {
  if (!dateStr) return 'A definir'
  const parts = dateStr.split('-')
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`
  }
  return dateStr
}

// Convert all projects' bugs to FortuneSheet celldata
const convertAllBugsToSheetData = (projects) => {
  const celldata = []
  
  const headers = [
    "Projeto",
    "Tipo (Bug/Melhoria)",
    "Ambiente",
    "Tela / Componente",
    "Relator",
    "Título do Bug",
    "Descrição da Falha",
    "Farol (Severidade)",
    "Status",
    "Pub?",
    "Observações"
  ]

  // Add headers (Row 0)
  headers.forEach((h, colIndex) => {
    celldata.push({
      r: 0,
      c: colIndex,
      v: {
        v: h,
        m: h,
        bl: 1, // bold
        ht: 1, // center
        bg: '#1e293b', // slate-800
        fc: '#f8fafc'  // slate-50
      }
    })
  })

  let rowIndex = 1
  projects.forEach(project => {
    const bugs = project.bugs || []
    bugs.forEach(bug => {
      const fields = [
        project.title,
        bug.type || 'Bug',
        bug.environment || 'HML',
        bug.screen || '',
        bug.reporter || '',
        bug.title || '',
        bug.description || '',
        bug.severity || '!',
        bug.status || 'Não Iniciado',
        bug.published || 'NÃO',
        bug.observation || ''
      ]

      fields.forEach((val, colIndex) => {
        celldata.push({
          r: rowIndex,
          c: colIndex,
          v: {
            v: val,
            m: String(val)
          }
        })
      })

      // Hidden columns to store project ID and bug ID
      // Project ID at col 11
      celldata.push({
        r: rowIndex,
        c: 11,
        v: { v: project.id, m: project.id }
      })
      // Bug ID at col 12
      celldata.push({
        r: rowIndex,
        c: 12,
        v: { v: bug.id, m: bug.id }
      })

      rowIndex++
    })
  })

  const sheet = {
    name: 'Todos os Bugs',
    id: 'master_bugs',
    status: 1,
    order: 0,
    row: Math.max(100, rowIndex + 20),
    column: 15,
    celldata: celldata,
    config: {
      columnlen: {
        0: 150, // Projeto
        1: 120, // Tipo
        2: 90,  // Ambiente
        3: 130, // Tela
        4: 110, // Relator
        5: 160, // Título
        6: 220, // Descrição
        7: 100, // Severidade
        8: 110, // Status
        9: 80,  // Pub?
        10: 180, // Observações
        11: 0,  // Project ID (Hidden)
        12: 0   // Bug ID (Hidden)
      }
    }
  }

  return [sheet]
}

// Convert FortuneSheet data back to project bugs map
const convertSheetDataToAllProjectsBugs = (sheetData, projects) => {
  if (!sheetData || sheetData.length === 0) return projects
  
  const sheet = sheetData[0]
  if (!sheet || !sheet.data) return projects

  const data = sheet.data // 2D array
  
  // Initialize map for bugs
  const projectBugsMap = {}
  projects.forEach(p => {
    projectBugsMap[p.id] = []
  })

  for (let r = 1; r < data.length; r++) {
    const row = data[r]
    if (!row) continue

    const getVal = (colIndex) => {
      const cell = row[colIndex]
      if (!cell) return ''
      if (typeof cell === 'object') {
        return cell.v !== undefined ? String(cell.v).trim() : ''
      }
      return String(cell).trim()
    }

    const projectTitle = getVal(0)
    const type = getVal(1) || 'Bug'
    const environment = getVal(2) || 'HML'
    const screen = getVal(3)
    const reporter = getVal(4)
    const title = getVal(5)
    const description = getVal(6)
    const severity = getVal(7) || '!'
    const status = getVal(8) || 'Não Iniciado'
    const published = getVal(9) || 'NÃO'
    const observation = getVal(10)

    const projectId = getVal(11)
    const bugId = getVal(12)

    // Skip empty rows
    if (!projectTitle && !screen && !title && !description) {
      continue
    }

    // Resolve project ID by title if missing
    let resolvedProjectId = projectId
    if (!resolvedProjectId) {
      const matchProj = projects.find(p => p.title.toLowerCase() === projectTitle.toLowerCase())
      if (matchProj) {
        resolvedProjectId = matchProj.id
      }
    }

    if (!resolvedProjectId) continue

    // Initialize list if project ID is new
    if (!projectBugsMap[resolvedProjectId]) {
      projectBugsMap[resolvedProjectId] = []
    }

    const finalBugId = bugId || ('bug_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5) + '_' + r)
    
    projectBugsMap[resolvedProjectId].push({
      id: finalBugId,
      type,
      environment: environment.toUpperCase(),
      screen,
      reporter,
      title,
      description,
      severity,
      status,
      published,
      observation
    })
  }

  // Generate updated projects list
  return projects.map(p => ({
    ...p,
    bugs: projectBugsMap[p.id] || []
  }))
}

export function MasterManagementPanel({ projects = [], onSelectProject, onCreateProject, onSaveAllProjects, onSaveProject }) {
  const [activeTab, setActiveTab] = useState('overview') // 'overview' | 'bugs'
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'planning' | 'dev' | 'ended'
  
  // Project creation modal state
  const [showNewModal, setShowNewModal] = useState(false)
  const [newProj, setNewProj] = useState({
    title: '',
    companyName: '',
    projectNumber: '',
    requestingSector: '',
    hourValue: '100',
    allocatedDevs: '3'
  })

  // FortuneSheet ref and state
  const workbookRef = useRef(null)
  const sheetDataRef = useRef([])
  const [sheetData, setSheetData] = useState([])

  const today = new Date().toISOString().split('T')[0]

  // Re-sync sheetData when tab changes or project list updates
  useEffect(() => {
    if (activeTab === 'bugs') {
      const initialData = convertAllBugsToSheetData(projects)
      setSheetData(initialData)
      sheetDataRef.current = initialData
    }
  }, [projects, activeTab])

  // KPIs
  const totalProjects = projects.length
  
  const totalHours = projects.reduce((sum, p) => {
    return sum + (p.tasks?.reduce((tSum, t) => tSum + t.hours, 0) || 0)
  }, 0)

  const totalCost = projects.reduce((sum, p) => {
    const hours = p.tasks?.reduce((tSum, t) => tSum + t.hours, 0) || 0
    return sum + (hours * p.hourValue)
  }, 0)

  const delayedProjectsCount = projects.filter(p => {
    return p.sprintsConfig?.some(s => {
      const isPast = s.endDate < today
      const hasUnfinishedTasks = p.tasks?.some(t => t.sprint === s.sprintNumber && !t.completed)
      return isPast && hasUnfinishedTasks && s.status !== 'concluida'
    })
  }).length

  // Categorize status helper
  const getProjectStatusInfo = (p) => {
    if (p.status === 'encerrado') {
      return { key: 'ended', label: 'Encerrado', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' }
    }
    const totalTasks = p.tasks?.length || 0
    const completedTasks = p.tasks?.filter(t => t.completed).length || 0
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    if (progress > 0 && progress < 100) {
      return { key: 'dev', label: 'Em Dev', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' }
    } else if (progress === 100 && today < p.goLiveDate) {
      return { key: 'hml', label: 'Homologação', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' }
    } else if (today >= p.goLiveDate && today <= (p.assistedEnd || today)) {
      return { key: 'assisted', label: 'Op. Assistida', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' }
    } else if (today > (p.assistedEnd || today)) {
      return { key: 'ended', label: 'Encerrado', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' }
    } else {
      return { key: 'planning', label: 'Planejamento', color: 'bg-slate-900 border-slate-800 text-slate-500' }
    }
  }

  // Filter projects
  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.companyName.toLowerCase().includes(searchTerm.toLowerCase())
    
    if (statusFilter === 'all') return matchesSearch

    const statusInfo = getProjectStatusInfo(p)
    return matchesSearch && statusInfo.key === statusFilter
  })

  // Submit project creation
  const handleCreateSubmit = (e) => {
    e.preventDefault()
    if (!newProj.title.trim() || !newProj.companyName.trim()) return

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

  // Spreadsheet change
  const handleSheetChange = (newData) => {
    sheetDataRef.current = newData
  }

  // Batch Save all project bugs
  const handleSaveAllBugs = () => {
    const updatedProjects = convertSheetDataToAllProjectsBugs(sheetDataRef.current, projects)
    onSaveAllProjects(updatedProjects)
  }

  // Export bugs spreadsheet to Excel .xlsx
  const handleExportAllBugsToExcel = () => {
    const updatedProjects = convertSheetDataToAllProjectsBugs(sheetDataRef.current, projects)
    const allBugs = []
    
    updatedProjects.forEach(proj => {
      const bugs = proj.bugs || []
      bugs.forEach(bug => {
        allBugs.push({
          "Projeto": proj.title,
          "Tipo": bug.type || 'Bug',
          "Ambiente": bug.environment || 'HML',
          "Tela / Componente": bug.screen || '',
          "Relator": bug.reporter || '',
          "Título do Bug": bug.title || '',
          "Descrição da Falha": bug.description || '',
          "Farol (Severidade)": bug.severity || '!',
          "Status": bug.status || 'Não Iniciado',
          "Publicado?": bug.published || 'NÃO',
          "Observações": bug.observation || ''
        })
      })
    })

    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(allBugs)
    ws['!cols'] = [
      { wch: 20 }, // Projeto
      { wch: 12 }, // Tipo
      { wch: 12 }, // Ambiente
      { wch: 18 }, // Tela
      { wch: 15 }, // Relator
      { wch: 25 }, // Título
      { wch: 35 }, // Descrição
      { wch: 18 }, // Farol
      { wch: 15 }, // Status
      { wch: 10 }, // Pub?
      { wch: 30 }  // Observações
    ]
    XLSX.utils.book_append_sheet(wb, ws, "Controle Consolidado Bugs")

    XLSX.writeFile(wb, "consolidado_geral_bugs.xlsx")
  }

  // Project summarized metrics for Tab 2
  const projectSummaryList = projects.map(p => {
    const bugs = p.bugs || []
    return {
      id: p.id,
      title: p.title,
      bugsCount: bugs.filter(b => b.type !== 'Melhoria').length,
      improvementsCount: bugs.filter(b => b.type === 'Melhoria').length,
      publishedCount: bugs.filter(b => b.published === 'SIM').length,
      pendingCount: bugs.filter(b => b.status !== 'Concluído').length
    }
  })

  return (
    <div className="space-y-6 text-left flex-1 flex flex-col justify-start min-h-0">
      
      {/* Header and Tab switcher */}
      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-slate-800 pb-4 shrink-0">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-amber-500" />
            Gerenciamento Master de Projetos
          </h2>
          <p className="text-xs text-slate-400">Visão macro consolidada de portfólio, horas de desenvolvimento e controle de falhas.</p>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          {/* Tabs */}
          <div className="flex p-1 bg-slate-900 border border-slate-850 rounded-xl gap-1">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'overview'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              📊 Portfólio Geral
            </button>
            <button
              onClick={() => setActiveTab('bugs')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'bugs'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🐞 Controle Geral de Bugs
            </button>
          </div>

          <button
            onClick={() => setShowNewModal(true)}
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/10 active:scale-95 h-9"
          >
            <Plus className="w-4 h-4 stroke-[3px]" />
            Novo Projeto
          </button>
        </div>
      </div>

      {/* Overview Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6 flex-1 flex flex-col min-h-0 overflow-y-auto">
          {/* Global KPIs Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 shrink-0">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 relative overflow-hidden group shadow-lg text-left">
              <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider font-mono">Projetos Ativos</span>
              <span className="text-2xl font-extrabold text-white block mt-2 font-mono">{totalProjects}</span>
              <span className="text-[9px] text-slate-400 mt-1 block">Total de escopos cadastrados</span>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 relative overflow-hidden group shadow-lg text-left">
              <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider font-mono">Esforço Planejado</span>
              <span className="text-2xl font-extrabold text-amber-400 block mt-2 font-mono">{totalHours}h</span>
              <span className="text-[9px] text-slate-400 mt-1 block">Horas estimadas acumuladas</span>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 relative overflow-hidden group shadow-lg text-left">
              <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider font-mono">Valor Dev Acumulado</span>
              <span className="text-2xl font-extrabold text-emerald-400 block mt-2 font-mono">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalCost)}
              </span>
              <span className="text-[9px] text-slate-400 mt-1 block">Total em R$ investidos</span>
            </div>

            <div className={`border rounded-2xl p-5 relative overflow-hidden group shadow-lg transition-all text-left ${
              delayedProjectsCount > 0 ? 'bg-rose-500/5 border-rose-500/20' : 'bg-slate-950 border-slate-800'
            }`}>
              <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider font-mono">Projetos em Atraso</span>
              <span className={`text-2xl font-extrabold block mt-2 font-mono ${delayedProjectsCount > 0 ? 'text-rose-500 animate-pulse' : 'text-slate-300'}`}>
                {delayedProjectsCount}
              </span>
              <span className="text-[9px] text-slate-400 mt-1 block">Sprints estouradas ativas</span>
            </div>
          </div>

          {/* Project List Table Section */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4 flex-1 flex flex-col min-h-0 shadow-lg">
            {/* Table filters */}
            <div className="flex justify-between items-center flex-wrap gap-4 border-b border-slate-900 pb-3 shrink-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ListFilter className="w-4 h-4 text-amber-500" />
                Listagem Geral de Projetos
              </h3>
              
              <div className="flex gap-3 items-center flex-wrap">
                {/* Search */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Buscar projeto/cliente..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-3.5 py-1.5 text-xs text-white placeholder-slate-550 focus:outline-none focus:border-amber-500 w-[200px]"
                  />
                </div>

                {/* Filter Status */}
                <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-400 font-medium">
                  <Filter className="w-3.5 h-3.5 text-slate-500" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-transparent border-none text-slate-300 font-bold focus:outline-none cursor-pointer"
                  >
                    <option value="all">Todos os Status</option>
                    <option value="planning">Planejamento</option>
                    <option value="dev">Em Dev</option>
                    <option value="hml">Homologação</option>
                    <option value="assisted">Op. Assistida</option>
                    <option value="ended">Encerrado</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Table list */}
            <div className="overflow-y-auto flex-1 text-xs">
              {filteredProjects.length === 0 ? (
                <div className="text-slate-500 text-center py-16 italic">
                  Nenhum projeto encontrado com os filtros aplicados.
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-850 text-slate-400 font-semibold font-mono text-[10px] uppercase">
                      <th className="py-3 px-3">Projeto / Empresa</th>
                      <th className="py-3 px-3 text-center">Status</th>
                      <th className="py-3 px-3 text-center font-mono">Horas Plan.</th>
                      <th className="py-3 px-3 text-center font-mono">Horas Gastas</th>
                      <th className="py-3 px-3 text-right">Valor Dev</th>
                      <th className="py-3 px-3">Progresso Técnico</th>
                      <th className="py-3 px-3 text-center">Período</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 text-slate-300">
                    {filteredProjects.map(p => {
                      const plannedHrs = p.tasks?.reduce((sum, t) => sum + t.hours, 0) || 0
                      const actualHrs = p.actualHoursSpent || 0
                      const totalVal = plannedHrs * p.hourValue
                      const statusInfo = getProjectStatusInfo(p)
                      
                      // Progress percentage
                      const totalTasks = p.tasks?.length || 0
                      const completedTasks = p.tasks?.filter(t => t.completed).length || 0
                      const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

                      return (
                        <tr
                          key={p.id}
                          onClick={() => onSelectProject(p.id)}
                          className="hover:bg-slate-900/40 cursor-pointer group"
                        >
                          <td className="py-4 px-3">
                            <div className="font-bold text-white group-hover:text-amber-400 transition-colors">{p.title}</div>
                            <div className="text-slate-500 text-[10px] mt-0.5">{p.companyName} · {p.projectNumber}</div>
                          </td>
                          <td className="py-4 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={p.status === 'encerrado' ? 'encerrado' : 'auto'}
                              onChange={(e) => {
                                const updated = { ...p, status: e.target.value }
                                onSaveProject(updated, true)
                              }}
                              className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-[10px] text-slate-350 font-bold focus:outline-none focus:border-amber-500 cursor-pointer"
                            >
                              <option value="auto">⚡ {statusInfo.label} (Auto)</option>
                              <option value="encerrado">🏁 Encerrado</option>
                            </select>
                          </td>
                          <td className="py-4 px-3 text-center font-mono font-medium">{plannedHrs}h</td>
                          <td className="py-4 px-3 text-center font-mono font-medium text-slate-400">{actualHrs}h</td>
                          <td className="py-4 px-3 text-right font-bold text-emerald-400">
                            {totalVal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </td>
                          <td className="py-4 px-3 w-[150px]">
                            <div className="space-y-1">
                              <div className="flex justify-between items-center text-[10px] text-slate-400">
                                <span>{progress}%</span>
                              </div>
                              <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                                <div
                                  className={`h-full transition-all ${
                                    progress === 100 ? 'bg-emerald-500' : 'bg-amber-500'
                                  }`}
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-3 text-center font-mono text-[10px] text-slate-500">
                            {formatDateToBR(p.planningStartDate)} — {formatDateToBR(p.assistedEnd)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bugs Tab Content */}
      {activeTab === 'bugs' && (
        <div className="space-y-6 flex-1 flex flex-col min-h-0 overflow-y-auto">
          {/* Summary matrix table */}
          {projectSummaryList.length > 0 && (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3 shrink-0 shadow-lg">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-900 pb-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Resumo Consolidado de Bugs e Melhorias por Projeto
              </h4>
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-850 text-slate-500 font-semibold font-mono text-[10px] uppercase">
                      <th className="py-2 px-3">Projeto</th>
                      <th className="py-2 px-3 text-center font-mono">Bugs Registrados</th>
                      <th className="py-2 px-3 text-center font-mono">Melhorias Solicitadas</th>
                      <th className="py-2 px-3 text-center font-mono">Bugs Publicados (PRD)</th>
                      <th className="py-2 px-3 text-center font-mono">Falhas Ativas Pendentes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 text-slate-300">
                    {projectSummaryList.map(proj => (
                      <tr key={proj.id} className="hover:bg-slate-900/40">
                        <td className="py-3 px-3 font-semibold text-white">{proj.title}</td>
                        <td className="py-3 px-3 text-center font-mono text-amber-400 font-bold">{proj.bugsCount}</td>
                        <td className="py-3 px-3 text-center font-mono text-purple-400 font-bold">{proj.improvementsCount}</td>
                        <td className="py-3 px-3 text-center font-mono text-emerald-400 font-bold">{proj.publishedCount}</td>
                        <td className="py-3 px-3 text-center font-mono text-rose-400 font-bold">{proj.pendingCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Master FortuneSheet editor card */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg w-full">
            <div className="flex justify-between items-center border-b border-slate-900 pb-3 flex-wrap gap-2 shrink-0">
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  Planilha Geral de Bugs Multi-Projeto
                </h4>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Edição em lote unificada. Insira ou altere falhas diretamente nas células.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleExportAllBugsToExcel}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-md shadow-emerald-600/10 h-8"
                >
                  📥 Exportar Tudo (.xlsx)
                </button>

                <button
                  onClick={handleSaveAllBugs}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-md shadow-amber-500/10 h-8"
                >
                  <Save className="w-3.5 h-3.5" />
                  Salvar Planilha Geral
                </button>
              </div>
            </div>

            {/* Canvas Sheet container */}
            <div style={{ height: '650px', width: '100%' }} className="border border-slate-850 bg-white rounded-xl overflow-hidden relative text-slate-800 flex-1">
              {sheetData && sheetData.length > 0 ? (
                <Workbook
                  ref={workbookRef}
                  data={sheetData}
                  onChange={handleSheetChange}
                  showSheetTabs={false}
                  showToolbar={true}
                  showFormulaBar={true}
                  lang="en"
                />
              ) : (
                <div className="text-slate-500 text-center py-16 text-xs font-medium bg-slate-950/20">
                  Carregando planilha consolidada...
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* New Project Modal Overlay */}
      {showNewModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-white">Criar Novo Projeto</h3>
                <p className="text-xs text-slate-500 mt-0.5">Defina as especificações básicas de engenharia.</p>
              </div>
              <button 
                onClick={() => setShowNewModal(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-slate-400 font-semibold mb-1">Título do Projeto</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Integração Pix Banco do Brasil"
                    value={newProj.title}
                    onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                
                <div className="col-span-2">
                  <label className="block text-slate-400 font-semibold mb-1">Empresa / Cliente</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Banco do Brasil S/A"
                    value={newProj.companyName}
                    onChange={(e) => setNewProj({ ...newProj, companyName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Número do Projeto (Cód.)</label>
                  <input
                    type="text"
                    placeholder="Ex: P-9804 (Opcional)"
                    value={newProj.projectNumber}
                    onChange={(e) => setNewProj({ ...newProj, projectNumber: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Setor Solicitante</label>
                  <input
                    type="text"
                    placeholder="Ex: Financeiro"
                    value={newProj.requestingSector}
                    onChange={(e) => setNewProj({ ...newProj, requestingSector: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Valor da Hora Dev (R$)</label>
                  <input
                    type="number"
                    min="1"
                    value={newProj.hourValue}
                    onChange={(e) => setNewProj({ ...newProj, hourValue: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Devs Alocados Padrão</label>
                  <select
                    value={newProj.allocatedDevs}
                    onChange={(e) => setNewProj({ ...newProj, allocatedDevs: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500 font-bold"
                  >
                    <option value="1">1 Dev (50h/sprint)</option>
                    <option value="2">2 Devs (100h/sprint)</option>
                    <option value="3">3 Devs (150h/sprint)</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="flex-1 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-400 py-2.5 rounded-xl font-bold transition-all active:scale-95"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 py-2.5 rounded-xl font-bold transition-all active:scale-95"
                >
                  Inicializar Especificação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
