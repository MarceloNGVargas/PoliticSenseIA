
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function seedUsers() {
  console.log('👤 Criando usuários de teste...')

  const hashedPassword = await bcrypt.hash('johndoe123', 12)

  // Usuário administrador/político
  const adminUser = await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: {},
    create: {
      email: 'john@doe.com',
      password: hashedPassword,
      fullName: 'John Doe Admin',
      userType: 'POLITICO',
      isActive: true
    }
  })

  // Criar ou obter plataforma padrão
  const defaultPlatform = await prisma.platform.upsert({
    where: { slug: 'sistema-demo' },
    update: {},
    create: {
      name: 'Sistema Demo',
      slug: 'sistema-demo',
      description: 'Plataforma de demonstração',
      primaryColor: '#007bff',
      isActive: true
    }
  })

  // Criar perfil político para o admin (sem referências a cidade/estado)
  await prisma.politico.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: {
      userId: adminUser.id,
      platformId: defaultPlatform.id,
      registrationNumber: 'POL001',
      position: 'Deputado Estadual',
      party: 'PARTIDO'
    }
  })

  // Usuário colaborador
  const collaboratorUser = await prisma.user.upsert({
    where: { email: 'colaborador@teste.com' },
    update: {},
    create: {
      email: 'colaborador@teste.com',
      password: hashedPassword,
      fullName: 'Maria Silva Colaboradora',
      userType: 'COLABORADOR',
      isActive: true
    }
  })

  // Buscar o político criado para associar o colaborador
  const politico = await prisma.politico.findFirst()
  
  if (politico) {
    // Criar perfil colaborador (sem referências a cidade/estado)
    await prisma.colaborador.upsert({
      where: { userId: collaboratorUser.id },
      update: {},
      create: {
        userId: collaboratorUser.id,
        platformId: defaultPlatform.id,
        registrationNumber: 'COL001',
        politicoId: politico.id,
        role: 'Coordenador de Atividades',
        salary: 5000.00
      }
    })
  }

  // Usuário avaliador
  await prisma.user.upsert({
    where: { email: 'avaliador@teste.com' },
    update: {},
    create: {
      email: 'avaliador@teste.com',
      password: hashedPassword,
      fullName: 'Pedro Santos Avaliador',
      userType: 'AVALIADOR',
      isActive: true
    }
  })

  console.log('✅ Usuários de teste criados!')
}

async function seedSampleData() {
  console.log('📊 Criando dados de exemplo...')

  const users = await prisma.user.findMany()

  // Buscar plataforma padrão
  const defaultPlatform = await prisma.platform.findFirst()
  if (!defaultPlatform) return

  // Criar algumas atividades de exemplo (sem referências a cidades)
  for (let i = 0; i < 10; i++) {
    const randomUser = users[Math.floor(Math.random() * users.length)]
    
    await prisma.activity.create({
      data: {
        platformId: defaultPlatform.id,
        title: `Atividade de Teste ${i + 1}`,
        description: `Descrição detalhada da atividade ${i + 1}`,
        type: ['REUNIAO', 'EVENTO', 'CAMPANHA', 'VISITA'][Math.floor(Math.random() * 4)] as any,
        status: ['PLANEJADA', 'EM_ANDAMENTO', 'CONCLUIDA'][Math.floor(Math.random() * 3)] as any,
        userId: randomUser.id,
        startDate: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000)
      }
    })
  }

  // Criar algumas despesas de exemplo
  for (let i = 0; i < 15; i++) {
    const randomUser = users[Math.floor(Math.random() * users.length)]
    
    await prisma.expense.create({
      data: {
        platformId: defaultPlatform.id,
        title: `Despesa de teste ${i + 1}`,
        description: `Descrição da despesa de teste ${i + 1}`,
        amount: Math.random() * 1000 + 50,
        category: ['TRANSPORTE', 'ALIMENTACAO', 'HOSPEDAGEM', 'MATERIAL'][Math.floor(Math.random() * 4)] as any,
        userId: randomUser.id,
        status: ['PENDENTE', 'APROVADA', 'REJEITADA'][Math.floor(Math.random() * 3)] as any,
        expenseDate: new Date()
      }
    })
  }

  // Criar algumas reuniões (sem referências a cidades)
  for (let i = 0; i < 8; i++) {
    const randomUser = users[Math.floor(Math.random() * users.length)]
    
    await prisma.meeting.create({
      data: {
        platformId: defaultPlatform.id,
        title: `Reunião ${i + 1}`,
        description: `Descrição da reunião ${i + 1}`,
        type: ['LIDERANCAS', 'EQUIPE', 'PUBLICA'][Math.floor(Math.random() * 3)] as any,
        organizerId: randomUser.id,
        address: `Local da Reunião ${i + 1}`,
        meetingDate: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000),
        duration: Math.floor(Math.random() * 180) + 60,
        status: ['AGENDADA', 'CONFIRMADA', 'REALIZADA'][Math.floor(Math.random() * 3)] as any
      }
    })
  }

  console.log('✅ Dados de exemplo criados!')
}

async function main() {
  console.log('🚀 Iniciando seed do PoliticSenseIA...')
  
  try {
    await seedUsers()
    await seedSampleData()
    
    console.log('🎉 Seed concluído com sucesso!')
  } catch (error) {
    console.error('❌ Erro durante o seed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
