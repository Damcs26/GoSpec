import React, { useState, useEffect } from 'react'
import {
  FileText,
  HelpCircle,
  Settings,
  Plus,
  Trash2,
  Save,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  CheckSquare,
  Clock,
  AlertCircle,
  HelpCircle as QuestionIcon,
  Edit,
  Info,
  Users,
  X,
  Upload,
  Image as ImageIcon,
  Maximize2,
  Eye,
  Sparkles,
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

const SECTOR_OPTIONS = [
  'Tecnologia / Engenharia',
  'Vendas / Comercial',
  'Financeiro / Faturamento',
  'Atendimento / Suporte'
]

export function ProjectWizard({ project, onSaveProject }) {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({ ...project })

  // States for Gemini API Key and loading states
  const [localApiKey, setLocalApiKey] = useState(localStorage.getItem('golive_gemini_api_key') || '')
  const [isLoadingAI, setIsLoadingAI] = useState(false)
  const [aiError, setAiError] = useState(null)

  // States for structured Step 2 questions
  const [currentScenarioQ1, setCurrentScenarioQ1] = useState('')
  const [currentScenarioQ2, setCurrentScenarioQ2] = useState('')
  const [currentScenarioQ3, setCurrentScenarioQ3] = useState('')
  const [toBeQ1, setToBeQ1] = useState('')
  const [toBeQ2, setToBeQ2] = useState('')
  const [rulesQ1, setRulesQ1] = useState('')
  const [rulesQ2, setRulesQ2] = useState('')
  const [rulesQ3, setRulesQ3] = useState('')

  // Personas modal & tooltip state
  const [isPersonaModalOpen, setIsPersonaModalOpen] = useState(false)
  const [editingPersonaId, setEditingPersonaId] = useState(null)
  const [personaForm, setPersonaForm] = useState({
    sector: SECTOR_OPTIONS[0],
    objectives: ''
  })
  const [activeInfoHoverId, setActiveInfoHoverId] = useState(null)

  // Step 2 sub-tab and diagram preview state
  const [step2SubTab, setStep2SubTab] = useState('asis') // 'asis' | 'tobe'
  const [expandedDiagramUrl, setExpandedDiagramUrl] = useState(null)

  // Sync API Key state immediately when changed in settings
  useEffect(() => {
    const handleStorageChange = () => {
      setLocalApiKey(localStorage.getItem('golive_gemini_api_key') || '')
    }
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  // Revisions sub-form state
  const [newRev, setNewRev] = useState({
    description: 'Emissão inicial',
    author: '',
    reviewer: '',
    date: new Date().toISOString().split('T')[0]
  })

  // Technical Tasks sub-form state
  const [newTask, setNewTask] = useState({
    category: 'frontend',
    title: '',
    hours: '8',
    optimisticHours: '6',
    mostLikelyHours: '8',
    pessimisticHours: '12',
    difficulty: 'medium',
    sprint: '1'
  })

  const parseAsIsField = (text) => {
    if (!text) return ['', '', '']
    const lines = text.split('\n')
    let q1 = '', q2 = '', q3 = ''
    let hasSpecificMatch = false
    lines.forEach(line => {
      if (line.startsWith('1. Pessoas envolvidas:')) {
        q1 = line.substring('1. Pessoas envolvidas:'.length).trim()
        hasSpecificMatch = true
      } else if (line.startsWith('2. Fluxo atual:')) {
        q2 = line.substring('2. Fluxo atual:'.length).trim()
        hasSpecificMatch = true
      } else if (line.startsWith('3. Gargalo/Dor:')) {
        q3 = line.substring('3. Gargalo/Dor:'.length).trim()
        hasSpecificMatch = true
      }
    })
    if (!hasSpecificMatch) {
      lines.forEach(line => {
        if (line.startsWith('1. ')) {
          q1 = line.substring(3).replace(/^(Pessoas envolvidas:)\s*/, '').trim()
        } else if (line.startsWith('2. ')) {
          q2 = line.substring(3).replace(/^(Fluxo atual:)\s*/, '').trim()
        } else if (line.startsWith('3. ')) {
          q3 = line.substring(3).replace(/^(Gargalo\/Dor:)\s*/, '').trim()
        }
      })
      if (!q1 && !q2 && !q3 && text) {
        q2 = text
      }
    }
    return [q1, q2, q3]
  }

  const parseToBeField = (text) => {
    if (!text) return ['', '']
    const lines = text.split('\n')
    let q1 = '', q2 = '', q3 = ''
    let hasSpecificMatch = false
    lines.forEach(line => {
      if (line.startsWith('1. Facilidade ou automação esperada:')) {
        q1 = line.substring('1. Facilidade ou automação esperada:'.length).trim()
        hasSpecificMatch = true
      } else if (line.startsWith('2. Fluxo ideal passo a passo:')) {
        q2 = line.substring('2. Fluxo ideal passo a passo:'.length).trim()
        hasSpecificMatch = true
      }
    })
    if (!hasSpecificMatch) {
      lines.forEach(line => {
        if (line.startsWith('1. ')) {
          q1 = line.substring(3).replace(/^(Facilidades esperadas:|O que deseja que seja facilitado com o projeto\?)\s*/, '').trim()
        } else if (line.startsWith('2. ')) {
          q2 = line.substring(3).replace(/^(Expectativa pós-dev:|O que espera após o desenvolvimento\?)\s*/, '').trim()
        } else if (line.startsWith('3. ')) {
          q3 = line.substring(3).replace(/^(Fluxo ideal:|Qual seria o fluxo IDEAL\?)\s*/, '').trim()
        }
      })
      if (q3) {
        q1 = `${q1}\nExpectativa: ${q2}`
        q2 = q3
      }
      if (!q1 && !q2 && text) {
        q1 = text
      }
    }
    return [q1, q2]
  }

  const parseRulesField = (text) => {
    if (!text) return ['', '', '']
    const lines = text.split('\n')
    let q1 = '', q2 = '', q3 = ''
    let hasSpecificMatch = false
    lines.forEach(line => {
      if (line.startsWith('1. Validação de Entrada:')) {
        q1 = line.substring('1. Validação de Entrada:'.length).trim()
        hasSpecificMatch = true
      } else if (line.startsWith('2. Acesso e Segurança:')) {
        q2 = line.substring('2. Acesso e Segurança:'.length).trim()
        hasSpecificMatch = true
      } else if (line.startsWith('3. Processamento e Concorrência:')) {
        q3 = line.substring('3. Processamento e Concorrência:'.length).trim()
        hasSpecificMatch = true
      }
    })
    if (!hasSpecificMatch) {
      lines.forEach(line => {
        if (line.startsWith('1. ')) {
          q1 = line.substring(3).trim()
        } else if (line.startsWith('2. ')) {
          q2 = line.substring(3).trim()
        } else if (line.startsWith('3. ')) {
          q3 = line.substring(3).trim()
        }
      })
      if (!q1 && !q2 && !q3 && text) {
        q1 = text
      }
    }
    return [q1, q2, q3]
  }

  // Sync state if active project shifts (different project selected)
  useEffect(() => {
    if (project) {
      const [asIsQ1, asIsQ2, asIsQ3] = parseAsIsField(project.currentScenarioUser)
      setCurrentScenarioQ1(asIsQ1)
      setCurrentScenarioQ2(asIsQ2)
      setCurrentScenarioQ3(asIsQ3)

      let personasList = project.personas || []
      if (personasList.length === 0 && asIsQ1) {
        personasList = [{ id: 'per_init', sector: 'Tecnologia / Engenharia', objectives: asIsQ1 }]
      }

      setFormData({ ...project, personas: personasList })
      setStep(1)

      const [tbQ1, tbQ2] = parseToBeField(project.toBeScenario)
      setToBeQ1(tbQ1)
      setToBeQ2(tbQ2)

      const [rQ1, rQ2, rQ3] = parseRulesField(project.businessRules)
      setRulesQ1(rQ1)
      setRulesQ2(rQ2)
      setRulesQ3(rQ3)
    }
  }, [project?.id])

  const handleOpenAddPersona = () => {
    setEditingPersonaId(null)
    setPersonaForm({ sector: SECTOR_OPTIONS[0], objectives: '' })
    setIsPersonaModalOpen(true)
  }

  const handleEditPersona = (persona) => {
    setEditingPersonaId(persona.id)
    setPersonaForm({ sector: persona.sector || SECTOR_OPTIONS[0], objectives: persona.objectives || '' })
    setIsPersonaModalOpen(true)
  }

  const handleDeletePersona = (id) => {
    const updatedPersonas = (formData.personas || []).filter(p => p.id !== id)
    const personasSummary = updatedPersonas.map(p => `${p.sector}: ${(p.objectives || '').replace(/\n/g, ' ')}`).join(' | ')
    setCurrentScenarioQ1(personasSummary)

    const combinedAsIs = `1. Pessoas envolvidas: ${personasSummary}\n2. Fluxo atual: ${currentScenarioQ2}\n3. Gargalo/Dor: ${currentScenarioQ3}`
    const updated = {
      ...formData,
      personas: updatedPersonas,
      currentScenarioUser: combinedAsIs
    }
    setFormData(updated)
    onSaveProject(updated, true)
  }

  const handleSavePersona = () => {
    if (!personaForm.sector) return
    let updatedPersonas = [...(formData.personas || [])]
    if (editingPersonaId) {
      updatedPersonas = updatedPersonas.map(p =>
        p.id === editingPersonaId
          ? { ...p, sector: personaForm.sector, objectives: personaForm.objectives }
          : p
      )
    } else {
      updatedPersonas.push({
        id: `per_${Date.now()}`,
        sector: personaForm.sector,
        objectives: personaForm.objectives
      })
    }

    const personasSummary = updatedPersonas.map(p => `${p.sector}: ${(p.objectives || '').replace(/\n/g, ' ')}`).join(' | ')
    setCurrentScenarioQ1(personasSummary)

    const combinedAsIs = `1. Pessoas envolvidas: ${personasSummary}\n2. Fluxo atual: ${currentScenarioQ2}\n3. Gargalo/Dor: ${currentScenarioQ3}`
    const updated = {
      ...formData,
      personas: updatedPersonas,
      currentScenarioUser: combinedAsIs
    }
    setFormData(updated)
    onSaveProject(updated, true)
    setIsPersonaModalOpen(false)
  }

  const handleDiagramUpload = (e, field) => {
    const file = e.target.files && e.target.files[0]
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        alert('O arquivo é muito grande. Escolha uma imagem de até 8MB.')
        return
      }
      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result
        const updated = { ...formData, [field]: result }
        setFormData(updated)
        onSaveProject(updated, true)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveDiagram = (field) => {
    const updated = { ...formData, [field]: '' }
    setFormData(updated)
    onSaveProject(updated, true)
  }

  const handleAsIsSave = () => {
    const combined = `1. Pessoas envolvidas: ${currentScenarioQ1}\n2. Fluxo atual: ${currentScenarioQ2}\n3. Gargalo/Dor: ${currentScenarioQ3}`
    const updated = { ...formData, currentScenarioUser: combined }
    setFormData(updated)
    onSaveProject(updated, true)
  }

  const handleToBeSave = () => {
    const combined = `1. Facilidade ou automação esperada: ${toBeQ1}\n2. Fluxo ideal passo a passo: ${toBeQ2}`
    const updated = { ...formData, toBeScenario: combined }
    setFormData(updated)
    onSaveProject(updated, true)
  }

  const handleRulesSave = () => {
    const combined = `1. Validação de Entrada: ${rulesQ1}\n2. Acesso e Segurança: ${rulesQ2}\n3. Processamento e Concorrência: ${rulesQ3}`
    const updated = { ...formData, businessRules: combined }
    setFormData(updated)
    onSaveProject(updated, true)
  }

  const saveStep2Data = () => {
    const combinedAsIs = `1. Pessoas envolvidas: ${currentScenarioQ1}\n2. Fluxo atual: ${currentScenarioQ2}\n3. Gargalo/Dor: ${currentScenarioQ3}`
    const combinedToBe = `1. Facilidade ou automação esperada: ${toBeQ1}\n2. Fluxo ideal passo a passo: ${toBeQ2}`
    const combinedRules = `1. Validação de Entrada: ${rulesQ1}\n2. Acesso e Segurança: ${rulesQ2}\n3. Processamento e Concorrência: ${rulesQ3}`

    const updated = {
      ...formData,
      currentScenarioUser: combinedAsIs,
      toBeScenario: combinedToBe,
      businessRules: combinedRules
    }
    setFormData(updated)
    onSaveProject(updated, true)
  }

  const calculatePert = (o, m, p) => {
    const opt = parseFloat(o) || 0
    const ml = parseFloat(m) || 0
    const pess = parseFloat(p) || 0
    if (opt === 0 && ml === 0 && pess === 0) return 0
    return Math.round(((opt + 4 * ml + pess) / 6) * 10) / 10
  }

  const handlePertChange = (field, val) => {
    setNewTask(prev => {
      const updated = { ...prev, [field]: val }
      const opt = parseFloat(updated.optimisticHours) || 0
      const ml = parseFloat(updated.mostLikelyHours) || 0
      const pess = parseFloat(updated.pessimisticHours) || 0
      updated.hours = calculatePert(opt, ml, pess).toString()
      return updated
    })
  }

  // Helpers for calculations
  const totalHours = formData.tasks?.reduce((sum, t) => sum + t.hours, 0) || 0
  const totalCost = totalHours * formData.hourValue
  const maxSprint = formData.tasks && formData.tasks.length > 0
    ? Math.max(...formData.tasks.map(t => t.sprint))
    : 1

  // Smart Q&A generator rules
  const analyzeAndGenerateQuestions = () => {
    const asIs = (formData.currentScenarioUser || '').toLowerCase()
    const devs = (formData.currentScenarioDevs || '').toLowerCase()
    const toBe = (formData.toBeScenario || '').toLowerCase()
    const rules = (formData.businessRules || '').toLowerCase()
    const fullText = `${asIs} ${devs} ${toBe} ${rules}`

    if (fullText.trim().length < 30) {
      return ["Por favor, descreva melhor os cenários AS IS e TO BE nos passos anteriores para gerar as perguntas inteligentes."]
    }

    const generated = []

    // DB / Migration check
    if ((fullText.includes("banco") || fullText.includes("tabela") || fullText.includes("dados")) &&
      (!fullText.includes("migra") && !fullText.includes("carga") && !fullText.includes("cópia"))) {
      generated.push("Identificamos menção a banco de dados. Como será feito o processo de carga inicial ou migração de dados históricos legados?")
    }

    // Security check
    if (!fullText.includes("segurança") && !fullText.includes("permissão") && !fullText.includes("perfil") && !fullText.includes("acesso") && !fullText.includes("ad ")) {
      generated.push("Quais perfis de acesso terão autorização para interagir com este fluxo (ex: operador de campo, gestor, administrador)?")
    }

    // Rollback check
    if (!fullText.includes("erro") && !fullText.includes("falha") && !fullText.includes("rollback") && !fullText.includes("contingência")) {
      generated.push("Qual o mecanismo de contingência planejado se houver erro crítico ou timeout na integração do To-Be?")
    }

    // Performance / Tuning check
    if ((fullText.includes("lentidão") || fullText.includes("performance") || fullText.includes("pesado") || fullText.includes("lento")) &&
      (!fullText.includes("índice") && !fullText.includes("cache") && !fullText.includes("otimiza"))) {
      generated.push("Quais técnicas de otimização de performance (como cacheamento, paginação ou índices SQL) serão aplicadas para sanar a lentidão relatada?")
    }

    // AD integration specific check
    if (formData.approvers?.toLowerCase().includes("ad") || fullText.includes("diretório")) {
      generated.push("A integração com o AD Microsoft será em tempo real ou haverá sincronização assíncrona periódica de aprovadores?")
    }

    // Fallbacks if no specific trigger is met
    if (generated.length === 0) {
      generated.push("Há algum caso de exceção de negócio em que a regra geral de bloqueio do To-Be precise ser burlada ou liberada manualmente por um aprovador?")
      generated.push("Como serão realizados os testes de homologação com os usuários finais? Há planos de deploy com Feature Flags/Rollout gradual?")
    }

    return generated
  }

  //Gerador Perguntas AI
  const handleGenerateQuestionsWithAI = async () => {
    if (!localApiKey) return
    setIsLoadingAI(true)
    setAiError(null)
    const startTime = performance.now()

    try {
      const systemPrompt = `Você é um analista de requisitos de software e engenheiro de sistemas experiente em arquitetura de software e tecnologia da informação.
Analise a prospecção de cenário abaixo e crie exatamente 3 perguntas cruciais e específicas para identificar lacunas de lógica, riscos de concorrência, exceções de regras de negócios ou gargalos técnicos na solução desejada.

Dados do projeto:
- Título do Projeto: "${formData.title || ''}"
- Setor Solicitante: "${formData.requestingSector || ''}"
- Cenário Atual (AS IS): "${formData.currentScenarioUser || ''}"
- Diagnóstico de Engenharia: "${formData.currentScenarioDevs || ''}"
- Solução Proposta (TO BE): "${formData.toBeScenario || ''}"
- Regras de Negócio: "${formData.businessRules || ''}"

Retorne estritamente um array JSON contendo 3 objetos, no formato abaixo (não retorne nenhuma introdução ou formatação Markdown fora do JSON):
[
  { "question": "Pergunta técnica ou de negócio 1..." },
  { "question": "Pergunta técnica ou de negócio 2..." },
  { "question": "Pergunta técnica ou de negócio 3..." }
]`

      const modelsToTry = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-3.5-flash']
      let response = null
      let lastError = null
      let selectedModel = ''
      //gemini-2.0-flash modelo estável
      //Caso falhe, roda a fila até encontrar um modelo que funcione

      for (const modelName of modelsToTry) {
        let attempts = 0
        const maxAttempts = 2

        while (attempts < maxAttempts) {
          attempts++
          try {
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${localApiKey}`
            response = await fetch(endpoint, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                contents: [{
                  parts: [{
                    text: systemPrompt
                  }]
                }],
                generationConfig: {
                  responseMimeType: "application/json",
                  responseSchema: {
                    type: "ARRAY",
                    items: {
                      type: "OBJECT",
                      properties: {
                        question: { type: "STRING" }
                      },
                      required: ["question"]
                    }
                  }
                }
              })
            })

            if (response.ok) {
              selectedModel = modelName
              break
            } else {
              const errBody = await response.json().catch(() => ({}))
              lastError = new Error(`Erro na API (${modelName}): ${response.status} ${errBody.error?.message || response.statusText}`)
              console.warn(`Modelo ${modelName} falhou (tentativa ${attempts}/${maxAttempts}):`, lastError)

              if ((response.status === 503 || response.status === 429) && attempts < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, 1500))
                continue
              }
              break
            }
          } catch (e) {
            lastError = e
            console.warn(`Erro de rede para o modelo ${modelName} (tentativa ${attempts}/${maxAttempts}):`, e)
            if (attempts < maxAttempts) {
              await new Promise(resolve => setTimeout(resolve, 1500))
              continue
            }
            break
          }
        }

        if (response && response.ok) {
          break
        }
      }

      if (!response || !response.ok) {
        throw lastError || new Error("Todos os modelos da API do Gemini falharam ou estão sobrecarregados.")
      }

      const data = await response.json()
      const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text
      if (!textResponse) {
        throw new Error("A API retornou uma resposta sem texto.")
      }

      const parsedQuestions = JSON.parse(textResponse)
      if (!Array.isArray(parsedQuestions)) {
        throw new Error("Formato inválido de JSON retornado pelo modelo.")
      }

      const updatedQAs = parsedQuestions.map((item, idx) => ({
        id: 'qa_ai_' + Date.now() + '_' + idx,
        question: item.question,
        answer: ''
      }))

      const endTime = performance.now()
      const durationSeconds = ((endTime - startTime) / 1000).toFixed(2)

      const updated = {
        ...formData,
        questionsAndAnswers: updatedQAs,
        questionsGeneratedByAI: true,
        aiTelemetry: {
          model: selectedModel,
          time: durationSeconds,
          costEstimate: '< R$ 0,001'
        }
      }
      //Tratamento mensagem de erro para o usuário
      setFormData(updated)
      onSaveProject(updated)
    } catch (err) {
      console.error(err)

      let friendlyMsg = "Não foi possível conectar aos servidores de Inteligência Artificial da Google (Gemini) no momento. "
      if (err.message?.includes("503") || err.message?.includes("demand") || err.message?.includes("overloaded")) {
        friendlyMsg += "Os servidores gratuitos de IA estão sob alta demanda ou congestionados. Por favor, aguarde alguns instantes e tente novamente."
      } else if (err.message?.includes("APIKey") || err.message?.includes("key") || err.message?.includes("400") || err.message?.includes("403") || err.message?.includes("API key")) {
        friendlyMsg += "Sua chave de API do Gemini pode estar inválida ou sem permissão de acesso. Verifique as configurações no topo ⚙️."
      } else {
        friendlyMsg += "Isso pode ocorrer devido a restrições de rede local, chaves de API inválidas ou sobrecarga temporária da API gratuita."
      }
      friendlyMsg += " O sistema continuará no modo offline, utilizando perguntas locais abaixo para não interromper seu fluxo."

      setAiError(friendlyMsg)
    } finally {
      setIsLoadingAI(false)
    }
  }

  const generatedQuestions = analyzeAndGenerateQuestions()

  // Ensure formData.questionsAndAnswers exists and matches generated questions
  useEffect(() => {
    if (formData.questionsGeneratedByAI) return

    if (formData.currentScenarioUser || formData.currentScenarioDevs) {
      const qas = formData.questionsAndAnswers || []
      const updatedQAs = [...qas]

      generatedQuestions.forEach(qText => {
        const exists = updatedQAs.some(item => item.question === qText)
        if (!exists && qText !== "Por favor, descreva melhor os cenários AS IS e TO BE nos passos anteriores para gerar as perguntas inteligentes.") {
          updatedQAs.push({
            id: 'qa_' + Math.random().toString(36).substr(2, 9),
            question: qText,
            answer: ''
          })
        }
      })

      // Update if changed
      if (JSON.stringify(qas) !== JSON.stringify(updatedQAs)) {
        setFormData(prev => ({ ...prev, questionsAndAnswers: updatedQAs }))
      }
    }
  }, [formData.currentScenarioUser, formData.currentScenarioDevs, formData.toBeScenario, formData.businessRules, formData.questionsGeneratedByAI])

  const handleInputChange = (field, val) => {
    const updated = { ...formData, [field]: val }
    setFormData(updated)
    onSaveProject(updated, true)
  }

  // Revision Actions
  const handleAddRevision = (e) => {
    e.preventDefault()
    if (!newRev.author.trim() || !newRev.reviewer.trim()) return

    const revisions = [...(formData.revisions || []), { ...newRev, id: 'rev_' + Date.now() }]
    const updated = { ...formData, revisions }
    setFormData(updated)
    onSaveProject(updated)

    setNewRev({
      description: 'Revisão de escopo',
      author: '',
      reviewer: '',
      date: new Date().toISOString().split('T')[0]
    })
  }

  const handleRemoveRevision = (id) => {
    const revisions = (formData.revisions || []).filter(r => r.id !== id)
    const updated = { ...formData, revisions }
    setFormData(updated)
    onSaveProject(updated)
  }

  // Answer Questions
  const handleAnswerChange = (qaId, text) => {
    const qas = (formData.questionsAndAnswers || []).map(item => {
      if (item.id === qaId) {
        return { ...item, answer: text }
      }
      return item
    })
    const updated = { ...formData, questionsAndAnswers: qas }
    setFormData(updated)
    onSaveProject(updated)
  }

  // Tasks Actions
  const handleAddTask = (e) => {
    e.preventDefault()
    if (!newTask.title.trim()) return

    const opt = parseFloat(newTask.optimisticHours) || 0
    const ml = parseFloat(newTask.mostLikelyHours) || 8
    const pess = parseFloat(newTask.pessimisticHours) || 0

    if (opt > ml || ml > pess) {
      alert("Inconsistência nas estimativas: Otimista <= Provável <= Pessimista.")
      return
    }

    const pertHours = calculatePert(opt, ml, pess)

    const t = {
      id: 't_' + Date.now(),
      category: newTask.category,
      title: newTask.title,
      hours: pertHours,
      optimisticHours: opt,
      mostLikelyHours: ml,
      pessimisticHours: pess,
      difficulty: newTask.difficulty,
      sprint: parseInt(newTask.sprint) || 1,
      completed: false
    }

    // Automatically check sprint length and configure
    const sprints = [...(formData.sprintsConfig || [])]
    const sprintExists = sprints.some(s => s.sprintNumber === t.sprint)
    if (!sprintExists) {
      // Add missing sprint
      const lastSprint = sprints.length > 0 ? sprints[sprints.length - 1] : null
      const startDate = lastSprint
        ? new Date(new Date(lastSprint.endDate).getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0]
      const endDate = new Date(new Date(startDate).getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

      sprints.push({ sprintNumber: t.sprint, startDate, endDate, extended: false, status: 'nao_iniciada' })
    }

    const tasks = [...(formData.tasks || []), t]
    const updated = { ...formData, tasks, sprintsConfig: sprints }
    setFormData(updated)
    onSaveProject(updated)

    setNewTask({
      category: newTask.category,
      title: '',
      hours: '8',
      optimisticHours: '6',
      mostLikelyHours: '8',
      pessimisticHours: '12',
      difficulty: 'medium',
      sprint: newTask.sprint
    })
  }

  const handleRemoveTask = (id) => {
    const tasks = (formData.tasks || []).filter(t => t.id !== id)
    const updated = { ...formData, tasks }
    setFormData(updated)
    onSaveProject(updated)
  }

  const handleToggleTaskCompleted = (id) => {
    const tasks = (formData.tasks || []).map(t => {
      if (t.id === id) {
        return { ...t, completed: !t.completed }
      }
      return t
    })
    const updated = { ...formData, tasks }
    setFormData(updated)
    onSaveProject(updated)
  }

  //Arquitetura do Sistema
  const handleSuggestEstimate = () => {
    const asIs = (formData.currentScenarioUser || '').toLowerCase()
    const devs = (formData.currentScenarioDevs || '').toLowerCase()
    const toBe = (formData.toBeScenario || '').toLowerCase()
    const rules = (formData.businessRules || '').toLowerCase()
    const fullText = `${asIs} ${devs} ${toBe} ${rules}`

    // Core default task presets
    let suggestedTasks = [
      { id: 't_s_org', category: 'architecture', title: 'Organização do projeto, setup inicial de repositórios e governança ágil (PERT)', hours: 9, optimisticHours: 6, mostLikelyHours: 8, pessimisticHours: 16, difficulty: 'low', sprint: 1, completed: false },
      { id: 't_s1', category: 'architecture', title: 'Estruturação da arquitetura e provisionamento de infra', hours: 16, optimisticHours: 10, mostLikelyHours: 15, pessimisticHours: 26, difficulty: 'medium', sprint: 1, completed: false },
      { id: 't_s2', category: 'db', title: 'Modelagem do banco de dados e scripts de migração', hours: 12, optimisticHours: 8, mostLikelyHours: 12, pessimisticHours: 16, difficulty: 'medium', sprint: 1, completed: false },
      { id: 't_s3', category: 'backend', title: 'Desenvolvimento das APIs de backend e controllers', hours: 24, optimisticHours: 16, mostLikelyHours: 24, pessimisticHours: 32, difficulty: 'high', sprint: 1, completed: false },
      { id: 't_s4', category: 'frontend', title: 'Desenvolvimento de telas responsivas e componentes', hours: 24, optimisticHours: 16, mostLikelyHours: 24, pessimisticHours: 32, difficulty: 'medium', sprint: 2, completed: false },
      { id: 't_s5', category: 'backend', title: 'Cobertura de testes unitários e de integração', hours: 8, optimisticHours: 4, mostLikelyHours: 8, pessimisticHours: 12, difficulty: 'low', sprint: 2, completed: false }
    ]

    // Contextual tailoring:
    if (fullText.includes('relatório') || fullText.includes('dashboard') || fullText.includes('gráfico')) {
      suggestedTasks = [
        { id: 't_s_org', category: 'architecture', title: 'Organização e planejamento do roadmap analítico e validação de KPIs (PERT)', hours: 11, optimisticHours: 8, mostLikelyHours: 10, pessimisticHours: 18, difficulty: 'low', sprint: 1, completed: false },
        { id: 't_s1', category: 'architecture', title: 'Estruturação do repositório analítico de dados', hours: 16, optimisticHours: 12, mostLikelyHours: 15, pessimisticHours: 24, difficulty: 'high', sprint: 1, completed: false },
        { id: 't_s2', category: 'db', title: 'Criação de Views consolidadas e indexação de colunas', hours: 12, optimisticHours: 8, mostLikelyHours: 12, pessimisticHours: 16, difficulty: 'medium', sprint: 1, completed: false },
        { id: 't_s3', category: 'backend', title: 'Endpoints de agregação de métricas de negócios com cache redundante', hours: 24, optimisticHours: 16, mostLikelyHours: 24, pessimisticHours: 32, difficulty: 'high', sprint: 1, completed: false },
        { id: 't_s4', category: 'frontend', title: 'Dashboard de relatórios com gráficos (pizza e barras) reativos', hours: 32, optimisticHours: 20, mostLikelyHours: 30, pessimisticHours: 52, difficulty: 'medium', sprint: 2, completed: false },
        { id: 't_s5', category: 'frontend', title: 'Funcionalidade de exportação dinâmica para PDF e Excel', hours: 12, optimisticHours: 8, mostLikelyHours: 12, pessimisticHours: 16, difficulty: 'low', sprint: 2, completed: false }
      ]
    } else if (fullText.includes('pagamento') || fullText.includes('assinatura') || fullText.includes('cobrança')) {
      suggestedTasks = [
        { id: 't_s_org', category: 'architecture', title: 'Organização do fluxo de checkout de pagamento, matriz de transações e regras de estorno (PERT)', hours: 9, optimisticHours: 6, mostLikelyHours: 8, pessimisticHours: 16, difficulty: 'low', sprint: 1, completed: false },
        { id: 't_s1', category: 'architecture', title: 'Mapeamento das chaves de gateways de pagamento integrados (Stripe/Asaas)', hours: 16, optimisticHours: 12, mostLikelyHours: 15, pessimisticHours: 24, difficulty: 'high', sprint: 1, completed: false },
        { id: 't_s2', category: 'db', title: 'Modelagem do banco de dados para logs de transações e assinaturas recorrentes', hours: 8, optimisticHours: 6, mostLikelyHours: 8, pessimisticHours: 10, difficulty: 'medium', sprint: 1, completed: false },
        { id: 't_s3', category: 'backend', title: 'Desenvolvimento da API centralizada de conciliação financeira de pagamentos', hours: 32, optimisticHours: 20, mostLikelyHours: 30, pessimisticHours: 52, difficulty: 'high', sprint: 1, completed: false },
        { id: 't_s4', category: 'frontend', title: 'Interface do usuário para checkout transparente e gerenciamento de faturas', hours: 24, optimisticHours: 16, mostLikelyHours: 24, pessimisticHours: 32, difficulty: 'medium', sprint: 2, completed: false },
        { id: 't_s5', category: 'backend', title: 'Rotinas de tentativas de cobrança (dunning system) e notificações de falha', hours: 16, optimisticHours: 10, mostLikelyHours: 15, pessimisticHours: 26, difficulty: 'high', sprint: 2, completed: false }
      ]
    }

    const updated = { ...formData, tasks: suggestedTasks }
    setFormData(updated)
    onSaveProject(updated)

    // Auto trigger sprint distribution after suggestion
    setTimeout(() => {
      handleDistributeSprintsInternal(suggestedTasks, formData.allocatedDevs || 3)
    }, 100)
  }

  const handleDistributeSprintsInternal = (tasksList, devsCount) => {
    if (tasksList.length === 0) return
    const sprintCapacity = devsCount * 50

    let currentSprint = 1
    let currentSprintHours = 0

    const catOrder = { architecture: 1, db: 2, backend: 3, frontend: 4 }
    const sortedTasks = [...tasksList].sort((a, b) => {
      if (catOrder[a.category] !== catOrder[b.category]) {
        return catOrder[a.category] - catOrder[b.category]
      }
      return b.hours - a.hours
    })

    const distributedTasks = sortedTasks.map(task => {
      if (currentSprintHours + task.hours > sprintCapacity && currentSprintHours > 0) {
        currentSprint += 1
        currentSprintHours = 0
      }
      const assignedSprint = currentSprint
      currentSprintHours += task.hours
      return { ...task, sprint: assignedSprint }
    })

    const sprintsConfig = []
    const today = new Date().toISOString().split('T')[0]
    for (let sNum = 1; sNum <= currentSprint; sNum++) {
      const sStart = new Date(Date.now() + (sNum - 1) * 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      const sEnd = new Date(Date.now() + sNum * 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      sprintsConfig.push({
        sprintNumber: sNum,
        startDate: sStart,
        endDate: sEnd,
        extended: false,
        status: sNum === 1 ? 'em_andamento' : 'nao_iniciada'
      })
    }

    const updated = {
      ...formData,
      tasks: distributedTasks,
      sprintsConfig
    }
    setFormData(updated)
    onSaveProject(updated)
  }

  const handleDistributeSprints = () => {
    handleDistributeSprintsInternal(formData.tasks || [], formData.allocatedDevs || 3)
  }

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between flex-1 min-h-[550px] text-left">
      {/* Wizard Step Progress Tracker */}
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-slate-900 pb-3 flex-wrap gap-2">
          <div>
            <h3 className="text-base font-extrabold text-white">Especificador de Requisitos</h3>
            <p className="text-xs text-slate-500 mt-0.5">Assistente conversacional para elicitação estruturada de escopos.</p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1 rounded-lg border border-slate-850">
            <span className="text-[9px] font-mono text-slate-500 block uppercase">Custo Estimado</span>
            <span className="text-xs font-extrabold text-emerald-400 font-mono">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalCost)}
            </span>
          </div>
        </div>

        {/* Wizard indicator progress */}
        <div className="flex items-center justify-between gap-2 text-[10px] pb-2">
          {['Cabeçalho & Histórico', 'AS IS / TO BE', 'Perguntas Inteligentes', 'Detalhamento Kanban'].map((lbl, idx) => {
            const stepNum = idx + 1
            const isCurrent = step === stepNum
            const isDone = step > stepNum
            return (
              <button
                key={lbl}
                type="button"
                onClick={() => {
                  if (step === 2) {
                    saveStep2Data()
                  }
                  setStep(stepNum)
                }}
                className={`flex-1 text-center border-b-2 pb-2 transition-all font-semibold focus:outline-none ${isCurrent
                  ? 'border-amber-500 text-amber-400 font-bold'
                  : isDone
                    ? 'border-emerald-500/60 text-emerald-450 hover:border-emerald-400 hover:text-emerald-300'
                    : 'border-slate-850 text-slate-500 hover:border-slate-750 hover:text-slate-350'
                  }`}
              >
                Passo {stepNum}: {lbl}
              </button>
            )
          })}
        </div>
      </div>

      {/* Main wizard step content */}
      <div className="flex-1 mt-6 overflow-y-auto pr-1">
        {step === 1 && (
          <div className="space-y-5 text-xs">
            <h4 className="text-xs font-bold text-white uppercase border-b border-slate-900 pb-2">1. Identificação Geral & Revisões</h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Nome da Empresa</label>
                <input
                  type="text"
                  value={formData.companyName || ''}
                  onChange={(e) => handleInputChange('companyName', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Número do Projeto</label>
                <input
                  type="text"
                  value={formData.projectNumber || ''}
                  onChange={(e) => handleInputChange('projectNumber', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Setor Solicitante</label>
                <input
                  type="text"
                  value={formData.requestingSector || ''}
                  onChange={(e) => handleInputChange('requestingSector', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Data de Solicitação</label>
                <input
                  type="date"
                  value={formData.requestDate || ''}
                  onChange={(e) => handleInputChange('requestDate', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Aprovadores (Digitação Manual - Futuro AD Integration)</label>
                <input
                  type="text"
                  placeholder="Ex: Marcela Torres, Carlos Drumond"
                  value={formData.approvers || ''}
                  onChange={(e) => handleInputChange('approvers', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Cronograma Macro do Projeto */}
            <div className="pt-4 border-t border-slate-900 mt-2 space-y-3">
              <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">⏳ Cronograma Macro do Projeto</h5>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Início do Planejamento</label>
                  <input
                    type="date"
                    value={formData.planningStartDate || ''}
                    onChange={(e) => handleInputChange('planningStartDate', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Término do Planejamento</label>
                  <input
                    type="date"
                    value={formData.planningEndDate || ''}
                    onChange={(e) => handleInputChange('planningEndDate', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Início do Desenvolvimento</label>
                  <input
                    type="date"
                    value={formData.devStartDate || ''}
                    onChange={(e) => handleInputChange('devStartDate', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Término do Desenvolvimento</label>
                  <input
                    type="date"
                    value={formData.devEndDate || ''}
                    onChange={(e) => handleInputChange('devEndDate', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Developer Capacity Planning */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-900 mt-2">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Desenvolvedores Alocados *</label>
                <select
                  value={formData.allocatedDevs || 3}
                  onChange={(e) => handleInputChange('allocatedDevs', parseInt(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500 font-bold"
                >
                  <option value={1}>1 Desenvolvedor (Capacidade: 50h/sprint)</option>
                  <option value={2}>2 Desenvolvedores (Capacidade: 100h/sprint)</option>
                  <option value={3}>3 Desenvolvedores (Capacidade: 150h/sprint)</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-slate-500 mb-1 font-semibold">Memória de Planejamento de Capacidade</label>
                <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-850 text-slate-400 leading-relaxed text-[11px]">
                  Considerando Sprints fixas de 2 semanas, onde cada desenvolvedor trabalha 25h semanais (50h por sprint).
                  Capacidade total do time neste projeto: <b className="text-amber-400">{(formData.allocatedDevs || 3) * 50}h por Sprint</b>.
                </div>
              </div>
            </div>

            {/* Revision History Form & Table */}
            <div className="space-y-3 pt-4 border-t border-slate-900">
              <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Histórico de Revisões</h5>

              <div className="border border-slate-850 bg-slate-900/30 rounded-xl overflow-hidden">
                <div className="grid grid-cols-12 bg-slate-900/80 px-3 py-2 text-slate-400 font-bold border-b border-slate-850">
                  <span className="col-span-4">Descrição da Revisão</span>
                  <span className="col-span-3">Autor</span>
                  <span className="col-span-3">Verificador</span>
                  <span className="col-span-1.5">Data</span>
                  <span className="col-span-0.5"></span>
                </div>
                <div className="divide-y divide-slate-850">
                  {formData.revisions?.length === 0 ? (
                    <p className="text-slate-500 text-center py-4">Nenhuma revisão cadastrada.</p>
                  ) : (
                    formData.revisions?.map((rev) => (
                      <div key={rev.id} className="grid grid-cols-12 px-3 py-2 items-center hover:bg-slate-900/20 text-slate-300">
                        <span className="col-span-4 text-white font-medium truncate">{rev.description}</span>
                        <span className="col-span-3 truncate text-slate-400">{rev.author}</span>
                        <span className="col-span-3 truncate text-slate-400">{rev.reviewer}</span>
                        <span className="col-span-1.5 font-mono">{formatDateToBR(rev.date)}</span>
                        <span className="col-span-0.5 text-right">
                          <button
                            onClick={() => handleRemoveRevision(rev.id)}
                            className="text-slate-500 hover:text-rose-500 p-0.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Add revision inline form */}
              <form onSubmit={handleAddRevision} className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-slate-900/40 p-3.5 rounded-xl border border-slate-850">
                <div>
                  <select
                    value={newRev.description}
                    onChange={(e) => setNewRev({ ...newRev, description: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                  >
                    <option value="Emissão inicial">Emissão inicial</option>
                    <option value="Revisão de escopo">Revisão de escopo</option>
                    <option value="Refinamento técnico">Refinamento técnico</option>
                    <option value="Correção de regras">Correção de regras</option>
                  </select>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Autor"
                  value={newRev.author}
                  onChange={(e) => setNewRev({ ...newRev, author: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Verificador"
                  value={newRev.reviewer}
                  onChange={(e) => setNewRev({ ...newRev, reviewer: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg flex items-center justify-center gap-1 active:scale-95 transition-all"
                >
                  <Plus className="w-4 h-4 stroke-[3px]" />
                  Adicionar
                </button>
              </form>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5 text-xs">
            {/* Cabeçalho de Navegação por Sub-Abas */}
            <div className="flex items-center justify-between border-b border-slate-850 pb-3 flex-wrap gap-3">
              <div>
                <h4 className="text-sm font-extrabold text-white uppercase tracking-wide flex items-center gap-2">
                  2. Prospecção de Cenário
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Mapeamento detalhado do processo atual (AS IS) e da solução ideal futura (TO BE).
                </p>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-850">
                <button
                  type="button"
                  onClick={() => setStep2SubTab('asis')}
                  className={`px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 transition-all ${step2SubTab === 'asis'
                      ? 'bg-amber-500 text-slate-950 shadow-md scale-105'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                    }`}
                >
                  <BookOpen className="w-4 h-4" />
                  1. Cenário Atual (AS IS)
                </button>

                <button
                  type="button"
                  onClick={() => setStep2SubTab('tobe')}
                  className={`px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 transition-all ${step2SubTab === 'tobe'
                      ? 'bg-amber-500 text-slate-950 shadow-md scale-105'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                    }`}
                >
                  <CheckSquare className="w-4 h-4" />
                  2. Solução Futura (TO BE) & Regras
                </button>
              </div>
            </div>

            {step2SubTab === 'asis' ? (
              /* ABA AS IS */
              <div className="space-y-5">
                {/* 1.1 Tabela de Personas */}
                <div className="space-y-3 bg-slate-900/30 p-4 rounded-xl border border-slate-850">
                  <div className="flex justify-between items-center flex-wrap gap-2 border-b border-slate-800 pb-2">
                    <div>
                      <h5 className="text-[11px] font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-amber-500" />
                        1.1 Personas e Setores Envolvidos no Cenário Atual
                      </h5>
                      <p className="text-[10px] text-slate-500 mt-0.5">Cadastre quem participa do fluxo e suas atribuições principais.</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleOpenAddPersona}
                      className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs transition-all active:scale-95 shadow-md"
                    >
                      <Plus className="w-4 h-4 stroke-[3px]" />
                      Adicionar Persona
                    </button>
                  </div>

                  {/* Tabela de Personas */}
                  <div className="border border-slate-850 bg-slate-900/30 rounded-xl overflow-hidden">
                    <div className="grid grid-cols-12 bg-slate-900/80 px-3 py-2 text-slate-400 font-bold border-b border-slate-850 text-xs">
                      <span className="col-span-4">Setor / Persona</span>
                      <span className="col-span-6">Objetivos do Setor</span>
                      <span className="col-span-2 text-right">Ações</span>
                    </div>
                    <div className="divide-y divide-slate-850 text-xs">
                      {(!formData.personas || formData.personas.length === 0) ? (
                        <p className="text-slate-500 text-center py-4">Nenhuma persona cadastrada. Clique no botão "+ Adicionar Persona" acima.</p>
                      ) : (
                        formData.personas.map((per) => (
                          <div key={per.id} className="grid grid-cols-12 px-3 py-2.5 items-center hover:bg-slate-900/20 text-slate-300 gap-2 relative">
                            <span className="col-span-4 text-white font-semibold flex items-center gap-2 truncate">
                              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block shrink-0"></span>
                              <span className="truncate">{per.sector}</span>
                            </span>
                            <span className="col-span-6 text-slate-400 truncate flex items-center gap-2">
                              <span className="truncate">{per.objectives ? per.objectives : 'Sem objetivos cadastrados'}</span>
                              <span
                                className="text-amber-400 hover:text-amber-300 p-0.5 rounded-md hover:bg-slate-800 transition-colors shrink-0 cursor-help"
                                title={per.objectives || 'Nenhum objetivo especificado.'}
                              >
                                <Info className="w-4 h-4" />
                              </span>
                            </span>
                            <span className="col-span-2 text-right flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleEditPersona(per)}
                                className="text-slate-400 hover:text-amber-400 p-1.5 hover:bg-slate-850 rounded-lg transition-colors"
                                title="Editar Persona"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePersona(per.id)}
                                className="text-slate-400 hover:text-rose-400 p-1.5 hover:bg-slate-850 rounded-lg transition-colors"
                                title="Excluir Persona"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* 1.2 Fluxo Atual Passo a Passo */}
                <div className="space-y-2 bg-slate-900/30 p-4 rounded-xl border border-slate-850">
                  <label className="block text-white font-bold text-xs flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-amber-500" />
                    1.2 Como funciona o fluxo atual passo a passo?
                  </label>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    Descreva detalhadamente a sequência operacional executada hoje no setor, quem inicia, quais ferramentas/planilhas são usadas e onde os dados são salvos.
                  </p>
                  <textarea
                    value={currentScenarioQ2}
                    onChange={(e) => setCurrentScenarioQ2(e.target.value)}
                    onBlur={handleAsIsSave}
                    placeholder={`Exemplo detalhado de fluxo AS IS:\n* Passo 1: O cliente envia uma solicitação de compra por e-mail...\n* Passo 2: O vendedor preenche uma planilha manual para reservar o estoque...\n* Passo 3: O gestor digita os dados manualmente no sistema ERP antigo...\n* Passo 4: O departamento financeiro valida o pagamento e envia o comprovante impresso.`}
                    rows={7}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500 text-xs font-mono leading-relaxed shadow-inner"
                  />
                </div>

                {/* 1.3 Gargalo ou Dor Principal */}
                <div className="space-y-2 bg-slate-900/30 p-4 rounded-xl border border-slate-850">
                  <label className="block text-white font-bold text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400" />
                    1.3 Qual é o principal gargalo, falha ou dor identificada no processo atual?
                  </label>
                  <textarea
                    value={currentScenarioQ3}
                    onChange={(e) => setCurrentScenarioQ3(e.target.value)}
                    onBlur={handleAsIsSave}
                    placeholder="Descreva o que gera atraso, retrabalho ou prejuízo no fluxo atual... Ex: Risco de pagamento duplicado porque os sistemas legados não validam medições de unidades em tempo real."
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500 text-xs leading-relaxed"
                  />
                </div>

                {/* Módulo de Upload de Fluxograma AS IS */}
                <div className="space-y-3 bg-slate-900/40 p-4 rounded-xl border border-slate-850">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <div>
                      <h5 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-amber-500" />
                        Diagrama / Fluxograma de Processo Atual (AS IS)
                      </h5>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Faça o upload do diagrama visual do processo atual em imagem (PNG, JPG, WEBP).
                      </p>
                    </div>
                  </div>

                  {formData.asIsDiagram ? (
                    <div className="relative group bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-900 border border-slate-800 shrink-0 relative">
                          <img
                            src={formData.asIsDiagram}
                            alt="Fluxograma AS IS"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white block">Fluxograma AS IS Anexado</span>
                          <span className="text-[10px] text-emerald-400 font-mono block">✓ Imagem carregada com sucesso</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedDiagramUrl(formData.asIsDiagram)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all"
                        >
                          <Maximize2 className="w-3.5 h-3.5" /> Ampliar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveDiagram('asIsDiagram')}
                          className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remover
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-slate-800 hover:border-amber-500/50 bg-slate-950/50 hover:bg-slate-950 p-6 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all gap-2 group">
                      <Upload className="w-6 h-6 text-slate-500 group-hover:text-amber-400 transition-colors" />
                      <span className="text-xs font-bold text-slate-300 group-hover:text-amber-400 transition-colors">
                        Clique aqui para selecionar a imagem do fluxograma AS IS (PNG, JPG)
                      </span>
                      <span className="text-[10px] text-slate-500">Tamanho máximo recomendado: 8MB</span>
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/webp"
                        onChange={(e) => handleDiagramUpload(e, 'asIsDiagram')}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>
            ) : (
              /* ABA TO BE & REGRAS */
              <div className="space-y-5">
                {/* 2.1 Facilidade ou automação esperada */}
                <div className="space-y-2 bg-slate-900/30 p-4 rounded-xl border border-slate-850">
                  <label className="block text-white font-bold text-xs flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    2.1 Qual é a facilidade ou automação esperada no TO BE?
                  </label>
                  <p className="text-[11px] text-slate-400">
                    Explique os ganhos operacionais desejados com a nova aplicação.
                  </p>
                  <textarea
                    value={toBeQ1}
                    onChange={(e) => setToBeQ1(e.target.value)}
                    onBlur={handleToBeSave}
                    placeholder="Ex: Validação automática e em tempo real no aplicativo móvel. O sistema deve travar o envio caso a unidade física já tenha sido medida anteriormente."
                    rows={4}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500 text-xs leading-relaxed"
                  />
                </div>

                {/* 2.2 Fluxo ideal passo a passo */}
                <div className="space-y-2 bg-slate-900/30 p-4 rounded-xl border border-slate-850">
                  <label className="block text-white font-bold text-xs flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-emerald-400" />
                    2.2 Qual seria o fluxo ideal passo a passo após o desenvolvimento?
                  </label>
                  <p className="text-[11px] text-slate-400">
                    Detalhamento do novo caminho ideal que o usuário e os sistemas irão percorrer.
                  </p>
                  <textarea
                    value={toBeQ2}
                    onChange={(e) => setToBeQ2(e.target.value)}
                    onBlur={handleToBeSave}
                    placeholder={`Exemplo de fluxo ideal TO BE:\n* Passo 1: O cliente realiza a compra pelo portal e-commerce...\n* Passo 2: O sistema valida o estoque e faz a conciliação automática com o gateway de pagamento...\n* Passo 3: O sistema envia a confirmação por e-mail e atualiza o estoque no ERP com 1 clique.`}
                    rows={7}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500 text-xs font-mono leading-relaxed shadow-inner"
                  />
                </div>

                {/* Módulo de Upload de Fluxograma TO BE */}
                <div className="space-y-3 bg-slate-900/40 p-4 rounded-xl border border-slate-850">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <div>
                      <h5 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-emerald-400" />
                        Diagrama / Fluxograma Solução Futura (TO BE)
                      </h5>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Faça o upload do diagrama visual do processo ideal futuro em imagem (PNG, JPG, WEBP).
                      </p>
                    </div>
                  </div>

                  {formData.toBeDiagram ? (
                    <div className="relative group bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-900 border border-slate-800 shrink-0 relative">
                          <img
                            src={formData.toBeDiagram}
                            alt="Fluxograma TO BE"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white block">Fluxograma TO BE Anexado</span>
                          <span className="text-[10px] text-emerald-400 font-mono block">✓ Imagem carregada com sucesso</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedDiagramUrl(formData.toBeDiagram)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all"
                        >
                          <Maximize2 className="w-3.5 h-3.5" /> Ampliar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveDiagram('toBeDiagram')}
                          className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remover
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-slate-800 hover:border-emerald-500/50 bg-slate-950/50 hover:bg-slate-950 p-6 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all gap-2 group">
                      <Upload className="w-6 h-6 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                      <span className="text-xs font-bold text-slate-300 group-hover:text-emerald-400 transition-colors">
                        Clique aqui para selecionar a imagem do fluxograma TO BE (PNG, JPG)
                      </span>
                      <span className="text-[10px] text-slate-500">Tamanho máximo recomendado: 8MB</span>
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/webp"
                        onChange={(e) => handleDiagramUpload(e, 'toBeDiagram')}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* Regras de Negócio Iniciais */}
                <div className="space-y-3 bg-slate-900/30 p-4 rounded-xl border border-slate-850">
                  <h5 className="text-[11px] font-bold text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
                    <FileText className="w-3.5 h-3.5 text-amber-500" />
                    Regras de Negócio e Restrições Básicas
                  </h5>

                  <div className="space-y-1">
                    <label className="block text-slate-400 font-medium text-[10px]">
                      3.1 Regras de Validação de Entrada
                    </label>
                    <textarea
                      value={rulesQ1}
                      onChange={(e) => setRulesQ1(e.target.value)}
                      onBlur={handleRulesSave}
                      placeholder="Ex: Quais campos são estritamente obrigatórios? Quais limites não podem ser ultrapassados?"
                      rows={3}
                      className="w-full bg-slate-950 border border-slate-805 rounded-lg p-2.5 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500 text-xs leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-slate-400 font-medium text-[10px]">
                      3.2 Regras de Acesso e Segurança / Log de Auditoria
                    </label>
                    <textarea
                      value={rulesQ2}
                      onChange={(e) => setRulesQ2(e.target.value)}
                      onBlur={handleRulesSave}
                      placeholder={`Ex:\n* Quais perfis de usuários têm acesso a cada tela ou botão? Ex: Operador preenche, Gestor aprova, Diretor revisa\n* Existe a necessidade de auditoria detalhada? (Ex: gravar histórico de quem alterou o status, quando e valor anterior)`}
                      rows={3}
                      className="w-full bg-slate-950 border border-slate-805 rounded-lg p-2.5 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500 text-xs leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-slate-400 font-medium text-[10px]">
                      3.3 Regras de Processamento e Concorrência / Cálculos
                    </label>
                    <textarea
                      value={rulesQ3}
                      onChange={(e) => setRulesQ3(e.target.value)}
                      onBlur={handleRulesSave}
                      placeholder={`Ex:\n* Duas pessoas podem executar a mesma ação simultaneamente? O que acontece se tentarem?\n* Existem fórmulas matemáticas complexas? Qual a regra exata de arredondamento? (Ex: arredondar para cima com duas casas decimais, ou truncar)`}
                      rows={3}
                      className="w-full bg-slate-950 border border-slate-805 rounded-lg p-2.5 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500 text-xs leading-relaxed"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-900 pb-2">
              <h4 className="text-xs font-bold text-white uppercase flex items-center gap-1">
                <QuestionIcon className="w-4 h-4 text-amber-500" />
                3. Perguntas Inteligentes (Identificação de Lacunas)
              </h4>

              {localApiKey && (
                <div className="flex gap-2">
                  {formData.questionsGeneratedByAI && (
                    <button
                      type="button"
                      onClick={() => {
                        const updated = {
                          ...formData,
                          questionsGeneratedByAI: false,
                          questionsAndAnswers: [],
                          aiTelemetry: null
                        }
                        setFormData(updated)
                        onSaveProject(updated)
                      }}
                      className="bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white px-2.5 py-1 rounded-lg border border-slate-800 transition-all font-bold text-[10px] active:scale-95"
                    >
                      Restaurar Padrão
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleGenerateQuestionsWithAI}
                    disabled={isLoadingAI}
                    className="bg-amber-500 hover:bg-amber-600 disabled:bg-amber-800 disabled:cursor-not-allowed text-slate-950 px-2.5 py-1 rounded-lg transition-all font-extrabold text-[10px] flex items-center gap-1 shadow-md shadow-amber-500/10 active:scale-95 animate-pulse"
                  >
                    {isLoadingAI ? (
                      <>
                        <span className="w-2.5 h-2.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                        Gerando com IA...
                      </>
                    ) : (
                      '✨ Refinar com IA'
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* If no API Key, show alert offering instructions */}
            {!localApiKey ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex gap-3 text-left">
                  <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold text-slate-200 block text-xs">Modo Offline Heurístico Ativo</span>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Atualmente você está visualizando perguntas genéricas locais. Para utilizar **Inteligência Artificial real (Gemini 1.5 Flash)** e gerar perguntas totalmente específicas sobre o seu projeto:
                    </p>
                  </div>
                </div>

                <div className="pl-8 text-[10px] text-slate-400 space-y-1 leading-normal list-decimal list-inside border-l border-slate-800 ml-2">
                  <p>1. Acesse o <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-amber-400 font-bold hover:underline">Google AI Studio</a> e crie uma chave de API gratuita.</p>
                  <p>2. Clique no ícone de engrenagem ⚙️ no topo da tela do sistema e cole sua chave API.</p>
                  <p>3. Um botão "✨ Refinar com IA" aparecerá automaticamente nesta aba!</p>
                </div>
              </div>
            ) : (
              <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-4 flex gap-3 text-left">
                <AlertCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] text-slate-450 leading-normal">
                  {formData.questionsGeneratedByAI
                    ? "✨ Perguntas geradas sob medida para seu projeto usando Inteligência Artificial (Gemini 1.5 Flash)."
                    : "Chave do Gemini configurada com sucesso! Clique em 'Refinar com IA' no topo direito para gerar perguntas customizadas."}
                </p>
              </div>
            )}

            {/* AI Telemetry display */}
            {formData.aiTelemetry && (
              <div className="text-[10px] text-slate-400 font-mono flex flex-wrap items-center gap-3.5 bg-slate-900/40 px-3.5 py-2 rounded-xl border border-slate-850 w-fit animate-fade-in">
                <span className="flex items-center gap-1">⏱️ Latência: <b className="text-white">{formData.aiTelemetry.time}s</b></span>
                <span className="w-1 h-1 bg-slate-800 rounded-full" />
                <span className="flex items-center gap-1">🤖 Modelo: <b className="text-amber-400 font-bold">{formData.aiTelemetry.model}</b></span>
                <span className="w-1 h-1 bg-slate-800 rounded-full" />
                <span className="flex items-center gap-1">💰 Custo Est.: <b className="text-emerald-400">{formData.aiTelemetry.costEstimate}</b></span>
              </div>
            )}

            {/* AI Error display */}
            {aiError && (
              <div className="bg-rose-500/5 border border-rose-500/10 rounded-2xl p-3 text-xs text-rose-350 flex gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                <span className="flex-1 leading-normal">{aiError}</span>
              </div>
            )}

            <div className="space-y-4 mt-2">
              {!formData.questionsAndAnswers || formData.questionsAndAnswers.length === 0 ? (
                <p className="text-slate-500 text-center py-10 font-medium">
                  {formData.currentScenarioUser || formData.currentScenarioDevs
                    ? "Nenhuma dúvida pendente. O escopo atual está consistente!"
                    : "Preencha as seções AS IS, TO BE e Regras no Passo anterior para disparar a análise automática."}
                </p>
              ) : (
                formData.questionsAndAnswers.map((qa, index) => (
                  <div key={qa.id} className="p-4 rounded-xl border border-slate-850 bg-slate-900/20 space-y-2">
                    <div className="flex justify-between items-center flex-wrap gap-2">
                      <span className="text-[9px] font-bold font-mono text-amber-500 uppercase tracking-wider block">
                        Dúvida #{index + 1} {qa.id?.startsWith('qa_ai_') && '· ✨ IA'}
                      </span>
                    </div>
                    <p className="text-xs text-white font-semibold leading-relaxed">{qa.question}</p>
                    <textarea
                      value={qa.answer}
                      onChange={(e) => handleAnswerChange(qa.id, e.target.value)}
                      placeholder="Sua resposta de negócio para este requisito técnico/exceção..."
                      rows={2}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-slate-200 placeholder-slate-655 focus:outline-none focus:border-amber-500 transition-colors text-xs"
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5 text-xs">
            <h4 className="text-xs font-bold text-white uppercase border-b border-slate-900 pb-2">4. Detalhamento de Atividades Kanban (Cálculo via Método PERT)</h4>

            {/* Hour calculation widgets */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850 border-amber-500/20">
                <span className="text-[9px] text-amber-500 block uppercase font-bold tracking-wider font-mono">Horas Totais (PERT)</span>
                <span className="text-sm font-extrabold text-white font-mono mt-0.5 block">{totalHours}h</span>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850">
                <span className="text-[9px] text-slate-500 block uppercase font-mono">Custo Calculado</span>
                <span className="text-sm font-extrabold text-emerald-400 font-mono mt-0.5 block">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalCost)}
                </span>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850">
                <span className="text-[9px] text-slate-500 block uppercase font-mono">Entrega Prevista</span>
                <span className="text-sm font-extrabold text-amber-500 font-mono mt-0.5 block">Sprint {maxSprint}</span>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850">
                <span className="text-[9px] text-slate-500 block uppercase font-mono">Tamanho Sprints</span>
                <span className="text-sm font-bold text-slate-200 mt-0.5 block">Fixas (2 Semanas)</span>
              </div>
            </div>

            {/* Quick Actions Action Row */}
            <div className="flex gap-3 flex-wrap bg-slate-900/40 p-3.5 rounded-xl border border-slate-850 justify-between items-center text-xs">
              <div className="text-slate-400 leading-normal text-[11px] max-w-md">
                <span className="font-bold text-white block">Ajuste Ágil de Capacidade</span>
                Cada dev trabalha 50h por sprint. Capacidade atual: <b>{(formData.allocatedDevs || 3) * 50}h / sprint</b> ({formData.allocatedDevs || 3} devs).
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSuggestEstimate}
                  className="bg-indigo-600 hover:bg-indigo-750 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5 shadow-md shadow-indigo-500/10"
                >
                  💡 Sugerir Estimativa
                </button>

                <button
                  type="button"
                  onClick={handleDistributeSprints}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-3.5 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5 shadow-md shadow-amber-500/10"
                >
                  ⚡ Otimizar & Distribuir Sprints
                </button>
              </div>
            </div>

            {/* List of Tasks categorized */}
            <div className="space-y-3.5 pt-2">
              <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mapeamento Kanban / Azure DevOps (Estimativa PERT)</h5>

              <div className="border border-slate-850 bg-slate-900/30 rounded-xl overflow-hidden">
                <div className="grid grid-cols-12 bg-slate-900/80 px-3 py-2 text-slate-400 font-bold border-b border-slate-850">
                  <span className="col-span-2">Sprint</span>
                  <span className="col-span-2">Frente</span>
                  <span className="col-span-4">Atividade</span>
                  <span className="col-span-1.5 text-center">Dificuldade</span>
                  <span className="col-span-2 text-right">Horas (PERT)</span>
                  <span className="col-span-0.5"></span>
                </div>

                <div className="divide-y divide-slate-850 max-h-48 overflow-y-auto">
                  {!formData.tasks || formData.tasks.length === 0 ? (
                    <p className="text-slate-500 text-center py-8">Nenhuma tarefa de engenharia cadastrada.</p>
                  ) : (
                    formData.tasks.map((task) => {
                      const categoryColors = {
                        architecture: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
                        db: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
                        frontend: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
                        backend: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
                      }

                      const categoryLabels = {
                        architecture: 'Arq/Infra',
                        db: 'DB/Dados',
                        frontend: 'Front-end',
                        backend: 'Back-end'
                      }

                      const difficultyColors = {
                        low: 'text-emerald-400 border border-emerald-500/20',
                        medium: 'text-amber-400 border border-amber-500/20',
                        high: 'text-rose-500 border border-rose-500/20'
                      }

                      const opt = task.optimisticHours !== undefined ? task.optimisticHours : task.hours;
                      const ml = task.mostLikelyHours !== undefined ? task.mostLikelyHours : task.hours;
                      const pess = task.pessimisticHours !== undefined ? task.pessimisticHours : task.hours;

                      return (
                        <div key={task.id} className="grid grid-cols-12 px-3 py-2.5 items-center hover:bg-slate-900/20 text-slate-300">
                          <span className="col-span-2 font-mono text-slate-500 font-bold">Sprint {task.sprint}</span>
                          <span className="col-span-2">
                            <span className={`px-1.5 py-0.2 rounded border text-[9px] font-bold ${categoryColors[task.category]}`}>
                              {categoryLabels[task.category]}
                            </span>
                          </span>

                          <span className="col-span-4 flex items-center gap-2 truncate">
                            <input
                              type="checkbox"
                              checked={task.completed}
                              onChange={() => handleToggleTaskCompleted(task.id)}
                              className="rounded bg-slate-950 border-slate-800 text-amber-500 focus:ring-0 focus:ring-offset-0"
                            />
                            <span className={`truncate ${task.completed ? 'line-through text-slate-600' : 'text-slate-200 font-semibold'}`} title={task.title}>
                              {task.title}
                            </span>
                          </span>

                          <span className="col-span-1.5 text-center">
                            <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${difficultyColors[task.difficulty]}`}>
                              {task.difficulty === 'low' ? 'Baixo' : task.difficulty === 'medium' ? 'Médio' : 'Alto'}
                            </span>
                          </span>

                          <span className="col-span-2 text-right">
                            <span className="font-mono font-bold text-amber-400 block">{task.hours}h</span>
                            <span className="text-[8px] text-slate-500 block font-mono" title={`PERT Otimista: ${opt}h, Provável: ${ml}h, Pessimista: ${pess}h`}>
                              O:{opt} / M:{ml} / P:{pess}
                            </span>
                          </span>

                          <span className="col-span-0.5 text-right flex justify-end">
                            <button
                              onClick={() => handleRemoveTask(task.id)}
                              className="text-slate-500 hover:text-rose-500 p-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>

              {/* Add task form */}
              <form onSubmit={handleAddTask} className="bg-slate-900/40 p-4 rounded-xl border border-slate-850 space-y-3.5">
                <h6 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Adicionar Nova Atividade / Tarefa</h6>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-4">
                    <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Nome da Atividade *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Otimizar query do validador"
                      value={newTask.title}
                      onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Frente / Categoria</label>
                    <select
                      value={newTask.category}
                      onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold"
                    >
                      <option value="architecture">Arq / Infra</option>
                      <option value="db">DB / Banco</option>
                      <option value="frontend">Front-end</option>
                      <option value="backend">Back-end</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Dificuldade</label>
                    <select
                      value={newTask.difficulty}
                      onChange={(e) => setNewTask({ ...newTask, difficulty: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold"
                    >
                      <option value="low">Baixo</option>
                      <option value="medium">Médio</option>
                      <option value="high">Alto</option>
                    </select>
                  </div>

                  <div className="md:col-span-4 grid grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-1 font-semibold truncate" title="Horas Otimistas">Otimista</label>
                      <input
                        type="number"
                        required
                        value={newTask.optimisticHours}
                        onChange={(e) => handlePertChange('optimisticHours', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-center"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-1 font-semibold truncate" title="Horas Prováveis">Provável</label>
                      <input
                        type="number"
                        required
                        value={newTask.mostLikelyHours}
                        onChange={(e) => handlePertChange('mostLikelyHours', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-center"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-1 font-semibold truncate" title="Horas Pessimistas">Pessimista</label>
                      <input
                        type="number"
                        required
                        value={newTask.pessimisticHours}
                        onChange={(e) => handlePertChange('pessimisticHours', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-center"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-1 font-semibold truncate">Sprint</label>
                      <input
                        type="number"
                        value={newTask.sprint}
                        onChange={(e) => setNewTask({ ...newTask, sprint: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono text-center"
                      />
                    </div>
                  </div>
                </div>

                {(() => {
                  const opt = parseFloat(newTask.optimisticHours) || 0
                  const ml = parseFloat(newTask.mostLikelyHours) || 0
                  const pess = parseFloat(newTask.pessimisticHours) || 0
                  const isPertInvalid = opt > ml || ml > pess
                  return (
                    <>
                      {isPertInvalid && (
                        <div className="text-[10px] text-rose-400 font-bold bg-rose-500/5 border border-rose-500/10 px-3.5 py-2 rounded-xl text-left leading-normal animate-pulse">
                          ⚠️ Inconsistência nas estimativas: certifique-se de que Otimista (O) ≤ Provável (M) ≤ Pessimista (P).
                        </div>
                      )}

                      <div className="flex justify-between items-center pt-1 flex-wrap gap-2 text-[10px] text-slate-400 bg-slate-950/40 px-3 py-2 rounded-lg border border-slate-850">
                        <span className="flex items-center gap-1">
                          ℹ️ <b>Método PERT Ativo:</b> Esforço calculado pela fórmula: <code className="bg-slate-900 px-1 py-0.5 rounded text-slate-300">(O + 4M + P)/6</code>
                        </span>
                        <span className="font-extrabold text-amber-400 font-mono text-xs">
                          Esforço Estimado (PERT): {calculatePert(newTask.optimisticHours, newTask.mostLikelyHours, newTask.pessimisticHours)}h
                        </span>
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          type="submit"
                          disabled={isPertInvalid}
                          className="bg-amber-500 hover:bg-amber-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-slate-950 px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-1 active:scale-95"
                        >
                          <Plus className="w-4 h-4 stroke-[3px]" />
                          Adicionar no Backlog
                        </button>
                      </div>
                    </>
                  )
                })()}
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Footer navigation */}
      <div className="flex justify-between items-center border-t border-slate-900 pt-4 mt-6">
        <button
          onClick={() => {
            if (step === 2) {
              saveStep2Data()
            }
            setStep(prev => Math.max(1, prev - 1))
          }}
          disabled={step === 1}
          className="text-xs text-slate-400 hover:text-white border border-slate-800 px-4 py-2 rounded-xl transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 active:scale-95"
        >
          <ChevronLeft className="w-4 h-4" />
          Anterior
        </button>

        <span className="text-[10px] text-slate-500 font-semibold font-mono">Passo {step} de 4</span>

        <button
          onClick={() => {
            if (step === 2) {
              saveStep2Data()
            }
            if (step < 4) {
              setStep(prev => prev + 1)
            } else {
              // trigger saving
              onSaveProject(formData)
            }
          }}
          className="text-xs text-slate-950 bg-amber-500 hover:bg-amber-600 px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1 active:scale-95"
        >
          {step === 4 ? (
            <>
              <Save className="w-4 h-4" />
              Salvar Escopo
            </>
          ) : (
            <>
              Próximo
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Modal de Inclusão/Edição de Persona */}
      {isPersonaModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-500" />
                {editingPersonaId ? 'Editar Persona / Setor' : 'Adicionar Persona / Setor'}
              </h3>
              <button
                type="button"
                onClick={() => setIsPersonaModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Setores *</label>
                <select
                  value={personaForm.sector}
                  onChange={(e) => setPersonaForm({ ...personaForm, sector: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500 font-medium"
                >
                  {SECTOR_OPTIONS.map(sec => (
                    <option key={sec} value={sec}>{sec}</option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-slate-400 font-semibold">Objetivos *</label>
                  <button
                    type="button"
                    onClick={() => {
                      const curr = personaForm.objectives || ''
                      const prefix = curr.length > 0 && !curr.endsWith('\n') ? '\n' : ''
                      setPersonaForm({ ...personaForm, objectives: curr + prefix + '* ' })
                    }}
                    className="text-[10px] text-amber-400 hover:text-amber-300 font-bold bg-amber-500/10 hover:bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30 flex items-center gap-1 transition-all"
                  >
                    <Plus className="w-3 h-3" /> Inserir Tópico (*)
                  </button>
                </div>
                <textarea
                  value={personaForm.objectives}
                  onChange={(e) => setPersonaForm({ ...personaForm, objectives: e.target.value })}
                  placeholder={`Escreva os objetivos e ações desta persona/setor...\n* Ação 1\n* Ação 2`}
                  rows={5}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500 font-mono leading-relaxed text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => setIsPersonaModalOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-bold text-xs transition-all"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSavePersona}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg flex items-center gap-1 text-xs active:scale-95 transition-all shadow-md"
              >
                <Save className="w-4 h-4" />
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Diagrama Ampliado */}
      {expandedDiagramUrl && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 max-w-4xl w-full max-h-[90vh] rounded-2xl p-4 shadow-2xl flex flex-col space-y-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-amber-500" />
                Visualização do Diagrama / Fluxograma Anexado
              </h4>
              <button
                type="button"
                onClick={() => setExpandedDiagramUrl(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto rounded-xl bg-slate-950 p-2 flex items-center justify-center border border-slate-850">
              <img
                src={expandedDiagramUrl}
                alt="Fluxograma Ampliado"
                className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-md"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
