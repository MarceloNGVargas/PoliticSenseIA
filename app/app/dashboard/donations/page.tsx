

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

interface Donation {
  id: string
  donorName: string
  donorEmail?: string
  donorPhone?: string
  donorDocument?: string
  amount: number
  donationType: string
  description?: string
  donationDate: string
  receipt?: string
  status: string
  isAnonymous: boolean
  campaign?: string
  notes?: string
  user: {
    fullName: string
    userType: string
  }
  politico?: {
    user: {
      fullName: string
    }
  }
}

interface Politician {
  id: string
  user: {
    fullName: string
  }
}

export default function DonationsPage() {
  const { data: session } = useSession()
  const [donations, setDonations] = useState<Donation[]>([])
  const [politicians, setPoliticians] = useState<Politician[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null)
  const [filters, setFilters] = useState({
    status: '',
    donationType: '',
    dateFrom: '',
    dateTo: '',
    donorName: ''
  })
  const [formData, setFormData] = useState({
    donorName: '',
    donorEmail: '',
    donorPhone: '',
    donorDocument: '',
    amount: '',
    donationDate: '',
    donationType: 'DINHEIRO',
    description: '',
    receipt: '',
    isAnonymous: false,
    politicoId: '',
    notes: '',
    campaign: ''
  })

  useEffect(() => {
    if (session?.user.userType !== 'COLABORADOR') {
      loadDonations()
      loadPoliticians()
    }
  }, [session])

  const loadDonations = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams()
      if (filters.status) params.append('status', filters.status)
      if (filters.donationType) params.append('donationType', filters.donationType)
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom)
      if (filters.dateTo) params.append('dateTo', filters.dateTo)
      if (filters.donorName) params.append('donorName', filters.donorName)

      const response = await fetch(`/api/donations?${params.toString()}`)
      if (!response.ok) throw new Error('Erro ao carregar doações')
      
      const data = await response.json()
      setDonations(data)
    } catch (error) {
      console.error('Erro ao carregar doações:', error)
      toast.error('Erro ao carregar doações')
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setIsLoading(true)
      const response = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount)
        })
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao registrar doação')
      }

      toast.success('Doação registrada com sucesso!')
      setShowCreateModal(false)
      resetForm()
      loadDonations()
    } catch (error: any) {
      console.error('Erro ao registrar doação:', error)
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      donorName: '',
      donorEmail: '',
      donorPhone: '',
      donorDocument: '',
      amount: '',
      donationDate: '',
      donationType: 'DINHEIRO',
      description: '',
      receipt: '',
      isAnonymous: false,
      politicoId: '',
      notes: '',
      campaign: ''
    })
  }

  const openDetailModal = (donation: Donation) => {
    setSelectedDonation(donation)
    setShowDetailModal(true)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMADA': return 'bg-success'
      case 'PENDENTE': return 'bg-warning'
      case 'CANCELADA': return 'bg-danger'
      default: return 'bg-secondary'
    }
  }

  const getDonationTypeLabel = (type: string) => {
    const types: { [key: string]: string } = {
      'DINHEIRO': 'Dinheiro',
      'BENS': 'Bens',
      'SERVICOS': 'Serviços',
      'PESSOA_FISICA': 'Pessoa Física',
      'PESSOA_JURIDICA': 'Pessoa Jurídica'
    }
    return types[type] || type
  }

  const canManageDonations = ['POLITICO', 'ASSESSOR', 'AVALIADOR'].includes(session?.user.userType || '') || session?.user.isMaster

  // Colaboradores não têm acesso às doações
  if (session?.user.userType === 'COLABORADOR') {
    return (
      <div className="container-fluid">
        <div className="alert alert-warning">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          Acesso restrito. Colaboradores não têm acesso às informações de doações por questões de privacidade e compliance.
        </div>
      </div>
    )
  }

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
                <i className="bi bi-heart-fill me-2"></i>
                Controle de Doações
              </h1>
              <p className="text-muted">
                Gerencie doações e contribuições da campanha política
              </p>
            </div>
            {canManageDonations && (
              <button
                className="btn btn-primary"
                onClick={() => setShowCreateModal(true)}
              >
                <i className="bi bi-plus-lg me-2"></i>
                Registrar Doação
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-cash-stack text-success fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  R$ {donations.reduce((sum, don) => sum + don.amount, 0).toLocaleString('pt-BR', {
                    minimumFractionDigits: 2
                  })}
                </h4>
                <small className="text-muted">Total Arrecadado</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-people-fill text-primary fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {donations.filter(d => !d.isAnonymous).length}
                </h4>
                <small className="text-muted">Doadores Identificados</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-eye-slash text-warning fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {donations.filter(d => d.isAnonymous).length}
                </h4>
                <small className="text-muted">Doações Anônimas</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stats-card p-4">
            <div className="d-flex align-items-center">
              <i className="bi bi-calendar-check text-info fs-3 me-3"></i>
              <div>
                <h4 className="fw-bold mb-0">
                  {donations.filter(d => {
                    const donationDate = new Date(d.donationDate)
                    const thisMonth = new Date()
                    return donationDate.getMonth() === thisMonth.getMonth() && 
                           donationDate.getFullYear() === thisMonth.getFullYear()
                  }).length}
                </h4>
                <small className="text-muted">Este Mês</small>
              </div>
            </div>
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
                <div className="col-md-2">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={filters.status}
                    onChange={(e) => setFilters({...filters, status: e.target.value})}
                  >
                    <option value="">Todos</option>
                    <option value="CONFIRMADA">Confirmada</option>
                    <option value="PENDENTE">Pendente</option>
                    <option value="CANCELADA">Cancelada</option>
                  </select>
                </div>
                <div className="col-md-2">
                  <label className="form-label">Tipo</label>
                  <select
                    className="form-select"
                    value={filters.donationType}
                    onChange={(e) => setFilters({...filters, donationType: e.target.value})}
                  >
                    <option value="">Todos</option>
                    <option value="DINHEIRO">Dinheiro</option>
                    <option value="BENS">Bens</option>
                    <option value="SERVICOS">Serviços</option>
                  </select>
                </div>
                <div className="col-md-2">
                  <label className="form-label">Nome do Doador</label>
                  <input
                    type="text"
                    className="form-control"
                    value={filters.donorName}
                    onChange={(e) => setFilters({...filters, donorName: e.target.value})}
                    placeholder="Buscar doador..."
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label">Data Início</label>
                  <input
                    type="date"
                    className="form-control"
                    value={filters.dateFrom}
                    onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label">Data Fim</label>
                  <input
                    type="date"
                    className="form-control"
                    value={filters.dateTo}
                    onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label">&nbsp;</label>
                  <div>
                    <button className="btn btn-primary w-100" onClick={loadDonations}>
                      <i className="bi bi-search me-2"></i>
                      Filtrar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Donations List */}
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
              ) : donations.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-heart display-4 mb-3"></i>
                  <p>Nenhuma doação encontrada</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>Doador</th>
                        <th>Valor</th>
                        <th>Tipo</th>
                        <th>Data</th>
                        <th>Status</th>
                        <th>Campanha</th>
                        <th>Registrado por</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {donations.map(donation => (
                        <tr key={donation.id}>
                          <td>
                            <div>
                              <div className="fw-bold">
                                {donation.donorName}
                                {donation.isAnonymous && (
                                  <i className="bi bi-eye-slash ms-2 text-muted" title="Doação anônima"></i>
                                )}
                              </div>
                              {!donation.isAnonymous && donation.donorEmail && (
                                <small className="text-muted">{donation.donorEmail}</small>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="fw-bold text-success">
                              R$ {donation.amount.toLocaleString('pt-BR', {
                                minimumFractionDigits: 2
                              })}
                            </div>
                          </td>
                          <td>
                            <span className="badge bg-info">
                              {getDonationTypeLabel(donation.donationType)}
                            </span>
                          </td>
                          <td>
                            {new Date(donation.donationDate).toLocaleDateString('pt-BR')}
                          </td>
                          <td>
                            <span className={`badge ${getStatusColor(donation.status)}`}>
                              {donation.status}
                            </span>
                          </td>
                          <td>
                            {donation.campaign || (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                          <td>
                            <div>
                              <div className="fw-bold">{donation.user.fullName}</div>
                              <small className="text-muted">{donation.user.userType}</small>
                            </div>
                          </td>
                          <td>
                            <div className="d-flex gap-1">
                              <button
                                className="btn btn-sm btn-primary"
                                onClick={() => openDetailModal(donation)}
                                title="Ver detalhes"
                              >
                                <i className="bi bi-eye"></i>
                              </button>
                              {donation.receipt && (
                                <a
                                  href={donation.receipt}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-sm btn-outline-info"
                                  title="Ver comprovante"
                                >
                                  <i className="bi bi-file-earmark-image"></i>
                                </a>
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
      {showCreateModal && canManageDonations && (
        <div className="modal fade show d-block" tabIndex={-1}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Registrar Nova Doação</h5>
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
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="isAnonymous"
                          checked={formData.isAnonymous}
                          onChange={(e) => setFormData({...formData, isAnonymous: e.target.checked})}
                        />
                        <label className="form-check-label" htmlFor="isAnonymous">
                          Doação Anônima (ocultar dados do doador)
                        </label>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Nome do Doador *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.donorName}
                        onChange={(e) => setFormData({...formData, donorName: e.target.value})}
                        required
                        disabled={formData.isAnonymous}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        value={formData.donorEmail}
                        onChange={(e) => setFormData({...formData, donorEmail: e.target.value})}
                        disabled={formData.isAnonymous}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Telefone</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={formData.donorPhone}
                        onChange={(e) => setFormData({...formData, donorPhone: e.target.value})}
                        disabled={formData.isAnonymous}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">CPF/CNPJ</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.donorDocument}
                        onChange={(e) => setFormData({...formData, donorDocument: e.target.value})}
                        disabled={formData.isAnonymous}
                      />
                    </div>
                    <div className="col-md-4">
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
                    <div className="col-md-4">
                      <label className="form-label">Tipo *</label>
                      <select
                        className="form-select"
                        value={formData.donationType}
                        onChange={(e) => setFormData({...formData, donationType: e.target.value})}
                        required
                      >
                        <option value="DINHEIRO">Dinheiro</option>
                        <option value="BENS">Bens</option>
                        <option value="SERVICOS">Serviços</option>
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Data da Doação *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={formData.donationDate}
                        onChange={(e) => setFormData({...formData, donationDate: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Político Beneficiado</label>
                      <select
                        className="form-select"
                        value={formData.politicoId}
                        onChange={(e) => setFormData({...formData, politicoId: e.target.value})}
                      >
                        <option value="">Selecione (opcional)</option>
                        {politicians.map(politician => (
                          <option key={politician.id} value={politician.id}>
                            {politician.user.fullName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Campanha</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.campaign}
                        onChange={(e) => setFormData({...formData, campaign: e.target.value})}
                        placeholder="Ex: Campanha 2024"
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Descrição</label>
                      <textarea
                        className="form-control"
                        rows={3}
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        placeholder="Descreva a doação..."
                      ></textarea>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">URL do Comprovante</label>
                      <input
                        type="url"
                        className="form-control"
                        value={formData.receipt}
                        onChange={(e) => setFormData({...formData, receipt: e.target.value})}
                        placeholder="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgiQC4hQh8wvrBpVLawsBc5ta63F8sV1obg5f9L-EOBoQ6kVEmDrPC-crxg2mZFAAgBMGPSiynp_z8T7KlTdNN_NiNR2nyucdfDH7ymCWCZ9oJ4cG8_ThH9HC-EhshBMh600aaB3fidsPA/s1600/SmartBankReceiptingAppRevised.jpg"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Observações</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.notes}
                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
                        placeholder="Observações internas..."
                      />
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
                          <span className="visually-hidden">Registrando...</span>
                        </div>
                        Registrando...
                      </>
                    ) : (
                      'Registrar Doação'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedDonation && (
        <div className="modal fade show d-block" tabIndex={-1}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Detalhes da Doação</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowDetailModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12">
                    <strong>Doador:</strong>
                    <div className="fw-bold">
                      {selectedDonation.donorName}
                      {selectedDonation.isAnonymous && (
                        <span className="badge bg-warning ms-2">Anônimo</span>
                      )}
                    </div>
                  </div>
                  
                  {!selectedDonation.isAnonymous && (
                    <>
                      {selectedDonation.donorEmail && (
                        <div className="col-md-6">
                          <strong>Email:</strong>
                          <div>{selectedDonation.donorEmail}</div>
                        </div>
                      )}
                      {selectedDonation.donorPhone && (
                        <div className="col-md-6">
                          <strong>Telefone:</strong>
                          <div>{selectedDonation.donorPhone}</div>
                        </div>
                      )}
                      {selectedDonation.donorDocument && (
                        <div className="col-md-6">
                          <strong>CPF/CNPJ:</strong>
                          <div>{selectedDonation.donorDocument}</div>
                        </div>
                      )}
                    </>
                  )}
                  
                  <div className="col-md-6">
                    <strong>Valor:</strong>
                    <div className="fw-bold text-success">
                      R$ {selectedDonation.amount.toLocaleString('pt-BR', {
                        minimumFractionDigits: 2
                      })}
                    </div>
                  </div>
                  
                  <div className="col-md-6">
                    <strong>Tipo:</strong>
                    <div>
                      <span className="badge bg-info">
                        {getDonationTypeLabel(selectedDonation.donationType)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="col-md-6">
                    <strong>Data:</strong>
                    <div>
                      {new Date(selectedDonation.donationDate).toLocaleDateString('pt-BR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                  </div>
                  
                  <div className="col-md-6">
                    <strong>Status:</strong>
                    <div>
                      <span className={`badge ${getStatusColor(selectedDonation.status)}`}>
                        {selectedDonation.status}
                      </span>
                    </div>
                  </div>
                  
                  {selectedDonation.campaign && (
                    <div className="col-md-6">
                      <strong>Campanha:</strong>
                      <div>{selectedDonation.campaign}</div>
                    </div>
                  )}
                  
                  {selectedDonation.politico && (
                    <div className="col-md-6">
                      <strong>Político:</strong>
                      <div>{selectedDonation.politico.user.fullName}</div>
                    </div>
                  )}
                  
                  {selectedDonation.description && (
                    <div className="col-12">
                      <strong>Descrição:</strong>
                      <div className="border rounded p-3 bg-light">
                        {selectedDonation.description}
                      </div>
                    </div>
                  )}
                  
                  {selectedDonation.notes && (
                    <div className="col-12">
                      <strong>Observações:</strong>
                      <div className="border rounded p-3 bg-light">
                        {selectedDonation.notes}
                      </div>
                    </div>
                  )}
                  
                  <div className="col-12">
                    <strong>Registrado por:</strong>
                    <div>{selectedDonation.user.fullName} ({selectedDonation.user.userType})</div>
                  </div>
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
                {selectedDonation.receipt && (
                  <a
                    href={selectedDonation.receipt}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-info"
                  >
                    <i className="bi bi-file-earmark-image me-2"></i>
                    Ver Comprovante
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

