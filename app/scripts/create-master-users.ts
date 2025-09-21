

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function createMasterUsers() {
  try {
    console.log('🔐 Criando usuários master...')

    // Criar primeiro usuário master
    const hashedPassword1 = await bcrypt.hash('master142536', 12)
    const master1 = await prisma.user.upsert({
      where: { email: 'master1@politicsenseia.online' },
      update: {},
      create: {
        email: 'master1@politicsenseia.online',
        password: hashedPassword1,
        fullName: 'Master Admin 1',
        userType: 'POLITICO',
        isMaster: true,
        approvalStatus: 'APROVADO',
        isActive: true,
        platformId: null // Usuários master não pertencem a nenhuma plataforma específica
      }
    })

    // Criar segundo usuário master
    const hashedPassword2 = await bcrypt.hash('master311133', 12)
    const master2 = await prisma.user.upsert({
      where: { email: 'master2@politicsense.online' },
      update: {},
      create: {
        email: 'master2@politicsense.online',
        password: hashedPassword2,
        fullName: 'Master Admin 2',
        userType: 'POLITICO',
        isMaster: true,
        approvalStatus: 'APROVADO',
        isActive: true,
        platformId: null // Usuários master não pertencem a nenhuma plataforma específica
      }
    })

    console.log('✅ Usuários master criados com sucesso!')
    console.log('📧 Master 1:', master1.email, '| Senha: master142536')
    console.log('📧 Master 2:', master2.email, '| Senha: master311133')
    console.log('')
    console.log('🔔 Email de notificação configurado para: marcelongvargas@gmail.com')
    console.log('')
    console.log('ℹ️  Os usuários master podem aprovar cadastros de assessores e outros usuários.')
  } catch (error) {
    console.error('❌ Erro ao criar usuários master:', error)
  } finally {
    await prisma.$disconnect()
  }
}

createMasterUsers()

