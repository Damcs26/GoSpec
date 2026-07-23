import { defaultProjects } from '../data/projectData'

/**
 * CONFIGURAÇÃO DE INTEGRAÇÃO COM BACKEND REST (FUTURO):
 * Se desejar chavear esta camada de dados para um banco de dados real ou backend REST,
 * basta alterar o endereço da API_URL abaixo e substituir os blocos do LocalStorage por chamadas HTTP:
 * e.g., const response = await fetch(`${API_URL}/projects`); return await response.json();
 */
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const USE_REAL_DATABASE = false // Mude para true para ignorar LocalStorage e chamar o backend real

/**
 * Retorna todos os projetos ativos.
 * @returns {Promise<Array>} Lista de projetos cadastrados.
 */
export async function fetchProjects() {
  if (USE_REAL_DATABASE) {
    const response = await fetch(`${API_URL}/projects`)
    if (!response.ok) throw new Error('Erro ao carregar projetos do banco de dados.')
    return await response.json()
  }

  const localData = localStorage.getItem('golive_projects')
  if (!localData) {
    localStorage.setItem('golive_projects', JSON.stringify(defaultProjects))
    return defaultProjects
  }

  let projects = JSON.parse(localData)
  projects = projects.filter(p => p.id !== 'proj_1' && p.id !== 'proj_2')

  if (!projects.some(p => p.id === 'proj_golive_demo')) {
    const demoProject = defaultProjects.find(p => p.id === 'proj_golive_demo')
    if (demoProject) {
      projects.push(demoProject)
    }
  }

  localStorage.setItem('golive_projects', JSON.stringify(projects))
  return projects
}

/**
 * Insere um novo projeto no repositório.
 * @param {Object} newProject Dados estruturados do novo projeto.
 * @returns {Promise<Object>} O projeto recém criado.
 */
export async function createProject(newProject) {
  if (USE_REAL_DATABASE) {
    const response = await fetch(`${API_URL}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProject)
    })
    if (!response.ok) throw new Error('Erro ao registrar novo projeto no banco.')
    return await response.json()
  }

  const current = await fetchProjects()
  const updated = [...current, newProject]
  localStorage.setItem('golive_projects', JSON.stringify(updated))
  return newProject
}

/**
 * Atualiza todas as informações (especificações, tarefas, sprints) de um projeto.
 * @param {Object} updatedProject Dados atualizados do projeto.
 * @returns {Promise<Object>} O projeto salvo.
 */
export async function updateProject(updatedProject) {
  if (USE_REAL_DATABASE) {
    const response = await fetch(`${API_URL}/projects/${updatedProject.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedProject)
    })
    if (!response.ok) throw new Error('Erro ao salvar especificações do projeto no banco.')
    return await response.json()
  }

  const current = await fetchProjects()
  const updated = current.map(p => p.id === updatedProject.id ? updatedProject : p)
  localStorage.setItem('golive_projects', JSON.stringify(updated))
  return updatedProject
}

/**
 * Deleta permanentemente um projeto por ID.
 * @param {string} id ID do projeto.
 * @returns {Promise<string>} O ID do projeto deletado.
 */
export async function deleteProject(id) {
  if (USE_REAL_DATABASE) {
    const response = await fetch(`${API_URL}/projects/${id}`, { method: 'DELETE' })
    if (!response.ok) throw new Error('Erro ao excluir projeto do banco de dados.')
    return id
  }

  const current = await fetchProjects()
  const updated = current.filter(p => p.id !== id)
  localStorage.setItem('golive_projects', JSON.stringify(updated))
  return id
}

/**
 * Limpa todos os dados locais e restaura a lista de projetos padrão de fábrica.
 * @returns {Promise<Array>} A lista original de projetos padrão.
 */
export async function resetProjectsToDefault() {
  if (USE_REAL_DATABASE) {
    const response = await fetch(`${API_URL}/projects/reset`, { method: 'POST' })
    if (!response.ok) throw new Error('Erro ao redefinir base de dados.')
    return await response.json()
  }

  localStorage.setItem('golive_projects', JSON.stringify(defaultProjects))
  return defaultProjects
}
