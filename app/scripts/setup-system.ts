

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function setupSystem() {
  try {
    console.log('🚀 Configurando sistema PoliticSenseIA...')

    // 1. Criar usuários master
    console.log('🔐 Criando usuários master...')
    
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
        platformId: null
      }
    })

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
        platformId: null
      }
    })

    // 2. Criar estados básicos
    console.log('🗺️ Criando estados...')
    
    const stateSP = await prisma.state.upsert({
      where: { id: '35' },
      update: {},
      create: {
        id: '35',
        name: 'São Paulo',
        abbreviation: 'SP',
        region: 'Sudeste'
      }
    })

    const stateRJ = await prisma.state.upsert({
      where: { id: '33' },
      update: {},
      create: {
        id: '33',
        name: 'Rio de Janeiro',
        abbreviation: 'RJ',
        region: 'Sudeste'
      }
    })

    // 3. Criar cidades básicas
    console.log('🏙️ Criando cidades...')
    
    const citySP = await prisma.city.upsert({
      where: { id: '3550308' },
      update: {},
      create: {
        id: '3550308',
        name: 'São Paulo',
        stateId: '35',
        population: 12300000,
        area: 1521.11,
        incomePerCapita: 3200.50
      }
    })

    const cityRJ = await prisma.city.upsert({
      where: { id: '3304557' },
      update: {},
      create: {
        id: '3304557',
        name: 'Rio de Janeiro',
        stateId: '33',
        population: 6750000,
        area: 1200.27,
        incomePerCapita: 2950.75
      }
    })

    // 4. Criar plataforma de exemplo
    console.log('🏗️ Criando plataforma de exemplo...')
    
    const platform = await prisma.platform.create({
      data: {
        name: 'João Silva - Vereador',
        slug: 'joao-silva-vereador',
        description: 'Plataforma política de João Silva, candidato a vereador de São Paulo',
        primaryColor: '#1e40af',
        subscriptionPlan: 'BASIC',
        maxUsers: 20,
        isActive: true
      }
    })

    // 5. Criar político de exemplo
    console.log('👤 Criando político de exemplo...')
    
    const politicoPassword = await bcrypt.hash('politico123', 12)
    const politicoUser = await prisma.user.create({
      data: {
        email: 'joao.silva@politicsense.ia',
        password: politicoPassword,
        fullName: 'João Silva',
        userType: 'POLITICO',
        approvalStatus: 'APROVADO',
        isActive: true,
        platformId: platform.id
      }
    })

    const politico = await prisma.politico.create({
      data: {
        userId: politicoUser.id,
        platformId: platform.id,
        registrationNumber: `POL-${platform.id.slice(-8).toUpperCase()}`,
        party: 'PSDB',
        position: 'Vereador',
        stateId: '35',
        cityId: '3550308',
        biography: 'João Silva é empresário e candidato a vereador com foco em educação e saúde.'
      }
    })

    console.log('✅ Sistema configurado com sucesso!')
    console.log('')
    console.log('🔐 Credenciais Master:')
    console.log(`📧 Master 1: ${master1.email} | Senha: master142536`)
    console.log(`📧 Master 2: ${master2.email} | Senha: master311133`)
    console.log('')
    console.log('👤 Político de Exemplo:')
    console.log(`📧 Email: ${politicoUser.email} | Senha: politico123`)
    console.log(`🏛️ Plataforma: ${platform.name} (/${platform.slug})`)
    console.log('')
    console.log('🔔 Email de notificação: marcelongvargas@gmail.com')
    console.log('')
    console.log('🚀 Sistema pronto para uso!')

  } catch (error) {
    console.error('❌ Erro ao configurar sistema:', error)
  } finally {
    await prisma.$disconnect()
  }
}

setupSystem()

