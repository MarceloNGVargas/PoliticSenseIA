

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

interface Politician {
  id: string
  registrationNumber: string
  position: string
  party: string
  isActive: boolean
  user: {
    id: string
    email: string
    fullName: string
    isActive: boolean
    createdAt: string
    lastLoginAt: string | null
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
    collaborators: number
    meetings: number
    expenses: number
    donations: number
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

export default function PoliticiansPage() {
  const { data: session } = useSession()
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
    position: '',
    party: '',
    stateId: '',
    cityId: ''
  })

  useEffect(() => {
    loadPoliticians()
    loadStates()
  }, [])

  useEffect(() => {
    if (selectedStateId) {
      loadCities(selectedStateId)
    } else {
      setCities([])
    }
  }, [selectedStateId])

  const loadPoliticians = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/politicians')
      if (!response.ok) throw new Error('Erro ao carregar políticos')
      
      const data = await response.json()
      setPoliticians(data)
    } catch (error) {
      console.error('Erro ao carregar políticos:', error)
      toast.error('Erro ao carregar políticos')
    } finally {
      setIsLoading(false)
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
      const response = await fetch('/api/politicians', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao criar político')
      }

      toast.success('Político criado com sucesso!')
      setShowCreateModal(false)
      setFormData({
        fullName: '',
        email: '',
        password: '',
        registrationNumber: '',
        position: '',
        party: '',
        stateId: '',
        cityId: ''
      })
      loadPoliticians()
    } catch (error: any) {
      console.error('Erro ao criar político:', error)
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  if (session?.user.userType === 'COLABORADOR') {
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
              <h1 className="h3 fw-bold mb-2">Políticos</h1>
              <p className="text-muted">Gerencie políticos e seus acessos</p>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              <i className="bi bi-plus-lg me-2"></i>
              Novo Político
            </button>
          </div>
        </div>
      </div>

      {/* Políticos List */}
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
              ) : politicians.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-person-badge display-4 mb-3"></i>
                  <p>Nenhum político cadastrado</p>
                  <button
                    className="btn btn-primary mt-2"
                    onClick={() => setShowCreateModal(true)}
                  >
                    Cadastrar Primeiro Político
                  </button>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>Nome</th>
                        <th>Email</th>
                        <th>Cargo</th>
                        <th>Partido</th>
                        <th>Estado/Cidade</th>
                        <th>Colaboradores</th>
                        <th>Reuniões</th>
                        <th>Status</th>
                        <th>Último Acesso</th>
                      </tr>
                    </thead>
                    <tbody>
                      {politicians.map(politician => (
                        <tr key={politician.id}>
                          <td>
                            <div>
                              <div className="fw-bold">{politician.user.fullName}</div>
                              <small className="text-muted">#{politician.registrationNumber}</small>
                            </div>
                          </td>
                          <td>{politician.user.email}</td>
                          <td>{politician.position}</td>
                          <td>
                            <span className="badge bg-primary">{politician.party}</span>
                          </td>
                          <td>
                            <div>
                              <div>{politician.state.name} ({politician.state.abbreviation})</div>
                              {politician.city && (
                                <small className="text-muted">{politician.city.name}</small>
                              )}
                            </div>
                          </td>
                          <td>
                            <span className="badge bg-success">
                              {politician._count.collaborators}
                            </span>
                          </td>
                          <td>
                            <span className="badge bg-info">
                              {politician._count.meetings}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${politician.user.isActive ? 'bg-success' : 'bg-danger'}`}>
                              {politician.user.isActive ? 'Ativo' : 'Inativo'}
                            </span>
                          </td>
                          <td>
                            {politician.user.lastLoginAt 
                              ? new Date(politician.user.lastLoginAt).toLocaleDateString('pt-BR')
                              : 'Nunca'
                            }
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
                <h5 className="modal-title">Novo Político</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowCreateModal(false)}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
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
                      <label className="form-label">Cargo *</label>
                      <select
                        className="form-select"
                        value={formData.position}
                        onChange={(e) => setFormData({...formData, position: e.target.value})}
                        required
                      >
                        <option value="">Selecione o cargo</option>
                        <option value="Deputado Federal">Deputado Federal</option>
                        <option value="Deputado Estadual">Deputado Estadual</option>
                        <option value="Senador">Senador</option>
                        <option value="Prefeito">Prefeito</option>
                        <option value="Vereador">Vereador</option>
                        <option value="Governador">Governador</option>
                        <option value="Candidato">Candidato</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Partido *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.party}
                        onChange={(e) => setFormData({...formData, party: e.target.value})}
                        placeholder="Ex: PT, PSDB, MDB..."
                        required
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
                          <span className="visually-hidden">Salvando...</span>
                        </div>
                        Salvando...
                      </>
                    ) : (
                      'Criar Político'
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

