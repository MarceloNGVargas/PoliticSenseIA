

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

interface Collaborator {
  id: string
  registrationNumber: string
  role: string
  salary?: number
  isActive: boolean
  isBlocked: boolean
  blockedAt?: string
  blockedBy?: string
  user: {
    id: string
    email: string
    fullName: string
    isActive: boolean
    createdAt: string
    lastLoginAt: string | null
  }
  platform: {
    id: string
    name: string
    slug: string
    primaryColor: string
  }
  politico: {
    id: string
    user: {
      fullName: string
    }
  }
  state: {
    id: string
    name: string
    abbreviation: string
  }
  city: {
    id: string
    name: string
  } | null
  _count: {
    activities: number
    expenses: number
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

export default function CollaboratorsPage() {
  const { data: session } = useSession()
  const [collaborators, setCollaborators] = useState<Collaborator[]>([])
  const [politicians, setPoliticians] = useState<Politician[]>([])
  const [states, setStates] = useState<State[]>([])
  const [cities, setCities] = useState<City[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedStateId, setSelectedStateId] = useState('')
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    registrationNumber: '',
    politicoId: '',
    role: '',
    salary: '',
    stateId: '',
    cityId: '',
    requestReason: ''
  })

  useEffect(() => {
    loadCollaborators()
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

  const loadCollaborators = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/collaborators')
      if (!response.ok) throw new Error('Erro ao carregar colaboradores')
      
      const data = await response.json()
      setCollaborators(data)
    } catch (error) {
      console.error('Erro ao carregar colaboradores:', error)
      toast.error('Erro ao carregar colaboradores')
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
      const response = await fetch('/api/collaborators', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao solicitar cadastro')
      }

      toast.success('Solicitação enviada! Aguarde aprovação de um político ou assessor.')
      setShowCreateModal(false)
      setFormData({
        fullName: '',
        email: '',
        password: '',
        registrationNumber: '',
        politicoId: '',
        role: '',
        salary: '',
        stateId: '',
        cityId: '',
        requestReason: ''
      })
      setSelectedStateId('')
    } catch (error: any) {
      console.error('Erro ao solicitar cadastro:', error)
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleBlockCollaborator = async (collaboratorId: string) => {
    if (!confirm('Tem certeza que deseja bloquear este colaborador?')) return
    
    try {
      const response = await fetch('/api/assessors/block-collaborator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          collaboratorId,
          isBlocked: true
        })
      })

      if (!response.ok) throw new Error('Erro ao bloquear colaborador')
      
      toast.success('Colaborador bloqueado com sucesso!')
      loadCollaborators()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  const handleUnblockCollaborator = async (collaboratorId: string) => {
    try {
      const response = await fetch('/api/assessors/block-collaborator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          collaboratorId,
          isBlocked: false
        })
      })

      if (!response.ok) throw new Error('Erro ao desbloquear colaborador')
      
      toast.success('Colaborador desbloqueado com sucesso!')
      loadCollaborators()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  // Verificar permissões
  const canView = ['POLITICO', 'AVALIADOR', 'ASSESSOR', 'COLABORADOR'].includes(session?.user.userType || '')
  const canRequest = session?.user // Qualquer usuário logado pode solicitar
  const canBlock = ['POLITICO', 'ASSESSOR'].includes(session?.user.userType || '') // Apenas políticos e assessores podem bloquear

  if (!canView) {
    return (
      <div className="container-fluid">
        <div className="alert alert-warning">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          Acesso negado.
        </div>
      </div>
    )
  }

