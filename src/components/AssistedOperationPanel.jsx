import React, { useState, useEffect, useRef } from 'react'
import {
  Calendar,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Trash2,
  Save,
  TrendingUp,
  Clock,
  HelpCircle,
  FileText,
  Sparkles
} from 'lucide-react'
import { Workbook } from '@fortune-sheet/react'
import '@fortune-sheet/react/dist/index.css'
import * as XLSX from 'xlsx'

// Helper function to convert bugs to FortuneSheet structure
const convertBugsToSheetData = (bugs, env) => {
  const envBugs = bugs.filter(b => b.environment === env.toUpperCase())
  
  const headers = [
    "Tela / Componente",
    "Tipo (Bug/Melhoria)",
    "Relator",
    "Título do Bug",
    "Descrição da Falha",
    "Farol (Severidade)",
    "Status",
    "Pub?",
    "Observações"
  ]

  const celldata = []

  // Add headers to row 0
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
        fc: '#f8fafc', // slate-50
      }
    })
  })

  // Add bugs to rows 1 to N
  envBugs.forEach((bug, rowIndex) => {
    const row = rowIndex + 1
    const fields = [
      bug.screen || '',
      bug.type || 'Bug',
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
        r: row,
        c: colIndex,
        v: {
          v: val,
          m: String(val)
        }
      })
    })
  })

  const sheet = {
    name: env === 'hml' ? '🧪 Testes HML' : '🚀 Op. Assistida PRD',
    id: env,
    status: 1,
    order: 0,
    row: Math.max(50, envBugs.length + 10),
    column: Math.max(12, headers.length + 2),
    celldata: celldata,
    config: {
      columnlen: {
        0: 150, // Tela
        1: 120, // Tipo
        2: 120, // Relator
        3: 180, // Título
        4: 250, // Descrição
        5: 110, // Severidade
        6: 120, // Status
        7: 80,  // Pub?
        8: 200  // Observações
      }
    }
  }

  return [sheet]
}

// Helper function to convert FortuneSheet data back to bugs
const convertSheetDataToBugs = (sheetData, env, originalBugs = []) => {
  if (!sheetData || sheetData.length === 0) return []
  
  const sheet = sheetData.find(s => s.id === env) || sheetData[0]
  if (!sheet || !sheet.data) return []

  const parsedBugs = []
  const data = sheet.data // 2D array: data[r][c]
  const envOriginalBugs = originalBugs ? originalBugs.filter(b => b.environment === env.toUpperCase()) : []

  // Start from row 1 (row 0 is headers)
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

    const screen = getVal(0)
    const type = getVal(1) || 'Bug'
    const reporter = getVal(2)
    const title = getVal(3)
    const description = getVal(4)
    const severity = getVal(5) || '!'
    const status = getVal(6) || 'Não Iniciado'
    const published = getVal(7) || 'NÃO'
    const observation = getVal(8)

    // Skip empty rows
    if (!screen && !reporter && !title && !description) {
      continue
    }

    // Try to reuse original bug ID at the same index
    const originalBug = envOriginalBugs[r - 1]
    const bugId = originalBug?.id || ('bug_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5) + '_' + r)

    parsedBugs.push({
      id: bugId,
      environment: env.toUpperCase(),
      screen,
      type,
      reporter,
      title,
      description,
      severity,
      status,
      published,
      observation
    })
  }

  return parsedBugs
}

