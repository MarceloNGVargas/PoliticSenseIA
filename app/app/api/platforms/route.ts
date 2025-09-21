

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

// GET /api/platforms - Listar plataformas (apenas masters)
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !session.user.isMaster) {
      return NextResponse.json({ error: 'Acesso negado. Apenas usuários master.' }, { status: 403 })
    }

    const platforms = await prisma.platform.findMany({
      include: {
        _count: {
          select: {
            users: true,
            politicians: true,
            collaborators: true,
            assessors: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(platforms)
  } catch (error) {
    console.error('Erro ao buscar plataformas:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// POST /api/platforms - Criar nova plataforma
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !session.user.isMaster) {
      return NextResponse.json({ error: 'Acesso negado. Apenas usuários master.' }, { status: 403 })
    }

    const {
      name,
      slug,
      description,
      primaryColor = '#1e40af',
      subscriptionPlan = 'BASIC',
      maxUsers = 10,
      // Dados do político principal
      politicoName,
      politicoEmail,
      politicoPassword,
      party,
      position,
      stateId,
      cityId,
      biography
    } = await request.json()

    // Verificar se o slug já existe
    const existingPlatform = await prisma.platform.findUnique({
      where: { slug }
    })

    if (existingPlatform) {
      return NextResponse.json({ error: 'Este slug já está em uso' }, { status: 400 })
    }

    // Verificar se o email do político já existe
    const existingUser = await prisma.user.findUnique({
      where: { email: politicoEmail }
    })

    if (existingUser) {
      return NextResponse.json({ error: 'Email do político já está em uso' }, { status: 400 })
    }

    // Criar plataforma e usuário político em uma transação
    const result = await prisma.$transaction(async (tx: any) => {
      // Criar plataforma
      const platform = await tx.platform.create({
        data: {
          name,
          slug,
          description,
          primaryColor,
          subscriptionPlan,
          maxUsers,
          isActive: true
        }
      })

      // Criar usuário político
      const hashedPassword = await bcrypt.hash(politicoPassword, 12)
      const user = await tx.user.create({
        data: {
          email: politicoEmail,
          password: hashedPassword,
          fullName: politicoName,
          userType: 'POLITICO',
          approvalStatus: 'APROVADO',
          platformId: platform.id,
          isActive: true
        }
      })

      // Criar perfil político
      const politico = await tx.politico.create({
        data: {
          userId: user.id,
          platformId: platform.id,
          registrationNumber: `POL-${platform.id.slice(-8).toUpperCase()}`,
          party,
          position,
          stateId,
          cityId,
          biography
        }
      })

      return { platform, user, politico }
    })

    return NextResponse.json({
      message: 'Plataforma criada com sucesso!',
      platform: result.platform,
      politico: {
        name: politicoName,
        email: politicoEmail
      }
    }, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar plataforma:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

