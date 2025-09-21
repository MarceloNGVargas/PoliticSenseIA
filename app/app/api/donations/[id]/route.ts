

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

// GET /api/donations/[id] - Buscar doação específica
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Colaboradores não têm acesso às doações
    if (session.user.userType === 'COLABORADOR') {
      return NextResponse.json({ error: 'Colaboradores não têm acesso às informações de doações' }, { status: 403 })
    }

    const donation = await prisma.donation.findUnique({
      where: { id: params.id },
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
            userType: true,
            email: true
          }
        }
      }
    })

    if (!donation) {
      return NextResponse.json({ error: 'Doação não encontrada' }, { status: 404 })
    }

    // Verificar se o usuário tem acesso à doação
    const hasAccess = session.user.isMaster ||
      donation.platformId === session.user.platformId

    if (!hasAccess) {
      return NextResponse.json({ error: 'Sem acesso a esta doação' }, { status: 403 })
    }

    return NextResponse.json(donation)
  } catch (error) {
    console.error('Erro ao buscar doação:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// PUT /api/donations/[id] - Atualizar doação
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Apenas políticos, assessores e avaliadores podem editar doações
    if (!['POLITICO', 'ASSESSOR', 'AVALIADOR'].includes(session.user.userType) && !session.user.isMaster) {
      return NextResponse.json({ error: 'Sem permissão para editar doações' }, { status: 403 })
    }

    const donation = await prisma.donation.findUnique({
      where: { id: params.id }
    })

    if (!donation) {
      return NextResponse.json({ error: 'Doação não encontrada' }, { status: 404 })
    }

    // Verificar se o usuário pode editar a doação
    const canEdit = session.user.isMaster ||
      (donation.platformId === session.user.platformId && ['POLITICO', 'ASSESSOR', 'AVALIADOR'].includes(session.user.userType))

    if (!canEdit) {
      return NextResponse.json({ error: 'Sem permissão para editar esta doação' }, { status: 403 })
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
      status,
      notes,
      campaign
    } = await request.json()

    const updateData: any = {
      updatedAt: new Date()
    }

    if (donorName !== undefined) updateData.donorName = isAnonymous ? 'Doador Anônimo' : donorName
    if (donorDocument !== undefined) updateData.donorDocument = isAnonymous ? null : donorDocument
    if (donorEmail !== undefined) updateData.donorEmail = isAnonymous ? null : donorEmail
    if (donorPhone !== undefined) updateData.donorPhone = isAnonymous ? null : donorPhone
    if (amount !== undefined) updateData.amount = parseFloat(amount)
    if (donationDate !== undefined) updateData.donationDate = new Date(donationDate)
    if (donationType !== undefined) updateData.donationType = donationType
    if (description !== undefined) updateData.description = description
    if (receipt !== undefined) updateData.receipt = receipt
    if (isAnonymous !== undefined) updateData.isAnonymous = isAnonymous
    if (status !== undefined) updateData.status = status
    if (notes !== undefined) updateData.notes = notes
    if (campaign !== undefined) updateData.campaign = campaign

    const updatedDonation = await prisma.donation.update({
      where: { id: params.id },
      data: updateData,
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

    return NextResponse.json(updatedDonation)
  } catch (error) {
    console.error('Erro ao atualizar doação:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// DELETE /api/donations/[id] - Deletar doação
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Apenas políticos e assessores podem deletar doações
    if (!['POLITICO', 'ASSESSOR'].includes(session.user.userType) && !session.user.isMaster) {
      return NextResponse.json({ error: 'Apenas políticos e assessores podem deletar doações' }, { status: 403 })
    }

    const donation = await prisma.donation.findUnique({
      where: { id: params.id }
    })

    if (!donation) {
      return NextResponse.json({ error: 'Doação não encontrada' }, { status: 404 })
    }

    // Verificar se o usuário pode deletar a doação
    const canDelete = session.user.isMaster ||
      (donation.platformId === session.user.platformId && ['POLITICO', 'ASSESSOR'].includes(session.user.userType))

    if (!canDelete) {
      return NextResponse.json({ error: 'Sem permissão para deletar esta doação' }, { status: 403 })
    }

    await prisma.donation.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Doação deletada com sucesso' })
  } catch (error) {
    console.error('Erro ao deletar doação:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

