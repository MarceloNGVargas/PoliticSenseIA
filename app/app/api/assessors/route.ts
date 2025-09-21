

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

// GET /api/assessors - Listar assessores
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Usuários master veem todos os assessores, outros veem apenas da sua plataforma
    const whereClause = session.user.isMaster ? {} : (session.user.platformId ? { platformId: session.user.platformId } : {})

    const assessors = await prisma.assessor.findMany({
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
        city: true
      },
      orderBy: {
        user: {
          fullName: 'asc'
        }
      }
    })

    return NextResponse.json(assessors)
  } catch (error) {
    console.error('Erro ao buscar assessores:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// POST /api/assessors - Criar novo assessor (direto por POLÍTICO)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Apenas POLITICO pode criar assessores diretamente (sem aprovação)
    if (session.user.userType !== 'POLITICO') {
      return NextResponse.json({ error: 'Apenas políticos podem cadastrar assessores' }, { status: 403 })
    }

    const {
      fullName,
      email,
      password,
      registrationNumber,
      politicoId,
      position,
      department,
      salary,
      stateId,
      cityId
    } = await request.json()

    // Verificar se o político pertence à mesma plataforma do usuário
    if (!session.user.isMaster) {
      const politico = await prisma.politico.findUnique({
        where: { id: politicoId }
      })

      if (!politico || politico.platformId !== session.user.platformId) {
        return NextResponse.json({ error: 'Político não encontrado ou não pertence à sua plataforma' }, { status: 403 })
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
    const existingAssessor = await prisma.assessor.findUnique({
      where: { registrationNumber }
    })

    if (existingAssessor) {
      return NextResponse.json({ error: 'Número de registro já cadastrado' }, { status: 400 })
    }

    // Criptografar senha
    const hashedPassword = await bcrypt.hash(password, 12)

    // Criar usuário e assessor em uma transação
    const result = await prisma.$transaction(async (tx: any) => {
      // Criar usuário
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          fullName,
          userType: 'ASSESSOR',
          approvalStatus: 'APROVADO', // Aprovado diretamente pelo político
          platformId: session.user.platformId,
          isActive: true
        }
      })

      // Criar assessor
      const assessor = await tx.assessor.create({
        data: {
          userId: user.id,
          platformId: session.user.platformId!,
          registrationNumber,
          politicoId,
          position,
          department,
          salary: salary ? parseFloat(salary) : null,
          stateId,
          cityId: cityId || null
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
          city: true
        }
      })

      return assessor
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar assessor:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

