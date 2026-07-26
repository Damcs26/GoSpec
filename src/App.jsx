import React, { useState, useEffect } from 'react'
import * as api from './services/api'
import { Header } from './components/Header'
import { ConsolidatedDashboard } from './components/ConsolidatedDashboard'
import { ProjectWizard } from './components/ProjectWizard'
import { ProjectDashboard } from './components/ProjectDashboard'
import { SpecDocumentView } from './components/SpecDocumentView'
import { AssistedOperationPanel } from './components/AssistedOperationPanel'
import { ManagementPanel } from './components/ManagementPanel'
import { Toast } from './components/Toast'

export default function App() {
  // Criando os estados principais do App usando o hook useState que aprendi em aula!
  const [projects, setProjects] = useState([])
  const [activeProjectId, setActiveProjectId] = useState(null)
  const [currentTab, setCurrentTab] = useState('dashboard') // abas ativas: 'dashboard' | 'wizard' | 'document' | 'management' | 'assisted'
  
  // Estado para controlar o aviso flutuante temporário (Toast notification)
  const [toast, setToast] = useState({
    isVisible: false,
    message: '',
    type: 'success' // pode ser 'success' ou 'warning'
  })

  // useEffect com array de dependências vazio [] para rodar só uma vez (quando o componente monta)
  // Ele busca a lista inicial de projetos mocados ou do localStorage
  useEffect(() => {
    const loadProjects = async () => {
      try {
        const data = await api.fetchProjects()
        setProjects(data)
      } catch (err) {
        triggerToast('Erro ao carregar banco de projetos', 'warning')
      }
    }
    loadProjects()
  }, [])

  const triggerToast = (message, type = 'success') => {
    setToast({
      isVisible: true,
      message,
      type
    })
  }

  const handleCloseToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }))
  }

  const handleTabChange = (tabId) => {
    setCurrentTab(tabId)
  }

  const handleSelectProject = (projectId) => {
    setActiveProjectId(projectId)
    setCurrentTab('dashboard')
  }

  const handleCreateProject = async (createdProj) => {
    try {
      const saved = await api.createProject(createdProj)
      setProjects([...projects, saved])
      setActiveProjectId(saved.id)
      setCurrentTab('wizard') // immediately start guided experience
      triggerToast('Novo projeto inicializado com sucesso!', 'success')
    } catch (err) {
      triggerToast('Erro ao inicializar novo projeto', 'warning')
    }
  }

  const handleSaveProject = async (updatedProj, silent = false) => {
    try {
      const saved = await api.updateProject(updatedProj)
      setProjects(prev => prev.map(p => p.id === saved.id ? saved : p))
      if (!silent) {
        triggerToast('Especificação atualizada e salva!', 'success')
      }
    } catch (err) {
      triggerToast('Erro ao salvar especificações do projeto', 'warning')
    }
  }

  const handleDeleteProject = async (projectId) => {
    try {
      await api.deleteProject(projectId)
      setProjects(prev => prev.filter(p => p.id !== projectId))
      setActiveProjectId(null)
      triggerToast('Projeto e escopo removidos.', 'warning')
    } catch (err) {
      triggerToast('Erro ao remover projeto', 'warning')
    }
  }

  const handleResetProjects = async () => {
    if (window.confirm("Deseja redefinir todo o banco de projetos para as demonstrações padrão? Todas as suas alterações locais serão perdidas.")) {
      try {
        const data = await api.resetProjectsToDefault()
        setProjects(data)
        setActiveProjectId(null)
        triggerToast('Projetos padrão restaurados!', 'success')
      } catch (err) {
        triggerToast('Erro ao restaurar banco de dados', 'warning')
      }
    }
  }

  // Buscamos o objeto do projeto ativo dentro do array usando o método helper .find()
  const activeProject = projects.find(p => p.id === activeProjectId)

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen flex flex-col antialiased">
      {/* Componente Toast para mostrar as mensagens na tela de forma amigável */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={handleCloseToast}
      />

      {/* Menu Superior de navegação e troca de projetos */}
      <Header
        currentTab={currentTab}
        onTabChange={handleTabChange}
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectProject={handleSelectProject}
      />

      {/* Área principal do conteúdo com renderização condicional */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 md:p-6 flex flex-col min-h-0">
        {!activeProjectId ? (
          <ConsolidatedDashboard
            projects={projects}
            onSelectProject={handleSelectProject}
            onCreateProject={handleCreateProject}
          />
        ) : !activeProject ? (
          <div className="text-slate-500 text-center py-10 font-medium bg-slate-950 border border-slate-800 rounded-2xl p-6">
            Carregando dados do projeto...
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Ações rápidas do projeto ativo (excluir ou gerenciar devs) */}
            <div className="flex justify-between items-center mb-4 flex-wrap gap-4 text-xs flex-shrink-0 bg-slate-950 border border-slate-800 p-4 rounded-2xl">
              <div className="flex items-center gap-6 flex-wrap">
                <span className="text-slate-400 font-mono">
                  Responsável Técnico: <b className="text-white">{activeProject.revisions?.[activeProject.revisions.length - 1]?.author || 'Não especificado'}</b>
                </span>
                
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-mono">Desenvolvedores Alocados:</span>
                  <select
                    value={activeProject.allocatedDevs || 3}
                    onChange={(e) => handleSaveProject({ ...activeProject, allocatedDevs: parseInt(e.target.value) })}
                    className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-500 font-bold cursor-pointer"
                  >
                    <option value={1}>1 Dev (50h/sprint)</option>
                    <option value={2}>2 Devs (100h/sprint)</option>
                    <option value={3}>3 Devs (150h/sprint)</option>
                  </select>
                </div>
              </div>
              
              <button
                onClick={() => handleDeleteProject(activeProject.id)}
                className="text-rose-400 hover:text-rose-500 font-semibold flex items-center gap-1 active:scale-95 transition-all bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/15 px-2.5 py-1.5 rounded-xl"
              >
                Excluir Projeto
              </button>
            </div>

            {/* Renderização condicional: dependendo da aba selecionada, renderizamos o componente certo */}
            <div className="flex-1 flex flex-col min-h-0">
              {currentTab === 'dashboard' && (
                <ProjectDashboard project={activeProject} onSaveProject={handleSaveProject} />
              )}
              {currentTab === 'wizard' && (
                <ProjectWizard 
                  project={activeProject} 
                  onSaveProject={handleSaveProject} 
                />
              )}
              {currentTab === 'document' && (
                <SpecDocumentView project={activeProject} />
              )}
              {currentTab === 'management' && (
                <ManagementPanel 
                  project={activeProject} 
                  onSaveProject={handleSaveProject} 
                />
              )}
              {currentTab === 'assisted' && (
                <AssistedOperationPanel 
                  project={activeProject} 
                  onSaveProject={handleSaveProject} 
                />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Rodapé da página com os créditos e botão de reset geral */}
      <footer className="border-t border-slate-800 bg-slate-950 px-6 py-6 mt-12 text-center text-xs text-slate-500 flex-shrink-0">
        <div className="max-w-[1600px] w-full mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 Plataforma de Engenharia Integrada. Todos os direitos reservados.</p>
          <div className="flex items-center gap-4">
            <button 
              onClick={handleResetProjects} 
              className="text-[11px] text-slate-500 hover:text-amber-400 font-semibold flex items-center gap-1 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Restaurar Fábrica (Redefinir Tudo)
            </button>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Sincronização Ativa (LocalStorage)
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}

// Ícone SVG customizado para o botão de atualizar dados do painel
function RefreshCw(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      style={{ width: '1em', height: '1em' }}
    >
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </svg>
  )
}
