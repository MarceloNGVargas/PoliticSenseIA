

import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/dashboard/sidebar'
import Header from '@/components/dashboard/header'
import Footer from '@/components/common/footer'
import styles from './dashboard.module.css'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/login')
  }

  return (
    <div className="d-flex min-vh-100">
      <Sidebar 
        userType={session.user.userType} 
        userName={session.user.name || 'Usuário'}
        isMaster={session.user.isMaster}
      />
      <div className={`flex-fill d-flex flex-column ${styles.mainContent}`}>
        <Header session={session} />
        <main className="p-3 p-md-4 flex-grow-1 overflow-auto">
          <div className="container-fluid px-0">
            {children}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}

