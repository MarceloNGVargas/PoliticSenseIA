

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

// GET /api/meetings - Listar reuniões
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const type = searchParams.get('type')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const organizerId = searchParams.get('organizerId')

    // Usuários master veem todas as reuniões, outros apenas da sua plataforma
    let whereClause: any = session.user.isMaster ? {} : (session.user.platformId ? { platformId: session.user.platformId } : {})

    // Filtros adicionais
    if (status) whereClause.status = status
    if (type) whereClause.type = type
    if (organizerId) whereClause.organizerId = organizerId
    
    if (dateFrom || dateTo) {
      whereClause.meetingDate = {}
      if (dateFrom) whereClause.meetingDate.gte = new Date(dateFrom)
      if (dateTo) whereClause.meetingDate.lte = new Date(dateTo)
    }

    // Colaboradores só veem reuniões em que participam ou são organizadas por seu político
    if (session.user.userType === 'COLABORADOR') {
      const colaborador = await prisma.colaborador.findUnique({
        where: { userId: session.user.id },
        include: { politico: true }
      })

      if (colaborador) {
        whereClause = {
          ...whereClause,
          OR: [
            { organizerId: session.user.id },
            { organizerId: colaborador.politico.userId },
            { isPublic: true }
          ]
        }
      }
    }

    const meetings = await prisma.meeting.findMany({
      where: whereClause,
      include: {
        platform: {
          select: {
            name: true,
            primaryColor: true
          }
        },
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
        },

      },
      orderBy: {
        meetingDate: 'desc'
      }
    })

    return NextResponse.json(meetings)
  } catch (error) {
    console.error('Erro ao buscar reuniões:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// POST /api/meetings - Criar nova reunião
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Apenas políticos, assessores e avaliadores podem criar reuniões
    if (!['POLITICO', 'ASSESSOR', 'AVALIADOR'].includes(session.user.userType)) {
      return NextResponse.json({ error: 'Sem permissão para criar reuniões' }, { status: 403 })
    }

    const {
      title,
      description,
      type,
      meetingDate,
      duration,
      maxParticipants,
      isPublic,
      address,
      agenda,
      politicoId,
      stateId,
      cityId
    } = await request.json()

    // Validações
    if (!title || !meetingDate) {
      return NextResponse.json({ error: 'Título e data são obrigatórios' }, { status: 400 })
    }

    const meeting = await prisma.meeting.create({
      data: {
        platformId: session.user.platformId!,
        organizerId: session.user.id,
        politicoId: politicoId || null,
        title,
        description: description || null,
        type: type || 'INTERNA',
        meetingDate: new Date(meetingDate),
        duration: duration || 60,
        maxParticipants: maxParticipants || null,
        isPublic: isPublic || false,
        address: address || null,
        agenda: agenda || null,
        stateId: stateId || null,
        cityId: cityId || null,
        status: 'AGENDADA'
      },
      include: {
        organizer: {
          select: {
            fullName: true,
            userType: true
          }
        },
        city: {
          include: {
            state: true
          }
        }
      }
    })

    return NextResponse.json(meeting, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar reunião:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

