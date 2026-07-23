import React, { useState, useEffect } from 'react'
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

  // Local state for ROI parameters
  const [roiParams, setRoiParams] = useState({
    roiFrequency: 50,
    roiTimeSaved: 30,
    roiCostError: 150,
    roiErrorRateBefore: 10,
    roiErrorRateAfter: 0
  })

  // Sync state with project data when it loads/changes
  useEffect(() => {
    if (project) {
      setBugs(project.bugs || [])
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
        roiFrequency: project.roiFrequency !== undefined ? parseFloat(project.roiFrequency) : 50,
        roiTimeSaved: project.roiTimeSaved !== undefined ? parseFloat(project.roiTimeSaved) : 30,
        roiCostError: project.roiCostError !== undefined ? parseFloat(project.roiCostError) : 150,
        roiErrorRateBefore: project.roiErrorRateBefore !== undefined ? parseFloat(project.roiErrorRateBefore) : 10,
        roiErrorRateAfter: project.roiErrorRateAfter !== undefined ? parseFloat(project.roiErrorRateAfter) : 0
      })
    }
  }, [project])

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

  // Save Cronograma and Lessons Learned
  const handleSaveCronograma = () => {
    const updatedProject = {
      ...project,
      ...dates,
      ...roiParams,
      bugs // ensure bugs list is up to date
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
    const updatedProject = {
      ...project,
      ...dates,
      ...params,
      bugs
    }
    onSaveProject(updatedProject, true)
  }

  // Bug Actions
  const handleAddBug = () => {
    const newBug = {
      id: 'bug_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      environment: activeMode.toUpperCase(),
      screen: '',
      reporter: '',
      title: '',
      description: '',
      severity: '!',
      status: 'Não Iniciado',
      published: 'NÃO',
      observation: ''
    }
    setBugs(prev => [...prev, newBug])
  }

  const handleUpdateBugField = (id, field, value) => {
    setBugs(prev => prev.map(bug => {
      if (bug.id === id) {
        return { ...bug, [field]: value }
      }
      return bug
    }))
  }

  const handleRemoveBug = (id) => {
    setBugs(prev => prev.filter(bug => bug.id !== id))
  }

  const handleSaveBugs = () => {
    const updatedProject = {
      ...project,
      ...dates,
      ...roiParams,
      bugs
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
    //Preenchimento do ROI
    const mockRoiParams = {
      roiFrequency: 120,
      roiTimeSaved: 15,
      roiCostError: 250,
      roiErrorRateBefore: 8,
      roiErrorRateAfter: 0.5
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
    //Datas de homolgação e go live
    setDates(mockDates)
    setRoiParams(mockRoiParams)
    setBugs(prev => {
      const nonMockBugs = prev.filter(b => !b.id.startsWith('bug_mock_'))
      return [...nonMockBugs, ...mockBugs]
    })

    const updatedProject = {
      ...project,
      ...mockDates,
      ...mockRoiParams,
      bugs: [
        ...(project.bugs || []).filter(b => !b.id.startsWith('bug_mock_')),
        ...mockBugs
      ]
    }
    onSaveProject(updatedProject)
  }

  //Exportador Excel
  const handleExportBugsToCSV = () => {
    if (!filteredBugs || filteredBugs.length === 0) {
      alert('Nenhum bug cadastrado neste ambiente para exportar.')
      return
    }

    const headers = ['Tela', 'Relator', 'Titulo', 'Descricao', 'Severidade', 'Status', 'Publicado', 'Observacoes']
    const rows = filteredBugs.map(bug => [
      bug.screen || '',
      bug.reporter || '',
      bug.title || '',
      bug.description || '',
      bug.severity || '!',
      bug.status || 'Não Iniciado',
      bug.published || 'NÃO',
      bug.observation || ''
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row =>
        row.map(val => {
          const escaped = val.toString().replace(/"/g, '""')
          return `"${escaped}"`
        }).join(',')
      )
    ].join('\n')

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `${project.title.replace(/\s+/g, '_')}_bugs_${activeMode.toUpperCase()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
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

  // ROI calculations
  const hourVal = parseFloat(project.hourValue) || 120
  const devCost = (parseFloat(dates.actualHoursSpent) || totalPlannedHours) * hourVal
  const operatorHourVal = hourVal * 0.5 // operator cost

  const monthlyTimeSavings = ((parseFloat(roiParams.roiTimeSaved || 0) * parseFloat(roiParams.roiFrequency || 0)) / 60) * operatorHourVal
  const monthlyLossPrevented = ((parseFloat(roiParams.roiErrorRateBefore || 0) - parseFloat(roiParams.roiErrorRateAfter || 0)) / 100) * parseFloat(roiParams.roiFrequency || 0) * parseFloat(roiParams.roiCostError || 0)

  const monthlyGains = monthlyTimeSavings + monthlyLossPrevented
  const annualGains = monthlyGains * 12
  const roiPercent = devCost > 0 ? Math.round(((annualGains - devCost) / devCost) * 100) : 0
  const paybackMonths = monthlyGains > 0 ? (devCost / monthlyGains).toFixed(1) : 'N/A'

  // Filter bugs by selected environment (HML or PRD)
  const filteredBugs = bugs.filter(bug => {
    if (activeMode === 'hml') return bug.environment === 'HML'
    if (activeMode === 'prd') return bug.environment === 'PRD'
    return false
  })

  // Count active bugs in filtered list
  const activeBugsCount = filteredBugs.filter(b => b.status !== 'Concluído').length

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
              onClick={() => setActiveMode('metrics')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${activeMode === 'metrics'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              📊 Gerenciamento de Métricas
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

            {activeMode === 'metrics' && (
              <>
                {/* PRD Metrics */}
                <div className="lg:col-span-4 bg-slate-900/40 border border-slate-850 rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-emerald-400" />
                      Métricas de Fechamento & Assertividade
                    </h4>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block text-slate-400 mb-1 font-semibold">Término Real do Desenvolvimento</label>
                        <input
                          type="date"
                          value={dates.actualDevEndDate}
                          onChange={(e) => handleDateChange('actualDevEndDate', e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono text-center focus:outline-none focus:border-emerald-500"
                        />
                        <div className="mt-1.5 flex justify-between text-[10px]">
                          <span className="text-slate-500 font-mono">Desvio de Prazo:</span>
                          <span className={`font-bold font-mono ${dateDelayColor}`}>{dateDelayText}</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-400 mb-1 font-semibold">Tempo Real Gasto (Total Horas)</label>
                        <input
                          type="number"
                          min="0"
                          value={dates.actualHoursSpent}
                          onChange={(e) => handleDateChange('actualHoursSpent', e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono text-center focus:outline-none focus:border-emerald-500"
                        />
                        <div className="mt-2 p-2 bg-slate-950/60 rounded-lg border border-slate-900 flex justify-between items-center text-[10px]">
                          <span>Planejado: <b>{totalPlannedHours}h</b></span>
                          <span>Real: <b>{dates.actualHoursSpent}h</b></span>
                        </div>
                      </div>

                      <div className="bg-slate-950/80 border border-slate-905 rounded-xl p-3 flex items-center justify-between">
                        <span className="text-[10px] text-slate-500 font-semibold">Assertividade de Estimativa:</span>
                        <span className={`text-sm font-extrabold font-mono ${assertivenessIndex >= 85 ? 'text-emerald-400' : assertivenessIndex >= 70 ? 'text-amber-400' : 'text-rose-400'
                          }`}>
                          {assertivenessIndex}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleSaveCronograma}
                    className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95"
                  >
                    <Save className="w-4 h-4" />
                    Salvar Horas Executadas
                  </button>
                </div>

                {/* PRD ROI Simulator */}
                <div className="lg:col-span-4 bg-slate-900/40 border border-slate-850 rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-emerald-400" />
                      Simulação de Ganhos & ROI
                    </h4>

                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-slate-400 mb-1 font-semibold" title="Frequência Mensal de ocorrência da atividade">Frequência/mês</label>
                          <input
                            type="number"
                            min="0"
                            value={roiParams.roiFrequency}
                            onChange={(e) => handleRoiParamChange('roiFrequency', e.target.value)}
                            onBlur={() => handleSaveRoiParams()}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-center focus:outline-none focus:border-emerald-500 text-xs font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1 font-semibold" title="Tempo economizado por cada processo em minutos">Min. Salvos/Proc</label>
                          <input
                            type="number"
                            min="0"
                            value={roiParams.roiTimeSaved}
                            onChange={(e) => handleRoiParamChange('roiTimeSaved', e.target.value)}
                            onBlur={() => handleSaveRoiParams()}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-center focus:outline-none focus:border-emerald-500 text-xs font-bold"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-slate-400 mb-1 font-semibold" title="Taxa histórica de falhas/erros sem o sistema">% Erro AS IS</label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={roiParams.roiErrorRateBefore}
                            onChange={(e) => handleRoiParamChange('roiErrorRateBefore', e.target.value)}
                            onBlur={() => handleSaveRoiParams()}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-center focus:outline-none focus:border-emerald-500 text-xs font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1 font-semibold" title="Taxa esperada de falhas/erros com o novo sistema">% Erro TO BE</label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={roiParams.roiErrorRateAfter}
                            onChange={(e) => handleRoiParamChange('roiErrorRateAfter', e.target.value)}
                            onBlur={() => handleSaveRoiParams()}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-center focus:outline-none focus:border-emerald-500 text-xs font-bold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-400 mb-1 font-semibold" title="Custo financeiro unitário caso um erro aconteça no campo">Custo Unitário de um Erro (R$)</label>
                        <input
                          type="number"
                          min="0"
                          value={roiParams.roiCostError}
                          onChange={(e) => handleRoiParamChange('roiCostError', e.target.value)}
                          onBlur={() => handleSaveRoiParams()}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-center focus:outline-none focus:border-emerald-500 text-xs font-bold"
                        />
                      </div>

                      {/* Calculations breakdown */}
                      <div className="p-2.5 bg-slate-950/80 border border-slate-900 rounded-xl space-y-1 font-mono text-[9px] text-slate-400 leading-normal">
                        <div className="flex justify-between">
                          <span>Custo Dev:</span>
                          <span className="text-white font-bold">R$ {devCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Economia/mês:</span>
                          <span className="text-emerald-400 font-bold">R$ {monthlyGains.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between border-t border-slate-900 pt-1">
                          <span>Payback:</span>
                          <span className="text-amber-400 font-extrabold">{paybackMonths} {paybackMonths === '1.0' || paybackMonths === '1' ? 'mês' : 'meses'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>ROI (12 meses):</span>
                          <span className={`font-extrabold ${roiPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {roiPercent >= 0 ? `+${roiPercent}` : roiPercent}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      handleSaveRoiParams()
                    }}
                    className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95"
                  >
                    <Save className="w-4 h-4" />
                    Salvar ROI
                  </button>
                </div>

                {/* PRD Lessons Learned */}
                <div className="lg:col-span-4 bg-slate-900/40 border border-slate-850 rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-4 flex-1 flex flex-col">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-emerald-400" />
                      Lições Aprendidas do Projeto
                    </h4>

                    <div className="text-xs flex-1 flex flex-col justify-start">
                      <label className="block text-slate-400 mb-1 font-semibold">Anotações de Fechamento</label>
                      <textarea
                        value={dates.lessonsLearned}
                        onChange={(e) => handleDateChange('lessonsLearned', e.target.value)}
                        placeholder="Quais foram os principais aprendizados técnicos ou de negócio? O que podemos melhorar nas estimativas dos próximos projetos?"
                        rows={6}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 placeholder-slate-700 focus:outline-none focus:border-emerald-500 leading-normal flex-1 text-xs"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleSaveCronograma}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-955 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md shadow-emerald-500/10"
                  >
                    <Save className="w-4 h-4" />
                    Salvar Fechamento & Lições
                  </button>
                </div>
              </>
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
                    onClick={handleExportBugsToCSV}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 transition-all active:scale-95 shadow-md shadow-emerald-600/10"
                  >
                    📥 Exportar Excel (CSV)
                  </button>

                  <button
                    onClick={handleAddBug}
                    className="bg-slate-955 border border-slate-800 hover:border-slate-700 text-white px-3 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 transition-all active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[3px]" />
                    Adicionar Bug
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
              <div className="border border-slate-850 bg-slate-900/30 rounded-xl overflow-hidden min-h-[200px]">
                {/* Header Row */}
                <div className="grid grid-cols-12 bg-slate-900/80 px-4 py-2.5 text-slate-400 font-bold border-b border-slate-850 text-[10px] uppercase font-mono text-left">
                  <span className="col-span-2">Tela / Componente</span>
                  <span className="col-span-2">Relator</span>
                  <span className="col-span-2">Título do Bug</span>
                  <span className="col-span-2">Descrição da Falha</span>
                  <span className="col-span-1 text-center">Farol</span>
                  <span className="col-span-1">Status</span>
                  <span className="col-span-1 text-center">Pub?</span>
                  <span className="col-span-1">Observações</span>
                </div>

                {/* Body Rows */}
                <div className="divide-y divide-slate-850">
                  {filteredBugs.length === 0 ? (
                    <p className="text-slate-500 text-center py-16 text-xs font-medium bg-slate-950/20">
                      Nenhum bug cadastrado neste ambiente até o momento.
                    </p>
                  ) : (
                    filteredBugs.map((bug) => (
                      <div key={bug.id} className="grid grid-cols-12 px-4 py-2 items-center hover:bg-slate-900/20 text-slate-300 gap-3 text-left">
                        {/* Tela */}
                        <div className="col-span-2">
                          <input
                            type="text"
                            value={bug.screen}
                            onChange={(e) => handleUpdateBugField(bug.id, 'screen', e.target.value)}
                            placeholder="Ex: Login"
                            className="w-full bg-transparent border-0 focus:ring-1 focus:ring-amber-500/30 focus:bg-slate-900/60 rounded px-2 py-1 text-white text-xs focus:outline-none transition-all placeholder-slate-700"
                          />
                        </div>

                        {/* Quem Identificou */}
                        <div className="col-span-2">
                          <input
                            type="text"
                            value={bug.reporter}
                            onChange={(e) => handleUpdateBugField(bug.id, 'reporter', e.target.value)}
                            placeholder="Ex: Carlos M."
                            className="w-full bg-transparent border-0 focus:ring-1 focus:ring-amber-500/30 focus:bg-slate-900/60 rounded px-2 py-1 text-slate-400 text-xs focus:outline-none transition-all placeholder-slate-700"
                          />
                        </div>

                        {/* Título */}
                        <div className="col-span-2">
                          <input
                            type="text"
                            value={bug.title}
                            onChange={(e) => handleUpdateBugField(bug.id, 'title', e.target.value)}
                            placeholder="Ex: Erro no cálculo"
                            className="w-full bg-transparent border-0 focus:ring-1 focus:ring-amber-500/30 focus:bg-slate-900/60 rounded px-2 py-1 text-white font-medium text-xs focus:outline-none transition-all placeholder-slate-700"
                          />
                        </div>

                        {/* Descrição */}
                        <div className="col-span-2">
                          <textarea
                            value={bug.description}
                            onChange={(e) => handleUpdateBugField(bug.id, 'description', e.target.value)}
                            placeholder="Descrição da falha..."
                            rows={1}
                            className="w-full bg-transparent border-0 focus:ring-1 focus:ring-amber-500/30 focus:bg-slate-900/60 rounded px-2 py-1 text-slate-350 text-xs focus:outline-none transition-all resize-y h-7 min-h-[28px] leading-normal placeholder-slate-700"
                          />
                        </div>

                        {/* Farol */}
                        <div className="col-span-1 text-center">
                          <select
                            value={bug.severity}
                            onChange={(e) => handleUpdateBugField(bug.id, 'severity', e.target.value)}
                            className="bg-slate-900/60 border border-slate-850 rounded px-1.5 py-0.5 text-white font-bold cursor-pointer text-center text-xs focus:outline-none focus:border-amber-500"
                          >
                            <option value="!">! (Baixa)</option>
                            <option value="!!">!! (Média)</option>
                            <option value="!!!">!!! (Crítica)</option>
                          </select>
                        </div>

                        {/* Status */}
                        <div className="col-span-1">
                          <select
                            value={bug.status}
                            onChange={(e) => handleUpdateBugField(bug.id, 'status', e.target.value)}
                            className={`w-full bg-slate-900/60 border border-slate-850 rounded px-1.5 py-0.5 font-bold cursor-pointer text-xs focus:outline-none focus:border-amber-500 ${bug.status === 'Concluído'
                                ? 'text-emerald-400'
                                : bug.status === 'Em Validação'
                                  ? 'text-purple-400'
                                  : bug.status === 'Em Andamento'
                                    ? 'text-blue-400'
                                    : 'text-slate-400'
                              }`}
                          >
                            <option value="Não Iniciado">Não Iniciado</option>
                            <option value="Em Andamento">Em Andamento</option>
                            <option value="Em Validação">Em Validação</option>
                            <option value="Concluído">Concluído</option>
                          </select>
                        </div>

                        {/* Pub? */}
                        <div className="col-span-1 text-center">
                          <select
                            value={bug.published}
                            onChange={(e) => handleUpdateBugField(bug.id, 'published', e.target.value)}
                            className={`bg-slate-900/60 border border-slate-850 rounded px-1.5 py-0.5 font-bold text-center cursor-pointer text-xs focus:outline-none focus:border-amber-500 ${bug.published === 'SIM' ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                          >
                            <option value="NÃO">NÃO</option>
                            <option value="SIM">SIM</option>
                          </select>
                        </div>

                        {/* Observações & Delete */}
                        <div className="col-span-1 flex items-center justify-between gap-1">
                          <input
                            type="text"
                            value={bug.observation || ''}
                            onChange={(e) => handleUpdateBugField(bug.id, 'observation', e.target.value)}
                            placeholder="Notas..."
                            className="w-full bg-transparent border-0 focus:ring-1 focus:ring-amber-500/30 focus:bg-slate-900/60 rounded px-2 py-1 text-slate-450 text-xs focus:outline-none transition-all placeholder-slate-700"
                          />
                          <button
                            onClick={() => handleRemoveBug(bug.id)}
                            className="text-slate-500 hover:text-rose-500 transition-colors p-1"
                            title="Remover Bug"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )
    }
