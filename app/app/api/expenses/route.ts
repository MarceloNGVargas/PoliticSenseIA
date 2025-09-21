

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

// GET /api/expenses - Listar despesas
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const category = searchParams.get('category')
    const userId = searchParams.get('userId')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const minAmount = searchParams.get('minAmount')
    const maxAmount = searchParams.get('maxAmount')

    // Usuários master veem todas as despesas, outros apenas da sua plataforma
    let whereClause: any = session.user.isMaster ? {} : (session.user.platformId ? { platformId: session.user.platformId } : {})

    // Filtros adicionais
    if (status) whereClause.status = status
    if (category) whereClause.category = category
    if (userId) whereClause.userId = userId

    if (dateFrom || dateTo) {
      whereClause.expenseDate = {}
      if (dateFrom) whereClause.expenseDate.gte = new Date(dateFrom)
      if (dateTo) whereClause.expenseDate.lte = new Date(dateTo)
    }

    if (minAmount || maxAmount) {
      whereClause.amount = {}
      if (minAmount) whereClause.amount.gte = parseFloat(minAmount)
      if (maxAmount) whereClause.amount.lte = parseFloat(maxAmount)
    }

    // Colaboradores só veem suas próprias despesas
    if (session.user.userType === 'COLABORADOR') {
      whereClause.userId = session.user.id
    }

    const expenses = await prisma.expense.findMany({
      where: whereClause,
      include: {
        platform: {
          select: {
            name: true,
            primaryColor: true
          }
        },
        user: {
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
        colaborador: {
          include: {
            user: {
              select: {
                fullName: true
              }
            }
          }
        },

      },
      orderBy: {
        expenseDate: 'desc'
      }
    })

    return NextResponse.json(expenses)
  } catch (error) {
    console.error('Erro ao buscar despesas:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// POST /api/expenses - Criar nova despesa
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const {
      title,
      description,
      category,
      amount,
      expenseDate,
      paymentMethod,
      receipt,
      politicoId,
      colaboradorId
    } = await request.json()

    // Validações
    if (!title || !amount || !expenseDate || !category) {
      return NextResponse.json({ error: 'Título, valor, data e categoria são obrigatórios' }, { status: 400 })
    }

    if (amount <= 0) {
      return NextResponse.json({ error: 'Valor deve ser maior que zero' }, { status: 400 })
    }

    const expense = await prisma.expense.create({
      data: {
        platformId: session.user.platformId!,
        userId: session.user.id,
        politicoId: politicoId || null,
        colaboradorId: colaboradorId || null,
        title,
        description: description || null,
        category,
        amount: parseFloat(amount),
        expenseDate: new Date(expenseDate),
        paymentMethod: paymentMethod || null,
        receipt: receipt || null,
        status: 'PENDENTE'
      },
      include: {
        user: {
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
        }
      }
    })

    return NextResponse.json(expense, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar despesa:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

