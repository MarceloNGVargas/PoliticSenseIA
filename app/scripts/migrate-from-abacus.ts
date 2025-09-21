import { PrismaClient, UserType } from '@prisma/client'
import bcrypt from 'bcryptjs'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient()

interface AbacusUser {
  id: string
  email: string
  name: string
  password?: string
  role: string
  active: boolean
  created_at: string
  phone?: string
  cpf?: string
}

interface AbacusActivity {
  id: string
  title: string
  description: string
  date: string
  location: string
  user_id: string
  participants?: number
  type?: string
}

interface AbacusExpense {
  id: string
  description: string
  amount: number
  date: string
  user_id: string
  category?: string
}

export async function migrateFromAbacus() {
  console.log('🚀 Iniciando migração do Abacus para PoliticSenseIA...')
  
  try {
    // Verificar se existem arquivos de dados
    const dataDir = path.join(process.cwd(), 'migration-data')
    if (!fs.existsSync(dataDir)) {
      console.log('📁 Criando diretório migration-data...')
      fs.mkdirSync(dataDir, { recursive: true })
      
      // Criar arquivos de exemplo
      await createExampleFiles(dataDir)
      
      console.log('📋 Arquivos de exemplo criados em migration-data/')
      console.log('📝 Edite os arquivos com seus dados e execute novamente')
      return
    }
    
    // 1. Migrar usuários
    await migrateUsers(dataDir)
    
    // 2. Migrar atividades
    await migrateActivities(dataDir)
    
    // 3. Migrar despesas
    await migrateExpenses(dataDir)
    
    // 4. Validar migração
    await validateMigration()
    
    console.log('✅ Migração concluída com sucesso!')
    console.log('🔍 Execute: npx tsx scripts/validate-migration.ts para validação completa')
    
  } catch (error) {
    console.error('❌ Erro na migração:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

async function createExampleFiles(dataDir: string) {
  // Arquivo de usuários de exemplo
  const exampleUsers: AbacusUser[] = [
    {
      id: '1',
      email: 'politico@example.com',
      name: 'João Silva',
      role: 'politician',
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      phone: '(11) 99999-9999',
      cpf: '123.456.789-00'
    },
    {
      id: '2',
      email: 'colaborador@example.com',
      name: 'Maria Santos',
      role: 'collaborator',
      active: true,
      created_at: '2024-01-02T00:00:00Z',
      phone: '(11) 88888-8888'
    }
  ]
  
  // Arquivo de atividades de exemplo
  const exampleActivities: AbacusActivity[] = [
    {
      id: '1',
      title: 'Reunião com Lideranças',
      description: 'Reunião para discutir projetos da comunidade',
      date: '2024-01-15T14:00:00Z',
      location: 'Centro Comunitário - São Paulo/SP',
      user_id: '1',
      participants: 25,
      type: 'meeting'
    },
    {
      id: '2',
      title: 'Visita às Obras',
      description: 'Acompanhamento das obras de infraestrutura',
      date: '2024-01-20T09:00:00Z',
      location: 'Bairro Novo - São Paulo/SP',
      user_id: '1',
      participants: 5,
      type: 'visit'
    }
  ]
  
  // Arquivo de despesas de exemplo
  const exampleExpenses: AbacusExpense[] = [
    {
      id: '1',
      description: 'Combustível para visitas',
      amount: 150.00,
      date: '2024-01-15T00:00:00Z',
      user_id: '1',
      category: 'transport'
    },
    {
      id: '2',
      description: 'Material de escritório',
      amount: 85.50,
      date: '2024-01-16T00:00:00Z',
      user_id: '1',
      category: 'office'
    }
  ]
  
  // Salvar arquivos
  fs.writeFileSync(
    path.join(dataDir, 'users.json'),
    JSON.stringify(exampleUsers, null, 2)
  )
  
  fs.writeFileSync(
    path.join(dataDir, 'activities.json'),
    JSON.stringify(exampleActivities, null, 2)
  )
  
  fs.writeFileSync(
    path.join(dataDir, 'expenses.json'),
    JSON.stringify(exampleExpenses, null, 2)
  )
  
  // Criar README
  const readme = `# Dados de Migração do Abacus

## Instruções

1. Edite os arquivos JSON com seus dados reais do Abacus
2. Execute novamente: npx tsx scripts/migrate-from-abacus.ts

## Arquivos

- **users.json**: Usuários do sistema Abacus
- **activities.json**: Atividades/eventos registrados
- **expenses.json**: Despesas e gastos

## Formatos de Data

Use formato ISO 8601: "2024-01-15T14:00:00Z"

## Tipos de Usuário (role)

- politician -> POLITICO
- collaborator -> COLABORADOR
- assessor -> ASSESSOR
- evaluator -> AVALIADOR
- admin -> POLITICO

## Observações

- Senhas serão geradas automaticamente se não fornecidas
- Usuários existentes serão aprovados automaticamente
- IDs do Abacus serão preservados como referência
`
  
  fs.writeFileSync(path.join(dataDir, 'README.md'), readme)
}

async function migrateUsers(dataDir: string) {
  console.log('👥 Migrando usuários...')
  
  const usersFile = path.join(dataDir, 'users.json')
  if (!fs.existsSync(usersFile)) {
    console.log('⚠️ Arquivo users.json não encontrado, pulando migração de usuários')
    return
  }
  
  // Buscar ou criar plataforma padrão
  let platform = await prisma.platform.findFirst()
  if (!platform) {
    platform = await prisma.platform.create({
      data: {
        name: 'Plataforma Migrada do Abacus',
        slug: 'abacus-migrated',
        description: 'Plataforma criada durante a migração do sistema Abacus',
        isActive: true
      }
    })
  }
  
  const abacusUsers: AbacusUser[] = JSON.parse(fs.readFileSync(usersFile, 'utf8'))
  let migratedCount = 0
  
  for (const abacusUser of abacusUsers) {
    try {
      // Verificar se usuário já existe
      const existingUser = await prisma.user.findUnique({
        where: { email: abacusUser.email }
      })
      
      if (existingUser) {
        console.log(`⚠️ Usuário já existe: ${abacusUser.email}`)
        continue
      }
      
      // Mapear tipo de usuário
      const userType = mapUserType(abacusUser.role)
      
      // Gerar senha se não fornecida
      const password = abacusUser.password || generateRandomPassword()
      
      // Criar usuário no PoliticSenseIA
      const user = await prisma.user.create({
        data: {
          email: abacusUser.email,
          fullName: abacusUser.name,
          password: await bcrypt.hash(password, 12),
          userType,
          isActive: abacusUser.active,
          approvalStatus: 'APROVADO', // Usuários existentes já aprovados
          createdAt: new Date(abacusUser.created_at)
        }
      })
      
      // Criar perfil específico baseado no tipo
        if (userType === 'POLITICO') {
          await prisma.politico.create({
            data: {
              userId: user.id,
              platformId: platform.id,
              registrationNumber: `POL-${Date.now()}`,
              party: 'A definir',
              position: 'Político',
              stateId: '35' // São Paulo como padrão
            }
          })
        } else if (userType === 'COLABORADOR') {
          // Para colaboradores, precisamos de um político associado
          // Vamos criar um político genérico primeiro se não existir
          let genericPolitico = await prisma.politico.findFirst({
            where: { registrationNumber: 'POL-GENERIC' }
          })
          
          if (!genericPolitico) {
            // Criar usuário genérico para o político
            const genericUser = await prisma.user.create({
              data: {
                email: `generic-politician-${platform.id}@temp.com`,
                fullName: 'Político Genérico',
                password: await bcrypt.hash('temp123', 12),
                userType: 'POLITICO',
                isActive: false, // Inativo por ser genérico
                approvalStatus: 'APROVADO'
              }
            })
            
            genericPolitico = await prisma.politico.create({
              data: {
                userId: genericUser.id,
                platformId: platform.id,
                registrationNumber: 'POL-GENERIC',
                party: 'Genérico',
                position: 'Político Genérico',
                stateId: '35'
              }
            })
          }
          
          await prisma.colaborador.create({
            data: {
              userId: user.id,
              platformId: platform.id,
              registrationNumber: `COL-${Date.now()}`,
              politicoId: genericPolitico.id,
              stateId: '35', // São Paulo como padrão
              role: 'Colaborador'
            }
          })
        } else if (userType === 'ASSESSOR') {
          // Para assessores, também precisamos de um político associado
          let genericPolitico = await prisma.politico.findFirst({
            where: { registrationNumber: 'POL-GENERIC' }
          })
          
          if (!genericPolitico) {
            // Criar usuário genérico para o político
            const genericUser = await prisma.user.create({
              data: {
                email: `generic-politician-${platform.id}@temp.com`,
                fullName: 'Político Genérico',
                password: await bcrypt.hash('temp123', 12),
                userType: 'POLITICO',
                isActive: false, // Inativo por ser genérico
                approvalStatus: 'APROVADO'
              }
            })
            
            genericPolitico = await prisma.politico.create({
              data: {
                userId: genericUser.id,
                platformId: platform.id,
                registrationNumber: 'POL-GENERIC',
                party: 'Genérico',
                position: 'Político Genérico',
                stateId: '35'
              }
            })
          }
          
          await prisma.assessor.create({
             data: {
               userId: user.id,
               platformId: platform.id,
               registrationNumber: `ASS-${Date.now()}`,
               politicoId: genericPolitico.id,
               stateId: '35', // São Paulo como padrão
               position: 'Assessor'
             }
           })
        }
      
      migratedCount++
      console.log(`✅ Usuário migrado: ${user.email} (${userType})`)
      
      // Log da senha gerada
      if (!abacusUser.password) {
        console.log(`🔑 Senha gerada para ${user.email}: ${password}`)
      }
      
    } catch (error) {
      console.error(`❌ Erro ao migrar usuário ${abacusUser.email}:`, error)
    }
  }
  
  console.log(`📊 Total de usuários migrados: ${migratedCount}`)
}

async function migrateActivities(dataDir: string) {
  console.log('📅 Migrando atividades...')
  
  const activitiesFile = path.join(dataDir, 'activities.json')
  if (!fs.existsSync(activitiesFile)) {
    console.log('⚠️ Arquivo activities.json não encontrado, pulando migração de atividades')
    return
  }
  
  // Buscar plataforma
  const platform = await prisma.platform.findFirst()
  if (!platform) {
    console.log('⚠️ Nenhuma plataforma encontrada, pulando migração de atividades')
    return
  }
  
  const abacusActivities: AbacusActivity[] = JSON.parse(fs.readFileSync(activitiesFile, 'utf8'))
  let migratedCount = 0
  
  for (const activity of abacusActivities) {
    try {
      // Buscar usuário pelo email (assumindo que user_id é o email no Abacus)
      const user = await prisma.user.findFirst({
        where: {
          OR: [
            { id: activity.user_id },
            { email: activity.user_id }
          ]
        }
      })
      
      if (!user) {
        console.log(`⚠️ Usuário não encontrado para atividade: ${activity.user_id}`)
        continue
      }
      
      await prisma.activity.create({
        data: {
          platformId: platform.id,
          userId: user.id,
          title: activity.title,
          description: activity.description,
          startDate: new Date(activity.date),
          type: activity.type || 'other',
          createdAt: new Date(activity.date)
        }
      })
      
      migratedCount++
      console.log(`✅ Atividade migrada: ${activity.title}`)
      
    } catch (error) {
      console.error(`❌ Erro ao migrar atividade ${activity.title}:`, error)
    }
  }
  
  console.log(`📊 Total de atividades migradas: ${migratedCount}`)
}

async function migrateExpenses(dataDir: string) {
  console.log('💰 Migrando despesas...')
  
  const expensesFile = path.join(dataDir, 'expenses.json')
  if (!fs.existsSync(expensesFile)) {
    console.log('⚠️ Arquivo expenses.json não encontrado, pulando migração de despesas')
    return
  }
  
  // Buscar plataforma
  const platform = await prisma.platform.findFirst()
  if (!platform) {
    console.log('⚠️ Nenhuma plataforma encontrada, pulando migração de despesas')
    return
  }
  
  const abacusExpenses: AbacusExpense[] = JSON.parse(fs.readFileSync(expensesFile, 'utf8'))
  let migratedCount = 0
  
  for (const expense of abacusExpenses) {
    try {
      // Buscar usuário
      const user = await prisma.user.findFirst({
        where: {
          OR: [
            { id: expense.user_id },
            { email: expense.user_id }
          ]
        }
      })
      
      if (!user) {
        console.log(`⚠️ Usuário não encontrado para despesa: ${expense.user_id}`)
        continue
      }
      
      await prisma.expense.create({
        data: {
          platformId: platform.id,
          userId: user.id,
          title: expense.description,
          description: expense.description,
          amount: expense.amount,
          expenseDate: new Date(expense.date),
          category: expense.category || 'other',
          createdAt: new Date(expense.date)
        }
      })
      
      migratedCount++
      console.log(`✅ Despesa migrada: ${expense.description} - R$ ${expense.amount}`)
      
    } catch (error) {
      console.error(`❌ Erro ao migrar despesa ${expense.description}:`, error)
    }
  }
  
  console.log(`📊 Total de despesas migradas: ${migratedCount}`)
}

async function validateMigration() {
  console.log('🔍 Validando migração...')
  
  const userCount = await prisma.user.count()
  const activityCount = await prisma.activity.count()
  const expenseCount = await prisma.expense.count()
  
  console.log(`👥 Usuários no sistema: ${userCount}`)
  console.log(`📅 Atividades no sistema: ${activityCount}`)
  console.log(`💰 Despesas no sistema: ${expenseCount}`)
  
  // Verificar integridade
  const politicosWithoutProfile = await prisma.user.findMany({
    where: {
      AND: [
        { userType: 'POLITICO' },
        { politico: null }
      ]
    }
  })
  
  if (politicosWithoutProfile.length > 0) {
    console.warn(`⚠️ ${politicosWithoutProfile.length} políticos sem perfil completo`)
  }
  
  console.log('✅ Validação básica concluída')
}

function mapUserType(abacusRole: string): UserType {
  const roleMap: Record<string, UserType> = {
    'admin': 'POLITICO',
    'politician': 'POLITICO',
    'collaborator': 'COLABORADOR',
    'assessor': 'ASSESSOR',
    'evaluator': 'AVALIADOR'
  }
  
  return roleMap[abacusRole.toLowerCase()] || 'COLABORADOR'
}

function generateRandomPassword(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let password = ''
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}

// Executar se chamado diretamente
if (require.main === module) {
  migrateFromAbacus()
    .then(() => {
      console.log('🎉 Migração finalizada!')
      process.exit(0)
    })
    .catch((error) => {
      console.error('💥 Falha na migração:', error)
      process.exit(1)
    })
}