

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

interface ApprovalRequest {
  id: string
  userType: string
  status: string
  requestData: string
  requestReason?: string
  createdAt: string
  platformId?: string
  requester: {
    id: string
    fullName: string
    email: string
    userType: string
  }
}

export default function ApprovalsPage() {
  const { data: session } = useSession()
  const [requests, setRequests] = useState<ApprovalRequest[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<ApprovalRequest | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [approvalNotes, setApprovalNotes] = useState('')

  useEffect(() => {
    if (session?.user && canViewApprovals()) {
      loadRequests()
    }
  }, [session])

  const canViewApprovals = () => {
    return session?.user.isMaster || 
           ['POLITICO', 'ASSESSOR'].includes(session?.user.userType || '')
  }

  const loadRequests = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/approval')
      if (!response.ok) throw new Error('Erro ao carregar solicitações')
      
      const data = await response.json()
      setRequests(data)
    } catch (error) {
      console.error('Erro ao carregar solicitações:', error)
      toast.error('Erro ao carregar solicitações')
    } finally {
      setIsLoading(false)
    }
  }

  const handleApproval = async (requestId: string, action: 'APPROVE' | 'REJECT') => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/approval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId,
          action,
          notes: approvalNotes
        })
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || `Erro ao ${action === 'APPROVE' ? 'aprovar' : 'rejeitar'} solicitação`)
      }

      const actionText = action === 'APPROVE' ? 'aprovada' : 'rejeitada'
      toast.success(`Solicitação ${actionText} com sucesso!`)
      
      setShowDetailModal(false)
      setSelectedRequest(null)
      setApprovalNotes('')
      loadRequests()
    } catch (error: any) {
      console.error('Erro ao processar solicitação:', error)
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const openDetailModal = (request: ApprovalRequest) => {
    setSelectedRequest(request)
    setShowDetailModal(true)
    setApprovalNotes('')
  }

  const getRequestData = (requestDataString: string) => {
    try {
      return JSON.parse(requestDataString)
    } catch {
      return {}
    }
  }

  const getUserTypeLabel = (userType: string) => {
    const types: { [key: string]: string } = {
      'POLITICO': 'Político',
      'AVALIADOR': 'Avaliador',
      'ASSESSOR': 'Assessor',
      'COLABORADOR': 'Colaborador'
    }
    return types[userType] || userType
  }

  const getApprovalScope = () => {
    if (session?.user.isMaster) {
      return 'Plataformas e Políticos'
    } else if (session?.user.userType === 'POLITICO' || session?.user.userType === 'ASSESSOR') {
      return 'Avaliadores e Colaboradores'
    }
    return ''
  }

  if (!canViewApprovals()) {
    return (
      <div className="container-fluid">
        <div className="alert alert-danger">
          <i className="bi bi-shield-exclamation me-2"></i>
          Acesso negado. Esta página é restrita a usuários master, políticos e assessores.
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
                <i className="bi bi-shield-check me-2"></i>
                Aprovações Pendentes
              </h1>
              <p className="text-muted">
                {session?.user.isMaster 
                  ? 'Como master, você aprova políticos e plataformas'
                  : `Como ${session?.user.userType?.toLowerCase()}, você aprova avaliadores e colaboradores`
                }
              </p>
            </div>
            <div className="d-flex align-items-center gap-3">
              <div className="badge bg-primary fs-6">
                {session?.user.isMaster ? 'Master' : session?.user.userType}: {session?.user.name}
              </div>
              <button
                className="btn btn-outline-primary"
                onClick={loadRequests}
                disabled={isLoading}
              >
                <i className="bi bi-arrow-repeat me-2"></i>
                Atualizar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-clock-history text-warning fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">{requests.length}</h4>
                <small className="text-muted">Solicitações Pendentes</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-person-check text-success fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">{getApprovalScope()}</h4>
                <small className="text-muted">Escopo de Aprovação</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-envelope-fill text-primary fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">marcelongvargas@gmail.com</h4>
                <small className="text-muted">Email de Notificação</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Approval Requests List */}
      <div className="row">
        <div className="col">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">
                <i className="bi bi-list-check me-2"></i>
                Lista de Solicitações
              </h5>
            </div>
            <div className="card-body">
              {isLoading ? (
                <div className="text-center py-4">
                  <div className="spinner-border" role="status">
                    <span className="visually-hidden">Carregando...</span>
                  </div>
                </div>
              ) : requests.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-check-circle display-4 mb-3 text-success"></i>
                  <h5>Nenhuma solicitação pendente</h5>
                  <p>Todas as solicitações foram processadas.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>Solicitante</th>
                        <th>Tipo Solicitado</th>
                        <th>Dados</th>
                        <th>Data</th>
                        <th>Motivo</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map(request => {
                        const requestData = getRequestData(request.requestData)
                        return (
                          <tr key={request.id}>
                            <td>
                              <div>
                                <div className="fw-bold">{request.requester.fullName}</div>
                                <small className="text-muted">{request.requester.email}</small>
                                <div>
                                  <span className="badge bg-secondary">
                                    {getUserTypeLabel(request.requester.userType)}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className="badge bg-primary">
                                {getUserTypeLabel(request.userType)}
                              </span>
                            </td>
                            <td>
                              <div>
                                <div className="fw-bold">{requestData.fullName}</div>
                                <small className="text-muted">{requestData.email}</small>
                                {requestData.position && (
                                  <div>
                                    <small className="badge bg-info">
                                      {requestData.position}
                                    </small>
                                  </div>
                                )}
                                {requestData.role && (
                                  <div>
                                    <small className="badge bg-info">
                                      {requestData.role}
                                    </small>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td>
                              {new Date(request.createdAt).toLocaleDateString('pt-BR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </td>
                            <td>
                              <div className="text-truncate" style={{ maxWidth: '200px' }}>
                                {request.requestReason || 'Não informado'}
                              </div>
                            </td>
                            <td>
                              <div className="d-flex gap-2">
                                <button
                                  className="btn btn-sm btn-primary"
                                  onClick={() => openDetailModal(request)}
                                >
                                  <i className="bi bi-eye"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedRequest && (
        <div className="modal fade show d-block" tabIndex={-1}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  Solicitação de {getUserTypeLabel(selectedRequest.userType)}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowDetailModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                {(() => {
                  const requestData = getRequestData(selectedRequest.requestData)
                  return (
                    <div className="row g-3">
                      <div className="col-md-6">
                        <strong>Solicitante:</strong>
                        <div>{selectedRequest.requester.fullName}</div>
                        <small className="text-muted">{selectedRequest.requester.email}</small>
                      </div>
                      <div className="col-md-6">
                        <strong>Data da Solicitação:</strong>
                        <div>
                          {new Date(selectedRequest.createdAt).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                      
                      <div className="col-12">
                        <hr />
                        <h6 className="fw-bold">Dados do Usuário Solicitado:</h6>
                      </div>
                      
                      <div className="col-md-6">
                        <strong>Nome:</strong>
                        <div>{requestData.fullName}</div>
                      </div>
                      <div className="col-md-6">
                        <strong>Email:</strong>
                        <div>{requestData.email}</div>
                      </div>
                      
                      {requestData.registrationNumber && (
                        <div className="col-md-6">
                          <strong>Registro:</strong>
                          <div>{requestData.registrationNumber}</div>
                        </div>
                      )}
                      
                      {requestData.position && (
                        <div className="col-md-6">
                          <strong>Cargo/Posição:</strong>
                          <div>{requestData.position}</div>
                        </div>
                      )}
                      
                      {requestData.role && (
                        <div className="col-md-6">
                          <strong>Função:</strong>
                          <div>{requestData.role}</div>
                        </div>
                      )}
                      
                      {requestData.salary && (
                        <div className="col-md-6">
                          <strong>Salário:</strong>
                          <div>R$ {parseFloat(requestData.salary).toLocaleString('pt-BR', {
                            minimumFractionDigits: 2
                          })}</div>
                        </div>
                      )}
                      
                      {selectedRequest.requestReason && (
                        <div className="col-12">
                          <strong>Motivo da Solicitação:</strong>
                          <div className="border rounded p-3 bg-light">
                            {selectedRequest.requestReason}
                          </div>
                        </div>
                      )}

                      <div className="col-12">
                        <strong>Notas da Decisão:</strong>
                        <textarea
                          className="form-control"
                          rows={3}
                          value={approvalNotes}
                          onChange={(e) => setApprovalNotes(e.target.value)}
                          placeholder="Adicione comentários sobre a aprovação/rejeição (opcional)..."
                        />
                      </div>
                    </div>
                  )
                })()}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDetailModal(false)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => handleApproval(selectedRequest.id, 'REJECT')}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="spinner-border spinner-border-sm me-2" role="status">
                      <span className="visually-hidden">Processando...</span>
                    </div>
                  ) : (
                    <i className="bi bi-x-circle me-2"></i>
                  )}
                  Rejeitar
                </button>
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={() => handleApproval(selectedRequest.id, 'APPROVE')}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="spinner-border spinner-border-sm me-2" role="status">
                      <span className="visually-hidden">Processando...</span>
                    </div>
                  ) : (
                    <i className="bi bi-check-circle me-2"></i>
                  )}
                  Aprovar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

