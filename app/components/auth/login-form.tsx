
'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function LoginForm() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false
      })

      if (result?.error) {
        setError('Credenciais inválidas. Verifique seu email e senha.')
      } else {
        router.push('/dashboard')
        router.refresh()
      }
    } catch (error) {
      setError('Erro ao fazer login. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="alert alert-danger d-flex align-items-center" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error}
        </div>
      )}
      
      <div className="mb-3">
        <label htmlFor="email" className="form-label fw-medium">
          <i className="bi bi-envelope-fill me-2"></i>
          Email
        </label>
        <input
          type="email"
          className="form-control form-control-lg"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          placeholder="Digite seu email"
          style={{ paddingLeft: '3rem' }}
        />
        <i className="bi bi-envelope position-absolute" 
           style={{ left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#6c757d' }}>
        </i>
      </div>

      <div className="mb-4">
        <label htmlFor="password" className="form-label fw-medium">
          <i className="bi bi-lock-fill me-2"></i>
          Senha
        </label>
        <div className="position-relative">
          <input
            type="password"
            className="form-control form-control-lg"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            placeholder="Digite sua senha"
            style={{ paddingLeft: '3rem' }}
          />
          <i className="bi bi-lock position-absolute" 
             style={{ left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#6c757d' }}>
          </i>
        </div>
      </div>

      <button
        type="submit"
        className="btn politic-btn-primary btn-lg w-100 mb-3"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            Entrando...
          </>
        ) : (
          <>
            <i className="bi bi-box-arrow-in-right me-2"></i>
            Entrar
          </>
        )}
      </button>
    </form>
  )
}
