

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

interface Meeting {
  id: string
  title: string
  description?: string
  type: string
  status: string
  meetingDate: string
  duration?: number
  maxParticipants?: number
  isPublic: boolean
  address?: string
  agenda?: string
  minutes?: string
  organizer: {
    fullName: string
    userType: string
  }
  politico?: {
    user: {
      fullName: string
    }
  }
  city?: {
    name: string
    state: {
      name: string
      abbreviation: string
    }
  }
  _count?: {
    activities: number
  }
}

interface State {
  id: string
  name: string
  abbreviation: string
}

interface City {
  id: string
  name: string
}

interface Politician {
  id: string
  user: {
    fullName: string
  }
}

export default function MeetingsPage() {
  const { data: session } = useSession()
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [politicians, setPoliticians] = useState<Politician[]>([])
  const [states, setStates] = useState<State[]>([])
  const [cities, setCities] = useState<City[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedStateId, setSelectedStateId] = useState('')
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    dateFrom: '',
    dateTo: '',
    organizerId: ''
  })
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'INTERNA',
    meetingDate: '',
    duration: '60',
    maxParticipants: '',
    isPublic: false,
    address: '',
    agenda: '',
    politicoId: '',
    stateId: '',
    cityId: ''
  })

  useEffect(() => {
    loadMeetings()
    loadPoliticians()
    loadStates()
  }, [session])

  useEffect(() => {
    if (selectedStateId) {
      loadCities(selectedStateId)
    } else {
      setCities([])
    }
  }, [selectedStateId])

  const loadMeetings = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams()
      if (filters.status) params.append('status', filters.status)
      if (filters.type) params.append('type', filters.type)
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom)
      if (filters.dateTo) params.append('dateTo', filters.dateTo)
      if (filters.organizerId) params.append('organizerId', filters.organizerId)

      const response = await fetch(`/api/meetings?${params.toString()}`)
      if (!response.ok) throw new Error('Erro ao carregar reuniões')
      
      const data = await response.json()
      setMeetings(data)
    } catch (error) {
      console.error('Erro ao carregar reuniões:', error)
      toast.error('Erro ao carregar reuniões')
    } finally {
      setIsLoading(false)
    }
  }

  const loadPoliticians = async () => {
    try {
      const response = await fetch('/api/politicians')
      if (!response.ok) throw new Error('Erro ao carregar políticos')
      
      const data = await response.json()
      setPoliticians(data)
    } catch (error) {
      console.error('Erro ao carregar políticos:', error)
    }
  }

  const loadStates = async () => {
    try {
      const response = await fetch('/api/states')
      if (!response.ok) throw new Error('Erro ao carregar estados')
      
      const data = await response.json()
      setStates(data)
    } catch (error) {
      console.error('Erro ao carregar estados:', error)
    }
  }

  const loadCities = async (stateId: string) => {
    try {
      const response = await fetch(`/api/cities?stateId=${stateId}`)
      if (!response.ok) throw new Error('Erro ao carregar cidades')
      
      const data = await response.json()
      setCities(data)
    } catch (error) {
      console.error('Erro ao carregar cidades:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setIsLoading(true)
      const response = await fetch('/api/meetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          duration: formData.duration ? parseInt(formData.duration) : 60,
          maxParticipants: formData.maxParticipants ? parseInt(formData.maxParticipants) : null
        })
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao criar reunião')
      }

      toast.success('Reunião criada com sucesso!')
      setShowCreateModal(false)
      resetForm()
      loadMeetings()
    } catch (error: any) {
      console.error('Erro ao criar reunião:', error)
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      type: 'INTERNA',
      meetingDate: '',
      duration: '60',
      maxParticipants: '',
      isPublic: false,
      address: '',
      agenda: '',
      politicoId: '',
      stateId: '',
      cityId: ''
    })
    setSelectedStateId('')
  }

  const openDetailModal = (meeting: Meeting) => {
    setSelectedMeeting(meeting)
    setShowDetailModal(true)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AGENDADA': return 'bg-primary'
      case 'CONFIRMADA': return 'bg-success'
      case 'EM_ANDAMENTO': return 'bg-warning'
      case 'CONCLUIDA': return 'bg-info'
      case 'CANCELADA': return 'bg-danger'
      default: return 'bg-secondary'
    }
  }

  const getTypeLabel = (type: string) => {
    const types: { [key: string]: string } = {
      'INTERNA': 'Interna',
      'PUBLICA': 'Pública',
      'LIDERANCAS': 'Lideranças',
      'EQUIPE': 'Equipe',
      'ONLINE': 'Online'
    }
    return types[type] || type
  }

  const canCreateMeeting = ['POLITICO', 'ASSESSOR', 'AVALIADOR'].includes(session?.user.userType || '')

  if (!session) {
    return <div>Carregando...</div>
  }

  return (
    <div className="container-fluid">
      {/* Header */}
      <div className="row mb-4">
        <div className="col">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h3 fw-bold mb-2">
                <i className="bi bi-people-fill me-2"></i>
                Reuniões
              </h1>
              <p className="text-muted">
                Gerencie reuniões, eventos e encontros da sua plataforma política
              </p>
            </div>
            {canCreateMeeting && (
              <button
                className="btn btn-primary"
                onClick={() => setShowCreateModal(true)}
              >
                <i className="bi bi-plus-lg me-2"></i>
                Nova Reunião
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="row mb-4">
        <div className="col">
          <div className="card">
            <div className="card-header">
              <h6 className="card-title mb-0">
                <i className="bi bi-funnel me-2"></i>
                Filtros
              </h6>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={filters.status}
                    onChange={(e) => setFilters({...filters, status: e.target.value})}
                  >
                    <option value="">Todos</option>
                    <option value="AGENDADA">Agendada</option>
                    <option value="CONFIRMADA">Confirmada</option>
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
                    <option value="">Todos</option>
                    <option value="INTERNA">Interna</option>
                    <option value="PUBLICA">Pública</option>
                    <option value="LIDERANCAS">Lideranças</option>
                    <option value="EQUIPE">Equipe</option>
                    <option value="ONLINE">Online</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Data Início</label>
                  <input
                    type="date"
                    className="form-control"
                    value={filters.dateFrom}
                    onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Data Fim</label>
                  <input
                    type="date"
                    className="form-control"
                    value={filters.dateTo}
                    onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                  />
                </div>
              </div>
              <div className="row mt-3">
                <div className="col">
                  <button
                    className="btn btn-primary me-2"
                    onClick={loadMeetings}
                  >
                    <i className="bi bi-search me-2"></i>
                    Filtrar
                  </button>
                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => {
                      setFilters({
                        status: '',
                        type: '',
                        dateFrom: '',
                        dateTo: '',
                        organizerId: ''
                      })
                      loadMeetings()
                    }}
                  >
                    <i className="bi bi-x-lg me-2"></i>
                    Limpar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Cards */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-calendar-event text-primary fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">{meetings.length}</h4>
                <small className="text-muted">Total de Reuniões</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-calendar-check text-success fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {meetings.filter(m => ['AGENDADA', 'CONFIRMADA'].includes(m.status)).length}
                </h4>
                <small className="text-muted">Próximas</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-check-circle text-info fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {meetings.filter(m => m.status === 'CONCLUIDA').length}
                </h4>
                <small className="text-muted">Concluídas</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-globe text-warning fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {meetings.filter(m => m.isPublic).length}
                </h4>
                <small className="text-muted">Públicas</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Meetings List */}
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
              ) : meetings.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-calendar-x display-4 mb-3"></i>
                  <p>Nenhuma reunião encontrada</p>
                  {canCreateMeeting && (
                    <button
                      className="btn btn-primary mt-2"
                      onClick={() => setShowCreateModal(true)}
                    >
                      Agendar Primeira Reunião
                    </button>
                  )}
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>Reunião</th>
                        <th>Tipo</th>
                        <th>Data/Hora</th>
                        <th>Duração</th>
                        <th>Local</th>
                        <th>Organizador</th>
                        <th>Status</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {meetings.map(meeting => (
                        <tr key={meeting.id}>
                          <td>
                            <div>
                              <div className="fw-bold">{meeting.title}</div>
                              {meeting.description && (
                                <small className="text-muted">
                                  {meeting.description.length > 50 
                                    ? `${meeting.description.substring(0, 50)}...` 
                                    : meeting.description
                                  }
                                </small>
                              )}
                              <div className="d-flex align-items-center gap-1 mt-1">
                                {meeting.isPublic && (
                                  <span className="badge bg-info text-white">
                                    <i className="bi bi-globe me-1"></i>
                                    Pública
                                  </span>
                                )}
                                {meeting.maxParticipants && (
                                  <span className="badge bg-secondary">
                                    <i className="bi bi-people me-1"></i>
                                    Max: {meeting.maxParticipants}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge bg-primary">
                              {getTypeLabel(meeting.type)}
                            </span>
                          </td>
                          <td>
                            <div>
                              <div className="fw-bold">
                                {new Date(meeting.meetingDate).toLocaleDateString('pt-BR')}
                              </div>
                              <small className="text-muted">
                                {new Date(meeting.meetingDate).toLocaleTimeString('pt-BR', {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </small>
                            </div>
                          </td>
                          <td>
                            {meeting.duration ? `${meeting.duration}min` : '-'}
                          </td>
                          <td>
                            <div>
                              {meeting.city ? (
                                <>
                                  <div>{meeting.city.name}</div>
                                  <small className="text-muted">
                                    {meeting.city.state.abbreviation}
                                  </small>
                                </>
                              ) : meeting.address ? (
                                <small className="text-muted">
                                  {meeting.address.length > 30 
                                    ? `${meeting.address.substring(0, 30)}...`
                                    : meeting.address
                                  }
                                </small>
                              ) : (
                                '-'
                              )}
                            </div>
                          </td>
                          <td>
                            <div>
                              <div className="fw-bold">{meeting.organizer.fullName}</div>
                              <small className="text-muted">{meeting.organizer.userType}</small>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${getStatusColor(meeting.status)}`}>
                              {meeting.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td>
                            <div className="d-flex gap-1">
                              <button
                                className="btn btn-sm btn-primary"
                                onClick={() => openDetailModal(meeting)}
                                title="Ver detalhes"
                              >
                                <i className="bi bi-eye"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-outline-secondary"
                                title="Editar"
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                            </div>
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
      {showCreateModal && canCreateMeeting && (
        <div className="modal fade show d-block" tabIndex={-1}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Nova Reunião</h5>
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
                      <label className="form-label">Título da Reunião *</label>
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
                        <option value="INTERNA">Interna</option>
                        <option value="PUBLICA">Pública</option>
                        <option value="LIDERANCAS">Lideranças</option>
                        <option value="EQUIPE">Equipe</option>
                        <option value="ONLINE">Online</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label">Descrição</label>
                      <textarea
                        className="form-control"
                        rows={3}
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        placeholder="Descreva o objetivo e conteúdo da reunião..."
                      ></textarea>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Data e Hora *</label>
                      <input
                        type="datetime-local"
                        className="form-control"
                        value={formData.meetingDate}
                        onChange={(e) => setFormData({...formData, meetingDate: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label">Duração (minutos)</label>
                      <input
                        type="number"
                        className="form-control"
                        value={formData.duration}
                        onChange={(e) => setFormData({...formData, duration: e.target.value})}
                        min="15"
                        step="15"
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label">Max Participantes</label>
                      <input
                        type="number"
                        className="form-control"
                        value={formData.maxParticipants}
                        onChange={(e) => setFormData({...formData, maxParticipants: e.target.value})}
                        min="1"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Político Responsável</label>
                      <select
                        className="form-select"
                        value={formData.politicoId}
                        onChange={(e) => setFormData({...formData, politicoId: e.target.value})}
                      >
                        <option value="">Selecione o político (opcional)</option>
                        {politicians.map(politician => (
                          <option key={politician.id} value={politician.id}>
                            {politician.user.fullName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Estado</label>
                      <select
                        className="form-select"
                        value={formData.stateId}
                        onChange={(e) => {
                          setFormData({...formData, stateId: e.target.value, cityId: ''})
                          setSelectedStateId(e.target.value)
                        }}
                      >
                        <option value="">Selecione o estado (opcional)</option>
                        {states.map(state => (
                          <option key={state.id} value={state.id}>
                            {state.name} ({state.abbreviation})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Cidade</label>
                      <select
                        className="form-select"
                        value={formData.cityId}
                        onChange={(e) => setFormData({...formData, cityId: e.target.value})}
                        disabled={!selectedStateId}
                      >
                        <option value="">Selecione a cidade (opcional)</option>
                        {cities.map(city => (
                          <option key={city.id} value={city.id}>
                            {city.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Endereço</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                        placeholder="Endereço específico do local"
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Pauta da Reunião</label>
                      <textarea
                        className="form-control"
                        rows={3}
                        value={formData.agenda}
                        onChange={(e) => setFormData({...formData, agenda: e.target.value})}
                        placeholder="Descreva os tópicos que serão discutidos..."
                      ></textarea>
                    </div>
                    <div className="col-12">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="isPublic"
                          checked={formData.isPublic}
                          onChange={(e) => setFormData({...formData, isPublic: e.target.checked})}
                        />
                        <label className="form-check-label" htmlFor="isPublic">
                          Reunião Pública (visível para todos os colaboradores)
                        </label>
                      </div>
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
                          <span className="visually-hidden">Criando...</span>
                        </div>
                        Criando...
                      </>
                    ) : (
                      'Agendar Reunião'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedMeeting && (
        <div className="modal fade show d-block" tabIndex={-1}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Detalhes da Reunião</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowDetailModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12">
                    <h6 className="fw-bold">{selectedMeeting.title}</h6>
                    {selectedMeeting.description && (
                      <p className="text-muted">{selectedMeeting.description}</p>
                    )}
                  </div>
                  
                  <div className="col-md-6">
                    <strong>Tipo:</strong>
                    <div>
                      <span className="badge bg-primary me-2">
                        {getTypeLabel(selectedMeeting.type)}
                      </span>
                      {selectedMeeting.isPublic && (
                        <span className="badge bg-info">
                          <i className="bi bi-globe me-1"></i>
                          Pública
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="col-md-6">
                    <strong>Status:</strong>
                    <div>
                      <span className={`badge ${getStatusColor(selectedMeeting.status)}`}>
                        {selectedMeeting.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  
                  <div className="col-md-6">
                    <strong>Data e Hora:</strong>
                    <div>
                      {new Date(selectedMeeting.meetingDate).toLocaleDateString('pt-BR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                    <div className="text-muted">
                      {new Date(selectedMeeting.meetingDate).toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                  
                  <div className="col-md-6">
                    <strong>Duração:</strong>
                    <div>{selectedMeeting.duration ? `${selectedMeeting.duration} minutos` : 'Não definida'}</div>
                  </div>
                  
                  <div className="col-md-6">
                    <strong>Organizador:</strong>
                    <div>{selectedMeeting.organizer.fullName}</div>
                    <small className="text-muted">{selectedMeeting.organizer.userType}</small>
                  </div>
                  
                  {selectedMeeting.politico && (
                    <div className="col-md-6">
                      <strong>Político Responsável:</strong>
                      <div>{selectedMeeting.politico.user.fullName}</div>
                    </div>
                  )}
                  
                  {selectedMeeting.maxParticipants && (
                    <div className="col-md-6">
                      <strong>Máx. Participantes:</strong>
                      <div>{selectedMeeting.maxParticipants}</div>
                    </div>
                  )}
                  
                  {(selectedMeeting.city || selectedMeeting.address) && (
                    <div className="col-12">
                      <strong>Local:</strong>
                      <div>
                        {selectedMeeting.city && (
                          <>
                            {selectedMeeting.city.name}, {selectedMeeting.city.state.name} ({selectedMeeting.city.state.abbreviation})
                            {selectedMeeting.address && <br />}
                          </>
                        )}
                        {selectedMeeting.address && (
                          <span className="text-muted">{selectedMeeting.address}</span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {selectedMeeting.agenda && (
                    <div className="col-12">
                      <strong>Pauta:</strong>
                      <div className="border rounded p-3 bg-light mt-2">
                        <pre className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                          {selectedMeeting.agenda}
                        </pre>
                      </div>
                    </div>
                  )}
                  
                  {selectedMeeting.minutes && (
                    <div className="col-12">
                      <strong>Ata da Reunião:</strong>
                      <div className="border rounded p-3 bg-light mt-2">
                        <pre className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                          {selectedMeeting.minutes}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDetailModal(false)}
                >
                  Fechar
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    // TODO: Implementar edição
                    toast('Funcionalidade de edição será implementada em breve')
                  }}
                >
                  <i className="bi bi-pencil me-2"></i>
                  Editar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

