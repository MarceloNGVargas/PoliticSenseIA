
'use client'

import { Session } from 'next-auth'
import { useState, useEffect } from 'react'

interface HeaderProps {
  session: Session
}

export default function Header({ session }: HeaderProps) {
  const [currentTime, setCurrentTime] = useState(new Date())

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  return (
    <header className="bg-white shadow-sm border-bottom p-3">
      <div className="d-flex justify-content-between align-items-center">
        <div>
          <span className="text-muted small">
            {currentTime.toLocaleDateString('pt-BR', { 
              weekday: 'long',
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })} - {currentTime.toLocaleTimeString('pt-BR')}
          </span>
        </div>
        
        <div className="d-flex align-items-center">
          <div className="me-3">
            <small className="text-muted d-block">Logado como</small>
            <strong className="text-dark">{session.user.userType}</strong>
          </div>
          
          <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center"
               style={{ width: '40px', height: '40px' }}>
            <i className="bi bi-person-fill text-white"></i>
          </div>
        </div>
      </div>
    </header>
  )
}
