

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

interface Assessor {
  id: string
  registrationNumber: string
  position: string
  department?: string
  salary?: number
  isActive: boolean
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

export default function AssessorsPage() {
  const { data: session } = useSession()
  const [assessors, setAssessors] = useState<Assessor[]>([])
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
    position: '',
    department: '',
    salary: '',
    stateId: '',
    cityId: ''
  })

  useEffect(() => {
    loadAssessors()
    if (session?.user.userType === 'POLITICO') {
      loadPoliticians()
    }
    loadStates()
  }, [session])

  useEffect(() => {
    if (selectedStateId) {
      loadCities(selectedStateId)
    } else {
      setCities([])
    }
  }, [selectedStateId])

  const loadAssessors = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/assessors')
      if (!response.ok) throw new Error('Erro ao carregar assessores')
      
      const data = await response.json()
      setAssessors(data)
    } catch (error) {
      console.error('Erro ao carregar assessores:', error)
      toast.error('Erro ao carregar assessores')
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
      const response = await fetch('/api/assessors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao criar assessor')
      }

      toast.success('Assessor criado com sucesso!')
      setShowCreateModal(false)
      setFormData({
        fullName: '',
        email: '',
        password: '',
        registrationNumber: '',
        politicoId: '',
        position: '',
        department: '',
        salary: '',
        stateId: '',
        cityId: ''
      })
      setSelectedStateId('')
      loadAssessors()
    } catch (error: any) {
      console.error('Erro ao criar assessor:', error)
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  // Apenas políticos podem cadastrar assessores diretamente
  const canCreateAssessor = session?.user.userType === 'POLITICO'

  if (!['POLITICO', 'AVALIADOR', 'ASSESSOR'].includes(session?.user.userType || '')) {
    return (
      <div className="container-fluid">
        <div className="alert alert-warning">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          Acesso negado. Esta página é restrita a Políticos, Avaliadores e Assessores.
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
              <h1 className="h3 fw-bold mb-2">Assessores</h1>
              <p className="text-muted">
                Assessores têm amplo acesso ao sistema e podem aprovar colaboradores
              </p>
            </div>
            {canCreateAssessor && (
              <button
                className="btn btn-primary"
                onClick={() => setShowCreateModal(true)}
              >
                <i className="bi bi-plus-lg me-2"></i>
                Novo Assessor
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Assessors List */}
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
              ) : assessors.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-person-badge-fill display-4 mb-3"></i>
                  <p>Nenhum assessor cadastrado</p>
                  {canCreateAssessor && (
                    <button
                      className="btn btn-primary mt-2"
                      onClick={() => setShowCreateModal(true)}
                    >
                      Cadastrar Primeiro Assessor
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
                        <th>Cargo</th>
                        <th>Departamento</th>
                        <th>Político</th>
                        <th>Estado/Cidade</th>
                        <th>Salário</th>
                        <th>Status</th>
                        <th>Último Acesso</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assessors.map(assessor => (
                        <tr key={assessor.id}>
                          <td>
                            <div>
                              <div className="fw-bold">{assessor.user.fullName}</div>
                              <small className="text-muted">#{assessor.registrationNumber}</small>
                            </div>
                          </td>
                          <td>{assessor.user.email}</td>
                          <td>
                            <span className="badge bg-info">{assessor.position}</span>
                          </td>
                          <td>{assessor.department || '-'}</td>
                          <td>{assessor.politico.user.fullName}</td>
                          <td>
                            <div>
                              <div>{assessor.state.name} ({assessor.state.abbreviation})</div>
                              {assessor.city && (
                                <small className="text-muted">{assessor.city.name}</small>
                              )}
                            </div>
                          </td>
                          <td>
                            {assessor.salary 
                              ? `R$ ${assessor.salary.toLocaleString('pt-BR', {
                                  minimumFractionDigits: 2
                                })}`
                              : '-'
                            }
                          </td>
                          <td>
                            <span className={`badge ${assessor.user.isActive ? 'bg-success' : 'bg-danger'}`}>
                              {assessor.user.isActive ? 'Ativo' : 'Inativo'}
                            </span>
                          </td>
                          <td>
                            {assessor.user.lastLoginAt 
                              ? new Date(assessor.user.lastLoginAt).toLocaleDateString('pt-BR')
                              : 'Nunca'
                            }
                          </td>
                          <td>
                            <div className="d-flex gap-1">
                              <button className="btn btn-sm btn-outline-primary">
                                <i className="bi bi-eye"></i>
                              </button>
                              <button className="btn btn-sm btn-outline-secondary">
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
      {showCreateModal && canCreateAssessor && (
        <div className="modal fade show d-block" tabIndex={-1}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Novo Assessor</h5>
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
                    <strong>Político:</strong> Você pode cadastrar assessores diretamente, sem necessidade de aprovação.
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
                      <label className="form-label">Cargo/Posição *</label>
                      <select
                        className="form-select"
                        value={formData.position}
                        onChange={(e) => setFormData({...formData, position: e.target.value})}
                        required
                      >
                        <option value="">Selecione o cargo</option>
                        <option value="Assessor Chefe">Assessor Chefe</option>
                        <option value="Assessor Técnico">Assessor Técnico</option>
                        <option value="Assessor de Comunicação">Assessor de Comunicação</option>
                        <option value="Assessor Jurídico">Assessor Jurídico</option>
                        <option value="Assessor Parlamentar">Assessor Parlamentar</option>
                        <option value="Assessor Especial">Assessor Especial</option>
                        <option value="Chefe de Gabinete">Chefe de Gabinete</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Departamento</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.department}
                        onChange={(e) => setFormData({...formData, department: e.target.value})}
                        placeholder="Ex: Gabinete, Comunicação..."
                      />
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
                      'Criar Assessor'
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

