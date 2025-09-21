

// Controle de versão do sistema PoliticSenseIA
export const SYSTEM_VERSION = {
  major: 1,
  minor: 1,
  patch: 0,
  build: '2025.21.01.001',
  name: 'Versão Simplificada',
  description: 'Sistema PoliticSenseIA com funcionalidades essenciais de gestão política.'
}

export const VERSION_STRING = `v${SYSTEM_VERSION.major}.${SYSTEM_VERSION.minor}.${SYSTEM_VERSION.patch}`
export const FULL_VERSION_STRING = `${VERSION_STRING}.${SYSTEM_VERSION.build}`

export const CHANGELOG = [
  {
    version: '1.1.0',
    date: '21/01/2025',
    changes: [
      'Versão simplificada do sistema PoliticSenseIA',
      'Sistema completo de gestão política multi-tenant',
      'Autenticação hierárquica (Master > Político > Assessor > Avaliador > Colaborador)',
      'Módulos: Agenda, Atividades, Reuniões, Despesas, Doações',
      'Dashboard com relatórios e gráficos interativos',
      'Interface responsiva com Bootstrap',
      'Integração com PostgreSQL e Prisma ORM',
      'Busca inteligente de cidades e estados'
    ]
  }
]

export const getVersionInfo = () => ({
  version: VERSION_STRING,
  fullVersion: FULL_VERSION_STRING,
  build: SYSTEM_VERSION.build,
  name: SYSTEM_VERSION.name,
  description: SYSTEM_VERSION.description,
  releaseDate: '21/01/2025'
})

export const getLatestChanges = () => CHANGELOG[0]

