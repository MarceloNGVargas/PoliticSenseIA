'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import BrazilMap from '@/components/ui/brazil-map'
import { REGIONS, STATES, getStateById, getRegionById } from '@/lib/geo-data'
import { getCitiesByState, searchCities, getStateStats, City } from '@/lib/city-population'
import { MapPin, Users, Building2, TrendingUp, Search } from 'lucide-react'

interface State {
  id: string
  name: string
  abbreviation: string
  region: string
  _count: {
    cities: number
    politicians: number
    collaborators: number
  }
}

interface DatabaseCity {
  id: string
  name: string
  stateId: string
  population?: number
  voters?: number
  incomePerCapita?: number
  state: {
    name: string
    abbreviation: string
  }
  _count: {
    politicians: number
    collaborators: number
    activities: number
    meetings: number
  }
}

type SortField = 'name' | 'population' | 'politicians' | 'collaborators' | 'activities' | 'meetings'
type SortDirection = 'asc' | 'desc'

export default function LocationsPage() {
  const [selectedState, setSelectedState] = useState<string>('')
  const [selectedCity, setSelectedCity] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')
  const [cities, setCities] = useState<City[]>([])
  const [filteredCities, setFilteredCities] = useState<City[]>([])
  const [databaseCities, setDatabaseCities] = useState<DatabaseCity[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [sortField, setSortField] = useState<SortField>('name')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')

  useEffect(() => {
    if (selectedState) {
      const stateCities = getCitiesByState(selectedState)
      setCities(stateCities)
      setFilteredCities(stateCities)
      setSearchTerm('')
      loadDatabaseCities()
    } else {
      setCities([])
      setFilteredCities([])
      setDatabaseCities([])
    }
  }, [selectedState])

  useEffect(() => {
    if (searchTerm) {
      const results = searchCities(searchTerm, selectedState)
      setFilteredCities(results)
    } else {
      setFilteredCities(cities)
    }
  }, [searchTerm, cities, selectedState])

  const loadDatabaseCities = async () => {
    if (!selectedState) return
    
    try {
      setIsLoading(true)
      const response = await fetch(`/api/cities?stateId=${selectedState}`)
      if (!response.ok) throw new Error('Erro ao carregar cidades do banco')
      const data = await response.json()
      setDatabaseCities(data)
    } catch (error) {
      console.error('Erro ao carregar cidades:', error)
      toast.error('Erro ao carregar dados do banco de dados')
    } finally {
      setIsLoading(false)
    }
  }

  const handleStateSelect = (stateId: string) => {
    setSelectedState(stateId)
    setSelectedCity('')
    toast.success(`Estado selecionado: ${getStateById(stateId)?.name}`)
  }

  const handleCitySelect = (cityId: string) => {
    setSelectedCity(cityId)
    const city = filteredCities.find(c => c.id === cityId)
    if (city) {
      toast.success(`Cidade selecionada: ${city.name}`)
    }
  }

  const sortedDatabaseCities = [...databaseCities].sort((a, b) => {
    let aValue: any
    let bValue: any

    switch (sortField) {
      case 'name':
        aValue = a.name
        bValue = b.name
        break
      case 'population':
        aValue = a.population || 0
        bValue = b.population || 0
        break
      case 'politicians':
        aValue = a._count.politicians
        bValue = b._count.politicians
        break
      case 'collaborators':
        aValue = a._count.collaborators
        bValue = b._count.collaborators
        break
      case 'activities':
        aValue = a._count.activities
        bValue = b._count.activities
        break
      case 'meetings':
        aValue = a._count.meetings
        bValue = b._count.meetings
        break
      default:
        return 0
    }

    if (typeof aValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue)
    }

    return sortDirection === 'asc' ? aValue - bValue : bValue - aValue
  })

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const selectedStateData = selectedState ? getStateById(selectedState) : null
  const selectedCityData = selectedCity ? filteredCities.find(c => c.id === selectedCity) : null
  const stateStats = selectedState ? getStateStats(selectedState) : null

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Localização</h1>
          <p className="text-muted-foreground">
            Explore estados e cidades do Brasil com dados geográficos e demográficos
          </p>
        </div>
      </div>

      <Tabs defaultValue="map" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="map">Mapa Interativo</TabsTrigger>
          <TabsTrigger value="states">Estados</TabsTrigger>
          <TabsTrigger value="cities">Cidades</TabsTrigger>
        </TabsList>

        <TabsContent value="map" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Mapa do Brasil
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <BrazilMap
                    selectedState={selectedState}
                    onStateSelect={handleStateSelect}
                    className="w-full h-[500px]"
                  />
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4">
              {selectedStateData && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {selectedStateData.name}
                    </CardTitle>
                    <Badge variant="secondary">
                      {getRegionById(selectedStateData.region)?.name}
                    </Badge>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {stateStats && (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <div className="text-2xl font-bold text-blue-600">
                            {stateStats.totalCities.toLocaleString()}
                          </div>
                          <div className="text-sm text-muted-foreground">Cidades</div>
                        </div>
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <div className="text-2xl font-bold text-green-600">
                            {stateStats.totalPopulation.toLocaleString()}
                          </div>
                          <div className="text-sm text-muted-foreground">População</div>
                        </div>
                      </div>
                    )}
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Building2 className="h-4 w-4" />
                        <span>Capital: {stateStats?.capital || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4" />
                        <span>Maior cidade: {stateStats?.largestCity || 'N/A'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {selectedCityData && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {selectedCityData.name}
                    </CardTitle>
                    <Badge variant="outline">
                      {selectedCityData.isCapital ? 'Capital' : 'Cidade'}
                    </Badge>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">População:</span>
                      <span className="font-medium">
                        {selectedCityData.population?.toLocaleString() || 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Código:</span>
                      <span className="font-medium">{selectedCityData.id}</span>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="states" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.values(REGIONS).map(region => (
              <Card key={region.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{region.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {STATES.filter(state => state.region === region.id).map(state => (
                      <Button
                        key={state.id}
                        variant={selectedState === state.id ? "default" : "ghost"}
                        className="w-full justify-start"
                        onClick={() => handleStateSelect(state.id)}
                      >
                        <span className="font-medium">{state.abbreviation}</span>
                        <span className="ml-2">{state.name}</span>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="cities" className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar cidades..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            {selectedState && (
              <Badge variant="secondary" className="px-3 py-2">
                {getStateById(selectedState)?.name} - {filteredCities.length} cidades
              </Badge>
            )}
          </div>

          {selectedState ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCities.map(city => (
                <Card 
                  key={city.id}
                  className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                    selectedCity === city.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => handleCitySelect(city.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-medium">{city.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          Pop: {city.population?.toLocaleString() || 'N/A'}
                        </p>
                      </div>
                      {city.isCapital && (
                        <Badge variant="secondary" className="text-xs">
                          Capital
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Selecione um Estado</h3>
                <p className="text-muted-foreground">
                  Escolha um estado no mapa ou na aba Estados para ver suas cidades
                </p>
              </CardContent>
            </Card>
          )}

          {selectedState && databaseCities.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Dados do Banco de Dados</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Cidades com dados adicionais no sistema
                </p>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th 
                          className="text-left p-2 cursor-pointer hover:bg-muted"
                          onClick={() => handleSort('name')}
                        >
                          Nome {sortField === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </th>
                        <th 
                          className="text-left p-2 cursor-pointer hover:bg-muted"
                          onClick={() => handleSort('population')}
                        >
                          População {sortField === 'population' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </th>
                        <th 
                          className="text-left p-2 cursor-pointer hover:bg-muted"
                          onClick={() => handleSort('politicians')}
                        >
                          Políticos {sortField === 'politicians' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </th>
                        <th 
                          className="text-left p-2 cursor-pointer hover:bg-muted"
                          onClick={() => handleSort('collaborators')}
                        >
                          Colaboradores {sortField === 'collaborators' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedDatabaseCities.map(city => (
                        <tr key={city.id} className="border-b hover:bg-muted/50">
                          <td className="p-2 font-medium">{city.name}</td>
                          <td className="p-2">{city.population?.toLocaleString() || 'N/A'}</td>
                          <td className="p-2">{city._count.politicians}</td>
                          <td className="p-2">{city._count.collaborators}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}