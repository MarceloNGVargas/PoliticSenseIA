
import SignupForm from '@/components/auth/signup-form'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function SignupPage() {
  const session = await getServerSession(authOptions)

  if (session) {
    redirect('/dashboard')
  }

  return (
    <div className="min-vh-100 politic-gradient d-flex align-items-center py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div className="politic-card p-5 rounded-4">
              <div className="text-center mb-4">
                <i className="bi bi-person-plus-fill display-4 text-primary mb-3"></i>
                <h1 className="h3 fw-bold text-dark mb-2">Criar Conta</h1>
                <p className="text-muted">Cadastre-se no PoliticSenseIA</p>
              </div>
              
              <SignupForm />
              
              <hr className="my-4" />
              
              <div className="text-center">
                <p className="text-muted mb-0">
                  Já possui conta? 
                  <a href="/auth/login" className="text-primary text-decoration-none fw-medium ms-1">
                    Faça login aqui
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
