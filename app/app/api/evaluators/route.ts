

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

// GET /api/evaluators - Listar avaliadores
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Usuários master veem todos os avaliadores, outros veem apenas da sua plataforma
    const whereClause = session.user.isMaster ? 
      { userType: 'AVALIADOR' as const } : 
      (session.user.platformId ? { userType: 'AVALIADOR' as const, platformId: session.user.platformId } : { userType: 'AVALIADOR' as const })

    const evaluators = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        email: true,
        fullName: true,
        isActive: true,
        createdAt: true,
        lastLoginAt: true,
        platform: {
          select: {
            id: true,
            name: true,
            slug: true,
            primaryColor: true
          }
        }
      },
      orderBy: {
        fullName: 'asc'
      }
    })

    return NextResponse.json(evaluators)
  } catch (error) {
    console.error('Erro ao buscar avaliadores:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// POST /api/evaluators - Solicitar cadastro de avaliador (requer aprovação)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const {
      fullName,
      email,
      password,
      requestReason
    } = await request.json()

    // Verificar se email já existe
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 400 })
    }

    // Criptografar senha
    const hashedPassword = await bcrypt.hash(password, 12)

    // Criar solicitação de aprovação
    const approvalRequest = await prisma.userApprovalRequest.create({
      data: {
        requesterId: session.user.id,
        platformId: session.user.platformId,
        userType: 'AVALIADOR',
        requestData: JSON.stringify({
          fullName,
          email,
          password: hashedPassword
        }),
        requestReason: requestReason || 'Solicitação de cadastro de avaliador'
      }
    })

    return NextResponse.json({ 
      message: 'Solicitação de cadastro enviada para aprovação',
      requestId: approvalRequest.id
    }, { status: 201 })
  } catch (error) {
    console.error('Erro ao solicitar cadastro de avaliador:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

