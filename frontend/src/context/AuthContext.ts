import { createContext } from 'react'
import type { AvatarLook } from '../natal/avatars'

export interface User {
  id: number
  email: string
  nickname: string
  /** Entrou só com apelido: não tem e-mail nem senha para voltar depois. */
  isGuest: boolean
  /** Avatar montado; null = mascote. */
  avatar: AvatarLook | null
  /** Avatares exclusivos que esta conta pode usar. */
  exclusives: string[]
}

export interface AuthContextType {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, nickname: string) => Promise<void>
  /** Entrada rápida da festa: cria uma conta de convidado só com o apelido. */
  loginAsGuest: (nickname: string) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)