  return (
    <div className="container-fluid">
      {/* Header */}
      <div className="row mb-4">
        <div className="col">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h3 fw-bold mb-2">Colaboradores</h1>
              <p className="text-muted">
                Colaboradores executam atividades e podem ser gerenciados por assessores
              </p>
            </div>
            {canRequest && (
              <button
                className="btn btn-primary"
                onClick={() => setShowCreateModal(true)}
              >
                <i className="bi bi-plus-lg me-2"></i>
                Solicitar Cadastro
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Info Cards */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-people-fill text-primary fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">{collaborators.length}</h4>
                <small className="text-muted">Total Colaboradores</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-check-circle-fill text-success fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {collaborators.filter(c => c.isActive && !c.isBlocked).length}
                </h4>
                <small className="text-muted">Ativos</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-x-circle-fill text-danger fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {collaborators.filter(c => c.isBlocked).length}
                </h4>
                <small className="text-muted">Bloqueados</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-shield-check text-warning fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">Política/Assessor</h4>
                <small className="text-muted">Aprovação Necessária</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Collaborators List */}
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
              ) : collaborators.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-people display-4 mb-3"></i>
                  <p>Nenhum colaborador cadastrado</p>
                  {canRequest && (
                    <button
                      className="btn btn-primary mt-2"
                      onClick={() => setShowCreateModal(true)}
                    >
                      Solicitar Primeiro Cadastro
                    </button>
                  )}
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>Nome</th>
                        <th>Email</th>
                        <th>Função</th>
                        <th>Político</th>
                        <th>Estado/Cidade</th>
                        <th>Salário</th>
                        <th>Atividades</th>
                        <th>Status</th>
                        <th>Último Acesso</th>
                        {canBlock && <th>Ações</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {collaborators.map(collaborator => (
                        <tr key={collaborator.id}>
                          <td>
                            <div>
                              <div className="fw-bold">{collaborator.user.fullName}</div>
                              <small className="text-muted">#{collaborator.registrationNumber}</small>
                            </div>
                          </td>
                          <td>{collaborator.user.email}</td>
                          <td>
                            <span className="badge bg-secondary">{collaborator.role}</span>
                          </td>
                          <td>{collaborator.politico.user.fullName}</td>
                          <td>
                            <div>
                              <div>{collaborator.state.name} ({collaborator.state.abbreviation})</div>
                              {collaborator.city && (
                                <small className="text-muted">{collaborator.city.name}</small>
                              )}
                            </div>
                          </td>
                          <td>
                            {collaborator.salary 
                              ? `R$ ${collaborator.salary.toLocaleString('pt-BR', {
                                  minimumFractionDigits: 2
                                })}`
                              : '-'
                            }
                          </td>
                          <td>
                            <span className="badge bg-info">
                              {collaborator._count.activities}
                            </span>
                          </td>
                          <td>
                            <div>
                              <span className={`badge ${
                                collaborator.isBlocked 
                                  ? 'bg-danger' 
                                  : collaborator.user.isActive 
                                    ? 'bg-success' 
                                    : 'bg-secondary'
                              }`}>
                                {collaborator.isBlocked 
                                  ? 'Bloqueado' 
                                  : collaborator.user.isActive 
                                    ? 'Ativo' 
                                    : 'Inativo'
                                }
                              </span>
                              {collaborator.isBlocked && collaborator.blockedAt && (
                                <small className="d-block text-muted">
                                  {new Date(collaborator.blockedAt).toLocaleDateString('pt-BR')}
                                </small>
                              )}
                            </div>
                          </td>
                          <td>
                            {collaborator.user.lastLoginAt 
                              ? new Date(collaborator.user.lastLoginAt).toLocaleDateString('pt-BR')
                              : 'Nunca'
                            }
                          </td>
                          {canBlock && (
                            <td>
                              <div className="d-flex gap-1">
                                {collaborator.isBlocked ? (
                                  <button
                                    className="btn btn-sm btn-success"
                                    onClick={() => handleUnblockCollaborator(collaborator.id)}
                                    title="Desbloquear"
                                  >
                                    <i className="bi bi-unlock"></i>
                                  </button>
                                ) : (
                                  <button
                                    className="btn btn-sm btn-danger"
                                    onClick={() => handleBlockCollaborator(collaborator.id)}
                                    title="Bloquear"
                                  >
                                    <i className="bi bi-lock"></i>
                                  </button>
                                )}
                                <button className="btn btn-sm btn-outline-primary">
                                  <i className="bi bi-eye"></i>
                                </button>
                              </div>
                            </td>
                          )}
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
      {showCreateModal && canRequest && (
        <div className="modal fade show d-block" tabIndex={-1}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Solicitar Cadastro de Colaborador</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowCreateModal(false)}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="alert alert-info">
                    <i className="bi bi-info-circle me-2"></i>
                    <strong>Aprovação necessária:</strong> Solicitações de colaboradores precisam ser aprovadas por um político ou assessor da plataforma.
                  </div>
                  
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Nome Completo *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.fullName}
                        onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Email *</label>
                      <input
                        type="email"
                        className="form-control"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Senha *</label>
                      <input
                        type="password"
                        className="form-control"
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        required
                        minLength={6}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Número de Registro *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.registrationNumber}
                        onChange={(e) => setFormData({...formData, registrationNumber: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Político *</label>
                      <select
                        className="form-select"
                        value={formData.politicoId}
                        onChange={(e) => setFormData({...formData, politicoId: e.target.value})}
                        required
                      >
                        <option value="">Selecione o político</option>
                        {politicians.map(politician => (
                          <option key={politician.id} value={politician.id}>
                            {politician.user.fullName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Função *</label>
                      <select
                        className="form-select"
                        value={formData.role}
                        onChange={(e) => setFormData({...formData, role: e.target.value})}
                        required
                      >
                        <option value="">Selecione a função</option>
                        <option value="Coordenador">Coordenador</option>
                        <option value="Operador">Operador</option>
                        <option value="Assistente">Assistente</option>
                        <option value="Analista">Analista</option>
                        <option value="Técnico">Técnico</option>
                        <option value="Auxiliar">Auxiliar</option>
                        <option value="Estagiário">Estagiário</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Salário</label>
                      <input
                        type="number"
                        className="form-control"
                        value={formData.salary}
                        onChange={(e) => setFormData({...formData, salary: e.target.value})}
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Estado *</label>
                      <select
                        className="form-select"
                        value={formData.stateId}
                        onChange={(e) => {
                          setFormData({...formData, stateId: e.target.value, cityId: ''})
                          setSelectedStateId(e.target.value)
                        }}
                        required
                      >
                        <option value="">Selecione o estado</option>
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
                    <div className="col-12">
                      <label className="form-label">Motivo da Solicitação</label>
                      <textarea
                        className="form-control"
                        rows={3}
                        value={formData.requestReason}
                        onChange={(e) => setFormData({...formData, requestReason: e.target.value})}
                        placeholder="Descreva por que você precisa de acesso como colaborador..."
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
                          <span className="visually-hidden">Enviando...</span>
                        </div>
                        Enviando...
                      </>
                    ) : (
                      'Enviar Solicitação'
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

