# Configuração do Banco PostgreSQL no Vercel - PoliticSenseIA

## ✅ Status do Projeto
- ✅ Build funcionando corretamente
- ✅ Erros de TypeScript corrigidos
- ✅ Cliente Prisma configurado
- ⏳ Configuração do banco de dados

## 🗄️ Configuração do Banco de Dados

### 1. Criar Banco PostgreSQL no Vercel

1. **Acesse o Vercel Dashboard**:
   - Vá para [vercel.com](https://vercel.com)
   - Faça login na sua conta

2. **Criar Storage**:
   - Clique em "Storage" no menu lateral
   - Clique em "Create Database"
   - Selecione "Postgres"
   - Escolha um nome para o banco (ex: `politicsense-db`)
   - Selecione a região mais próxima

3. **Copiar Variáveis de Ambiente**:
   Após criar o banco, copie as seguintes variáveis:
   ```
   POSTGRES_URL
   POSTGRES_PRISMA_URL
   POSTGRES_URL_NON_POOLING
   POSTGRES_USER
   POSTGRES_HOST
   POSTGRES_PASSWORD
   POSTGRES_DATABASE
   ```

### 2. Configurar Variáveis no Projeto Vercel

1. **No Dashboard do Vercel**:
   - Vá para o seu projeto
   - Clique em "Settings" > "Environment Variables"

2. **Adicionar as seguintes variáveis**:
   ```
   NEXTAUTH_URL=https://seu-projeto.vercel.app
   NEXTAUTH_SECRET=sua-chave-secreta-aqui
   DATABASE_URL=sua-postgres-url-aqui
   POSTGRES_URL=sua-postgres-url-aqui
   POSTGRES_PRISMA_URL=sua-postgres-prisma-url-aqui
   POSTGRES_URL_NON_POOLING=sua-postgres-url-non-pooling-aqui
   POSTGRES_USER=seu-usuario
   POSTGRES_HOST=seu-host
   POSTGRES_PASSWORD=sua-senha
   POSTGRES_DATABASE=seu-banco
   NODE_ENV=production
   ```

### 3. Executar Migrações

Após configurar as variáveis, execute:

```bash
# Aplicar migrações no banco de produção
npx prisma migrate deploy

# Gerar cliente Prisma
npx prisma generate

# Executar seed (opcional - para dados iniciais)
npx prisma db seed
```

### 4. Deploy Final

```bash
# Deploy para produção
vercel --prod
```

## 🔧 Scripts de Configuração

### Script para Criar Usuários Master
```bash
# Executar após o deploy
npx tsx scripts/create-master-users.ts
```

### Script de Setup Completo
```bash
# Configuração completa do sistema
npx tsx scripts/setup-system.ts
```

## 📊 Dados de Acesso Master

Após executar os scripts, você terá acesso com:

**Master 1:**
- Email: `master1@politicsenseia.online`
- Senha: `master142536`

**Master 2:**
- Email: `master2@politicsense.online`
- Senha: `master311133`

## 🚀 Próximos Passos

1. **Configurar Domínio Personalizado** (opcional)
2. **Migrar dados do sistema Abacus** (se aplicável)
3. **Configurar monitoramento e analytics**
4. **Testar todas as funcionalidades**

## 🔍 Verificações Pós-Deploy

- [ ] Login funcionando
- [ ] Dashboard carregando
- [ ] APIs respondendo
- [ ] Banco de dados conectado
- [ ] Dados sendo salvos corretamente

## 📞 Suporte

Em caso de problemas:
1. Verifique os logs no Vercel Dashboard
2. Confirme se todas as variáveis estão configuradas
3. Teste a conexão com o banco localmente
4. Verifique se as migrações foram aplicadas

---

**Status:** ✅ Projeto pronto para deploy no Vercel!