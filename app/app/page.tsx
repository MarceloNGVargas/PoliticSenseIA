
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function HomePage() {
  const session = await getServerSession(authOptions)

  if (session) {
    redirect('/dashboard')
  }

  return (
    <div className="min-vh-100">
      {/* Header */}
      <nav className="navbar navbar-expand-lg navbar-dark politic-gradient shadow">
        <div className="container">
          <Link href="/" className="navbar-brand fw-bold">
            <i className="bi bi-person-badge-fill me-2"></i>
            PoliticSenseIA
          </Link>
          
          <div className="navbar-nav ms-auto">
            <Link href="/auth/login" className="btn btn-outline-light me-2">
              <i className="bi bi-box-arrow-in-right me-2"></i>
              Login
            </Link>
            <Link href="/auth/signup" className="btn btn-light">
              <i className="bi bi-person-plus-fill me-2"></i>
              Cadastrar
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="politic-gradient py-5">
        <div className="container py-5">
          <div className="row align-items-center min-vh-50">
            <div className="col-lg-6">
              <h1 className="display-4 fw-bold text-white mb-4">
                Sistema Completo de Gestão Política
              </h1>
              <p className="lead text-white-50 mb-4">
                Gerencie atividades, colaboradores, reuniões, despesas e muito mais em uma plataforma moderna e intuitiva.
              </p>
              <div className="d-grid d-sm-flex gap-3">
                <Link href="/auth/signup" className="btn btn-light btn-lg px-4">
                  <i className="bi bi-rocket-takeoff me-2"></i>
                  Começar Agora
                </Link>
                <Link href="/auth/login" className="btn btn-outline-light btn-lg px-4">
                  <i className="bi bi-box-arrow-in-right me-2"></i>
                  Fazer Login
                </Link>
              </div>
            </div>
            <div className="col-lg-6 text-center">
              <i className="bi bi-graph-up-arrow display-1 text-white opacity-75"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-5 bg-light">
        <div className="container py-5">
          <div className="row text-center mb-5">
            <div className="col-lg-8 mx-auto">
              <h2 className="display-5 fw-bold mb-4">Funcionalidades Principais</h2>
              <p className="lead text-muted">
                Tudo que você precisa para uma gestão política eficiente e organizada
              </p>
            </div>
          </div>
          
          <div className="row g-4">
            <div className="col-lg-3 col-md-6">
              <div className="stats-card p-4 h-100 text-center">
                <i className="bi bi-people-fill display-4 text-primary mb-3"></i>
                <h5 className="fw-bold">Gestão de Equipe</h5>
                <p className="text-muted mb-0">
                  Cadastre e gerencie políticos, colaboradores e diferentes níveis de acesso
                </p>
              </div>
            </div>
            
            <div className="col-lg-3 col-md-6">
              <div className="stats-card p-4 h-100 text-center">
                <i className="bi bi-calendar-event-fill display-4 text-success mb-3"></i>
                <h5 className="fw-bold">Controle de Atividades</h5>
                <p className="text-muted mb-0">
                  Registre e acompanhe todas as atividades por município e região
                </p>
              </div>
            </div>
            
            <div className="col-lg-3 col-md-6">
              <div className="stats-card p-4 h-100 text-center">
                <i className="bi bi-cash-coin display-4 text-warning mb-3"></i>
                <h5 className="fw-bold">Gestão Financeira</h5>
                <p className="text-muted mb-0">
                  Sistema completo de ajuda de custo, despesas e controle de doações
                </p>
              </div>
            </div>
            
            <div className="col-lg-3 col-md-6">
              <div className="stats-card p-4 h-100 text-center">
                <i className="bi bi-graph-up display-4 text-info mb-3"></i>
                <h5 className="fw-bold">Relatórios e Gráficos</h5>
                <p className="text-muted mb-0">
                  Visualize dados com gráficos avançados e relatórios detalhados
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Features */}
      <div className="py-5">
        <div className="container py-5">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <h3 className="display-6 fw-bold mb-4">
                Integrado com Dados Oficiais
              </h3>
              <div className="row g-3">
                <div className="col-12">
                  <div className="d-flex">
                    <i className="bi bi-check-circle-fill text-success fs-4 me-3"></i>
                    <div>
                      <h6 className="fw-bold mb-1">Dados Municipais</h6>
                      <p className="text-muted mb-0">Estados, municípios e dados populacionais atualizados</p>
                    </div>
                  </div>
                </div>
                <div className="col-12">
                  <div className="d-flex">
                    <i className="bi bi-check-circle-fill text-success fs-4 me-3"></i>
                    <div>
                      <h6 className="fw-bold mb-1">Dados Eleitorais</h6>
                      <p className="text-muted mb-0">Dados eleitorais por município e faixa etária</p>
                    </div>
                  </div>
                </div>
                <div className="col-12">
                  <div className="d-flex">
                    <i className="bi bi-check-circle-fill text-success fs-4 me-3"></i>
                    <div>
                      <h6 className="fw-bold mb-1">Sistema de Reuniões</h6>
                      <p className="text-muted mb-0">Organize reuniões com lideranças municipais</p>
                    </div>
                  </div>
                </div>
                <div className="col-12">
                  <div className="d-flex">
                    <i className="bi bi-check-circle-fill text-success fs-4 me-3"></i>
                    <div>
                      <h6 className="fw-bold mb-1">Agenda Inteligente</h6>
                      <p className="text-muted mb-0">Controle completo de compromissos e eventos</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6 text-center">
              <i className="bi bi-shield-check display-1 text-primary opacity-75"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="politic-gradient py-4 mt-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6">
              <p className="text-white mb-md-0 mb-2">
                © 2025 PoliticSenseIA. Sistema de Gestão Política Inteligente.
              </p>
            </div>
            <div className="col-md-6 text-md-end">
              <small className="text-white-50">
                Desenvolvido com tecnologia avançada para a gestão política moderna
              </small>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
