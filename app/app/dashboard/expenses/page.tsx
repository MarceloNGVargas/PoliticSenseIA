

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

interface Expense {
  id: string
  title: string
  description?: string
  category: string
  amount: number
  expenseDate: string
  paymentMethod?: string
  receipt?: string
  status: string
  user: {
    fullName: string
    userType: string
  }
  approver?: {
    fullName: string
    userType: string
  }
  politico?: {
    user: {
      fullName: string
    }
  }
  approvedAt?: string
}

export default function ExpensesPage() {
  const { data: session } = useSession()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    dateFrom: '',
    dateTo: ''
  })
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'TRANSPORTE',
    amount: '',
    expenseDate: '',
    paymentMethod: 'PIX',
    receipt: ''
  })

  useEffect(() => {
    loadExpenses()
  }, [session])

  const loadExpenses = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams()
      if (filters.status) params.append('status', filters.status)
      if (filters.category) params.append('category', filters.category)
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom)
      if (filters.dateTo) params.append('dateTo', filters.dateTo)

      const response = await fetch(`/api/expenses?${params.toString()}`)
      if (!response.ok) throw new Error('Erro ao carregar despesas')
      
      const data = await response.json()
      setExpenses(data)
    } catch (error) {
      console.error('Erro ao carregar despesas:', error)
      toast.error('Erro ao carregar despesas')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setIsLoading(true)
      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao criar despesa')
      }

      toast.success('Despesa criada com sucesso!')
      setShowCreateModal(false)
      setFormData({
        title: '',
        description: '',
        category: 'TRANSPORTE',
        amount: '',
        expenseDate: '',
        paymentMethod: 'PIX',
        receipt: ''
      })
      loadExpenses()
    } catch (error: any) {
      console.error('Erro ao criar despesa:', error)
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleApproval = async (expenseId: string, action: 'APROVADA' | 'REJEITADA') => {
    try {
      const response = await fetch(`/api/expenses/${expenseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: action })
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || `Erro ao ${action === 'APROVADA' ? 'aprovar' : 'rejeitar'} despesa`)
      }

      toast.success(`Despesa ${action === 'APROVADA' ? 'aprovada' : 'rejeitada'} com sucesso!`)
      loadExpenses()
    } catch (error: any) {
      console.error('Erro ao processar despesa:', error)
      toast.error(error.message)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDENTE': return 'bg-warning'
      case 'APROVADA': return 'bg-success'
      case 'REJEITADA': return 'bg-danger'
      default: return 'bg-secondary'
    }
  }

  const getCategoryLabel = (category: string) => {
    const categories: { [key: string]: string } = {
      'TRANSPORTE': 'Transporte',
      'ALIMENTACAO': 'Alimentação',
      'HOSPEDAGEM': 'Hospedagem',
      'MATERIAL': 'Material',
      'COMUNICACAO': 'Comunicação',
      'EVENTO': 'Evento',
      'OUTROS': 'Outros'
    }
    return categories[category] || category
  }

  const canApprove = ['POLITICO', 'ASSESSOR'].includes(session?.user.userType || '') || session?.user.isMaster

  return (
    <div className="container-fluid">
      {/* Header */}
      <div className="row mb-4">
        <div className="col">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h3 fw-bold mb-2">
                <i className="bi bi-receipt-cutoff me-2"></i>
                Controle de Despesas
              </h1>
              <p className="text-muted">
                Gerencie despesas e solicitações de reembolso
              </p>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              <i className="bi bi-plus-lg me-2"></i>
              Nova Despesa
            </button>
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
                    <option value="PENDENTE">Pendente</option>
                    <option value="APROVADA">Aprovada</option>
                    <option value="REJEITADA">Rejeitada</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Categoria</label>
                  <select
                    className="form-select"
                    value={filters.category}
                    onChange={(e) => setFilters({...filters, category: e.target.value})}
                  >
                    <option value="">Todas</option>
                    <option value="TRANSPORTE">Transporte</option>
                    <option value="ALIMENTACAO">Alimentação</option>
                    <option value="HOSPEDAGEM">Hospedagem</option>
                    <option value="MATERIAL">Material</option>
                    <option value="COMUNICACAO">Comunicação</option>
                    <option value="EVENTO">Evento</option>
                    <option value="OUTROS">Outros</option>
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
                  <button className="btn btn-primary me-2" onClick={loadExpenses}>
                    <i className="bi bi-search me-2"></i>
                    Filtrar
                  </button>
                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => {
                      setFilters({ status: '', category: '', dateFrom: '', dateTo: '' })
                      loadExpenses()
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

      {/* Stats */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-cash-stack text-primary fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  R$ {expenses.reduce((sum, exp) => sum + exp.amount, 0).toLocaleString('pt-BR', {
                    minimumFractionDigits: 2
                  })}
                </h4>
                <small className="text-muted">Total Geral</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-clock-history text-warning fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {expenses.filter(e => e.status === 'PENDENTE').length}
                </h4>
                <small className="text-muted">Pendentes</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-check-circle text-success fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  R$ {expenses.filter(e => e.status === 'APROVADA').reduce((sum, exp) => sum + exp.amount, 0).toLocaleString('pt-BR', {
                    minimumFractionDigits: 2
                  })}
                </h4>
                <small className="text-muted">Aprovadas</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-x-circle text-danger fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {expenses.filter(e => e.status === 'REJEITADA').length}
                </h4>
                <small className="text-muted">Rejeitadas</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expenses List */}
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
              ) : expenses.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-receipt display-4 mb-3"></i>
                  <p>Nenhuma despesa encontrada</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>Despesa</th>
                        <th>Categoria</th>
                        <th>Valor</th>
                        <th>Data</th>
                        <th>Solicitante</th>
                        <th>Status</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenses.map(expense => (
                        <tr key={expense.id}>
                          <td>
                            <div>
                              <div className="fw-bold">{expense.title}</div>
                              {expense.description && (
                                <small className="text-muted">
                                  {expense.description.length > 50 
                                    ? `${expense.description.substring(0, 50)}...` 
                                    : expense.description
                                  }
                                </small>
                              )}
                            </div>
                          </td>
                          <td>
                            <span className="badge bg-info">
                              {getCategoryLabel(expense.category)}
                            </span>
                          </td>
                          <td>
                            <div className="fw-bold text-primary">
                              R$ {expense.amount.toLocaleString('pt-BR', {
                                minimumFractionDigits: 2
                              })}
                            </div>
                            {expense.paymentMethod && (
                              <small className="text-muted">{expense.paymentMethod}</small>
                            )}
                          </td>
                          <td>
                            {new Date(expense.expenseDate).toLocaleDateString('pt-BR')}
                          </td>
                          <td>
                            <div>
                              <div className="fw-bold">{expense.user.fullName}</div>
                              <small className="text-muted">{expense.user.userType}</small>
                            </div>
                          </td>
                          <td>
                            <div>
                              <span className={`badge ${getStatusColor(expense.status)}`}>
                                {expense.status}
                              </span>
                              {expense.approver && (
                                <div className="mt-1">
                                  <small className="text-muted">
                                    Por: {expense.approver.fullName}
                                  </small>
                                </div>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="d-flex gap-1">
                              {expense.receipt && (
                                <a
                                  href={expense.receipt}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-sm btn-outline-info"
                                  title="Ver comprovante"
                                >
                                  <i className="bi bi-file-earmark-image"></i>
                                </a>
                              )}
                              
                              {canApprove && expense.status === 'PENDENTE' && (
                                <>
                                  <button
                                    className="btn btn-sm btn-success"
                                    onClick={() => handleApproval(expense.id, 'APROVADA')}
                                    title="Aprovar"
                                  >
                                    <i className="bi bi-check"></i>
                                  </button>
                                  <button
                                    className="btn btn-sm btn-danger"
                                    onClick={() => handleApproval(expense.id, 'REJEITADA')}
                                    title="Rejeitar"
                                  >
                                    <i className="bi bi-x"></i>
                                  </button>
                                </>
                              )}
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
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Nova Despesa</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowCreateModal(false)}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label">Título da Despesa *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Descrição</label>
                      <textarea
                        className="form-control"
                        rows={3}
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        placeholder="Descreva o motivo da despesa..."
                      ></textarea>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Categoria *</label>
                      <select
                        className="form-select"
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                        required
                      >
                        <option value="TRANSPORTE">Transporte</option>
                        <option value="ALIMENTACAO">Alimentação</option>
                        <option value="HOSPEDAGEM">Hospedagem</option>
                        <option value="MATERIAL">Material</option>
                        <option value="COMUNICACAO">Comunicação</option>
                        <option value="EVENTO">Evento</option>
                        <option value="OUTROS">Outros</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Valor *</label>
                      <input
                        type="number"
                        className="form-control"
                        value={formData.amount}
                        onChange={(e) => setFormData({...formData, amount: e.target.value})}
                        required
                        min="0.01"
                        step="0.01"
                        placeholder="0.00"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Data da Despesa *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={formData.expenseDate}
                        onChange={(e) => setFormData({...formData, expenseDate: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Forma de Pagamento</label>
                      <select
                        className="form-select"
                        value={formData.paymentMethod}
                        onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                      >
                        <option value="PIX">PIX</option>
                        <option value="DINHEIRO">Dinheiro</option>
                        <option value="CARTAO_DEBITO">Cartão de Débito</option>
                        <option value="CARTAO_CREDITO">Cartão de Crédito</option>
                        <option value="TRANSFERENCIA">Transferência</option>
                        <option value="BOLETO">Boleto</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label">URL do Comprovante</label>
                      <input
                        type="url"
                        className="form-control"
                        value={formData.receipt}
                        onChange={(e) => setFormData({...formData, receipt: e.target.value})}
                        placeholder="https://i.pinimg.com/736x/69/d3/45/69d34581a77cccb596445c03c5a39b9d.jpg"
                      />
                      <small className="form-text text-muted">
                        Anexe o link do comprovante (foto, PDF, etc.)
                      </small>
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
                      'Registrar Despesa'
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

