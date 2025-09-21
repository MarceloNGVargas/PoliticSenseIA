

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

// GET /api/approval - Listar solicitações de aprovação
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Determinar que tipos de solicitação o usuário pode ver
    let allowedUserTypes: string[] = []
    
    if (session.user.isMaster) {
      // Masters veem solicitações de políticos e plataformas
      allowedUserTypes = ['POLITICO']
    } else if (session.user.userType === 'POLITICO' || session.user.userType === 'ASSESSOR') {
      // Políticos e assessores veem solicitações de avaliadores e colaboradores
      allowedUserTypes = ['AVALIADOR', 'COLABORADOR']
    } else {
      return NextResponse.json({ error: 'Sem permissão para ver solicitações' }, { status: 403 })
    }

    const whereClause: any = {
      status: 'PENDENTE',
      userType: { in: allowedUserTypes }
    }

    // Se não for master, filtrar por plataforma
    if (!session.user.isMaster) {
      whereClause.platformId = session.user.platformId
    }

    const requests = await prisma.userApprovalRequest.findMany({
      where: whereClause,
      include: {
        requester: {
          select: {
            id: true,
            fullName: true,
            email: true,
            userType: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(requests)
  } catch (error) {
    console.error('Erro ao buscar solicitações:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// POST /api/approval - Aprovar ou rejeitar solicitação
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { requestId, action, notes } = await request.json() // action: 'APPROVE' ou 'REJECT'

    const approvalRequest = await prisma.userApprovalRequest.findUnique({
      where: { id: requestId }
    })

    if (!approvalRequest) {
      return NextResponse.json({ error: 'Solicitação não encontrada' }, { status: 404 })
    }

    if (approvalRequest.status !== 'PENDENTE') {
      return NextResponse.json({ error: 'Solicitação já processada' }, { status: 400 })
    }

    // Verificar permissões
    const canApprove = 
      (session.user.isMaster && approvalRequest.userType === 'POLITICO') ||
      (['POLITICO', 'ASSESSOR'].includes(session.user.userType) && 
       ['AVALIADOR', 'COLABORADOR'].includes(approvalRequest.userType) &&
       approvalRequest.platformId === session.user.platformId)

    if (!canApprove) {
      return NextResponse.json({ error: 'Sem permissão para processar esta solicitação' }, { status: 403 })
    }

    const status = action === 'APPROVE' ? 'APROVADO' : 'REJEITADO'

    if (action === 'APPROVE') {
      // Criar o usuário e o perfil específico
      const userData = JSON.parse(approvalRequest.requestData)
      
      const result = await prisma.$transaction(async (tx: any) => {
        // Criar usuário
        const user = await tx.user.create({
          data: {
            email: userData.email,
            password: userData.password,
            fullName: userData.fullName,
            userType: approvalRequest.userType,
            approvalStatus: 'APROVADO',
            approvedAt: new Date(),
            approvedBy: session.user.id,
            platformId: approvalRequest.platformId
          }
        })

        // Criar perfil específico baseado no tipo de usuário
        if (approvalRequest.userType === 'COLABORADOR') {
          await tx.colaborador.create({
            data: {
              userId: user.id,
              platformId: approvalRequest.platformId!,
              registrationNumber: userData.registrationNumber,
              politicoId: userData.politicoId,
              role: userData.role,
              salary: userData.salary,
              stateId: userData.stateId,
              cityId: userData.cityId
            }
          })
        }

        // Para AVALIADOR, não criamos perfil específico, apenas o usuário

        // Atualizar solicitação de aprovação
        await tx.userApprovalRequest.update({
          where: { id: requestId },
          data: {
            status: 'APROVADO',
            approverId: session.user.id,
            approvalNotes: notes,
            approvedAt: new Date()
          }
        })

        return user
      })

      return NextResponse.json({ 
        message: 'Usuário aprovado e criado com sucesso',
        userId: result.id
      })
    } else {
      // Rejeitar solicitação
      await prisma.userApprovalRequest.update({
        where: { id: requestId },
        data: {
          status: 'REJEITADO',
          approverId: session.user.id,
          approvalNotes: notes,
          approvedAt: new Date()
        }
      })

      return NextResponse.json({ message: 'Solicitação rejeitada' })
    }
  } catch (error) {
    console.error('Erro ao processar solicitação:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

