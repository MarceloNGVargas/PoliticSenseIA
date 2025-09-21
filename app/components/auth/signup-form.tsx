
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function SignupForm() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: 'COLABORADOR'
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccess('')

    if (formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem')
      setIsLoading(false)
      return
    }

    if (formData.password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres')
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          userType: formData.userType
        })
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('Conta criada com sucesso! Redirecionando para o login...')
        setTimeout(() => {
          router.push('/auth/login')
        }, 2000)
      } else {
        setError(data.error || 'Erro ao criar conta')
      }
    } catch (error) {
      setError('Erro ao criar conta. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
      
      {success && (
        <div className="alert alert-success d-flex align-items-center" role="alert">
          <i className="bi bi-check-circle-fill me-2"></i>
          {success}
        </div>
      )}
      
      <div className="mb-3">
        <label htmlFor="fullName" className="form-label fw-medium">
          <i className="bi bi-person-fill me-2"></i>
          Nome Completo
        </label>
        <input
          type="text"
          className="form-control"
          id="fullName"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          required
          placeholder="Digite seu nome completo"
        />
      </div>

      <div className="mb-3">
        <label htmlFor="email" className="form-label fw-medium">
          <i className="bi bi-envelope-fill me-2"></i>
          Email
        </label>
        <input
          type="email"
          className="form-control"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          placeholder="Digite seu email"
        />
      </div>

      <div className="mb-3">
        <label htmlFor="userType" className="form-label fw-medium">
          <i className="bi bi-person-badge-fill me-2"></i>
          Tipo de Usuário
        </label>
        <select
          className="form-select"
          id="userType"
          name="userType"
          value={formData.userType}
          onChange={handleChange}
          required
        >
          <option value="COLABORADOR">Colaborador</option>
          <option value="AVALIADOR">Avaliador</option>
          <option value="POLITICO">Político</option>
        </select>
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label htmlFor="password" className="form-label fw-medium">
            <i className="bi bi-lock-fill me-2"></i>
            Senha
          </label>
          <input
            type="password"
            className="form-control"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            placeholder="Digite sua senha"
            minLength={6}
          />
        </div>
        
        <div className="col-md-6 mb-3">
          <label htmlFor="confirmPassword" className="form-label fw-medium">
            <i className="bi bi-lock-fill me-2"></i>
            Confirmar Senha
          </label>
          <input
            type="password"
            className="form-control"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            placeholder="Confirme sua senha"
            minLength={6}
          />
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
            Criando conta...
          </>
        ) : (
          <>
            <i className="bi bi-person-plus-fill me-2"></i>
            Criar Conta
          </>
        )}
      </button>
    </form>
  )
}
