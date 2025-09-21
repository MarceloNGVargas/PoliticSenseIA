

import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import DashboardStats from '@/components/dashboard/dashboard-stats'
import RecentActivities from '@/components/dashboard/recent-activities'
import ExpensesSummary from '@/components/dashboard/expenses-summary'
import UpcomingMeetings from '@/components/dashboard/upcoming-meetings'

export const dynamic = "force-dynamic"

async function getDashboardData(userId: string, userType: string, platformId?: string | null, isMaster?: boolean) {
  try {
    // Para usuários master, mostrar estatísticas globais
    // Para outros usuários, mostrar apenas da sua plataforma
    const whereClause = isMaster ? {} : (platformId ? { platformId } : {})
    const userWhereClause = isMaster ? { isActive: true } : { isActive: true, platformId }

    // Stats básicas
    const totalUsers = await prisma.user.count({ where: userWhereClause })
    const totalActivities = await prisma.activity.count({ where: whereClause })
    const totalExpenses = await prisma.expense.count({ where: whereClause })
    const totalMeetings = await prisma.meeting.count({ where: whereClause })

    // Atividades recentes do usuário
    const recentActivities = await prisma.activity.findMany({
      where: userType === 'POLITICO' ? whereClause : { userId, ...whereClause },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { fullName: true } }
      }
    })

    // Despesas pendentes
    const pendingExpenses = await prisma.expense.findMany({
      where: {
        status: 'PENDENTE',
        ...(userType === 'COLABORADOR' && { userId }),
        ...whereClause
      },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { fullName: true } }
      }
    })

    // Próximas reuniões
    const upcomingMeetings = await prisma.meeting.findMany({
      where: {
        meetingDate: { gte: new Date() },
        ...whereClause
      },
      take: 5,
      orderBy: { meetingDate: 'asc' }
    })

    // Converter dados para serialização
    return {
      stats: {
        totalUsers,
        totalActivities,
        totalExpenses,
        totalMeetings
      },
      recentActivities: recentActivities.map((activity: any) => ({
        id: activity.id,
        title: activity.title,
        type: activity.type,
        status: activity.status,
        startDate: activity.startDate.toISOString(),
        user: { fullName: activity.user.fullName }
      })),
      pendingExpenses: pendingExpenses.map((expense: any) => ({
        id: expense.id,
        title: expense.title,
        description: expense.description,
        amount: expense.amount,
        category: expense.category,
        status: expense.status,
        expenseDate: expense.expenseDate.toISOString(),
        user: { fullName: expense.user.fullName }
      })),
      upcomingMeetings: upcomingMeetings.map((meeting: any) => ({
        id: meeting.id,
        title: meeting.title,
        description: meeting.description,
        type: meeting.type,
        status: meeting.status,
        meetingDate: meeting.meetingDate.toISOString(),
        address: meeting.address,
        duration: meeting.duration
      }))
    }
  } catch (error) {
    console.error('Erro ao buscar dados do dashboard:', error)
    return {
      stats: { totalUsers: 0, totalActivities: 0, totalExpenses: 0, totalMeetings: 0 },
      recentActivities: [],
      pendingExpenses: [],
      upcomingMeetings: []
    }
  }
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  
  if (!session || !session.user) {
    return <div>Acesso negado</div>
  }

  const dashboardData = await getDashboardData(
    session.user.id, 
    session.user.userType, 
    session.user.platformId,
    session.user.isMaster
  )

  return (
    <div className="container-fluid">
      {/* Welcome Section */}
      <div className="row mb-4">
        <div className="col">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h3 fw-bold mb-2">
                Bem-vindo, {session.user.name}! 👋
              </h1>
              <p className="text-muted">
                Aqui está um resumo das suas atividades e métricas importantes
              </p>
            </div>
            <div className="d-flex align-items-center gap-2">
              {session.user.isMaster && (
                <span className="badge bg-danger fs-6">MASTER</span>
              )}
              <span className="badge bg-primary fs-6">
                {session.user.userType}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <DashboardStats 
        stats={dashboardData.stats} 
        userType={session.user.userType}
      />

      {/* Content Grid */}
      <div className="row g-4">
        {/* Atividades Recentes */}
        <div className="col-lg-6">
          <RecentActivities activities={dashboardData.recentActivities as any} />
        </div>

        {/* Próximas Reuniões */}
        <div className="col-lg-6">
          <UpcomingMeetings meetings={dashboardData.upcomingMeetings as any} />
        </div>

        {/* Despesas Pendentes */}
        <div className="col-12">
          <ExpensesSummary expenses={dashboardData.pendingExpenses as any} />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="row mt-4">
        <div className="col">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">
                <i className="bi bi-lightning-fill me-2"></i>
                Ações Rápidas
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-3">
                  <a href="/dashboard/activities" className="btn btn-outline-primary w-100">
                    <i className="bi bi-calendar-plus me-2"></i>
                    Nova Atividade
                  </a>
                </div>
                <div className="col-md-3">
                  <a href="/dashboard/meetings" className="btn btn-outline-success w-100">
                    <i className="bi bi-people me-2"></i>
                    Reunião
                  </a>
                </div>
                <div className="col-md-3">
                  <a href="/dashboard/expenses" className="btn btn-outline-warning w-100">
                    <i className="bi bi-receipt me-2"></i>
                    Despesa
                  </a>
                </div>
                <div className="col-md-3">
                  <a href="/dashboard/reports" className="btn btn-outline-info w-100">
                    <i className="bi bi-graph-up me-2"></i>
                    Relatórios
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

