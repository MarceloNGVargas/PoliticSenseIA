
'use client'

import { useEffect, useState } from 'react'

interface Stats {
  totalUsers: number
  totalActivities: number
  totalExpenses: number
  totalMeetings: number
}

interface DashboardStatsProps {
  stats: Stats
  userType: string
}

interface AnimatedNumberProps {
  target: number
  duration?: number
}

function AnimatedNumber({ target, duration = 1000 }: AnimatedNumberProps) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const increment = target / (duration / 16) // 60fps
    const timer = setInterval(() => {
      setCurrent(prev => {
        if (prev + increment >= target) {
          clearInterval(timer)
          return target
        }
        return prev + increment
      })
    }, 16)

    return () => clearInterval(timer)
  }, [target, duration])

  return <span>{Math.floor(current).toLocaleString('pt-BR')}</span>
}

export default function DashboardStats({ stats, userType }: DashboardStatsProps) {
  const statsCards = [
    {
      title: userType === 'POLITICO' ? 'Total de Usuários' : 'Equipe Ativa',
      value: stats.totalUsers,
      icon: 'bi-people-fill',
      color: 'primary',
      bgColor: 'bg-primary'
    },
    {
      title: 'Atividades Totais',
      value: stats.totalActivities,
      icon: 'bi-calendar-event-fill',
      color: 'success',
      bgColor: 'bg-success'
    },
    {
      title: 'Despesas Registradas',
      value: stats.totalExpenses,
      icon: 'bi-cash-coin',
      color: 'warning',
      bgColor: 'bg-warning'
    },
    {
      title: 'Reuniões Agendadas',
      value: stats.totalMeetings,
      icon: 'bi-calendar-check-fill',
      color: 'info',
      bgColor: 'bg-info'
    }
  ]

  return (
    <div className="row g-4">
      {statsCards.map((card, index) => (
        <div key={index} className="col-lg-3 col-md-6">
          <div className="stats-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <h6 className="text-muted mb-2 small">{card.title}</h6>
                <h2 className="fw-bold mb-0">
                  <AnimatedNumber target={card.value} />
                </h2>
              </div>
              <div className={`${card.bgColor} rounded-circle p-3`}>
                <i className={`bi ${card.icon} text-white fs-4`}></i>
              </div>
            </div>
            <div className="mt-3">
              <small className="text-success">
                <i className="bi bi-arrow-up"></i> 
                Dados atualizados
              </small>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
