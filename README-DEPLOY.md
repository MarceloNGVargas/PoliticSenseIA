# Deploy no Vercel Pro - PoliticSenseIA

## Configuração do Deploy

### 1. Preparação do Projeto

Certifique-se de que o projeto está pronto para deploy:

```bash
npm run build
npm run test
```

### 2. Configuração das Variáveis de Ambiente

No painel do Vercel, configure as seguintes variáveis:

#### NextAuth
- `NEXTAUTH_URL`: https://seu-dominio.vercel.app
- `NEXTAUTH_SECRET`: Chave secreta para NextAuth (gere uma nova)

#### Banco de Dados PostgreSQL
- `DATABASE_URL`: URL completa do PostgreSQL
- `POSTGRES_URL`: URL do PostgreSQL
- `POSTGRES_PRISMA_URL`: URL com pgbouncer para Prisma
- `POSTGRES_URL_NON_POOLING`: URL sem pooling
- `POSTGRES_USER`: Usuário do banco
- `POSTGRES_HOST`: Host do banco
- `POSTGRES_PASSWORD`: Senha do banco
- `POSTGRES_DATABASE`: Nome do banco

### 3. Configuração do Banco de Dados

#### Criar banco PostgreSQL no Vercel:
1. Acesse o painel do Vercel
2. Vá em "Storage" > "Create Database"
3. Selecione "PostgreSQL"
4. Configure o banco e copie as variáveis

#### Executar migrações:
```bash
npx prisma migrate deploy
npx prisma generate
```

### 4. Deploy

#### Via CLI do Vercel:
```bash
npm install -g vercel
vercel login
vercel --prod
```

#### Via GitHub (Recomendado):
1. Conecte o repositório ao Vercel
2. Configure as variáveis de ambiente
3. Deploy automático a cada push

### 5. Configurações Pós-Deploy

#### Domínio Personalizado:
1. No painel do Vercel, vá em "Domains"
2. Adicione seu domínio personalizado
3. Configure os DNS conforme instruções

#### Monitoramento:
- Analytics habilitado automaticamente no Vercel Pro
- Logs disponíveis em tempo real
- Métricas de performance

### 6. Otimizações para Produção

#### Performance:
- Compressão automática habilitada
- CDN global do Vercel
- Cache otimizado para assets estáticos

#### Segurança:
- Headers de segurança configurados
- HTTPS automático
- Proteção contra DDoS

### 7. Troubleshooting

#### Problemas Comuns:

1. **Erro de Build**:
   - Verifique se todas as dependências estão no package.json
   - Execute `npm run build` localmente

2. **Erro de Banco**:
   - Verifique as variáveis de ambiente
   - Teste a conexão localmente

3. **Erro de NextAuth**:
   - Verifique NEXTAUTH_URL e NEXTAUTH_SECRET
   - Confirme se o domínio está correto

### 8. Comandos Úteis

```bash
# Deploy de produção
vercel --prod

# Ver logs
vercel logs

# Listar deployments
vercel ls

# Remover deployment
vercel rm [deployment-url]
```

### 9. Backup e Recuperação

#### Backup do Banco:
```bash
pg_dump $DATABASE_URL > backup.sql
```

#### Restaurar Backup:
```bash
psql $DATABASE_URL < backup.sql
```

### 10. Monitoramento Contínuo

- Configure alertas no Vercel para downtime
- Monitore métricas de performance
- Acompanhe logs de erro regularmente

## Contato

Para suporte técnico, consulte a documentação do Vercel ou entre em contato com a equipe de desenvolvimento.