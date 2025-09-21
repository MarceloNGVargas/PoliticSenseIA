

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

// POST /api/assessors/block-collaborator - Bloquear/desbloquear colaborador
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Só assessores podem bloquear colaboradores
    if (session.user.userType !== 'ASSESSOR') {
      return NextResponse.json({ error: 'Apenas assessores podem bloquear colaboradores' }, { status: 403 })
    }

    const { colaboradorId, isBlocked, reason } = await request.json()

    // Verificar se o colaborador existe
    const collaborator = await prisma.colaborador.findUnique({
      where: { id: colaboradorId },
      include: {
        user: true
      }
    })

    if (!collaborator) {
      return NextResponse.json({ error: 'Colaborador não encontrado' }, { status: 404 })
    }

    // Atualizar status do colaborador
    await prisma.$transaction(async (tx: any) => {
      // Atualizar o colaborador
      await tx.colaborador.update({
        where: { id: colaboradorId },
        data: {
          isBlocked,
          blockedAt: isBlocked ? new Date() : null,
          blockedBy: isBlocked ? session.user.id : null
        }
      })

      // Desativar o usuário se estiver bloqueando
      await tx.user.update({
        where: { id: collaborator.userId },
        data: {
          isActive: !isBlocked
        }
      })
    })

    const action = isBlocked ? 'bloqueado' : 'desbloqueado'
    
    return NextResponse.json({ 
      message: `Colaborador ${action} com sucesso`,
      collaborator: {
        id: collaborator.id,
        name: collaborator.user.fullName,
        isBlocked,
        blockedAt: isBlocked ? new Date() : null
      }
    })
  } catch (error) {
    console.error('Erro ao bloquear/desbloquear colaborador:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

