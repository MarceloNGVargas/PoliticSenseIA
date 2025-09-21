 # Como Instalar Node.js no Windows

## Opção 1: Download Direto (Recomendado)

### 1. Baixar do Site Oficial
1. Acesse: https://nodejs.org/
2. Baixe a versão **LTS** (Long Term Support)
3. Execute o instalador `.msi` baixado
4. Siga o assistente de instalação (aceite todas as opções padrão)

### 2. Verificar Instalação
Após a instalação, abra um novo PowerShell e execute:
```powershell
node --version
npm --version
```

## Opção 2: Via Chocolatey (Se disponível)

### 1. Limpar Cache do Chocolatey
```powershell
# Execute como Administrador
choco cache clean
```

### 2. Instalar Node.js
```powershell
# Execute como Administrador
choco install nodejs-lts -y
```

### 3. Atualizar PATH
```powershell
refreshenv
```

## Opção 3: Via Winget (Windows 10/11)

### 1. Instalar via Winget
```powershell
winget install OpenJS.NodeJS.LTS
```

### 2. Reiniciar Terminal
Feche e abra um novo PowerShell.

## Opção 4: Via NVM para Windows

### 1. Baixar NVM-Windows
1. Acesse: https://github.com/coreybutler/nvm-windows/releases
2. Baixe `nvm-setup.exe`
3. Execute o instalador

### 2. Instalar Node.js via NVM
```powershell
# Listar versões disponíveis
nvm list available

# Instalar versão LTS
nvm install lts

# Usar a versão instalada
nvm use lts
```

## Verificação Final

Após qualquer método de instalação, execute:

```powershell
# Verificar versões
node --version
npm --version

# Testar instalação
node -e "console.log('Node.js funcionando!')"
```

## Configuração do Projeto

Após instalar o Node.js:

```powershell
# Navegar para o projeto
cd C:\Projetos\PoliticSenseIA\politicsense_ia\app

# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev
```

## Solução de Problemas

### Erro de Permissão
- Execute o PowerShell como **Administrador**
- Ou use a Opção 1 (download direto)

### Node/NPM não reconhecido
1. Reinicie o computador
2. Ou adicione manualmente ao PATH:
   - `C:\Program Files\nodejs\`

### Erro de Cache do Chocolatey
```powershell
# Limpar cache
choco cache clean

# Ou remover arquivo de lock manualmente
Remove-Item "C:\ProgramData\chocolatey\lib\4989c1eb4c31e4327959b23b04fb3c13f8dce4cf" -Force
```

## Versões Recomendadas

- **Node.js**: v18.x ou v20.x (LTS)
- **NPM**: v9.x ou superior (vem com Node.js)

## Próximos Passos

Após instalar o Node.js:
1. ✅ Instalar dependências: `npm install`
2. ✅ Executar projeto: `npm run dev`
3. ✅ Fazer build: `npm run build`
4. ✅ Deploy no Vercel Pro