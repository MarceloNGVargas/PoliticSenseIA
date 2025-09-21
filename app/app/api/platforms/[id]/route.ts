

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

// GET /api/platforms/[id] - Obter detalhes de uma plataforma
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Masters podem ver qualquer plataforma, outros usuários apenas a própria
    if (!session.user.isMaster && session.user.platformId !== params.id) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
    }

    const platform = await prisma.platform.findUnique({
      where: { id: params.id },
      include: {
        politicians: {
          include: {
            user: {
              select: { fullName: true, email: true, isActive: true }
            },
            state: true,
            city: true
          }
        },
        _count: {
          select: {
            users: true,
            politicians: true,
            collaborators: true,
            assessors: true,
            activities: true,
            meetings: true,
            expenses: true,
            donations: true
          }
        }
      }
    })

    if (!platform) {
      return NextResponse.json({ error: 'Plataforma não encontrada' }, { status: 404 })
    }

    return NextResponse.json(platform)
  } catch (error) {
    console.error('Erro ao buscar plataforma:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// PUT /api/platforms/[id] - Atualizar plataforma
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Apenas masters ou políticos da própria plataforma podem atualizar
    if (!session.user.isMaster && session.user.platformId !== params.id) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
    }

    const {
      name,
      description,
      primaryColor,
      subscriptionPlan,
      maxUsers,
      isActive
    } = await request.json()

    const updatedPlatform = await prisma.platform.update({
      where: { id: params.id },
      data: {
        name,
        description,
        primaryColor,
        subscriptionPlan,
        maxUsers,
        isActive
      }
    })

    return NextResponse.json(updatedPlatform)
  } catch (error) {
    console.error('Erro ao atualizar plataforma:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// DELETE /api/platforms/[id] - Deletar plataforma (apenas masters)
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !session.user.isMaster) {
      return NextResponse.json({ error: 'Acesso negado. Apenas usuários master.' }, { status: 403 })
    }

    // Verificar se a plataforma tem dados importantes
    const platform = await prisma.platform.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            users: true,
            activities: true,
            expenses: true,
            donations: true
          }
        }
      }
    })

    if (!platform) {
      return NextResponse.json({ error: 'Plataforma não encontrada' }, { status: 404 })
    }

    // Se tiver dados importantes, apenas desativar
    if (platform._count.users > 1 || platform._count.activities > 0 || 
        platform._count.expenses > 0 || platform._count.donations > 0) {
      await prisma.platform.update({
        where: { id: params.id },
        data: { isActive: false }
      })
      
      return NextResponse.json({ message: 'Plataforma desativada (contém dados importantes)' })
    }

    // Se não tiver dados importantes, deletar completamente
    await prisma.platform.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Plataforma deletada com sucesso' })
  } catch (error) {
    console.error('Erro ao deletar plataforma:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

