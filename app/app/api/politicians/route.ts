

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

// GET /api/politicians - Listar políticos
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Usuários master veem todos os políticos, outros veem apenas da sua plataforma
    const whereClause = session.user.isMaster ? {} : (session.user.platformId ? { platformId: session.user.platformId } : {})

    const politicians = await prisma.politico.findMany({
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
        state: true,
        city: true,
        _count: {
          select: {
            collaborators: true,
            assessors: true,
            meetings: true,
            expenses: true,
            donations: true
          }
        }
      },
      orderBy: {
        user: {
          fullName: 'asc'
        }
      }
    })

    return NextResponse.json(politicians)
  } catch (error) {
    console.error('Erro ao buscar políticos:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// POST /api/politicians - Criar novo político
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Apenas usuários master podem criar novos políticos
    if (!session.user.isMaster) {
      return NextResponse.json({ error: 'Apenas usuários master podem criar políticos' }, { status: 403 })
    }

    const {
      fullName,
      email,
      password,
      registrationNumber,
      position,
      party,
      stateId,
      cityId,
      platformId,
      biography
    } = await request.json()

    // Verificar se a plataforma existe
    if (platformId) {
      const platform = await prisma.platform.findUnique({
        where: { id: platformId }
      })

      if (!platform) {
        return NextResponse.json({ error: 'Plataforma não encontrada' }, { status: 404 })
      }
    }

    // Verificar se email já existe
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 400 })
    }

    // Verificar se número de registro já existe
    const existingPolitician = await prisma.politico.findUnique({
      where: { registrationNumber }
    })

    if (existingPolitician) {
      return NextResponse.json({ error: 'Número de registro já cadastrado' }, { status: 400 })
    }

    // Criptografar senha
    const hashedPassword = await bcrypt.hash(password, 12)

    // Criar usuário e político em uma transação
    const result = await prisma.$transaction(async (tx: any) => {
      // Criar usuário
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          fullName,
          userType: 'POLITICO',
          approvalStatus: 'APROVADO',
          platformId: platformId || null,
          isActive: true
        }
      })

      // Criar político
      const politician = await tx.politico.create({
        data: {
          userId: user.id,
          platformId: platformId || null,
          registrationNumber,
          position,
          party,
          stateId,
          cityId: cityId || null,
          biography: biography || null
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              fullName: true,
              isActive: true,
              createdAt: true
            }
          },
          platform: {
            select: {
              name: true,
              slug: true
            }
          },
          state: true,
          city: true
        }
      })

      return politician
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar político:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

