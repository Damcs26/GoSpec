import React, { useState, useEffect } from 'react'
import {
  Save,
  TrendingUp,
  FileText,
  Calendar,
  Info,
  Sparkles
} from 'lucide-react'

// Formatação de Data Brasil
const formatDateToBR = (dateStr) => {
  if (!dateStr) return 'A definir'
  const parts = dateStr.split('-')
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`
  }
  return dateStr
}

export function ManagementPanel({ project, onSaveProject }) {
  // Local state for dates and inputs
  const [dates, setDates] = useState({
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
      setDates({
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
    }
  }, [project])

  const handleDateChange = (field, value) => {
    setDates(prev => ({ ...prev, [field]: value }))
  }

  const handleRoiParamChange = (field, value) => {
    setRoiParams(prev => {
      const val = parseFloat(value)
      const updated = { ...prev, [field]: isNaN(val) ? 0 : val }
      return updated
    })
  }

  // Save Business Case and Dates
  const handleSaveData = (paramsToSave = roiParams, datesToSave = dates) => {
    const updatedProject = {
      ...project,
      ...datesToSave,
      ...paramsToSave
    }
    onSaveProject(updatedProject)
  }

  // Auto-preencher dados de teste apenas para este painel
  const handleFillTestData = () => {
    const mockDates = {
      actualDevEndDate: '2026-07-19',
      actualHoursSpent: 42,
      lessonsLearned: 'O processo de homologação transcorreu com alta participação do time de negócios. O ambiente de HML se mostrou estável, permitindo a detecção precoce de inconsistências no cálculo tributário. Para os próximos projetos, recomenda-se manter a mesma margem de contingência no cronograma.'
    }

    const mockRoiParams = {
      roiHoursSpentBefore: 120,
      roiOperatorHourRate: 75,
      roiHoursSpentAfter: 30,
      roiCostError: 200,
      roiErrorRateBefore: 15,
      roiErrorRateAfter: 2
    }

    setDates(mockDates)
    setRoiParams(mockRoiParams)
    handleSaveData(mockRoiParams, mockDates)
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

  // Financial calculations
  const hourVal = parseFloat(project.hourValue) || 120
  const devCost = totalPlannedHours * hourVal

  // AS IS Costs
  const costTimeBefore = (parseFloat(roiParams.roiHoursSpentBefore || 0) * parseFloat(roiParams.roiOperatorHourRate || 0))
  const costErrorBefore = (parseFloat(roiParams.roiErrorRateBefore || 0) * parseFloat(roiParams.roiCostError || 0))
  const totalCostBefore = costTimeBefore + costErrorBefore

  // TO BE Costs
  const costTimeAfter = (parseFloat(roiParams.roiHoursSpentAfter || 0) * parseFloat(roiParams.roiOperatorHourRate || 0))
  const costErrorAfter = (parseFloat(roiParams.roiErrorRateAfter || 0) * parseFloat(roiParams.roiCostError || 0))
  const totalCostAfter = costTimeAfter + costErrorAfter

  // Gains
  const monthlyGains = Math.max(0, totalCostBefore - totalCostAfter)
  const annualGains = monthlyGains * 12
  const roiPercent = devCost > 0 ? Math.round(((annualGains - devCost) / devCost) * 100) : 0
  const paybackMonths = monthlyGains > 0 ? (devCost / monthlyGains).toFixed(1) : 'N/A'

  return (
    <div className="bg-slate-955 border border-slate-800 rounded-2xl p-6 flex flex-col justify-start flex-1 min-h-[550px] text-left space-y-6">
      
      {/* Top Header */}
      <div className="flex justify-between items-center border-b border-slate-900 pb-4 flex-wrap gap-4">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            Custos, Viabilidade & Business Case
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Analise a viabilidade financeira do projeto (AS IS vs TO BE), valide prazos executados e registre lições aprendidas.</p>
        </div>

        <button
          onClick={handleFillTestData}
          className="px-3.5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/10 active:scale-95 border border-indigo-500/20"
          title="Preencher todos os campos com dados de teste fictícios"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
          Auto-Preencher Gerencial
        </button>
      </div>

      {/* Row 1: Business Case - 12 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-900/40 border border-slate-850 rounded-2xl p-5">
        
        {/* Left column (Form inputs) - 8 cols */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Simulação do Estudo de Viabilidade</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Compare a ineficiência operacional atual (AS IS) com as projeções pós-implantação (TO BE).</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Cenário AS IS */}
            <div className="space-y-4 bg-slate-950/40 border border-slate-900 rounded-xl p-4">
              <span className="text-[10px] text-amber-500 font-extrabold uppercase tracking-wider block border-b border-slate-900 pb-1.5 font-mono">Cenário Atual (AS IS)</span>
              
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Horas Manual / Mês</label>
                  <input
                    type="number"
                    min="0"
                    value={roiParams.roiHoursSpentBefore}
                    onChange={(e) => handleRoiParamChange('roiHoursSpentBefore', e.target.value)}
                    onBlur={() => handleSaveData()}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-white font-mono text-center focus:outline-none focus:border-amber-500 font-bold"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">Tempo total gasto pela equipe de operação realizando o processo de forma manual a cada mês.</span>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Custo Hora Operador (R$)</label>
                  <input
                    type="number"
                    min="0"
                    value={roiParams.roiOperatorHourRate}
                    onChange={(e) => handleRoiParamChange('roiOperatorHourRate', e.target.value)}
                    onBlur={() => handleSaveData()}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-white font-mono text-center focus:outline-none focus:border-amber-500 font-bold"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">Custo médio ponderado por hora (salário + encargos indiretos) do colaborador.</span>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Erros & Retrabalho / Mês</label>
                  <input
                    type="number"
                    min="0"
                    value={roiParams.roiErrorRateBefore}
                    onChange={(e) => handleRoiParamChange('roiErrorRateBefore', e.target.value)}
                    onBlur={() => handleSaveData()}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-white font-mono text-center focus:outline-none focus:border-amber-500 font-bold"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">Média mensal de incidentes, falhas operacionais ou inconsistências de dados registradas.</span>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Prejuízo por Erro (R$)</label>
                  <input
                    type="number"
                    min="0"
                    value={roiParams.roiCostError}
                    onChange={(e) => handleRoiParamChange('roiCostError', e.target.value)}
                    onBlur={() => handleSaveData()}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-white font-mono text-center focus:outline-none focus:border-amber-500 font-bold"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">Multas, retrabalho de digitação ou perda financeira direta decorrente de um único erro operacional.</span>
                </div>
              </div>
            </div>

            {/* Cenário TO BE */}
            <div className="space-y-4 bg-slate-950/40 border border-slate-900 rounded-xl p-4 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-wider block border-b border-slate-900 pb-1.5 font-mono">Cenário Projetado (TO BE)</span>
                
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Horas Automatizadas / Mês</label>
                    <input
                      type="number"
                      min="0"
                      value={roiParams.roiHoursSpentAfter}
                      onChange={(e) => handleRoiParamChange('roiHoursSpentAfter', e.target.value)}
                      onBlur={() => handleSaveData()}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-white font-mono text-center focus:outline-none focus:border-emerald-500 font-bold"
                    />
                    <span className="text-[10px] text-slate-500 mt-1 block">Expectativa de tempo mensal gasto para a mesma operação após o sistema estar ativo.</span>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Erros Projetados / Mês</label>
                    <input
                      type="number"
                      min="0"
                      value={roiParams.roiErrorRateAfter}
                      onChange={(e) => handleRoiParamChange('roiErrorRateAfter', e.target.value)}
                      onBlur={() => handleSaveData()}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-white font-mono text-center focus:outline-none focus:border-emerald-500 font-bold"
                    />
                    <span className="text-[10px] text-slate-500 mt-1 block">Expectativa residual de falhas mensais com as validações automáticas do sistema ativo.</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-950/60 border border-slate-900 rounded-lg text-[10px] text-slate-400 leading-normal flex gap-2">
                <Info className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Os dados do Business Case mostram aos donos do projeto se a economia obtida justifica o investimento do desenvolvimento.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right column (Results and return metrics) - 4 cols */}
        <div className="lg:col-span-4 bg-slate-950/60 border border-slate-850 rounded-xl p-5 flex flex-col justify-between gap-5 text-xs">
          <div className="space-y-4">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block border-b border-slate-900 pb-1.5 font-mono">Retorno Financeiro Esperado</span>
            
            <div className="space-y-2.5 font-mono text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-900/60">
                <span className="text-slate-500">Investimento Dev:</span>
                <span className="text-white font-bold">R$ {devCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              
              <div className="flex justify-between items-center py-1 border-b border-slate-900/60">
                <span className="text-slate-500">Custo Atual (AS IS):</span>
                <span className="text-rose-400 font-bold">R$ {totalCostBefore.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês</span>
              </div>
              
              <div className="flex justify-between items-center py-1 border-b border-slate-900/60">
                <span className="text-slate-500">Custo Novo (TO BE):</span>
                <span className="text-emerald-400 font-semibold">R$ {totalCostAfter.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês</span>
              </div>
              
              <div className="flex justify-between items-center py-1.5 border-b border-slate-900/60">
                <span className="text-slate-400 font-semibold">Economia Estimada:</span>
                <span className="text-emerald-400 font-extrabold text-sm">R$ {monthlyGains.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês</span>
              </div>
              
              <div className="flex justify-between items-center py-1.5 border-b border-slate-900/60">
                <span className="text-slate-400">Tempo de Payback:</span>
                <span className="text-amber-400 font-extrabold text-sm">{paybackMonths} {paybackMonths === '1.0' || paybackMonths === '1' ? 'mês' : 'meses'}</span>
              </div>
              
              <div className="flex justify-between items-center py-1.5">
                <span className="text-slate-400">ROI Projetado (Ano):</span>
                <span className={`text-base font-black ${roiPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {roiPercent >= 0 ? `+${roiPercent}` : roiPercent}%
                </span>
              </div>
            </div>

            {/* Explicação pedagógica do ROI com variáveis reais */}
            <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl text-[10px] text-slate-400 leading-normal space-y-2">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                📊 Como o ROI do projeto é calculado?
              </span>
              <div className="space-y-1 font-mono text-[9px] text-slate-400">
                <div className="flex justify-between">
                  <span>1. Economia Anual:</span>
                  <span className="text-slate-350">R$ {annualGains.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between">
                  <span>2. Retorno Líquido:</span>
                  <span className="text-slate-350">R$ {(annualGains - devCost).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between border-t border-slate-800/80 pt-1 mt-1 font-bold">
                  <span>3. ROI Final:</span>
                  <span className={roiPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {roiPercent >= 0 ? `+${roiPercent}` : roiPercent}%
                  </span>
                </div>
              </div>
              <p className="text-[9px] text-slate-500 leading-normal border-t border-slate-800/50 pt-1.5">
                Fórmula: <code className="text-amber-400 font-bold bg-slate-950 px-1 py-0.2 rounded font-mono">((Ganho Anual - Investimento) ÷ Investimento) × 100</code>. Mede o retorno proporcional gerado pelo projeto frente ao seu custo de desenvolvimento no primeiro ano.
              </p>
            </div>

            <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-lg text-[10px] text-slate-400 leading-normal">
              💡 <b>Ganho Qualitativo:</b> Redução de retrabalho operacional, mitigação de riscos fiscais/de segurança e melhora do clima interno (eNPS) ao eliminar processos repetitivos.
            </div>
          </div>

          <button
            onClick={() => handleSaveData()}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md shadow-emerald-500/10 font-sans"
          >
            <Save className="w-4 h-4" />
            Salvar Business Case
          </button>
        </div>
      </div>

      {/* Row 2: Metrics and Lessons Learned - 6/6 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Metric close card - 6 columns */}
        <div className="lg:col-span-6 bg-slate-900/40 border border-slate-850 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-purple-400" />
              Métricas de Fechamento & Assertividade
            </h4>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Término Real do Desenvolvimento</label>
                <input
                  type="date"
                  value={dates.actualDevEndDate}
                  onChange={(e) => handleDateChange('actualDevEndDate', e.target.value)}
                  onBlur={() => handleSaveData()}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-white font-mono text-center focus:outline-none focus:border-purple-500"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">A data em que de fato encerrou o desenvolvimento das sprints (usada para calcular desvios de cronograma).</span>
                <div className="mt-2.5 flex justify-between text-[11px] bg-slate-950/60 p-2 rounded-lg border border-slate-900">
                  <span className="text-slate-500 font-mono">Desvio de Prazo:</span>
                  <span className={`font-bold font-mono ${dateDelayColor}`}>{dateDelayText}</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Tempo Real Gasto (Total Horas)</label>
                <input
                  type="number"
                  min="0"
                  value={dates.actualHoursSpent}
                  onChange={(e) => handleDateChange('actualHoursSpent', e.target.value)}
                  onBlur={() => handleSaveData()}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-white font-mono text-center focus:outline-none focus:border-purple-500"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">Total de horas consumidas pela equipe de desenvolvimento para entregar os escopos planejados.</span>
                <div className="mt-2.5 flex justify-between items-center text-[11px] bg-slate-950/60 p-2 rounded-lg border border-slate-900">
                  <span className="text-slate-500 font-mono">Comparação de Horas:</span>
                  <div className="flex gap-4">
                    <span>Planejado: <b className="text-white font-mono">{totalPlannedHours}h</b></span>
                    <span>Real: <b className="text-white font-mono">{dates.actualHoursSpent}h</b></span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-950/80 border border-slate-900 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase block">Assertividade de Estimativa</span>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Nível de acerto do planejamento inicial vs realidade executada.</span>
                </div>
                <span className={`text-xl font-extrabold font-mono ${assertivenessIndex >= 85 ? 'text-emerald-400' : assertivenessIndex >= 70 ? 'text-amber-400' : 'text-rose-400'}`}>
                  {assertivenessIndex}%
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleSaveData()}
            className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 font-sans"
          >
            <Save className="w-4 h-4" />
            Salvar Horas e Fechamento
          </button>
        </div>

        {/* Lessons learned card - 6 columns */}
        <div className="lg:col-span-6 bg-slate-900/40 border border-slate-850 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4 flex-1 flex flex-col">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-emerald-400" />
              Lições Aprendidas do Projeto
            </h4>

            <div className="text-xs flex-1 flex flex-col justify-start">
              <label className="block text-slate-300 font-semibold mb-1">Anotações de Fechamento</label>
              <textarea
                value={dates.lessonsLearned}
                onChange={(e) => handleDateChange('lessonsLearned', e.target.value)}
                onBlur={() => handleSaveData()}
                placeholder="Quais foram os principais aprendizados técnicos ou de negócio? O que podemos melhorar nas estimativas dos próximos projetos?"
                rows={10}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-slate-200 placeholder-slate-700 focus:outline-none focus:border-purple-500 leading-normal flex-1 text-xs"
              />
              <span className="text-[10px] text-slate-550 mt-1 block">Espaço para registrar aprendizados do time (técnicos ou organizacionais) para projetos futuros.</span>
            </div>
          </div>

          <button
            onClick={() => handleSaveData()}
            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md shadow-purple-600/10 font-sans"
          >
            <Save className="w-4 h-4" />
            Salvar Lições Aprendidas
          </button>
        </div>

      </div>

    </div>
  )
}
