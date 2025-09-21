

'use client'

import { getVersionInfo } from '@/lib/version'

export default function Footer() {
  const versionInfo = getVersionInfo()

  return (
    <footer className="bg-light border-top mt-auto">
      <div className="container-fluid">
        <div className="row align-items-center py-3">
          <div className="col-md-6">
            <div className="d-flex align-items-center">
              <i className="bi bi-person-badge-fill text-primary me-2"></i>
              <span className="fw-bold text-primary">PoliticSenseIA</span>
              <span className="badge bg-primary ms-2">{versionInfo.version}</span>
            </div>
            <small className="text-muted d-block">
              Sistema de Gestão Política Inteligente
            </small>
          </div>
          <div className="col-md-6 text-md-end">
            <small className="text-muted">
              Build: {versionInfo.build} | {versionInfo.releaseDate}
            </small>
            <div className="text-muted small">
              © 2025 PoliticSenseIA. Todos os direitos reservados.
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

