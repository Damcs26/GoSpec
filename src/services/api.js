import { defaultProjects } from '../data/projectData'

// Plano futuro de estudos / Integração com Backend Real:
// No futuro quero implementar uma API real usando Node.js, Express e PostgreSQL!
// Se eu fizer isso, só preciso mudar a variável `USE_REAL_DATABASE` para true,
// e apontar a `API_URL` para o servidor do backend.
// Por enquanto, vou usar localStorage para simular o banco de dados de forma assíncrona.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const USE_REAL_DATABASE = false // Mude para true se o backend de verdade estiver rodando!

// Função assíncrona para buscar todos os projetos (simula um GET /projects)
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

// Adiciona um novo projeto (simula um POST /projects)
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

// Atualiza dados (especificações, tarefas, sprints) de um projeto (simula um PUT /projects/:id)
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

// Deleta um projeto pelo ID (simula um DELETE /projects/:id)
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

// Função de reset para restaurar a lista de projetos padrão
export async function resetProjectsToDefault() {
  if (USE_REAL_DATABASE) {
    const response = await fetch(`${API_URL}/projects/reset`, { method: 'POST' })
    if (!response.ok) throw new Error('Erro ao redefinir base de dados.')
    return await response.json()
  }

  localStorage.setItem('golive_projects', JSON.stringify(defaultProjects))
  return defaultProjects
}
