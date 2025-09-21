

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

interface Evaluator {
  id: string
  email: string
  fullName: string
  isActive: boolean
  createdAt: string
  lastLoginAt: string | null
  platform: {
    id: string
    name: string
    slug: string
    primaryColor: string
  }
}

export default function EvaluatorsPage() {
  const { data: session } = useSession()
  const [evaluators, setEvaluators] = useState<Evaluator[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    requestReason: ''
  })

  useEffect(() => {
    loadEvaluators()
  }, [session])

  const loadEvaluators = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/evaluators')
      if (!response.ok) throw new Error('Erro ao carregar avaliadores')
      
      const data = await response.json()
      setEvaluators(data)
    } catch (error) {
      console.error('Erro ao carregar avaliadores:', error)
      toast.error('Erro ao carregar avaliadores')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setIsLoading(true)
      const response = await fetch('/api/evaluators', {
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
        requestReason: ''
      })
    } catch (error: any) {
      console.error('Erro ao solicitar cadastro:', error)
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  // Verificar permissões
  const canView = ['POLITICO', 'AVALIADOR', 'ASSESSOR'].includes(session?.user.userType || '')
  const canRequest = session?.user // Qualquer usuário logado pode solicitar

  if (!canView) {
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
              <h1 className="h3 fw-bold mb-2">Avaliadores</h1>
              <p className="text-muted">
                Avaliadores têm acesso aos relatórios e dados do sistema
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
        <div className="col-md-4">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-people-fill text-info fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">{evaluators.length}</h4>
                <small className="text-muted">Total Avaliadores</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-check-circle-fill text-success fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {evaluators.filter(e => e.isActive).length}
                </h4>
                <small className="text-muted">Ativos</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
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

      {/* Evaluators List */}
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
              ) : evaluators.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-people display-4 mb-3"></i>
                  <p>Nenhum avaliador cadastrado</p>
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
                        <th>Plataforma</th>
                        <th>Status</th>
                        <th>Cadastrado</th>
                        <th>Último Acesso</th>
                      </tr>
                    </thead>
                    <tbody>
                      {evaluators.map(evaluator => (
                        <tr key={evaluator.id}>
                          <td>
                            <div className="fw-bold">{evaluator.fullName}</div>
                          </td>
                          <td>{evaluator.email}</td>
                          <td>
                            {evaluator.platform && (
                              <div className="d-flex align-items-center">
                                <div
                                  className="platform-indicator me-2"
                                  style={{
                                    width: '16px',
                                    height: '16px',
                                    backgroundColor: evaluator.platform.primaryColor,
                                    borderRadius: '4px'
                                  }}
                                ></div>
                                <span>{evaluator.platform.name}</span>
                              </div>
                            )}
                          </td>
                          <td>
                            <span className={`badge ${evaluator.isActive ? 'bg-success' : 'bg-danger'}`}>
                              {evaluator.isActive ? 'Ativo' : 'Inativo'}
                            </span>
                          </td>
                          <td>
                            {new Date(evaluator.createdAt).toLocaleDateString('pt-BR')}
                          </td>
                          <td>
                            {evaluator.lastLoginAt 
                              ? new Date(evaluator.lastLoginAt).toLocaleDateString('pt-BR')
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
      {showCreateModal && canRequest && (
        <div className="modal fade show d-block" tabIndex={-1}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Solicitar Cadastro de Avaliador</h5>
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
                    <strong>Aprovação necessária:</strong> Solicitações de avaliadores precisam ser aprovadas por um político ou assessor da plataforma.
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">Nome Completo *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.fullName}
                      onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">Email *</label>
                    <input
                      type="email"
                      className="form-control"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className="mb-3">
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
                  
                  <div className="mb-3">
                    <label className="form-label">Motivo da Solicitação</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={formData.requestReason}
                      onChange={(e) => setFormData({...formData, requestReason: e.target.value})}
                      placeholder="Descreva por que você precisa de acesso como avaliador..."
                    ></textarea>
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

