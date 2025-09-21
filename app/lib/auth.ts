
import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import bcrypt from "bcryptjs"
import { prisma } from "./db"

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Senha", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email
          },
          include: {
            platform: true,
            politico: true,
            colaborador: true,
            assessor: true
          }
        })

        if (!user || !user.isActive) {
          return null
        }

        // Usuários master sempre podem acessar, outros precisam de aprovação
        if (!user.isMaster) {
          if (user.approvalStatus === 'PENDENTE') {
            throw new Error('Usuário aguardando aprovação. Verifique seu email.')
          }

          if (user.approvalStatus === 'REJEITADO') {
            throw new Error('Acesso negado. Entre em contato com o administrador.')
          }
        }

        const isValidPassword = await bcrypt.compare(credentials.password, user.password)

        if (!isValidPassword) {
          return null
        }

        // Atualizar último login
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() }
        })

        return {
          id: user.id,
          email: user.email,
          name: user.fullName,
          userType: user.userType,
          isMaster: user.isMaster,
          platformId: user.platformId,
          platform: user.platform,
          politico: user.politico,
          colaborador: user.colaborador,
          assessor: user.assessor
        }
      }
    })
  ],
  session: {
    strategy: "jwt"
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userType = user.userType
        token.isMaster = user.isMaster
        token.platformId = user.platformId
        token.platform = user.platform
        token.politico = user.politico
        token.colaborador = user.colaborador
        token.assessor = user.assessor
      }
      return token
    },
    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.sub!
        session.user.userType = token.userType as string
        session.user.isMaster = token.isMaster as boolean
        session.user.platformId = token.platformId as string | null
        session.user.platform = token.platform as any
        session.user.politico = token.politico as any
        session.user.colaborador = token.colaborador as any
        session.user.assessor = token.assessor as any
      }
      return session
    },
    async redirect({ url, baseUrl }) {
      // Redirecionar para dashboard após login
      if (url === baseUrl + "/auth/signin") {
        return baseUrl + "/dashboard"
      }
      return url.startsWith(baseUrl) ? url : baseUrl + "/dashboard"
    }
  },
  pages: {
    signIn: "/auth/login",
    signOut: "/auth/login"
  },
  debug: process.env.NODE_ENV === "development"
}
