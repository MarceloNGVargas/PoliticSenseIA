

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

// GET /api/activities - Listar atividades
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const cityId = searchParams.get('cityId')
    const status = searchParams.get('status')
    const type = searchParams.get('type')

    // Construir filtros baseado no tipo de usuário
    const whereClause: any = {}
    
    if (session.user.userType === 'COLABORADOR') {
      whereClause.userId = session.user.id
    }
    
    if (cityId) whereClause.cityId = cityId
    if (status) whereClause.status = status
    if (type) whereClause.type = type

    const activities = await prisma.activity.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            fullName: true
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
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(activities)
  } catch (error) {
    console.error('Erro ao buscar atividades:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// POST /api/activities - Criar nova atividade
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const {
      title,
      description,
      type,
      priority,
      colaboradorId,
      cityId,
      scheduledAt,
      notes
    } = await request.json()

    // Verificar se a cidade existe
    const city = await prisma.city.findUnique({
      where: { id: cityId }
    })

    if (!city) {
      return NextResponse.json({ error: 'Cidade não encontrada' }, { status: 400 })
    }

    // Verificar se o colaborador existe (se informado)
    if (colaboradorId) {
      const collaborator = await prisma.colaborador.findUnique({
        where: { id: colaboradorId }
      })

      if (!collaborator) {
        return NextResponse.json({ error: 'Colaborador não encontrado' }, { status: 400 })
      }
    }

    const activity = await prisma.activity.create({
      data: {
        platformId: session.user.platformId!,
        title,
        description,
        type,
        userId: session.user.id,
        colaboradorId: colaboradorId || null,
        cityId,
        startDate: new Date(),
        notes
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true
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

    return NextResponse.json(activity, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar atividade:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

