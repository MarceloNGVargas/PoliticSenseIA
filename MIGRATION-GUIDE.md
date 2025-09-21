# Guia de Migração de Dados - Abacus para PoliticSenseIA

## 📋 Visão Geral

Este guia detalha o processo de migração de dados do sistema Abacus para o novo PoliticSenseIA, incluindo estruturas de dados, scripts de migração e validações.

## 🗂️ Estrutura de Dados

### Mapeamento de Entidades

| Abacus | PoliticSenseIA | Observações |
|--------|----------------|-------------|
| Usuários | User | Migração com novos tipos de usuário |
| Políticos | Politico | Relacionamento com User |
| Colaboradores | Colaborador | Relacionamento com User |
| Atividades | Activity | Estrutura expandida |
| Reuniões | Meeting | Nova funcionalidade |
| Despesas | Expense | Sistema aprimorado |
| Doações | Donation | Nova funcionalidade |

### Novos Campos Adicionados

**User:**
- `userType`: MASTER, POLITICO, ASSESSOR, AVALIADOR, COLABORADOR
- `approvalStatus`: PENDENTE, APROVADO, REJEITADO
- `isMaster`: Boolean para usuários master
- `platformId`: Relacionamento com plataforma

**Activity:**
- `cityCode`: Código IBGE da cidade
- `stateCode`: Código do estado
- `coordinates`: Coordenadas geográficas
- `participants`: Lista de participantes

## 📊 Scripts de Migração

### 1. Script Base de Migração

```typescript
// scripts/migrate-from-abacus.ts
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

interface AbacusUser {
  id: string
  email: string
  name: string
  password: string
  role: string
  active: boolean
  created_at: Date
}

interface AbacusActivity {
  id: string
  title: string
  description: string
  date: Date
  location: string
  user_id: string
  participants: number
}

export async function migrateFromAbacus() {
  console.log('🚀 Iniciando migração do Abacus...')
  
  try {
    // 1. Migrar usuários
    await migrateUsers()
    
    // 2. Migrar atividades
    await migrateActivities()
    
    // 3. Migrar outros dados
    await migrateOtherData()
    
    console.log('✅ Migração concluída com sucesso!')
  } catch (error) {
    console.error('❌ Erro na migração:', error)
    throw error
  }
}

async function migrateUsers() {
  // Implementar migração de usuários
}

async function migrateActivities() {
  // Implementar migração de atividades
}

async function migrateOtherData() {
  // Implementar migração de outros dados
}
```

### 2. Migração de Usuários

```typescript
async function migrateUsers() {
  console.log('👥 Migrando usuários...')
  
  // Buscar usuários do Abacus (adaptar conforme sua fonte)
  const abacusUsers = await getAbacusUsers()
  
  for (const abacusUser of abacusUsers) {
    // Mapear tipo de usuário
    const userType = mapUserType(abacusUser.role)
    
    // Criar usuário no PoliticSenseIA
    const user = await prisma.user.create({
      data: {
        email: abacusUser.email,
        name: abacusUser.name,
        password: await bcrypt.hash(abacusUser.password, 12),
        userType,
        isActive: abacusUser.active,
        approvalStatus: 'APROVADO', // Usuários existentes já aprovados
        createdAt: abacusUser.created_at
      }
    })
    
    // Criar perfil específico baseado no tipo
    if (userType === 'POLITICO') {
      await createPoliticoProfile(user.id, abacusUser)
    } else if (userType === 'COLABORADOR') {
      await createColaboradorProfile(user.id, abacusUser)
    }
  }
}

function mapUserType(abacusRole: string): UserType {
  const roleMap = {
    'admin': 'POLITICO',
    'politician': 'POLITICO',
    'collaborator': 'COLABORADOR',
    'assessor': 'ASSESSOR',
    'evaluator': 'AVALIADOR'
  }
  
  return roleMap[abacusRole] || 'COLABORADOR'
}
```

### 3. Migração de Atividades

```typescript
async function migrateActivities() {
  console.log('📅 Migrando atividades...')
  
  const abacusActivities = await getAbacusActivities()
  
  for (const activity of abacusActivities) {
    // Buscar coordenadas da localização
    const coordinates = await geocodeLocation(activity.location)
    
    await prisma.activity.create({
      data: {
        title: activity.title,
        description: activity.description,
        date: activity.date,
        location: activity.location,
        coordinates: coordinates ? `${coordinates.lat},${coordinates.lng}` : null,
        participantsCount: activity.participants,
        userId: activity.user_id,
        createdAt: activity.created_at || new Date()
      }
    })
  }
}

async function geocodeLocation(location: string) {
  // Implementar geocodificação se necessário
  // Pode usar Google Maps API, OpenStreetMap, etc.
  return null
}
```

## 🔧 Configuração da Migração

### 1. Preparar Ambiente

```bash
# Instalar dependências adicionais se necessário
npm install csv-parser xlsx

# Criar backup do banco atual
pg_dump $DATABASE_URL > backup-pre-migration.sql
```

### 2. Executar Migração

```bash
# Executar script de migração
npx tsx scripts/migrate-from-abacus.ts

# Verificar dados migrados
npx tsx scripts/validate-migration.ts
```

### 3. Script de Validação

```typescript
// scripts/validate-migration.ts
export async function validateMigration() {
  console.log('🔍 Validando migração...')
  
  // Contar registros
  const userCount = await prisma.user.count()
  const activityCount = await prisma.activity.count()
  
  console.log(`👥 Usuários migrados: ${userCount}`)
  console.log(`📅 Atividades migradas: ${activityCount}`)
  
  // Verificar integridade
  const usersWithoutProfile = await prisma.user.findMany({
    where: {
      AND: [
        { userType: 'POLITICO' },
        { politico: null }
      ]
    }
  })
  
  if (usersWithoutProfile.length > 0) {
    console.warn(`⚠️ ${usersWithoutProfile.length} políticos sem perfil`)
  }
  
  console.log('✅ Validação concluída')
}
```

## 📁 Formatos de Dados Suportados

### CSV
```csv
email,name,role,active,created_at
user@example.com,João Silva,politician,true,2024-01-01
```

### JSON
```json
{
  "users": [
    {
      "email": "user@example.com",
      "name": "João Silva",
      "role": "politician",
      "active": true,
      "created_at": "2024-01-01"
    }
  ]
}
```

### Excel (XLSX)
- Suporte para planilhas Excel
- Uma aba por tipo de dados
- Cabeçalhos na primeira linha

## 🚨 Considerações Importantes

### Backup
- **SEMPRE** faça backup antes da migração
- Teste em ambiente de desenvolvimento primeiro
- Mantenha backups durante todo o processo

### Validação
- Verifique integridade referencial
- Confirme contagens de registros
- Teste funcionalidades críticas

### Performance
- Migre em lotes para grandes volumes
- Use transações para consistência
- Monitore uso de memória

## 📞 Suporte

### Problemas Comuns

1. **Dados duplicados**: Verificar chaves únicas
2. **Referências quebradas**: Validar relacionamentos
3. **Formatos de data**: Padronizar formato ISO
4. **Encoding**: Usar UTF-8

### Logs de Migração

```typescript
// Implementar logging detalhado
console.log(`✅ Usuário migrado: ${user.email}`)
console.log(`❌ Erro ao migrar: ${error.message}`)
```

---

**Status:** 📋 Guia pronto para execução da migração