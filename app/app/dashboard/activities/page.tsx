

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

interface Activity {
  id: string
  title: string
  description: string
  type: string
  status: string
  priority: string
  scheduledAt: string
  completedAt: string | null
  notes?: string
  user: {
    id: string
    fullName: string
  }
  colaborador?: {
    id: string
    user: {
      fullName: string
    }
  }
  city: {
    id: string
    name: string
    state: {
      name: string
      abbreviation: string
    }
  }
  _count: {
    expenses: number
  }
}

interface City {
  id: string
  name: string
  state: {
    name: string
    abbreviation: string
  }
}

interface Collaborator {
  id: string
  user: {
    fullName: string
  }
}

export default function ActivitiesPage() {
  const { data: session } = useSession()
  const [activities, setActivities] = useState<Activity[]>([])
  const [cities, setCities] = useState<City[]>([])
  const [collaborators, setCollaborators] = useState<Collaborator[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    cityId: ''
  })
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'REUNIAO',
    priority: 'MEDIA',
    colaboradorId: '',
    cityId: '',
    scheduledAt: '',
    notes: ''
  })

  useEffect(() => {
    loadActivities()
    loadCities()
    if (session?.user.userType !== 'COLABORADOR') {
      loadCollaborators()
    }
  }, [filters, session])

  const loadActivities = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams()
      if (filters.status) params.append('status', filters.status)
      if (filters.type) params.append('type', filters.type)
      if (filters.cityId) params.append('cityId', filters.cityId)

      const response = await fetch(`/api/activities?${params.toString()}`)
      if (!response.ok) throw new Error('Erro ao carregar atividades')
      
      const data = await response.json()
      setActivities(data)
    } catch (error) {
      console.error('Erro ao carregar atividades:', error)
      toast.error('Erro ao carregar atividades')
    } finally {
      setIsLoading(false)
    }
  }

  const loadCities = async () => {
    try {
      const response = await fetch('/api/cities')
      if (!response.ok) throw new Error('Erro ao carregar cidades')
      
      const data = await response.json()
      setCities(data)
    } catch (error) {
      console.error('Erro ao carregar cidades:', error)
    }
  }

  const loadCollaborators = async () => {
    try {
      const response = await fetch('/api/collaborators')
      if (!response.ok) throw new Error('Erro ao carregar colaboradores')
      
      const data = await response.json()
      setCollaborators(data)
    } catch (error) {
      console.error('Erro ao carregar colaboradores:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setIsLoading(true)
      const response = await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao criar atividade')
      }

      toast.success('Atividade criada com sucesso!')
      setShowCreateModal(false)
      setFormData({
        title: '',
        description: '',
        type: 'REUNIAO',
        priority: 'MEDIA',
        colaboradorId: '',
        cityId: '',
        scheduledAt: '',
        notes: ''
      })
      loadActivities()
    } catch (error: any) {
      console.error('Erro ao criar atividade:', error)
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'PLANEJADA': return 'bg-secondary'
      case 'EM_ANDAMENTO': return 'bg-warning'
      case 'CONCLUIDA': return 'bg-success'
      case 'CANCELADA': return 'bg-danger'
      default: return 'bg-secondary'
    }
  }

  const getPriorityBadgeClass = (priority: string) => {
    switch (priority) {
      case 'BAIXA': return 'bg-light text-dark'
      case 'MEDIA': return 'bg-info'
      case 'ALTA': return 'bg-warning'
      case 'URGENTE': return 'bg-danger'
      default: return 'bg-info'
    }
  }

  return (
    <div className="container-fluid">
      {/* Header */}
      <div className="row mb-4">
        <div className="col">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h3 fw-bold mb-2">Atividades</h1>
              <p className="text-muted">
                Gerencie e acompanhe atividades políticas por município
              </p>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              <i className="bi bi-plus-lg me-2"></i>
              Nova Atividade
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="row mb-4">
        <div className="col">
          <div className="card">
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={filters.status}
                    onChange={(e) => setFilters({...filters, status: e.target.value})}
                  >
                    <option value="">Todos os status</option>
                    <option value="PLANEJADA">Planejada</option>
                    <option value="EM_ANDAMENTO">Em Andamento</option>
                    <option value="CONCLUIDA">Concluída</option>
                    <option value="CANCELADA">Cancelada</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Tipo</label>
                  <select
                    className="form-select"
                    value={filters.type}
                    onChange={(e) => setFilters({...filters, type: e.target.value})}
                  >
                    <option value="">Todos os tipos</option>
                    <option value="REUNIAO">Reunião</option>
                    <option value="EVENTO">Evento</option>
                    <option value="CAMPANHA">Campanha</option>
                    <option value="VISITA">Visita</option>
                    <option value="AUDIENCIA">Audiência</option>
                    <option value="OUTROS">Outros</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Cidade</label>
                  <select
                    className="form-select"
                    value={filters.cityId}
                    onChange={(e) => setFilters({...filters, cityId: e.target.value})}
                  >
                    <option value="">Todas as cidades</option>
                    {cities.map(city => (
                      <option key={city.id} value={city.id}>
                        {city.name} - {city.state.abbreviation}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3 d-flex align-items-end">
                  <button
                    className="btn btn-outline-secondary w-100"
                    onClick={() => setFilters({ status: '', type: '', cityId: '' })}
                  >
                    <i className="bi bi-arrow-repeat me-2"></i>
                    Limpar Filtros
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Activities List */}
      <div className="row">
        <div className="col">
          <div className="card">
            <div className="card-body">
              {isLoading ? (
                <div className="text-center py-4">
                  <div className="spinner-border" role="status">
                    <span className="visually-hidden">Carregando...</span>
                  </div>
                </div>
              ) : activities.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-calendar-event display-4 mb-3"></i>
                  <p>Nenhuma atividade encontrada</p>
                  <button
                    className="btn btn-primary mt-2"
                    onClick={() => setShowCreateModal(true)}
                  >
                    Criar Primeira Atividade
                  </button>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>Título</th>
                        <th>Tipo</th>
                        <th>Status</th>
                        <th>Prioridade</th>
                        <th>Cidade</th>
                        <th>Responsável</th>
                        <th>Agendado para</th>
                        <th>Despesas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activities.map(activity => (
                        <tr key={activity.id}>
                          <td>
                            <div>
                              <div className="fw-bold">{activity.title}</div>
                              <small className="text-muted">
                                {activity.description.substring(0, 50)}...
                              </small>
                            </div>
                          </td>
                          <td>
                            <span className="badge bg-primary">{activity.type}</span>
                          </td>
                          <td>
                            <span className={`badge ${getStatusBadgeClass(activity.status)}`}>
                              {activity.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${getPriorityBadgeClass(activity.priority)}`}>
                              {activity.priority}
                            </span>
                          </td>
                          <td>
                            <div>
                              <div>{activity.city.name}</div>
                              <small className="text-muted">
                                {activity.city.state.name} ({activity.city.state.abbreviation})
                              </small>
                            </div>
                          </td>
                          <td>
                            {activity.colaborador 
                              ? activity.colaborador.user.fullName
                              : activity.user.fullName
                            }
                          </td>
                          <td>
                            {new Date(activity.scheduledAt).toLocaleDateString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </td>
                          <td>
                            <span className="badge bg-info">
                              {activity._count.expenses}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="modal fade show d-block" tabIndex={-1}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Nova Atividade</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowCreateModal(false)}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-8">
                      <label className="form-label">Título *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Tipo *</label>
                      <select
                        className="form-select"
                        value={formData.type}
                        onChange={(e) => setFormData({...formData, type: e.target.value})}
                        required
                      >
                        <option value="REUNIAO">Reunião</option>
                        <option value="EVENTO">Evento</option>
                        <option value="CAMPANHA">Campanha</option>
                        <option value="VISITA">Visita</option>
                        <option value="AUDIENCIA">Audiência</option>
                        <option value="OUTROS">Outros</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label">Descrição *</label>
                      <textarea
                        className="form-control"
                        rows={3}
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        required
                      ></textarea>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Prioridade</label>
                      <select
                        className="form-select"
                        value={formData.priority}
                        onChange={(e) => setFormData({...formData, priority: e.target.value})}
                      >
                        <option value="BAIXA">Baixa</option>
                        <option value="MEDIA">Média</option>
                        <option value="ALTA">Alta</option>
                        <option value="URGENTE">Urgente</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Cidade *</label>
                      <select
                        className="form-select"
                        value={formData.cityId}
                        onChange={(e) => setFormData({...formData, cityId: e.target.value})}
                        required
                      >
                        <option value="">Selecione a cidade</option>
                        {cities.map(city => (
                          <option key={city.id} value={city.id}>
                            {city.name} - {city.state.abbreviation}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Colaborador Responsável</label>
                      <select
                        className="form-select"
                        value={formData.colaboradorId}
                        onChange={(e) => setFormData({...formData, colaboradorId: e.target.value})}
                      >
                        <option value="">Nenhum colaborador específico</option>
                        {collaborators.map(collaborator => (
                          <option key={collaborator.id} value={collaborator.id}>
                            {collaborator.user.fullName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Data e Hora *</label>
                      <input
                        type="datetime-local"
                        className="form-control"
                        value={formData.scheduledAt}
                        onChange={(e) => setFormData({...formData, scheduledAt: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Observações</label>
                      <textarea
                        className="form-control"
                        rows={2}
                        value={formData.notes}
                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
                      ></textarea>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <div className="spinner-border spinner-border-sm me-2" role="status">
                          <span className="visually-hidden">Salvando...</span>
                        </div>
                        Salvando...
                      </>
                    ) : (
                      'Criar Atividade'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

