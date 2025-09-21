

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

// GET /api/collaborators - Listar colaboradores
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Usuários master veem todos os colaboradores, outros veem apenas da sua plataforma
    const whereClause = session.user.isMaster ? {} : (session.user.platformId ? { platformId: session.user.platformId } : {})

    const collaborators = await prisma.colaborador.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            isActive: true,
            createdAt: true,
            lastLoginAt: true
          }
        },
        platform: {
          select: {
            id: true,
            name: true,
            slug: true,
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
        state: true,
        city: true,
        _count: {
          select: {
            activities: true,
            expenses: true
          }
        }
      },
      orderBy: {
        user: {
          fullName: 'asc'
        }
      }
    })

    return NextResponse.json(collaborators)
  } catch (error) {
    console.error('Erro ao buscar colaboradores:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// POST /api/collaborators - Solicitar cadastro de colaborador (requer aprovação)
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
      registrationNumber,
      politicoId,
      role,
      salary,
      stateId,
      cityId,
      requestReason
    } = await request.json()

    // Verificar se email já existe
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 400 })
    }

    // Verificar se número de registro já existe
    const existingCollaborator = await prisma.colaborador.findUnique({
      where: { registrationNumber }
    })

    if (existingCollaborator) {
      return NextResponse.json({ error: 'Número de registro já cadastrado' }, { status: 400 })
    }

    // Verificar se o político pertence à mesma plataforma do usuário
    if (!session.user.isMaster && session.user.platformId) {
      const politico = await prisma.politico.findUnique({
        where: { id: politicoId }
      })

      if (!politico || politico.platformId !== session.user.platformId) {
        return NextResponse.json({ error: 'Político não encontrado ou não pertence à sua plataforma' }, { status: 403 })
      }
    }

    // Criptografar senha
    const hashedPassword = await bcrypt.hash(password, 12)

    // Criar solicitação de aprovação
    const approvalRequest = await prisma.userApprovalRequest.create({
      data: {
        requesterId: session.user.id,
        platformId: session.user.platformId,
        userType: 'COLABORADOR',
        requestData: JSON.stringify({
          fullName,
          email,
          password: hashedPassword,
          registrationNumber,
          politicoId,
          role,
          salary: salary ? parseFloat(salary) : null,
          stateId,
          cityId
        }),
        requestReason: requestReason || 'Solicitação de cadastro de colaborador'
      }
    })

    return NextResponse.json({ 
      message: 'Solicitação de cadastro enviada para aprovação',
      requestId: approvalRequest.id
    }, { status: 201 })
  } catch (error) {
    console.error('Erro ao solicitar cadastro de colaborador:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

