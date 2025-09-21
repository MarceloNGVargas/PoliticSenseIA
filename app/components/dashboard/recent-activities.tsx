
'use client'

import Link from 'next/link'

interface Activity {
  id: string
  title: string
  description: string
  type: string
  status: string
  scheduledAt: Date
  city: {
    name: string
    state: {
      abbreviation: string
    }
  }
  user: {
    fullName: string
  }
}

interface RecentActivitiesProps {
  activities: Activity[]
}

function getStatusBadgeClass(status: string) {
  const classes = {
    'PLANEJADA': 'activity-badge-PLANEJADA',
    'EM_ANDAMENTO': 'activity-badge-EM_ANDAMENTO',
    'CONCLUIDA': 'activity-badge-CONCLUIDA',
    'CANCELADA': 'activity-badge-CANCELADA'
  }
  return classes[status as keyof typeof classes] || 'bg-secondary'
}

function getTypeIcon(type: string) {
  const icons = {
    'REUNIAO': 'bi-people',
    'EVENTO': 'bi-calendar-event',
    'CAMPANHA': 'bi-megaphone',
    'VISITA': 'bi-geo-alt',
    'AUDIENCIA': 'bi-chat-square-text',
    'OUTROS': 'bi-three-dots'
  }
  return icons[type as keyof typeof icons] || 'bi-circle'
}

export default function RecentActivities({ activities }: RecentActivitiesProps) {
  return (
    <div className="stats-card p-4 h-100">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="fw-bold mb-0">
          <i className="bi bi-clock-history me-2 text-primary"></i>
          Atividades Recentes
        </h5>
        <Link href="/dashboard/activities" className="btn btn-outline-primary btn-sm">
          <i className="bi bi-arrow-right me-1"></i>
          Ver Todas
        </Link>
      </div>

      {activities?.length === 0 ? (
        <div className="text-center py-4 text-muted">
          <i className="bi bi-calendar-x display-4 mb-3"></i>
          <p>Nenhuma atividade encontrada</p>
        </div>
      ) : (
        <div className="list-group list-group-flush">
          {activities?.map((activity) => (
            <div key={activity.id} className="list-group-item px-0 py-3 border-0 border-bottom">
              <div className="d-flex align-items-start">
                <div className="me-3">
                  <div className="bg-light rounded-circle p-2">
                    <i className={`bi ${getTypeIcon(activity.type)} text-primary`}></i>
                  </div>
                </div>
                
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between align-items-start mb-1">
                    <h6 className="fw-bold mb-1">{activity.title}</h6>
                    <span className={`badge px-2 py-1 ${getStatusBadgeClass(activity.status)}`}>
                      {activity.status.replace('_', ' ')}
                    </span>
                  </div>
                  
                  <p className="text-muted small mb-2 text-truncate" style={{ maxWidth: '300px' }}>
                    {activity.description}
                  </p>
                  
                  <div className="d-flex justify-content-between align-items-center">
                    <small className="text-muted">
                      <i className="bi bi-geo-alt me-1"></i>
                      {activity.city?.name}, {activity.city?.state?.abbreviation}
                    </small>
                    <small className="text-muted">
                      {new Date(activity.scheduledAt).toLocaleDateString('pt-BR')}
                    </small>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
