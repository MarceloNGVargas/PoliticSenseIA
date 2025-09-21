

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  ArcElement
} from 'chart.js'

// Registrar componentes do Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

export default function ReportsPage() {
  const { data: session } = useSession()
  const [isLoading, setIsLoading] = useState(false)
  const [reportData, setReportData] = useState<any>({})
  const [selectedPeriod, setSelectedPeriod] = useState('30') // 30 dias
  const [selectedReport, setSelectedReport] = useState('activities')

  useEffect(() => {
    loadReportData()
  }, [selectedPeriod])

  const loadReportData = async () => {
    setIsLoading(true)
    // Simular dados de relatório
    setTimeout(() => {
      setReportData({
        activitiesByRegion: {
          labels: ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'],
          data: [45, 78, 32, 156, 89]
        },
        expensesByCategory: {
          labels: ['Transporte', 'Alimentação', 'Hospedagem', 'Material', 'Comunicação'],
          data: [25000, 18000, 12000, 8000, 5000]
        },
        activitiesOverTime: {
          labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
          data: [12, 18, 25, 22, 30, 28]
        },
        meetingsByType: {
          labels: ['Lideranças', 'Equipe', 'Pública', 'Privada'],
          data: [35, 25, 20, 20]
        },
        electoralDataByAge: {
          labels: ['18-24', '25-34', '35-44', '45-59', '60+'],
          data: [15, 25, 30, 20, 10]
        }
      })
      setIsLoading(false)
    }, 1000)
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      }
    }
  }

  const activitiesChartData = {
    labels: reportData.activitiesByRegion?.labels || [],
    datasets: [
      {
        label: 'Atividades por Região',
        data: reportData.activitiesByRegion?.data || [],
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 205, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)'
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 205, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)'
        ],
        borderWidth: 1
      }
    ]
  }

  const expensesChartData = {
    labels: reportData.expensesByCategory?.labels || [],
    datasets: [
      {
        label: 'Gastos por Categoria (R$)',
        data: reportData.expensesByCategory?.data || [],
        backgroundColor: 'rgba(75, 192, 192, 0.8)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1
      }
    ]
  }

  const timelineChartData = {
    labels: reportData.activitiesOverTime?.labels || [],
    datasets: [
      {
        label: 'Atividades ao Longo do Tempo',
        data: reportData.activitiesOverTime?.data || [],
        borderColor: 'rgba(54, 162, 235, 1)',
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        tension: 0.4
      }
    ]
  }

  const meetingsChartData = {
    labels: reportData.meetingsByType?.labels || [],
    datasets: [
      {
        label: 'Reuniões por Tipo',
        data: reportData.meetingsByType?.data || [],
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 205, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)'
        ]
      }
    ]
  }

  const electoralChartData = {
    labels: reportData.electoralDataByAge?.labels || [],
    datasets: [
      {
        label: 'Eleitores por Faixa Etária (%)',
        data: reportData.electoralDataByAge?.data || [],
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 205, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)'
        ]
      }
    ]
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
              <h1 className="h3 fw-bold mb-2">Relatórios e Gráficos</h1>
              <p className="text-muted">Análise de dados eleitorais e atividades políticas</p>
            </div>
            <div className="d-flex gap-2">
              <select
                className="form-select"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
              >
                <option value="7">Últimos 7 dias</option>
                <option value="30">Últimos 30 dias</option>
                <option value="90">Últimos 90 dias</option>
                <option value="365">Último ano</option>
              </select>
              <button className="btn btn-outline-primary">
                <i className="bi bi-download me-2"></i>
                Exportar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="row mb-4">
        <div className="col">
          <ul className="nav nav-pills">
            <li className="nav-item">
              <button
                className={`nav-link ${selectedReport === 'activities' ? 'active' : ''}`}
                onClick={() => setSelectedReport('activities')}
              >
                <i className="bi bi-calendar-event me-2"></i>
                Atividades
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${selectedReport === 'expenses' ? 'active' : ''}`}
                onClick={() => setSelectedReport('expenses')}
              >
                <i className="bi bi-cash-coin me-2"></i>
                Despesas
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${selectedReport === 'electoral' ? 'active' : ''}`}
                onClick={() => setSelectedReport('electoral')}
              >
                <i className="bi bi-graph-up me-2"></i>
                Dados Eleitorais
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${selectedReport === 'meetings' ? 'active' : ''}`}
                onClick={() => setSelectedReport('meetings')}
              >
                <i className="bi bi-people me-2"></i>
                Reuniões
              </button>
            </li>
          </ul>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Carregando relatórios...</span>
          </div>
        </div>
      ) : (
        <>
          {/* Activities Report */}
          {selectedReport === 'activities' && (
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="card">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Atividades por Região</h5>
                  </div>
                  <div className="card-body">
                    <Bar data={activitiesChartData} options={chartOptions} />
                  </div>
                </div>
              </div>
              <div className="col-lg-4">
                <div className="card">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Timeline de Atividades</h5>
                  </div>
                  <div className="card-body">
                    <Line data={timelineChartData} options={chartOptions} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Expenses Report */}
          {selectedReport === 'expenses' && (
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="card">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Gastos por Categoria</h5>
                  </div>
                  <div className="card-body">
                    <Bar data={expensesChartData} options={chartOptions} />
                  </div>
                </div>
              </div>
              <div className="col-lg-4">
                <div className="card">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Resumo Financeiro</h5>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      <div className="col-12">
                        <div className="border rounded p-3 text-center">
                          <h4 className="fw-bold text-primary">R$ 68.000</h4>
                          <small className="text-muted">Total de Gastos</small>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="border rounded p-2 text-center">
                          <h6 className="fw-bold text-success">R$ 2.267</h6>
                          <small className="text-muted">Média Mensal</small>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="border rounded p-2 text-center">
                          <h6 className="fw-bold text-warning">R$ 12.500</h6>
                          <small className="text-muted">Este Mês</small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Electoral Report */}
          {selectedReport === 'electoral' && (
            <div className="row g-4">
              <div className="col-lg-6">
                <div className="card">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Eleitores por Faixa Etária</h5>
                  </div>
                  <div className="card-body">
                    <Pie data={electoralChartData} options={chartOptions} />
                  </div>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="card">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Estatísticas Eleitorais</h5>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <div className="stats-card p-3">
                          <div className="d-flex align-items-center">
                            <i className="bi bi-people-fill text-primary fs-3 me-3"></i>
                            <div>
                              <h5 className="fw-bold mb-0">2.450.000</h5>
                              <small className="text-muted">Total de Eleitores</small>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="stats-card p-3">
                          <div className="d-flex align-items-center">
                            <i className="bi bi-gender-ambiguous text-success fs-3 me-3"></i>
                            <div>
                              <h5 className="fw-bold mb-0">52%</h5>
                              <small className="text-muted">Eleitorado Feminino</small>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="stats-card p-3">
                          <div className="d-flex align-items-center">
                            <i className="bi bi-mortarboard-fill text-warning fs-3 me-3"></i>
                            <div>
                              <h5 className="fw-bold mb-0">35%</h5>
                              <small className="text-muted">Ensino Superior</small>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="stats-card p-3">
                          <div className="d-flex align-items-center">
                            <i className="bi bi-cash-stack text-info fs-3 me-3"></i>
                            <div>
                              <h5 className="fw-bold mb-0">R$ 2.890</h5>
                              <small className="text-muted">Renda per Capita</small>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Meetings Report */}
          {selectedReport === 'meetings' && (
            <div className="row g-4">
              <div className="col-lg-6">
                <div className="card">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Reuniões por Tipo</h5>
                  </div>
                  <div className="card-body">
                    <Doughnut data={meetingsChartData} options={chartOptions} />
                  </div>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="card">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Próximas Reuniões</h5>
                  </div>
                  <div className="card-body">
                    <div className="list-group list-group-flush">
                      <div className="list-group-item px-0">
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <h6 className="fw-bold mb-1">Reunião com Lideranças</h6>
                            <p className="mb-1 small text-muted">Centro Comunitário - São Paulo/SP</p>
                            <small className="text-muted">15/09/2025 às 14:00</small>
                          </div>
                          <span className="badge bg-primary">Confirmada</span>
                        </div>
                      </div>
                      <div className="list-group-item px-0">
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <h6 className="fw-bold mb-1">Reunião de Equipe</h6>
                            <p className="mb-1 small text-muted">Escritório Central - São Paulo/SP</p>
                            <small className="text-muted">18/09/2025 às 09:00</small>
                          </div>
                          <span className="badge bg-warning">Agendada</span>
                        </div>
                      </div>
                      <div className="list-group-item px-0">
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <h6 className="fw-bold mb-1">Audiência Pública</h6>
                            <p className="mb-1 small text-muted">Câmara Municipal - Campinas/SP</p>
                            <small className="text-muted">22/09/2025 às 10:30</small>
                          </div>
                          <span className="badge bg-success">Confirmada</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

