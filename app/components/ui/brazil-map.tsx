'use client'

import { useState } from 'react'
import { REGIONS, STATES, getRegionById } from '@/lib/geo-data'

interface BrazilMapProps {
  selectedStateId?: string
  onStateSelect: (stateId: string) => void
  className?: string
}

export default function BrazilMap({ selectedStateId, onStateSelect, className = '' }: BrazilMapProps) {
  const [hoveredState, setHoveredState] = useState<string | null>(null)

  const getStateColor = (stateId: string) => {
    const state = STATES.find(s => s.id === stateId)
    if (!state) return '#E5E7EB'
    
    const region = getRegionById(state.regionId)
    if (!region) return '#E5E7EB'

    if (selectedStateId === stateId) {
      return region.color
    }
    
    if (hoveredState === stateId) {
      return region.color + '80' // 50% opacity
    }
    
    return region.color + '40' // 25% opacity
  }

  return (
    <div className={`brazil-map ${className}`}>
      <svg
        viewBox="0 0 800 600"
        className="w-full h-full cursor-pointer"
        style={{ maxHeight: '500px' }}
      >
        {/* Acre */}
        <path
          id="ac"
          d="M120 280 L80 300 L90 340 L130 350 L150 320 L140 290 Z"
          fill={getStateColor('ac')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('ac')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('ac')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />
        
        {/* Amapá */}
        <path
          id="ap"
          d="M380 80 L400 60 L420 80 L410 120 L390 110 Z"
          fill={getStateColor('ap')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('ap')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('ap')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Amazonas */}
        <path
          id="am"
          d="M80 180 L200 160 L250 200 L220 260 L150 280 L100 240 Z"
          fill={getStateColor('am')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('am')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('am')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Pará */}
        <path
          id="pa"
          d="M250 120 L380 100 L400 160 L350 200 L280 180 L250 140 Z"
          fill={getStateColor('pa')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('pa')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('pa')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Rondônia */}
        <path
          id="ro"
          d="M150 280 L200 270 L220 300 L180 320 L150 310 Z"
          fill={getStateColor('ro')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('ro')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('ro')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Roraima */}
        <path
          id="rr"
          d="M200 60 L250 50 L270 90 L240 110 L210 100 Z"
          fill={getStateColor('rr')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('rr')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('rr')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Tocantins */}
        <path
          id="to"
          d="M350 200 L400 190 L420 240 L380 260 L350 240 Z"
          fill={getStateColor('to')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('to')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('to')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Alagoas */}
        <path
          id="al"
          d="M580 320 L600 310 L610 330 L590 340 Z"
          fill={getStateColor('al')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('al')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('al')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Bahia */}
        <path
          id="ba"
          d="M450 280 L550 270 L580 320 L520 380 L450 360 L430 320 Z"
          fill={getStateColor('ba')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('ba')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('ba')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Ceará */}
        <path
          id="ce"
          d="M500 200 L580 190 L590 230 L520 240 Z"
          fill={getStateColor('ce')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('ce')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('ce')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Maranhão */}
        <path
          id="ma"
          d="M420 180 L500 170 L520 210 L460 230 L420 210 Z"
          fill={getStateColor('ma')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('ma')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('ma')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Paraíba */}
        <path
          id="pb"
          d="M580 240 L620 230 L630 260 L590 270 Z"
          fill={getStateColor('pb')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('pb')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('pb')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Pernambuco */}
        <path
          id="pe"
          d="M550 270 L620 260 L630 300 L580 310 Z"
          fill={getStateColor('pe')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('pe')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('pe')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Piauí */}
        <path
          id="pi"
          d="M460 230 L520 220 L540 260 L480 270 Z"
          fill={getStateColor('pi')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('pi')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('pi')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Rio Grande do Norte */}
        <path
          id="rn"
          d="M590 210 L640 200 L650 230 L600 240 Z"
          fill={getStateColor('rn')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('rn')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('rn')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Sergipe */}
        <path
          id="se"
          d="M580 340 L610 330 L620 350 L590 360 Z"
          fill={getStateColor('se')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('se')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('se')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Distrito Federal */}
        <path
          id="df"
          d="M420 340 L440 330 L450 350 L430 360 Z"
          fill={getStateColor('df')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('df')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('df')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Goiás */}
        <path
          id="go"
          d="M380 300 L450 290 L470 350 L400 370 L360 340 Z"
          fill={getStateColor('go')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('go')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('go')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Mato Grosso */}
        <path
          id="mt"
          d="M250 300 L350 290 L380 340 L300 360 L250 340 Z"
          fill={getStateColor('mt')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('mt')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('mt')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Mato Grosso do Sul */}
        <path
          id="ms"
          d="M300 360 L380 350 L400 400 L320 420 L280 390 Z"
          fill={getStateColor('ms')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('ms')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('ms')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Espírito Santo */}
        <path
          id="es"
          d="M550 380 L580 370 L590 400 L560 410 Z"
          fill={getStateColor('es')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('es')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('es')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Minas Gerais */}
        <path
          id="mg"
          d="M450 360 L550 350 L580 400 L500 430 L420 410 Z"
          fill={getStateColor('mg')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('mg')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('mg')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Rio de Janeiro */}
        <path
          id="rj"
          d="M520 430 L580 420 L590 450 L530 460 Z"
          fill={getStateColor('rj')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('rj')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('rj')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* São Paulo */}
        <path
          id="sp"
          d="M420 410 L520 400 L540 450 L450 470 L400 440 Z"
          fill={getStateColor('sp')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('sp')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('sp')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Paraná */}
        <path
          id="pr"
          d="M380 450 L450 440 L470 480 L400 490 Z"
          fill={getStateColor('pr')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('pr')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('pr')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Rio Grande do Sul */}
        <path
          id="rs"
          d="M320 520 L420 510 L440 550 L340 560 Z"
          fill={getStateColor('rs')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('rs')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('rs')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />

        {/* Santa Catarina */}
        <path
          id="sc"
          d="M380 490 L450 480 L470 520 L400 530 Z"
          fill={getStateColor('sc')}
          stroke="#fff"
          strokeWidth="2"
          onMouseEnter={() => setHoveredState('sc')}
          onMouseLeave={() => setHoveredState(null)}
          onClick={() => onStateSelect('sc')}
          className="transition-all duration-200 hover:stroke-gray-600"
        />
      </svg>

      {/* Legenda das Regiões */}
      <div className="mt-4 flex flex-wrap gap-4 justify-center">
        {REGIONS.map(region => (
          <div key={region.id} className="flex items-center gap-2">
            <div 
              className="w-4 h-4 rounded"
              style={{ backgroundColor: region.color }}
            />
            <span className="text-sm font-medium">{region.name}</span>
          </div>
        ))}
      </div>

      {/* Estado Selecionado */}
      {selectedStateId && (
        <div className="mt-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-lg">
            <i className="bi bi-geo-alt-fill text-blue-600"></i>
            <span className="font-semibold text-blue-800">
              {STATES.find(s => s.id === selectedStateId)?.name}
            </span>
          </div>
        </div>
      )}

      {/* Estado em Hover */}
      {hoveredState && (
        <div className="absolute top-2 left-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm">
          {STATES.find(s => s.id === hoveredState)?.name}
        </div>
      )}
    </div>
  )
}