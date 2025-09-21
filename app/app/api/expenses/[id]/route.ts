

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

// GET /api/expenses/[id] - Buscar despesa específica
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const expense = await prisma.expense.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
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
        colaborador: {
          include: {
            user: {
              select: {
                fullName: true
              }
            }
          }
        }
      }
    })

    if (!expense) {
      return NextResponse.json({ error: 'Despesa não encontrada' }, { status: 404 })
    }

    // Verificar se o usuário tem acesso à despesa
    const hasAccess = session.user.isMaster ||
      expense.platformId === session.user.platformId ||
      expense.userId === session.user.id

    if (!hasAccess) {
      return NextResponse.json({ error: 'Sem acesso a esta despesa' }, { status: 403 })
    }

    return NextResponse.json(expense)
  } catch (error) {
    console.error('Erro ao buscar despesa:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// PUT /api/expenses/[id] - Atualizar despesa
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const expense = await prisma.expense.findUnique({
      where: { id: params.id }
    })

    if (!expense) {
      return NextResponse.json({ error: 'Despesa não encontrada' }, { status: 404 })
    }

    const {
      title,
      description,
      category,
      amount,
      expenseDate,
      paymentMethod,
      receipt,
      status
    } = await request.json()

    // Verificar se o usuário pode editar a despesa
    const canEdit = session.user.isMaster ||
      expense.userId === session.user.id ||
      (['POLITICO', 'ASSESSOR', 'AVALIADOR'].includes(session.user.userType) && expense.platformId === session.user.platformId)

    if (!canEdit) {
      return NextResponse.json({ error: 'Sem permissão para editar esta despesa' }, { status: 403 })
    }

    // Se o status está sendo alterado para aprovado/rejeitado, apenas políticos e assessores podem fazer isso
    if (status && ['APROVADA', 'REJEITADA'].includes(status)) {
      if (!['POLITICO', 'ASSESSOR'].includes(session.user.userType) && !session.user.isMaster) {
        return NextResponse.json({ error: 'Apenas políticos e assessores podem aprovar/rejeitar despesas' }, { status: 403 })
      }
    }

    const updateData: any = {
      updatedAt: new Date()
    }

    if (title !== undefined) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (category !== undefined) updateData.category = category
    if (amount !== undefined) updateData.amount = parseFloat(amount)
    if (expenseDate !== undefined) updateData.expenseDate = new Date(expenseDate)
    if (paymentMethod !== undefined) updateData.paymentMethod = paymentMethod
    if (receipt !== undefined) updateData.receipt = receipt

    if (status !== undefined) {
      updateData.status = status
      if (['APROVADA', 'REJEITADA'].includes(status)) {
        updateData.approvedBy = session.user.id
        updateData.approvedAt = new Date()
      }
    }

    const updatedExpense = await prisma.expense.update({
      where: { id: params.id },
      data: updateData,
      include: {
        user: {
          select: {
            fullName: true,
            userType: true
          }
        }
      }
    })

    return NextResponse.json(updatedExpense)
  } catch (error) {
    console.error('Erro ao atualizar despesa:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// DELETE /api/expenses/[id] - Deletar despesa
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const expense = await prisma.expense.findUnique({
      where: { id: params.id }
    })

    if (!expense) {
      return NextResponse.json({ error: 'Despesa não encontrada' }, { status: 404 })
    }

    // Verificar se o usuário pode deletar a despesa
    const canDelete = session.user.isMaster ||
      expense.userId === session.user.id ||
      (['POLITICO', 'ASSESSOR'].includes(session.user.userType) && expense.platformId === session.user.platformId)

    if (!canDelete) {
      return NextResponse.json({ error: 'Sem permissão para deletar esta despesa' }, { status: 403 })
    }

    // Não permite deletar despesas já aprovadas
    if (expense.status === 'APROVADA') {
      return NextResponse.json({ error: 'Não é possível deletar despesas aprovadas' }, { status: 400 })
    }

    await prisma.expense.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Despesa deletada com sucesso' })
  } catch (error) {
    console.error('Erro ao deletar despesa:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