//Formatação de Data Brasil
const formatDateToBR = (dateStr) => {
  if (!dateStr) return 'A definir'
  const parts = dateStr.split('-')
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`
  }
  return dateStr
}

export function AssistedOperationPanel({ project, onSaveProject }) {
  const [activeMode, setActiveMode] = useState('hml') // 'hml' | 'prd'

  // Local state for bugs list
  const [bugs, setBugs] = useState([])

  // FortuneSheet state and refs
  const workbookRef = useRef(null)
  const sheetDataRef = useRef([])
  const [sheetData, setSheetData] = useState([])

  // Local state for dates and inputs
  const [dates, setDates] = useState({
    goLiveDate: '',
    hmlPublishDate: '',
    hmlTestStartDate: '',
    hmlSimulationDate: '',
    assistedStart: '',
    assistedDuration: 10,
    assistedEnd: '',
    actualDevEndDate: '',
    actualHoursSpent: 0,
    lessonsLearned: ''
  })

  // Local state for Business Case & Viabilidade
  const [roiParams, setRoiParams] = useState({
    roiHoursSpentBefore: 100,
    roiOperatorHourRate: 60,
    roiHoursSpentAfter: 20,
    roiCostError: 150,
    roiErrorRateBefore: 10,
    roiErrorRateAfter: 1
  })

  // Sync state with project data when it loads/changes
  useEffect(() => {
    if (project) {
      const pBugs = project.bugs || []
      setBugs(pBugs)
      setDates({
        goLiveDate: project.goLiveDate || '',
        hmlPublishDate: project.hmlPublishDate || '',
        hmlTestStartDate: project.hmlTestStartDate || '',
        hmlSimulationDate: project.hmlSimulationDate || '',
        assistedStart: project.assistedStart || '',
        assistedDuration: parseInt(project.assistedDuration) || 10,
        assistedEnd: project.assistedEnd || '',
        actualDevEndDate: project.actualDevEndDate || project.devEndDate || '',
        actualHoursSpent: parseFloat(project.actualHoursSpent) || 0,
        lessonsLearned: project.lessonsLearned || ''
      })
      setRoiParams({
        roiHoursSpentBefore: project.roiHoursSpentBefore !== undefined ? parseFloat(project.roiHoursSpentBefore) : (project.roiTimeSaved !== undefined ? parseFloat(project.roiTimeSaved) : 100),
        roiOperatorHourRate: project.roiOperatorHourRate !== undefined ? parseFloat(project.roiOperatorHourRate) : 60,
        roiHoursSpentAfter: project.roiHoursSpentAfter !== undefined ? parseFloat(project.roiHoursSpentAfter) : 20,
        roiCostError: project.roiCostError !== undefined ? parseFloat(project.roiCostError) : 150,
        roiErrorRateBefore: project.roiErrorRateBefore !== undefined ? parseFloat(project.roiErrorRateBefore) : 10,
        roiErrorRateAfter: project.roiErrorRateAfter !== undefined ? parseFloat(project.roiErrorRateAfter) : 1
      })

      // Load sheet data
      const initialSheetData = convertBugsToSheetData(pBugs, activeMode)
      setSheetData(initialSheetData)
      sheetDataRef.current = initialSheetData
    }
  }, [project, activeMode])

  // Recalculate assistedEnd when assistedStart or assistedDuration changes
  const handleDateChange = (field, value) => {
    setDates(prev => {
      const updated = { ...prev, [field]: value }

      if (field === 'assistedStart' || field === 'assistedDuration') {
        const start = updated.assistedStart
        const duration = parseInt(updated.assistedDuration) || 0
        if (start) {
          const dateObj = new Date(start)
          dateObj.setDate(dateObj.getDate() + duration)
          updated.assistedEnd = dateObj.toISOString().split('T')[0]
        }
      }

      return updated
    })
  }

  const handleSheetChange = (newData) => {
    sheetDataRef.current = newData
  }

  // Save Cronograma and Lessons Learned
  const handleSaveCronograma = () => {
    const parsedBugs = convertSheetDataToBugs(sheetDataRef.current, activeMode, project.bugs)
    const otherBugs = bugs.filter(b => b.environment !== activeMode.toUpperCase())
    const updatedBugs = [...otherBugs, ...parsedBugs]

    const updatedProject = {
      ...project,
      ...dates,
      ...roiParams,
      bugs: updatedBugs
    }
    onSaveProject(updatedProject)
  }

  const handleRoiParamChange = (field, value) => {
    setRoiParams(prev => {
      const val = parseFloat(value)
      const updated = { ...prev, [field]: isNaN(val) ? 0 : val }
      return updated
    })
  }

  const handleSaveRoiParams = (updatedParams) => {
    const params = updatedParams || roiParams
    const parsedBugs = convertSheetDataToBugs(sheetDataRef.current, activeMode, project.bugs)
    const otherBugs = bugs.filter(b => b.environment !== activeMode.toUpperCase())
    const updatedBugs = [...otherBugs, ...parsedBugs]

    const updatedProject = {
      ...project,
      ...dates,
      ...params,
      bugs: updatedBugs
    }
    onSaveProject(updatedProject, true)
  }



  const handleSaveBugs = () => {
    const parsedBugs = convertSheetDataToBugs(sheetDataRef.current, activeMode, project.bugs)
    const otherBugs = bugs.filter(b => b.environment !== activeMode.toUpperCase())
    const updatedBugs = [...otherBugs, ...parsedBugs]

    const updatedProject = {
      ...project,
      ...dates,
      ...roiParams,
      bugs: updatedBugs
    }
    onSaveProject(updatedProject)
  }

  // Preenche todos os campos com dados fictícios para fins de teste
  const handleFillTestData = () => {
    const mockDates = {
      goLiveDate: '2026-07-20',
      hmlPublishDate: '2026-07-10',
      hmlTestStartDate: '2026-07-12',
      hmlSimulationDate: '2026-07-18',
      assistedStart: '2026-07-21',
      assistedDuration: 15,
      assistedEnd: '2026-08-05',
      actualDevEndDate: '2026-07-19',
      actualHoursSpent: 42,
      lessonsLearned: 'O processo de homologação transcorreu com alta participação do time de negócios. O ambiente de HML se mostrou estável, permitindo a detecção precoce de inconsistências no cálculo tributário. Para os próximos projetos, recomenda-se manter a mesma margem de contingência no cronograma.'
    }
    //Preenchimento do Business Case
    const mockRoiParams = {
      roiHoursSpentBefore: 120,
      roiOperatorHourRate: 75,
      roiHoursSpentAfter: 30,
      roiCostError: 200,
      roiErrorRateBefore: 15,
      roiErrorRateAfter: 2
    }

    const mockBugs = [
      {
        id: 'bug_mock_1',
        environment: 'HML',
        screen: 'Login/Autenticação',
        reporter: 'Aline Souza (QA)',
        title: 'Token expira precocemente',
        description: 'Sessão do usuário está sendo encerrada após 5 minutos de inatividade, ao invés de 1 hora conforme especificado.',
        severity: '!!',
        status: 'Em Andamento',
        published: 'NÃO',
        observation: 'Ajustando parâmetro de TTL na integração com o Redis.'
      },
      {
        id: 'bug_mock_2',
        environment: 'HML',
        screen: 'Faturamento',
        reporter: 'Tiago Ramos (Dev)',
        title: 'Erro 500 ao calcular taxas',
        description: 'Chamada para /api/taxes retorna status 500 se o cliente possuir endereço estrangeiro.',
        severity: '!!!',
        status: 'Não Iniciado',
        published: 'NÃO',
        observation: 'Bloqueante para liberação de homologação fiscal.'
      },
      {
        id: 'bug_mock_3',
        environment: 'PRD',
        screen: 'Dashboard Consolidado',
        reporter: 'Roberto Alves (Operador)',
        title: 'Lentidão no carregamento inicial',
        description: 'Painel principal demora mais de 5 segundos para renderizar os dados do mês atual.',
        severity: '!',
        status: 'Concluído',
        published: 'SIM',
        observation: 'Criado índice na tabela de transações. Tempo reduzido para 300ms.'
      }
    ]

    setDates(mockDates)
    setRoiParams(mockRoiParams)

    // Merge mock bugs
    const otherBugs = bugs.filter(b => b.environment !== activeMode.toUpperCase() && !b.id.startsWith('bug_mock_'))
    const mockEnvBugs = mockBugs.filter(b => b.environment === activeMode.toUpperCase())
    const newBugsList = [...otherBugs, ...mockEnvBugs]
    setBugs(newBugsList)

    // Reconvert and update the sheet data
    const initialData = convertBugsToSheetData(newBugsList, activeMode)
    setSheetData(initialData)
    sheetDataRef.current = initialData

    const updatedProject = {
      ...project,
      ...mockDates,
      ...mockRoiParams,
      bugs: newBugsList
    }
    onSaveProject(updatedProject)
  }

  //Exportador Excel (.xlsx)
  const handleExportBugsToExcel = () => {
    let hmlBugs = []
    if (activeMode === 'hml') {
      hmlBugs = convertSheetDataToBugs(sheetDataRef.current, 'hml', project.bugs)
    } else {
      hmlBugs = (project.bugs || []).filter(b => b.environment === 'HML')
    }

    let prdBugs = []
    if (activeMode === 'prd') {
      prdBugs = convertSheetDataToBugs(sheetDataRef.current, 'prd', project.bugs)
    } else {
      prdBugs = (project.bugs || []).filter(b => b.environment === 'PRD')
    }

    const formatBugsForExcel = (bugsList) => {
      return bugsList.map(bug => ({
        "Tela / Componente": bug.screen || '',
        "Relator": bug.reporter || '',
        "Título do Bug": bug.title || '',
        "Descrição da Falha": bug.description || '',
        "Farol (Severidade)": bug.severity || '!',
        "Status": bug.status || 'Não Iniciado',
        "Publicado?": bug.published || 'NÃO',
        "Observações": bug.observation || ''
      }))
    }

    const formattedHml = formatBugsForExcel(hmlBugs)
    const formattedPrd = formatBugsForExcel(prdBugs)

    const wb = XLSX.utils.book_new()
    
    // Add HML Sheet
    const wsHml = XLSX.utils.json_to_sheet(formattedHml)
    wsHml['!cols'] = [
      { wch: 20 },
      { wch: 15 },
      { wch: 25 },
      { wch: 35 },
      { wch: 18 },
      { wch: 15 },
      { wch: 10 },
      { wch: 30 }
    ]
    XLSX.utils.book_append_sheet(wb, wsHml, "🧪 Testes HML")

    // Add PRD Sheet
    const wsPrd = XLSX.utils.json_to_sheet(formattedPrd)
    wsPrd['!cols'] = [
      { wch: 20 },
      { wch: 15 },
      { wch: 25 },
      { wch: 35 },
      { wch: 18 },
      { wch: 15 },
      { wch: 10 },
      { wch: 30 }
    ]
    XLSX.utils.book_append_sheet(wb, wsPrd, "🚀 Op. Assistida PRD")

    const filename = `${project.title.replace(/\s+/g, '_')}_controle_bugs.xlsx`
    XLSX.writeFile(wb, filename)
  }

  // Calculations for Metrics
  const totalPlannedHours = project.tasks?.reduce((sum, t) => sum + t.hours, 0) || 0

  // Calculate assertiveness index
  const diffHours = Math.abs(dates.actualHoursSpent - totalPlannedHours)
  let assertivenessIndex = 100
  if (totalPlannedHours > 0) {
    const variance = (diffHours / totalPlannedHours) * 100
    assertivenessIndex = Math.max(0, Math.round(100 - variance))
  }

  // Calculate schedule delay (in days)
  let dateDelayDays = 0
  let dateDelayText = 'No prazo'
  let dateDelayColor = 'text-emerald-400'

  if (project.devEndDate && dates.actualDevEndDate) {
    const planned = new Date(project.devEndDate).getTime()
    const actual = new Date(dates.actualDevEndDate).getTime()
    const diffTime = actual - planned
    dateDelayDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (dateDelayDays > 0) {
      dateDelayText = `+${dateDelayDays} dias de atraso`
      dateDelayColor = 'text-rose-400 animate-pulse'
    } else if (dateDelayDays < 0) {
      dateDelayText = `${dateDelayDays} dias de adiantamento`
      dateDelayColor = 'text-emerald-400 font-bold'
    }
  }

  // Business Case & Viabilidade calculations
  const hourVal = parseFloat(project.hourValue) || 120
  const devCost = (parseFloat(dates.actualHoursSpent) || totalPlannedHours) * hourVal

  // AS IS Costs
  const costTimeBefore = (parseFloat(roiParams.roiHoursSpentBefore || 0) * parseFloat(roiParams.roiOperatorHourRate || 0))
  const costErrorBefore = (parseFloat(roiParams.roiErrorRateBefore || 0) * parseFloat(roiParams.roiCostError || 0))
  const totalCostBefore = costTimeBefore + costErrorBefore

  // TO BE Costs
  const costTimeAfter = (parseFloat(roiParams.roiHoursSpentAfter || 0) * parseFloat(roiParams.roiOperatorHourRate || 0))
  const costErrorAfter = (parseFloat(roiParams.roiErrorRateAfter || 0) * parseFloat(roiParams.roiCostError || 0))
  const totalCostAfter = costTimeAfter + costErrorAfter

  // Gains & Payback
  const monthlyGains = Math.max(0, totalCostBefore - totalCostAfter)
  const annualGains = monthlyGains * 12
  const roiPercent = devCost > 0 ? Math.round(((annualGains - devCost) / devCost) * 100) : 0
  const paybackMonths = monthlyGains > 0 ? (devCost / monthlyGains).toFixed(1) : 'N/A'

  // Filter and parse current bugs from sheet ref to get counts
  const currentBugsForCount = convertSheetDataToBugs(sheetDataRef.current, activeMode, project.bugs)
  
  // Count active bugs in filtered list
  const activeBugsCount = currentBugsForCount.filter(b => b.status !== 'Concluído').length

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col justify-start flex-1 min-h-[550px] text-left space-y-6">

      {/* Top Header with Mode Selection */}
      <div className="flex justify-between items-center border-b border-slate-900 pb-4 flex-wrap gap-4">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-500" />
            Acompanhamento Pós-Especificação e Go-Live
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Monitore os testes em HML, controle os bugs da operação assistida e feche as lições aprendidas.</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={handleFillTestData}
            className="px-3.5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/10 active:scale-95 border border-indigo-500/20"
            title="Preencher todos os campos com dados de teste fictícios"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
            Auto-Preencher Teste
          </button>

          {/* Tab switcher pills */}
          <div className="flex p-1 bg-slate-900 border border-slate-850 rounded-xl gap-1 flex-wrap">
            <button
              onClick={() => setActiveMode('hml')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${activeMode === 'hml'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              🧪 Testes HML (Homologação)
            </button>
            <button
              onClick={() => setActiveMode('prd')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${activeMode === 'prd'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              🚀 Operação Assistida PRD (Go-Live)
            </button>
          </div>
        </div>
      </div>

      {/* Row 1: Cronogramas & Métricas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {activeMode === 'hml' && (
              <div className="lg:col-span-12 bg-slate-900/40 border border-slate-850 rounded-2xl p-5 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-purple-400" />
                    Cronograma de Homologação (HML)
                  </h4>
                  <button
                    onClick={handleSaveCronograma}
                    className="bg-purple-500 hover:bg-purple-600 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 transition-all active:scale-95 shadow-md shadow-purple-500/10"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Salvar Datas HML
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Publicação em HML</label>
                    <input
                      type="date"
                      value={dates.hmlPublishDate}
                      onChange={(e) => handleDateChange('hmlPublishDate', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono text-center focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Início dos Testes HML</label>
                    <input
                      type="date"
                      value={dates.hmlTestStartDate}
                      onChange={(e) => handleDateChange('hmlTestStartDate', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono text-center focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Simulação de Go-Live HML</label>
                    <input
                      type="date"
                      value={dates.hmlSimulationDate}
                      onChange={(e) => handleDateChange('hmlSimulationDate', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono text-center focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeMode === 'prd' && (
              <div className="lg:col-span-12 bg-slate-900/40 border border-slate-850 rounded-2xl p-5 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-amber-500" />
                    Cronograma de Go-Live & Produção (PRD)
                  </h4>
                  <button
                    onClick={handleSaveCronograma}
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3.5 py-1.5 rounded-lg text-xs flex items-center gap-1 transition-all active:scale-95 shadow-md shadow-amber-500/10"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Salvar Datas Go-Live
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 text-xs">
                  <div>
                    <label className="block text-slate-500 mb-1 font-semibold">Término Dev (Planejado)</label>
                    <span className="block w-full bg-slate-950/60 border border-slate-900 rounded-lg p-2.5 text-slate-400 font-mono text-center font-bold">
                      {formatDateToBR(project.devEndDate)}
                    </span>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Data do Go Live</label>
                    <input
                      type="date"
                      value={dates.goLiveDate}
                      onChange={(e) => handleDateChange('goLiveDate', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono text-center focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Início Op. Assistida</label>
                    <input
                      type="date"
                      value={dates.assistedStart}
                      onChange={(e) => handleDateChange('assistedStart', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono text-center focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Duração (Dias)</label>
                    <input
                      type="number"
                      min="1"
                      value={dates.assistedDuration}
                      onChange={(e) => handleDateChange('assistedDuration', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono text-center focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-505 mb-1 font-semibold">Término Op. Assistida (Calc.)</label>
                    <span className="block w-full bg-slate-950/60 border border-slate-900 rounded-lg p-2.5 text-amber-500 font-mono text-center font-bold">
                      {formatDateToBR(dates.assistedEnd)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Row 2: Planilha de Bugs (Full Width Row) */}
          {(activeMode === 'hml' || activeMode === 'prd') && (
            <div className="w-full bg-slate-900/40 border border-slate-850 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3 flex-wrap gap-2">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    Planilha de Bugs Registrados ({activeMode.toUpperCase()})
                  </h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {activeBugsCount > 0
                      ? `Existem ${activeBugsCount} falhas ativas pendentes de solução.`
                      : 'Nenhuma falha pendente de solução.'}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleExportBugsToExcel}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 transition-all active:scale-95 shadow-md shadow-emerald-600/10"
                  >
                    📥 Exportar Excel (.xlsx)
                  </button>



                  <button
                    onClick={handleSaveBugs}
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-3.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-md shadow-amber-500/10"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Salvar Planilha
                  </button>
                </div>
              </div>

              {/* Spreadsheet area styled EXACTLY like revision history in ProjectWizard */}
              <div style={{ height: '480px', width: '100%' }} className="border border-slate-850 bg-white rounded-xl overflow-hidden relative text-slate-800">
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
                    Carregando planilha...
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )
    }
