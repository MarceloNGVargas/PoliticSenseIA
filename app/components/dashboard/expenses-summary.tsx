
'use client'

import Link from 'next/link'

interface Expense {
  id: string
  description: string
  amount: number
  category: string
  type: string
  status: string
  createdAt: Date
  user: {
    fullName: string
  }
}

interface ExpensesSummaryProps {
  expenses: Expense[]
}

function getCategoryIcon(category: string) {
  const icons = {
    'TRANSPORTE': 'bi-car-front',
    'ALIMENTACAO': 'bi-cup-hot',
    'HOSPEDAGEM': 'bi-house',
    'MATERIAL': 'bi-box',
    'COMUNICACAO': 'bi-telephone',
    'OUTROS': 'bi-three-dots'
  }
  return icons[category as keyof typeof icons] || 'bi-cash'
}

function getStatusColor(status: string) {
  const colors = {
    'PENDENTE': 'text-warning',
    'APROVADO': 'text-success',
    'REJEITADO': 'text-danger',
    'PAGO': 'text-primary'
  }
  return colors[status as keyof typeof colors] || 'text-secondary'
}

export default function ExpensesSummary({ expenses }: ExpensesSummaryProps) {
  const totalPending = expenses?.filter(exp => exp.status === 'PENDENTE')
    .reduce((sum, exp) => sum + exp.amount, 0) || 0

  return (
    <div className="stats-card p-4">
      <div className="row align-items-center mb-4">
        <div className="col">
          <h5 className="fw-bold mb-0">
            <i className="bi bi-exclamation-circle me-2 text-warning"></i>
            Despesas Pendentes
          </h5>
        </div>
        <div className="col-auto">
          <div className="bg-warning bg-opacity-10 px-3 py-2 rounded">
            <span className="fw-bold text-warning">
              R$ {totalPending.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
        <div className="col-auto">
          <Link href="/dashboard/expenses" className="btn btn-outline-warning btn-sm">
            <i className="bi bi-arrow-right me-1"></i>
            Ver Todas
          </Link>
        </div>
      </div>

      {expenses?.length === 0 ? (
        <div className="text-center py-4 text-muted">
          <i className="bi bi-check-circle display-4 mb-3 text-success"></i>
          <p>Nenhuma despesa pendente</p>
        </div>
      ) : (
        <div className="row">
          {expenses?.slice(0, 6).map((expense) => (
            <div key={expense.id} className="col-lg-4 col-md-6 mb-3">
              <div className="border rounded p-3 h-100">
                <div className="d-flex align-items-start justify-content-between mb-2">
                  <div className="me-2">
                    <i className={`bi ${getCategoryIcon(expense.category)} text-muted fs-5`}></i>
                  </div>
                  <span className={`badge bg-light ${getStatusColor(expense.status)} border`}>
                    {expense.status}
                  </span>
                </div>
                
                <h6 className="fw-bold mb-2 text-truncate" title={expense.description}>
                  {expense.description}
                </h6>
                
                <div className="mb-2">
                  <span className="h6 fw-bold text-success">
                    R$ {expense.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                
                <div>
                  <small className="text-muted d-block">
                    <i className="bi bi-tag me-1"></i>
                    {expense.category} - {expense.type}
                  </small>
                  <small className="text-muted d-block">
                    <i className="bi bi-person me-1"></i>
                    {expense.user?.fullName}
                  </small>
                  <small className="text-muted">
                    <i className="bi bi-calendar3 me-1"></i>
                    {new Date(expense.createdAt).toLocaleDateString('pt-BR')}
                  </small>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
