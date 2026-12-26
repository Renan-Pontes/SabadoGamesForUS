import { VIRADA_COLORS } from '../../halloween/ui/fonts'
import type { Owner, Pack, Team } from './types'

/**
 * Visual do Palavra-Chave: cartas de papel champanhe na noite da praia, time
 * Azul (onda) contra time Dourado (estrela). Azul e dourado se distinguem em
 * todos os tipos de daltonismo, e cada dono tem também um símbolo próprio.
 */

export const TITLE_FONT = "'Fredoka', 'Rajdhani', sans-serif"
/** Letra condensada: é ela que faz PLAYSTATION caber num quadradinho de 64 px. */
export const WORD_FONT = "'Bebas Neue', 'Rajdhani', sans-serif"

export const PAPER = '#fff4d9'
export const PAPER_SHADE = '#f1dfb4'
export const INK = '#1b1440'
export const { gold: GOLD, pink: PINK, white: WHITE, night: NIGHT } = VIRADA_COLORS

export type Tone = { main: string; deep: string; light: string; ink: string }

export const OWNER_TONE: Record<Owner, Tone> = {
  azul: { main: '#2f7dff', deep: '#124bb0', light: '#9cc8ff', ink: '#ffffff' },
  vermelho: { main: '#ffc21f', deep: '#c47f00', light: '#ffe28a', ink: '#2b1b00' },
  neutro: { main: '#7d7895', deep: '#565170', light: '#c4bfd8', ink: '#ffffff' },
  assassino: { main: '#0d0717', deep: '#000000', light: '#ff7fb4', ink: '#ffffff' },
}

export const TEAM_NAME: Record<Team, string> = { azul: 'Azul', vermelho: 'Dourado' }

export const OWNER_NAME: Record<Owner, string> = {
  azul: 'do Azul',
  vermelho: 'do Dourado',
  neutro: 'de ninguém',
  assassino: 'palavra morta',
}

export const PACKS: { key: Pack; label: string; hint: string }[] = [
  { key: 'mistura', label: '🎉 Mistura', hint: 'um pouco de cada' },
  { key: 'classico', label: '📖 Clássico', hint: 'palavras do dia a dia' },
  { key: 'virada', label: '🎆 Virada e Brasil', hint: 'réveillon, comida, CLT, futebol' },
  { key: 'memes', label: '😂 Memes', hint: 'internet, games e apps' },
]

export const TIMERS = [0, 60, 90, 120] as const

export function timerLabel(seconds: number): string {
  return seconds ? `${seconds} s` : 'Sem tempo'
}
