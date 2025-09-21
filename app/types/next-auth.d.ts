

import NextAuth, { DefaultSession, DefaultUser } from "next-auth"
import { JWT } from "next-auth/jwt"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      userType: string
      isMaster: boolean
      platformId: string | null
      platform?: any
      politico?: any
      colaborador?: any
      assessor?: any
    } & DefaultSession["user"]
  }

  interface User extends DefaultUser {
    userType: string
    isMaster: boolean
    platformId: string | null
    platform?: any
    politico?: any
    colaborador?: any
    assessor?: any
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userType: string
    isMaster: boolean
    platformId: string | null
    platform?: any
    politico?: any
    colaborador?: any
    assessor?: any
  }
}

