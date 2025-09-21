
import LoginForm from '@/components/auth/login-form'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function LoginPage() {
  const session = await getServerSession(authOptions)

  if (session) {
    redirect('/dashboard')
  }

  return (
    <div className="min-vh-100 politic-gradient d-flex align-items-center">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="politic-card p-5 rounded-4">
              <div className="text-center mb-4">
                <i className="bi bi-person-badge display-4 text-primary mb-3"></i>
                <h1 className="h3 fw-bold text-dark mb-2">PoliticSenseIA</h1>
                <p className="text-muted">Sistema de Gestão Política</p>
              </div>
              
              <LoginForm />
              
              <hr className="my-4" />
              
              <div className="text-center">
                <p className="text-muted mb-0">
                  Não possui conta? 
                  <a href="/auth/signup" className="text-primary text-decoration-none fw-medium ms-1">
                    Cadastre-se aqui
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
