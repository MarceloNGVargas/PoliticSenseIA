

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

interface Platform {
  id: string
  name: string
  slug: string
  description?: string
  primaryColor: string
  subscriptionPlan: string
  maxUsers: number
  isActive: boolean
  createdAt: string
  _count: {
    users: number
    politicians: number
    collaborators: number
    assessors: number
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

export default function PlatformsPage() {
  const { data: session } = useSession()
  const [platforms, setPlatforms] = useState<Platform[]>([])
  const [states, setStates] = useState<State[]>([])
  const [cities, setCities] = useState<City[]>([])
  const [selectedStateId, setSelectedStateId] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [formData, setFormData] = useState({
    // Dados da Plataforma
    name: '',
    slug: '',
    description: '',
    primaryColor: '#1e40af',
    subscriptionPlan: 'BASIC',
    maxUsers: 10,
    // Dados do Político Principal
    politicoName: '',
    politicoEmail: '',
    politicoPassword: '',
    party: '',
    position: '',
    stateId: '',
    cityId: '',
    biography: ''
  })

  useEffect(() => {
    if (session?.user.isMaster) {
      loadPlatforms()
      loadStates()
    }
  }, [session])

  useEffect(() => {
    if (selectedStateId) {
      loadCities(selectedStateId)
    } else {
      setCities([])
    }
  }, [selectedStateId])

  const loadPlatforms = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/platforms')
      if (!response.ok) throw new Error('Erro ao carregar plataformas')
      
      const data = await response.json()
      setPlatforms(data)
    } catch (error) {
      console.error('Erro ao carregar plataformas:', error)
      toast.error('Erro ao carregar plataformas')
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

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
  }

  const handleNameChange = (name: string) => {
    setFormData({
      ...formData,
      name,
      slug: generateSlug(name)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setIsLoading(true)
      const response = await fetch('/api/platforms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao criar plataforma')
      }

      toast.success('Plataforma criada com sucesso!')
      setShowCreateModal(false)
      setFormData({
        name: '',
        slug: '',
        description: '',
        primaryColor: '#1e40af',
        subscriptionPlan: 'BASIC',
        maxUsers: 10,
        politicoName: '',
        politicoEmail: '',
        politicoPassword: '',
        party: '',
        position: '',
        stateId: '',
        cityId: '',
        biography: ''
      })
      setSelectedStateId('')
      loadPlatforms()
    } catch (error: any) {
      console.error('Erro ao criar plataforma:', error)
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const getSubscriptionLabel = (plan: string) => {
    const plans: { [key: string]: string } = {
      'BASIC': 'Básico',
      'PRO': 'Profissional',
      'ENTERPRISE': 'Empresarial'
    }
    return plans[plan] || plan
  }

  if (!session?.user.isMaster) {
    return (
      <div className="container-fluid">
        <div className="alert alert-danger">
          <i className="bi bi-shield-exclamation me-2"></i>
          Acesso negado. Esta página é restrita a usuários master.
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
              <h1 className="h3 fw-bold mb-2">
                <i className="bi bi-diagram-3 me-2"></i>
                Gerenciar Plataformas
              </h1>
              <p className="text-muted">
                Crie e gerencie plataformas independentes para diferentes políticos
              </p>
            </div>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => setShowCreateModal(true)}
            >
              <i className="bi bi-plus-lg me-2"></i>
              Nova Plataforma
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-diagram-3-fill text-primary fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">{platforms.length}</h4>
                <small className="text-muted">Plataformas</small>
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
                  {platforms.filter(p => p.isActive).length}
                </h4>
                <small className="text-muted">Ativas</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-people-fill text-info fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {platforms.reduce((total, p) => total + p._count.users, 0)}
                </h4>
                <small className="text-muted">Total Usuários</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-person-badge-fill text-warning fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {platforms.reduce((total, p) => total + p._count.politicians, 0)}
                </h4>
                <small className="text-muted">Políticos</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Platforms List */}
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
              ) : platforms.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-diagram-3 display-4 mb-3"></i>
                  <p>Nenhuma plataforma cadastrada</p>
                  <button
                    className="btn btn-primary mt-2"
                    onClick={() => setShowCreateModal(true)}
                  >
                    Criar Primeira Plataforma
                  </button>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>Plataforma</th>
                        <th>Slug</th>
                        <th>Plano</th>
                        <th>Usuários</th>
                        <th>Políticos</th>
                        <th>Status</th>
                        <th>Criado</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {platforms.map(platform => (
                        <tr key={platform.id}>
                          <td>
                            <div className="d-flex align-items-center">
                              <div
                                className="platform-color-indicator me-3"
                                style={{
                                  width: '12px',
                                  height: '12px',
                                  backgroundColor: platform.primaryColor,
                                  borderRadius: '50%'
                                }}
                              ></div>
                              <div>
                                <div className="fw-bold">{platform.name}</div>
                                {platform.description && (
                                  <small className="text-muted">
                                    {platform.description.substring(0, 50)}...
                                  </small>
                                )}
                              </div>
                            </div>
                          </td>
                          <td>
                            <code>{platform.slug}</code>
                          </td>
                          <td>
                            <span className={`badge ${
                              platform.subscriptionPlan === 'ENTERPRISE' ? 'bg-danger' :
                              platform.subscriptionPlan === 'PRO' ? 'bg-warning' : 'bg-info'
                            }`}>
                              {getSubscriptionLabel(platform.subscriptionPlan)}
                            </span>
                          </td>
                          <td>
                            <span className="badge bg-primary">
                              {platform._count.users}/{platform.maxUsers}
                            </span>
                          </td>
                          <td>
                            <span className="badge bg-success">
                              {platform._count.politicians}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${platform.isActive ? 'bg-success' : 'bg-danger'}`}>
                              {platform.isActive ? 'Ativa' : 'Inativa'}
                            </span>
                          </td>
                          <td>
                            {new Date(platform.createdAt).toLocaleDateString('pt-BR')}
                          </td>
                          <td>
                            <div className="d-flex gap-1">
                              <button className="btn btn-sm btn-outline-primary">
                                <i className="bi bi-eye"></i>
                              </button>
                              <button className="btn btn-sm btn-outline-secondary">
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button className="btn btn-sm btn-outline-danger">
                                <i className="bi bi-trash"></i>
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
      {showCreateModal && (
        <div className="modal fade show d-block" tabIndex={-1}>
          <div className="modal-dialog modal-xl">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Nova Plataforma Multi-Tenant</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowCreateModal(false)}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-4">
                    {/* Configurações da Plataforma */}
                    <div className="col-12">
                      <h6 className="fw-bold text-primary border-bottom pb-2">
                        <i className="bi bi-diagram-3 me-2"></i>
                        Configurações da Plataforma
                      </h6>
                    </div>
                    
                    <div className="col-md-6">
                      <label className="form-label">Nome da Plataforma *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.name}
                        onChange={(e) => handleNameChange(e.target.value)}
                        placeholder="Ex: João Silva - Vereador"
                        required
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label className="form-label">Slug (URL) *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.slug}
                        onChange={(e) => setFormData({...formData, slug: e.target.value})}
                        placeholder="joao-silva-vereador"
                        required
                      />
                      <small className="text-muted">
                        URL: politicsense.ia/{formData.slug}
                      </small>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label">Cor Primária</label>
                      <input
                        type="color"
                        className="form-control form-control-color"
                        value={formData.primaryColor}
                        onChange={(e) => setFormData({...formData, primaryColor: e.target.value})}
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label">Plano de Assinatura</label>
                      <select
                        className="form-select"
                        value={formData.subscriptionPlan}
                        onChange={(e) => setFormData({...formData, subscriptionPlan: e.target.value})}
                      >
                        <option value="BASIC">Básico</option>
                        <option value="PRO">Profissional</option>
                        <option value="ENTERPRISE">Empresarial</option>
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label">Máximo de Usuários</label>
                      <input
                        type="number"
                        className="form-control"
                        value={formData.maxUsers}
                        onChange={(e) => setFormData({...formData, maxUsers: parseInt(e.target.value)})}
                        min="1"
                        max="1000"
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label">Descrição</label>
                      <textarea
                        className="form-control"
                        rows={2}
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        placeholder="Breve descrição da plataforma..."
                      ></textarea>
                    </div>

                    {/* Dados do Político Principal */}
                    <div className="col-12">
                      <h6 className="fw-bold text-success border-bottom pb-2 mt-3">
                        <i className="bi bi-person-badge me-2"></i>
                        Político Principal da Plataforma
                      </h6>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Nome Completo *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.politicoName}
                        onChange={(e) => setFormData({...formData, politicoName: e.target.value})}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Email *</label>
                      <input
                        type="email"
                        className="form-control"
                        value={formData.politicoEmail}
                        onChange={(e) => setFormData({...formData, politicoEmail: e.target.value})}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Senha *</label>
                      <input
                        type="password"
                        className="form-control"
                        value={formData.politicoPassword}
                        onChange={(e) => setFormData({...formData, politicoPassword: e.target.value})}
                        required
                        minLength={6}
                      />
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
                      <label className="form-label">Cargo *</label>
                      <select
                        className="form-select"
                        value={formData.position}
                        onChange={(e) => setFormData({...formData, position: e.target.value})}
                        required
                      >
                        <option value="">Selecione o cargo</option>
                        <option value="Vereador">Vereador</option>
                        <option value="Prefeito">Prefeito</option>
                        <option value="Deputado Estadual">Deputado Estadual</option>
                        <option value="Deputado Federal">Deputado Federal</option>
                        <option value="Senador">Senador</option>
                        <option value="Governador">Governador</option>
                        <option value="Presidente">Presidente</option>
                      </select>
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
                      <label className="form-label">Biografia</label>
                      <textarea
                        className="form-control"
                        rows={3}
                        value={formData.biography}
                        onChange={(e) => setFormData({...formData, biography: e.target.value})}
                        placeholder="Breve biografia do político..."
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
                          <span className="visually-hidden">Criando...</span>
                        </div>
                        Criando Plataforma...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-plus-lg me-2"></i>
                        Criar Plataforma
                      </>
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

