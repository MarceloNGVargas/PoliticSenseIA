
'use client'

import Link from 'next/link'

interface Meeting {
  id: string
  title: string
  type: string
  location: string
  scheduledAt: Date
  duration?: number | null
  city: {
    name: string
    state: {
      abbreviation: string
    }
  }
  organizer: {
    fullName: string
  }
}

interface UpcomingMeetingsProps {
  meetings: Meeting[]
}

function getTypeIcon(type: string) {
  const icons = {
    'LIDERANCAS': 'bi-person-badge',
    'EQUIPE': 'bi-people',
    'PUBLICA': 'bi-megaphone',
    'PRIVADA': 'bi-lock'
  }
  return icons[type as keyof typeof icons] || 'bi-calendar'
}

function getTypeColor(type: string) {
  const colors = {
    'LIDERANCAS': 'text-primary',
    'EQUIPE': 'text-success',
    'PUBLICA': 'text-info',
    'PRIVADA': 'text-warning'
  }
  return colors[type as keyof typeof colors] || 'text-secondary'
}

export default function UpcomingMeetings({ meetings }: UpcomingMeetingsProps) {
  return (
    <div className="stats-card p-4 h-100">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="fw-bold mb-0">
          <i className="bi bi-calendar-plus me-2 text-success"></i>
          Próximas Reuniões
        </h5>
        <Link href="/dashboard/meetings" className="btn btn-outline-success btn-sm">
          <i className="bi bi-arrow-right me-1"></i>
          Ver Todas
        </Link>
      </div>

      {meetings?.length === 0 ? (
        <div className="text-center py-4 text-muted">
          <i className="bi bi-calendar2-x display-4 mb-3"></i>
          <p>Nenhuma reunião agendada</p>
        </div>
      ) : (
        <div className="list-group list-group-flush">
          {meetings?.map((meeting) => (
            <div key={meeting.id} className="list-group-item px-0 py-3 border-0 border-bottom">
              <div className="d-flex align-items-start">
                <div className="me-3">
                  <div className="bg-light rounded-circle p-2">
                    <i className={`bi ${getTypeIcon(meeting.type)} ${getTypeColor(meeting.type)}`}></i>
                  </div>
                </div>
                
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between align-items-start mb-1">
                    <h6 className="fw-bold mb-1">{meeting.title}</h6>
                    <span className={`badge bg-light text-dark px-2 py-1`}>
                      {meeting.type}
                    </span>
                  </div>
                  
                  <div className="mb-2">
                    <small className="text-muted d-block">
                      <i className="bi bi-geo-alt me-1"></i>
                      {meeting.location} - {meeting.city?.name}, {meeting.city?.state?.abbreviation}
                    </small>
                    <small className="text-muted d-block">
                      <i className="bi bi-person me-1"></i>
                      Organizado por: {meeting.organizer?.fullName}
                    </small>
                  </div>
                  
                  <div className="d-flex justify-content-between align-items-center">
                    <small className="text-primary fw-medium">
                      <i className="bi bi-calendar3 me-1"></i>
                      {new Date(meeting.scheduledAt).toLocaleDateString('pt-BR')}
                    </small>
                    <small className="text-muted">
                      <i className="bi bi-clock me-1"></i>
                      {new Date(meeting.scheduledAt).toLocaleTimeString('pt-BR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                      {meeting.duration && ` (${meeting.duration}min)`}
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
