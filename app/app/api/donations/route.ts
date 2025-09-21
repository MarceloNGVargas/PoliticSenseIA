

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

// GET /api/donations - Listar doações
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const donationType = searchParams.get('donationType')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const minAmount = searchParams.get('minAmount')
    const maxAmount = searchParams.get('maxAmount')
    const donorName = searchParams.get('donorName')

    // Usuários master veem todas as doações, outros apenas da sua plataforma
    let whereClause: any = session.user.isMaster ? {} : (session.user.platformId ? { platformId: session.user.platformId } : {})

    // Filtros adicionais
    if (status) whereClause.status = status
    if (donationType) whereClause.donationType = donationType
    if (donorName) {
      whereClause.donorName = {
        contains: donorName,
        mode: 'insensitive'
      }
    }

    if (dateFrom || dateTo) {
      whereClause.donationDate = {}
      if (dateFrom) whereClause.donationDate.gte = new Date(dateFrom)
      if (dateTo) whereClause.donationDate.lte = new Date(dateTo)
    }

    if (minAmount || maxAmount) {
      whereClause.amount = {}
      if (minAmount) whereClause.amount.gte = parseFloat(minAmount)
      if (maxAmount) whereClause.amount.lte = parseFloat(maxAmount)
    }

    // Colaboradores não têm acesso às doações por questões de privacidade
    if (session.user.userType === 'COLABORADOR') {
      return NextResponse.json({ error: 'Colaboradores não têm acesso às informações de doações' }, { status: 403 })
    }

    const donations = await prisma.donation.findMany({
      where: whereClause,
      include: {
        platform: {
          select: {
            name: true,
            primaryColor: true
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
        user: {
          select: {
            fullName: true,
            userType: true
          }
        }
      },
      orderBy: {
        donationDate: 'desc'
      }
    })

    return NextResponse.json(donations)
  } catch (error) {
    console.error('Erro ao buscar doações:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// POST /api/donations - Registrar nova doação
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Apenas políticos, assessores e avaliadores podem registrar doações
    if (!['POLITICO', 'ASSESSOR', 'AVALIADOR'].includes(session.user.userType)) {
      return NextResponse.json({ error: 'Sem permissão para registrar doações' }, { status: 403 })
    }

    const {
      donorName,
      donorDocument,
      donorEmail,
      donorPhone,
      amount,
      donationDate,
      donationType,
      description,
      receipt,
      isAnonymous,
      politicoId,
      notes,
      campaign
    } = await request.json()

    // Validações
    if (!donorName || !amount || !donationDate || !donationType) {
      return NextResponse.json({ error: 'Nome do doador, valor, data e tipo são obrigatórios' }, { status: 400 })
    }

    if (amount <= 0) {
      return NextResponse.json({ error: 'Valor deve ser maior que zero' }, { status: 400 })
    }

    // Verificar limites legais de doação (exemplo brasileiro)
    const donationAmount = parseFloat(amount)
    if (donationType === 'PESSOA_FISICA' && donationAmount > 1064.10) { // 10% do salário mínimo
      return NextResponse.json({ 
        error: 'Doações de pessoa física não podem exceder R$ 1.064,10 por eleição' 
      }, { status: 400 })
    }

    const donation = await prisma.donation.create({
      data: {
        platformId: session.user.platformId!,
        userId: session.user.id,
        politicoId: politicoId || null,
        donorName: isAnonymous ? 'Doador Anônimo' : donorName,
        donorDocument: isAnonymous ? null : donorDocument,
        donorEmail: isAnonymous ? null : donorEmail,
        donorPhone: isAnonymous ? null : donorPhone,
        amount: donationAmount,
        donationDate: new Date(donationDate),
        donationType,
        description: description || null,
        receipt: receipt || null,
        isAnonymous: isAnonymous || false,
        notes: notes || null,
        campaign: campaign || null,
        status: 'CONFIRMADA'
      },
      include: {
        politico: {
          include: {
            user: {
              select: {
                fullName: true
              }
            }
          }
        },
        user: {
          select: {
            fullName: true,
            userType: true
          }
        }
      }
    })

    return NextResponse.json(donation, { status: 201 })
  } catch (error) {
    console.error('Erro ao registrar doação:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

