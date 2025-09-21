

// Serviço de email para notificações de aprovação
// Em produção, integrar com um serviço como SendGrid, AWS SES, etc.

interface EmailData {
  to: string
  subject: string
  html: string
}

export async function sendEmail({ to, subject, html }: EmailData) {
  try {
    // TODO: Implementar integração com serviço de email
    console.log('📧 Email enviado para:', to)
    console.log('📄 Assunto:', subject)
    console.log('💌 Conteúdo:', html.substring(0, 100) + '...')
    
    // Simular envio por enquanto
    return { success: true, message: 'Email enviado com sucesso' }
  } catch (error) {
    console.error('❌ Erro ao enviar email:', error)
    return { success: false, message: 'Erro ao enviar email' }
  }
}

export async function sendApprovalRequestEmail(requestId: string, userData: any) {
  const subject = `Nova solicitação de cadastro - ${userData.fullName}`
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 20px; text-align: center;">
        <h1>🏛️ PoliticSenseIA</h1>
        <h2>Nova Solicitação de Cadastro</h2>
      </div>
      
      <div style="padding: 20px; background: #f8fafc;">
        <h3>Detalhes da Solicitação:</h3>
        <ul style="list-style: none; padding: 0;">
          <li><strong>Nome:</strong> ${userData.fullName}</li>
          <li><strong>Email:</strong> ${userData.email}</li>
          <li><strong>Tipo de Usuário:</strong> ${userData.userType || 'ASSESSOR'}</li>
          ${userData.position ? `<li><strong>Cargo:</strong> ${userData.position}</li>` : ''}
          ${userData.registrationNumber ? `<li><strong>Registro:</strong> ${userData.registrationNumber}</li>` : ''}
        </ul>
        
        <div style="margin-top: 20px; padding: 20px; background: white; border-radius: 8px;">
          <p><strong>🔔 Ação Necessária:</strong></p>
          <p>Uma nova solicitação de cadastro foi recebida e requer aprovação de um usuário master.</p>
          <p>Acesse o sistema PoliticSenseIA para revisar e aprovar/rejeitar esta solicitação.</p>
        </div>
        
        <div style="text-align: center; margin-top: 20px;">
          <a href="#" style="background: #1e40af; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
            Acessar Sistema
          </a>
        </div>
      </div>
      
      <div style="padding: 20px; text-align: center; color: #6b7280; border-top: 1px solid #e5e7eb;">
        <p>Este é um email automático do sistema PoliticSenseIA.</p>
        <p>ID da Solicitação: ${requestId}</p>
      </div>
    </div>
  `

  return await sendEmail({
    to: 'marcelongvargas@gmail.com',
    subject,
    html
  })
}

export async function sendApprovalResultEmail(userEmail: string, approved: boolean, notes?: string) {
  const subject = approved 
    ? '✅ Sua solicitação foi aprovada - PoliticSenseIA'
    : '❌ Sua solicitação foi rejeitada - PoliticSenseIA'
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 20px; text-align: center;">
        <h1>🏛️ PoliticSenseIA</h1>
        <h2>${approved ? '✅ Solicitação Aprovada' : '❌ Solicitação Rejeitada'}</h2>
      </div>
      
      <div style="padding: 20px; background: #f8fafc;">
        ${approved ? `
          <div style="padding: 20px; background: #dcfce7; border-radius: 8px; border-left: 4px solid #16a34a;">
            <h3 style="color: #15803d;">Parabéns! Sua solicitação foi aprovada.</h3>
            <p>Você agora tem acesso ao sistema PoliticSenseIA com as permissões solicitadas.</p>
            <p>Faça login usando suas credenciais para começar a usar o sistema.</p>
          </div>
        ` : `
          <div style="padding: 20px; background: #fef2f2; border-radius: 8px; border-left: 4px solid #dc2626;">
            <h3 style="color: #dc2626;">Sua solicitação foi rejeitada.</h3>
            <p>Infelizmente, sua solicitação de acesso não pôde ser aprovada neste momento.</p>
            ${notes ? `<p><strong>Observações:</strong> ${notes}</p>` : ''}
            <p>Entre em contato com o administrador para mais informações.</p>
          </div>
        `}
        
        <div style="text-align: center; margin-top: 20px;">
          ${approved ? `
            <a href="#" style="background: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
              Fazer Login
            </a>
          ` : `
            <p style="color: #6b7280;">Para dúvidas, entre em contato com marcelongvargas@gmail.com</p>
          `}
        </div>
      </div>
      
      <div style="padding: 20px; text-align: center; color: #6b7280; border-top: 1px solid #e5e7eb;">
        <p>Este é um email automático do sistema PoliticSenseIA.</p>
      </div>
    </div>
  `

  return await sendEmail({
    to: userEmail,
    subject,
    html
  })
}

