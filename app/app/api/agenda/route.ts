

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

// GET /api/agenda - Buscar agenda consolidada
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const view = searchParams.get('view') || 'month' // month, week, day
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0]
    const type = searchParams.get('type') // activities, meetings, expenses, all

    // Calcular range de datas baseado na view
    const targetDate = new Date(date)
    let startDate: Date
    let endDate: Date

    switch (view) {
      case 'day':
        startDate = new Date(targetDate)
        startDate.setHours(0, 0, 0, 0)
        endDate = new Date(targetDate)
        endDate.setHours(23, 59, 59, 999)
        break
      
      case 'week':
        const dayOfWeek = targetDate.getDay()
        startDate = new Date(targetDate)
        startDate.setDate(targetDate.getDate() - dayOfWeek)
        startDate.setHours(0, 0, 0, 0)
        endDate = new Date(startDate)
        endDate.setDate(startDate.getDate() + 6)
        endDate.setHours(23, 59, 59, 999)
        break
      
      case 'month':
      default:
        startDate = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1)
        endDate = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0, 23, 59, 59, 999)
        break
    }

    // Usuários master veem tudo, outros apenas da sua plataforma
    const platformFilter = session.user.isMaster ? {} : (session.user.platformId ? { platformId: session.user.platformId } : {})
    
    // Colaboradores só veem suas próprias atividades e reuniões públicas
    const userFilter = session.user.userType === 'COLABORADOR' ? { userId: session.user.id } : {}

    let agendaItems: any[] = []

    // Buscar atividades
    if (!type || type === 'activities' || type === 'all') {
      const activities = await prisma.activity.findMany({
        where: {
          ...platformFilter,
          ...userFilter,
          startDate: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          user: {
            select: {
              fullName: true,
              userType: true
            }
          },
          colaborador: {
            include: {
              user: {
                select: {
                  fullName: true
                }
              }
            }
          },
          city: {
            include: {
              state: true
            }
          }
        }
      })

      agendaItems.push(...activities.map((activity: any) => ({
        id: activity.id,
        title: activity.title,
        description: activity.description,
        type: 'activity',
        category: activity.type,
        status: activity.status,
        date: activity.startDate,
        endDate: activity.endDate,
        location: activity.city ? `${activity.city.name}, ${activity.city.state.abbreviation}` : activity.address,
        organizer: activity.user.fullName,
        color: '#007bff',
        details: {
          participants: activity.participants,
          notes: activity.notes,
          colaborador: activity.colaborador?.user?.fullName
        }
      })))
    }

    // Buscar reuniões
    if (!type || type === 'meetings' || type === 'all') {
      const meetingFilter = session.user.userType === 'COLABORADOR' 
        ? { ...platformFilter, OR: [{ organizerId: session.user.id }, { isPublic: true }] }
        : platformFilter

      const meetings = await prisma.meeting.findMany({
        where: {
          ...meetingFilter,
          meetingDate: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          organizer: {
            select: {
              fullName: true,
              userType: true
            }
          },
          politico: {
            include: {
              user: {
                select: {
                  fullName: true
                }
              }
            }
          },
          city: {
            include: {
              state: true
            }
          }
        }
      })

      agendaItems.push(...meetings.map((meeting: any) => ({
        id: meeting.id,
        title: meeting.title,
        description: meeting.description,
        type: 'meeting',
        category: meeting.type,
        status: meeting.status,
        date: meeting.meetingDate,
        duration: meeting.duration,
        location: meeting.city ? `${meeting.city.name}, ${meeting.city.state.abbreviation}` : meeting.address,
        organizer: meeting.organizer.fullName,
        color: '#28a745',
        details: {
          maxParticipants: meeting.maxParticipants,
          isPublic: meeting.isPublic,
          agenda: meeting.agenda,
          minutes: meeting.minutes,
          politico: meeting.politico?.user?.fullName
        }
      })))
    }

    // Buscar despesas (apenas se não for colaborador)
    if (session.user.userType !== 'COLABORADOR' && (!type || type === 'expenses' || type === 'all')) {
      const expenses = await prisma.expense.findMany({
        where: {
          ...platformFilter,
          expenseDate: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          user: {
            select: {
              fullName: true,
              userType: true
            }
          }
        }
      })

      agendaItems.push(...expenses.map((expense: any) => ({
        id: expense.id,
        title: expense.title,
        description: expense.description,
        type: 'expense',
        category: expense.category,
        status: expense.status,
        date: expense.expenseDate,
        amount: expense.amount,
        organizer: expense.user.fullName,
        color: '#ffc107',
        details: {
          paymentMethod: expense.paymentMethod,
          receipt: expense.receipt
        }
      })))
    }

    // Ordenar por data
    agendaItems.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    return NextResponse.json({
      view,
      startDate,
      endDate,
      totalItems: agendaItems.length,
      items: agendaItems
    })
  } catch (error) {
    console.error('Erro ao buscar agenda:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

