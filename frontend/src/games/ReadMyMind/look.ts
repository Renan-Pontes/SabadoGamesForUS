import type { GameAccent } from '../theme'
import { FESTIVE_ROUND_FONT } from '../../halloween/ui/fonts'

/**
 * Visual da Mente da Virada: uma canga de praia estendida no deck, cartas
 * com fogos, vidas que são taças e um prédio da orla que acende uma janela
 * por nível. Só constantes — os componentes ficam nos .tsx.
 */

/** Nome que aparece nas telas (o do catálogo vem do backend). */
export const GAME_TITLE = 'Mente da Virada'

/** Fonte dos números das cartas: redonda, grossa, lê bem a 3 m. */
export const NUMBER_FONT = FESTIVE_ROUND_FONT

/** Títulos curtos: a mesma redonda, para a tela ter uma voz só. */
export const TITLE_FONT = FESTIVE_ROUND_FONT

export const NIGHT = {
  gold: '#ffd23f',
  goldLight: '#ffe07a',
  pink: '#ff4f9a',
  coral: '#ff7a59',
  violet: '#9b6bff',
  cyan: '#38d6ff',
  green: '#3ee08f',
  cream: '#fffaf0',
  creamShade: '#ffe9c4',
  /** Tintas das cartas: baixas, médias e altas. */
  inkLow: '#0a5f86',
  inkMid: '#9a5b00',
  ink: '#a10f5c',
  wood: '#8a5a34',
  woodDark: '#4a2c1a',
  woodLight: '#b98352',
  cloth: '#3a1a86',
  clothDark: '#150b45',
} as const

/** Acento para o GameShell (host/celular): dourado de fogos com rosa. */
export const NIGHT_ACCENT: GameAccent = {
  main: NIGHT.gold,
  light: NIGHT.pink,
  glow: 'rgba(255, 210, 63, 0.42)',
  contrast: '#1f1402',
  sigil: '🧠',
}

/** Cores das taças (as vidas), na ordem em que aparecem. */
export const GLASS_COLORS = [NIGHT.gold, NIGHT.pink, NIGHT.cyan, NIGHT.green, NIGHT.violet] as const

/** Quem aparece em cada janela do prédio quando ela acende (níveis 1–10). */
export const WINDOW_TREATS = ['🍇', '🩴', '🥥', '🐶', '🍲', '🌊', '🕺', '🦫', '🥂', '🎆'] as const
