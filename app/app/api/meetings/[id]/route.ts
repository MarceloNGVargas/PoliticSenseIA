

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

// GET /api/meetings/[id] - Buscar reunião específica
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const meeting = await prisma.meeting.findUnique({
      where: { id: params.id },
      include: {
        organizer: {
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
        city: {
          include: {
            state: true
          }
        },

      }
    })

    if (!meeting) {
      return NextResponse.json({ error: 'Reunião não encontrada' }, { status: 404 })
    }

    // Verificar se o usuário tem acesso à reunião
    const hasAccess = session.user.isMaster ||
      meeting.platformId === session.user.platformId ||
      meeting.organizerId === session.user.id ||
      meeting.isPublic

    if (!hasAccess) {
      return NextResponse.json({ error: 'Sem acesso a esta reunião' }, { status: 403 })
    }

    return NextResponse.json(meeting)
  } catch (error) {
    console.error('Erro ao buscar reunião:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// PUT /api/meetings/[id] - Atualizar reunião
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const meeting = await prisma.meeting.findUnique({
      where: { id: params.id }
    })

    if (!meeting) {
      return NextResponse.json({ error: 'Reunião não encontrada' }, { status: 404 })
    }

    // Verificar se o usuário pode editar a reunião
    const canEdit = session.user.isMaster ||
      meeting.organizerId === session.user.id ||
      (['POLITICO', 'ASSESSOR'].includes(session.user.userType) && meeting.platformId === session.user.platformId)

    if (!canEdit) {
      return NextResponse.json({ error: 'Sem permissão para editar esta reunião' }, { status: 403 })
    }

    const {
      title,
      description,
      type,
      meetingDate,
      duration,
      maxParticipants,
      isPublic,
      address,
      agenda,
      status,
      minutes
    } = await request.json()

    const updatedMeeting = await prisma.meeting.update({
      where: { id: params.id },
      data: {
        title: title || meeting.title,
        description: description !== undefined ? description : meeting.description,
        type: type || meeting.type,
        meetingDate: meetingDate ? new Date(meetingDate) : meeting.meetingDate,
        duration: duration !== undefined ? duration : meeting.duration,
        maxParticipants: maxParticipants !== undefined ? maxParticipants : meeting.maxParticipants,
        isPublic: isPublic !== undefined ? isPublic : meeting.isPublic,
        address: address !== undefined ? address : meeting.address,
        agenda: agenda !== undefined ? agenda : meeting.agenda,
        status: status || meeting.status,
        minutes: minutes !== undefined ? minutes : meeting.minutes,
        updatedAt: new Date()
      },
      include: {
        organizer: {
          select: {
            fullName: true,
            userType: true
          }
        },
        city: {
          include: {
            state: true
          }
        }
      }
    })

    return NextResponse.json(updatedMeeting)
  } catch (error) {
    console.error('Erro ao atualizar reunião:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// DELETE /api/meetings/[id] - Deletar reunião
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const meeting = await prisma.meeting.findUnique({
      where: { id: params.id }
    })

    if (!meeting) {
      return NextResponse.json({ error: 'Reunião não encontrada' }, { status: 404 })
    }

    // Verificar se o usuário pode deletar a reunião
    const canDelete = session.user.isMaster ||
      meeting.organizerId === session.user.id ||
      (['POLITICO', 'ASSESSOR'].includes(session.user.userType) && meeting.platformId === session.user.platformId)

    if (!canDelete) {
      return NextResponse.json({ error: 'Sem permissão para deletar esta reunião' }, { status: 403 })
    }

    await prisma.meeting.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Reunião deletada com sucesso' })
  } catch (error) {
    console.error('Erro ao deletar reunião:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

