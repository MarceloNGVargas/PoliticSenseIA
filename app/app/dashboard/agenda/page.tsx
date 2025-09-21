

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

interface AgendaItem {
  id: string
  title: string
  description?: string
  type: 'activity' | 'meeting' | 'expense'
  category: string
  status: string
  date: string
  endDate?: string
  duration?: number
  amount?: number
  location?: string
  organizer: string
  color: string
  details: any
}

interface AgendaResponse {
  view: string
  startDate: string
  endDate: string
  totalItems: number
  items: AgendaItem[]
}

export default function AgendaPage() {
  const { data: session } = useSession()
  const [agendaData, setAgendaData] = useState<AgendaResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [currentDate, setCurrentDate] = useState(() => {
    return new Date().toISOString().split('T')[0]
  })
  const [currentView, setCurrentView] = useState<'day' | 'week' | 'month'>('month')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [selectedItem, setSelectedItem] = useState<AgendaItem | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)

  useEffect(() => {
    loadAgenda()
  }, [session, currentDate, currentView, selectedType])

  const loadAgenda = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams({
        view: currentView,
        date: currentDate,
        type: selectedType
      })

      const response = await fetch(`/api/agenda?${params.toString()}`)
      if (!response.ok) throw new Error('Erro ao carregar agenda')
      
      const data = await response.json()
      setAgendaData(data)
    } catch (error) {
      console.error('Erro ao carregar agenda:', error)
      toast.error('Erro ao carregar agenda')
    } finally {
      setIsLoading(false)
    }
  }

  const navigateDate = (direction: 'prev' | 'next') => {
    const date = new Date(currentDate)
    
    switch (currentView) {
      case 'day':
        date.setDate(date.getDate() + (direction === 'next' ? 1 : -1))
        break
      case 'week':
        date.setDate(date.getDate() + (direction === 'next' ? 7 : -7))
        break
      case 'month':
        date.setMonth(date.getMonth() + (direction === 'next' ? 1 : -1))
        break
    }
    
    setCurrentDate(date.toISOString().split('T')[0])
  }

  const openDetailModal = (item: AgendaItem) => {
    setSelectedItem(item)
    setShowDetailModal(true)
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'activity': return 'bi-calendar-event'
      case 'meeting': return 'bi-people'
      case 'expense': return 'bi-receipt'
      default: return 'bi-circle'
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'activity': return 'Atividade'
      case 'meeting': return 'Reunião'
      case 'expense': return 'Despesa'
      default: return type
    }
  }

  const formatDateRange = () => {
    if (!agendaData) return ''
    
    const startDate = new Date(agendaData.startDate)
    const endDate = new Date(agendaData.endDate)
    
    if (currentView === 'day') {
      return startDate.toLocaleDateString('pt-BR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    } else if (currentView === 'week') {
      return `${startDate.toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'short'
      })} - ${endDate.toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })}`
    } else {
      return startDate.toLocaleDateString('pt-BR', {
        month: 'long',
        year: 'numeric'
      })
    }
  }

  const groupItemsByDate = () => {
    if (!agendaData) return {}
    
    const groups: { [key: string]: AgendaItem[] } = {}
    
    agendaData.items.forEach(item => {
      const dateKey = new Date(item.date).toISOString().split('T')[0]
      if (!groups[dateKey]) {
        groups[dateKey] = []
      }
      groups[dateKey].push(item)
    })
    
    // Ordenar itens de cada dia por horário
    Object.keys(groups).forEach(dateKey => {
      groups[dateKey].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    })
    
    return groups
  }

  if (!session) {
    return <div>Carregando...</div>
  }

  const groupedItems = groupItemsByDate()
  const dateKeys = Object.keys(groupedItems).sort()

  return (
    <div className="container-fluid">
      {/* Header */}
      <div className="row mb-4">
        <div className="col">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h3 fw-bold mb-2">
                <i className="bi bi-calendar3 me-2"></i>
                Agenda Consolidada
              </h1>
              <p className="text-muted">
                Visualize todas as atividades, reuniões e compromissos em um só lugar
              </p>
            </div>
            <div className="d-flex gap-2">
              <div className="btn-group" role="group">
                <input
                  type="radio"
                  className="btn-check"
                  name="view"
                  id="day"
                  checked={currentView === 'day'}
                  onChange={() => setCurrentView('day')}
                />
                <label className="btn btn-outline-primary" htmlFor="day">Dia</label>

                <input
                  type="radio"
                  className="btn-check"
                  name="view"
                  id="week"
                  checked={currentView === 'week'}
                  onChange={() => setCurrentView('week')}
                />
                <label className="btn btn-outline-primary" htmlFor="week">Semana</label>

                <input
                  type="radio"
                  className="btn-check"
                  name="view"
                  id="month"
                  checked={currentView === 'month'}
                  onChange={() => setCurrentView('month')}
                />
                <label className="btn btn-outline-primary" htmlFor="month">Mês</label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="row mb-4">
        <div className="col">
          <div className="card">
            <div className="card-body">
              <div className="row g-3 align-items-center">
                <div className="col-md-6">
                  <div className="d-flex align-items-center gap-3">
                    <button
                      className="btn btn-outline-secondary"
                      onClick={() => navigateDate('prev')}
                    >
                      <i className="bi bi-chevron-left"></i>
                    </button>
                    <div className="text-center">
                      <h5 className="mb-0">{formatDateRange()}</h5>
                    </div>
                    <button
                      className="btn btn-outline-secondary"
                      onClick={() => navigateDate('next')}
                    >
                      <i className="bi bi-chevron-right"></i>
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={() => setCurrentDate(new Date().toISOString().split('T')[0])}
                    >
                      Hoje
                    </button>
                  </div>
                </div>
                <div className="col-md-3">
                  <input
                    type="date"
                    className="form-control"
                    value={currentDate}
                    onChange={(e) => setCurrentDate(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <select
                    className="form-select"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                  >
                    <option value="all">Todos os Tipos</option>
                    <option value="activities">Atividades</option>
                    <option value="meetings">Reuniões</option>
                    {session.user.userType !== 'COLABORADOR' && (
                      <option value="expenses">Despesas</option>
                    )}
                  </select>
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
              <i className="bi bi-calendar-check text-primary fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">{agendaData?.totalItems || 0}</h4>
                <small className="text-muted">Total de Itens</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-calendar-event text-info fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {agendaData?.items.filter(item => item.type === 'activity').length || 0}
                </h4>
                <small className="text-muted">Atividades</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-people text-success fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {agendaData?.items.filter(item => item.type === 'meeting').length || 0}
                </h4>
                <small className="text-muted">Reuniões</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-receipt text-warning fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {agendaData?.items.filter(item => item.type === 'expense').length || 0}
                </h4>
                <small className="text-muted">Despesas</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Agenda Content */}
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
              ) : !agendaData || agendaData.totalItems === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-calendar-x display-4 mb-3"></i>
                  <p>Nenhum item encontrado para o período selecionado</p>
                </div>
              ) : (
                <div className="agenda-timeline">
                  {dateKeys.map(dateKey => {
                    const items = groupedItems[dateKey]
                    const date = new Date(dateKey)
                    
                    return (
                      <div key={dateKey} className="agenda-day mb-4">
                        <div className="d-flex align-items-center mb-3">
                          <h5 className="fw-bold mb-0 me-3">
                            {date.toLocaleDateString('pt-BR', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'long'
                            })}
                          </h5>
                          <span className="badge bg-secondary">{items.length} itens</span>
                        </div>
                        
                        <div className="agenda-items">
                          {items.map(item => (
                            <div
                              key={item.id}
                              className="agenda-item p-3 mb-2 border-start border-4 bg-light rounded cursor-pointer"
                              style={{ borderLeftColor: item.color }}
                              onClick={() => openDetailModal(item)}
                            >
                              <div className="d-flex align-items-start justify-content-between">
                                <div className="flex-grow-1">
                                  <div className="d-flex align-items-center mb-1">
                                    <i className={`bi ${getTypeIcon(item.type)} me-2`}></i>
                                    <span className="fw-bold">{item.title}</span>
                                    <span className="badge bg-primary ms-2">
                                      {getTypeLabel(item.type)}
                                    </span>
                                    <span className="badge bg-info ms-1">
                                      {item.category}
                                    </span>
                                  </div>
                                  
                                  {item.description && (
                                    <p className="text-muted mb-1 small">
                                      {item.description.length > 100 
                                        ? `${item.description.substring(0, 100)}...` 
                                        : item.description
                                      }
                                    </p>
                                  )}
                                  
                                  <div className="d-flex align-items-center gap-3 small text-muted">
                                    <span>
                                      <i className="bi bi-clock me-1"></i>
                                      {new Date(item.date).toLocaleTimeString('pt-BR', {
                                        hour: '2-digit',
                                        minute: '2-digit'
                                      })}
                                      {item.duration && ` (${item.duration}min)`}
                                    </span>
                                    
                                    {item.location && (
                                      <span>
                                        <i className="bi bi-geo-alt me-1"></i>
                                        {item.location}
                                      </span>
                                    )}
                                    
                                    <span>
                                      <i className="bi bi-person me-1"></i>
                                      {item.organizer}
                                    </span>
                                    
                                    {item.amount && (
                                      <span className="text-success fw-bold">
                                        <i className="bi bi-currency-dollar me-1"></i>
                                        R$ {item.amount.toLocaleString('pt-BR', {
                                          minimumFractionDigits: 2
                                        })}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="text-end">
                                  <span className={`badge ${
                                    item.status === 'CONCLUIDA' || item.status === 'APROVADA' ? 'bg-success' :
                                    item.status === 'PENDENTE' ? 'bg-warning' :
                                    item.status === 'CANCELADA' || item.status === 'REJEITADA' ? 'bg-danger' :
                                    'bg-secondary'
                                  }`}>
                                    {item.status}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedItem && (
        <div className="modal fade show d-block" tabIndex={-1}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title d-flex align-items-center">
                  <i className={`bi ${getTypeIcon(selectedItem.type)} me-2`}></i>
                  {selectedItem.title}
                  <span className="badge bg-primary ms-2">
                    {getTypeLabel(selectedItem.type)}
                  </span>
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowDetailModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <strong>Data e Hora:</strong>
                    <div>
                      {new Date(selectedItem.date).toLocaleDateString('pt-BR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                    <div className="text-muted">
                      {new Date(selectedItem.date).toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                      {selectedItem.duration && ` (${selectedItem.duration} minutos)`}
                    </div>
                  </div>
                  
                  <div className="col-md-6">
                    <strong>Status:</strong>
                    <div>
                      <span className={`badge ${
                        selectedItem.status === 'CONCLUIDA' || selectedItem.status === 'APROVADA' ? 'bg-success' :
                        selectedItem.status === 'PENDENTE' ? 'bg-warning' :
                        selectedItem.status === 'CANCELADA' || selectedItem.status === 'REJEITADA' ? 'bg-danger' :
                        'bg-secondary'
                      }`}>
                        {selectedItem.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="col-md-6">
                    <strong>Organizador/Responsável:</strong>
                    <div>{selectedItem.organizer}</div>
                  </div>
                  
                  <div className="col-md-6">
                    <strong>Categoria:</strong>
                    <div>
                      <span className="badge bg-info">{selectedItem.category}</span>
                    </div>
                  </div>
                  
                  {selectedItem.location && (
                    <div className="col-12">
                      <strong>Local:</strong>
                      <div>{selectedItem.location}</div>
                    </div>
                  )}
                  
                  {selectedItem.amount && (
                    <div className="col-md-6">
                      <strong>Valor:</strong>
                      <div className="text-success fw-bold">
                        R$ {selectedItem.amount.toLocaleString('pt-BR', {
                          minimumFractionDigits: 2
                        })}
                      </div>
                    </div>
                  )}
                  
                  {selectedItem.description && (
                    <div className="col-12">
                      <strong>Descrição:</strong>
                      <div className="border rounded p-3 bg-light">
                        {selectedItem.description}
                      </div>
                    </div>
                  )}
                  
                  {/* Detalhes específicos por tipo */}
                  {selectedItem.details && Object.keys(selectedItem.details).length > 0 && (
                    <div className="col-12">
                      <strong>Detalhes Adicionais:</strong>
                      <div className="border rounded p-3 bg-light mt-2">
                        {Object.entries(selectedItem.details).map(([key, value]) => 
                          value ? (
                            <div key={key} className="mb-1">
                              <strong>{key}:</strong> {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                            </div>
                          ) : null
                        )}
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
                    // Redirecionar para a página específica do item
                    window.location.href = `/dashboard/${selectedItem.type === 'activity' ? 'activities' : 
                                                       selectedItem.type === 'meeting' ? 'meetings' : 'expenses'}`
                  }}
                >
                  <i className="bi bi-arrow-right me-2"></i>
                  Ir para Detalhes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .agenda-item {
          transition: all 0.2s ease;
          cursor: pointer;
        }
        
        .agenda-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        
        .cursor-pointer {
          cursor: pointer;
        }
      `}</style>
    </div>
  )
}

