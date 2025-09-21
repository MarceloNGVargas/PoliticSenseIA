

'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'

interface SidebarProps {
  userType: string
  userName: string
  isMaster?: boolean
}

export default function Sidebar({ userType, userName, isMaster = false }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  // Verificar se é mobile/tablet
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      const width = window.innerWidth
      setIsMobile(width < 1024) // Melhor breakpoint para tablet em retrato
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Fechar menu quando redimensionar para desktop
  useEffect(() => {
    if (!isMobile) {
      setIsMobileMenuOpen(false)
    }
  }, [isMobile])

  // Fechar menu mobile ao clicar em um link
  const handleLinkClick = () => {
    if (isMobile) {
      setIsMobileMenuOpen(false)
    }
  }

  // Menu items baseado no tipo de usuário
  interface MenuItem {
    title: string
    icon: string
    href: string
    roles: string[]
    masterOnly?: boolean
  }
  
  const menuItems: MenuItem[] = [
    {
      title: 'Dashboard',
      icon: 'bi-speedometer2',
      href: '/dashboard',
      roles: ['POLITICO', 'AVALIADOR', 'ASSESSOR', 'COLABORADOR']
    },
    {
      title: 'Estados & Cidades',
      icon: 'bi-geo-alt-fill',
      href: '/dashboard/locations',
      roles: ['POLITICO', 'AVALIADOR', 'ASSESSOR']
    },
    {
      title: 'Políticos',
      icon: 'bi-person-badge-fill',
      href: '/dashboard/politicians',
      roles: ['POLITICO', 'AVALIADOR', 'ASSESSOR']
    },
    {
      title: 'Assessores',
      icon: 'bi-person-gear',
      href: '/dashboard/assessors',
      roles: ['POLITICO', 'AVALIADOR', 'ASSESSOR']
    },
    {
      title: 'Avaliadores',
      icon: 'bi-person-check',
      href: '/dashboard/evaluators',
      roles: ['POLITICO', 'AVALIADOR', 'ASSESSOR']
    },
    {
      title: 'Colaboradores',
      icon: 'bi-people-fill',
      href: '/dashboard/collaborators',
      roles: ['POLITICO', 'AVALIADOR', 'ASSESSOR', 'COLABORADOR']
    },
    {
      title: 'Agenda',
      icon: 'bi-calendar3',
      href: '/dashboard/agenda',
      roles: ['POLITICO', 'AVALIADOR', 'ASSESSOR', 'COLABORADOR']
    },
    {
      title: 'Atividades',
      icon: 'bi-calendar-event-fill',
      href: '/dashboard/activities',
      roles: ['POLITICO', 'AVALIADOR', 'ASSESSOR', 'COLABORADOR']
    },
    {
      title: 'Reuniões',
      icon: 'bi-people-fill',
      href: '/dashboard/meetings',
      roles: ['POLITICO', 'AVALIADOR', 'ASSESSOR', 'COLABORADOR']
    },
    {
      title: 'Despesas',
      icon: 'bi-receipt-cutoff',
      href: '/dashboard/expenses',
      roles: ['POLITICO', 'AVALIADOR', 'ASSESSOR', 'COLABORADOR']
    },
    {
      title: 'Doações',
      icon: 'bi-heart-fill',
      href: '/dashboard/donations',
      roles: ['POLITICO', 'AVALIADOR', 'ASSESSOR']
    },
    {
      title: 'Relatórios',
      icon: 'bi-graph-up',
      href: '/dashboard/reports',
      roles: ['POLITICO', 'AVALIADOR', 'ASSESSOR']
    },
    {
      title: 'Solicitações',
      icon: 'bi-clipboard-check',
      href: '/dashboard/approvals',
      roles: ['POLITICO', 'ASSESSOR']
    },
    {
      title: 'Plataformas',
      icon: 'bi-diagram-3',
      href: '/dashboard/platforms',
      roles: [], // Apenas para masters
      masterOnly: true
    }
  ]

  // Filtrar items baseado no tipo de usuário
  const filteredMenuItems = menuItems.filter(item => 
    item.masterOnly ? isMaster : (isMaster || item.roles.includes(userType))
  )

  return (
    <>
      {/* Mobile Menu Button */}
      {isMobile && (
        <>
          <button
            className="btn btn-primary d-lg-none position-fixed mobile-menu-btn"
            style={{
              top: '15px',
              left: '15px',
              zIndex: 1060,
              borderRadius: '12px',
              width: '48px',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease'
            }}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            <i className={`bi ${isMobileMenuOpen ? 'bi-x' : 'bi-list'} fs-4`}></i>
          </button>

          {/* Mobile Backdrop */}
          {isMobileMenuOpen && (
            <div 
              className="position-fixed w-100 h-100 bg-dark bg-opacity-50 d-lg-none"
              style={{ zIndex: 1050 }}
              onClick={() => setIsMobileMenuOpen(false)}
            />
          )}
        </>
      )}

      {/* Sidebar */}
      <div 
        className={`sidebar politic-gradient ${isCollapsed ? 'collapsed' : ''} ${
          isMobile 
            ? `${isMobileMenuOpen ? 'mobile-open' : 'mobile-closed'}` 
            : 'd-flex'
        }`}
        style={{
          ...(isMobile ? {
            position: 'fixed',
            top: 0,
            left: isMobileMenuOpen ? 0 : '-280px',
            height: '100vh',
            width: '280px',
            zIndex: 1055,
            transition: 'left 0.3s ease-in-out'
          } : {})
        }}
      >
        <div className="sidebar-content d-flex flex-column h-100">
          <div className="sidebar-header p-3 border-bottom border-white-50">
            <div className="d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center">
                <i className="bi bi-person-badge-fill text-white fs-4 me-2"></i>
                {!isCollapsed && (
                  <span className="text-white fw-bold">PoliticSenseIA</span>
                )}
              </div>
              {!isMobile && (
                <button
                  className="btn btn-link text-white p-0"
                  onClick={() => setIsCollapsed(!isCollapsed)}
                >
                  <i className={`bi ${isCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`}></i>
                </button>
              )}
              {isMobile && (
                <button
                  className="btn btn-link text-white p-0"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <i className="bi bi-x fs-4"></i>
                </button>
              )}
            </div>
            {!isCollapsed && (
              <div className="mt-2">
                <small className="text-white-50 d-block">{userName}</small>
                <small className="text-white-50">{userType}</small>
                {isMaster && (
                  <small className="badge bg-warning text-dark">MASTER</small>
                )}
              </div>
            )}
          </div>

          <nav className="sidebar-nav p-2 flex-grow-1 overflow-auto">
            <ul className="nav flex-column">
              {filteredMenuItems.map((item, index) => (
                <li key={index} className="nav-item">
                  <Link
                    href={item.href}
                    className={`nav-link d-flex align-items-center py-2 px-3 rounded mb-1 ${
                      pathname === item.href
                        ? 'active bg-white text-primary'
                        : 'text-white-50'
                    }`}
                    onClick={handleLinkClick}
                  >
                    <i className={`bi ${item.icon} ${isCollapsed ? 'fs-5' : 'me-3'}`}></i>
                    {!isCollapsed && <span>{item.title}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="sidebar-footer p-3 border-top border-white-50">
            <button
              onClick={() => signOut()}
              className={`btn btn-outline-light ${isCollapsed ? 'btn-sm' : 'w-100'}`}
            >
              <i className={`bi bi-box-arrow-right ${!isCollapsed ? 'me-2' : ''}`}></i>
              {!isCollapsed && 'Sair'}
            </button>
          </div>
        </div>
      </div>

      {/* Ajustar conteúdo principal no mobile quando menu aberto */}
      <style jsx global>{`
        .sidebar {
          width: 280px;
          height: 100vh;
          flex-shrink: 0;
          transition: width 0.3s ease;
        }
        
        .sidebar.collapsed {
          width: 70px;
        }
        
        .sidebar.collapsed .sidebar-nav .nav-link span {
          display: none;
        }
        
        .sidebar .nav-link {
          transition: all 0.2s ease;
          border-radius: 8px;
        }
        
        .sidebar .nav-link:hover {
          background-color: rgba(255,255,255,0.1) !important;
          color: white !important;
        }
        
        .sidebar .nav-link.active {
          background-color: white !important;
          color: var(--bs-primary) !important;
          font-weight: 600;
        }
        
        /* Mobile/Tablet Styles */
        @media (max-width: 1023.98px) {
          .main-content {
            margin-left: 0 !important;
            width: 100% !important;
          }
          
          .sidebar:not(.mobile-open) {
            display: none !important;
          }
          
          .sidebar.mobile-open {
            display: flex !important;
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            height: 100vh !important;
            width: 280px !important;
            z-index: 1055 !important;
            box-shadow: 2px 0 10px rgba(0,0,0,0.3);
          }
          
          /* Ajustar conteúdo quando menu mobile está aberto */
          body:has(.sidebar.mobile-open) {
            overflow: hidden;
          }
          
          /* Estilo específico para tablets em modo retrato */
          @media (max-width: 768px) and (orientation: portrait) {
            .sidebar.mobile-open {
              width: 85% !important;
              max-width: 320px !important;
            }
          }
          
          /* Estilo específico para celulares */
          @media (max-width: 480px) {
            .sidebar.mobile-open {
              width: 90% !important;
              max-width: 300px !important;
            }
          }
          
          /* Melhorar visibilidade do botão mobile */
          .mobile-menu-btn {
            background: rgba(59, 130, 246, 0.95) !important;
            backdrop-filter: blur(10px);
            border: 2px solid rgba(255, 255, 255, 0.2) !important;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          }
          
          .mobile-menu-btn:hover {
            background: rgba(37, 99, 235, 0.95) !important;
            transform: scale(1.05);
          }
        }
        
        /* Melhorar responsividade para tablets em modo paisagem */
        @media (min-width: 768px) and (max-width: 1023.98px) and (orientation: landscape) {
          .sidebar.mobile-open {
            width: 300px !important;
          }
        }
        
        /* Ajustes específicos para telas muito pequenas */
        @media (max-width: 360px) {
          .sidebar.mobile-open {
            width: 95% !important;
          }
          
          .sidebar-header {
            padding: 0.75rem !important;
          }
          
          .sidebar-nav {
            padding: 0.5rem !important;
          }
          
          .nav-link {
            padding: 0.5rem !important;
            font-size: 0.875rem !important;
          }
        }
        
        /* Scroll personalizado para a sidebar */
        .sidebar-nav::-webkit-scrollbar {
          width: 4px;
        }
        
        .sidebar-nav::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.1);
          border-radius: 2px;
        }
        
        .sidebar-nav::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.3);
          border-radius: 2px;
        }
        
        .sidebar-nav::-webkit-scrollbar-thumb:hover {
          background: rgba(255,255,255,0.5);
        }
      `}</style>
    </>
  )
}

