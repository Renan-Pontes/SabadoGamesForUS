import type { Mistake, TableSnap } from './view'

/**
 * Falas da TV, todas fixas (gravadas por uma pessoa). A carta jogada não é
 * lida e nenhum nome é falado: quem se adiantou aparece na tela. São só o
 * começo de cada nível, o erro, a demora, o nível vencido e o fim.
 */

const LEVEL = [
  'Valendo! Joguem as cartas em ordem, sem falar nada.',
  'Nível dois! Continuem sem abrir a boca.',
  'Nível três! Respirem juntos.',
  'Nível quatro! A telepatia está esquentando.',
  'Nível cinco! Metade do caminho.',
  'Nível seis! Olho no olho.',
  'Nível sete! Um para cada ondinha.',
  'Nível oito! Confiem no silêncio.',
  'Nível nove! Falta pouquinho.',
  'Nível dez! É agora ou só ano que vem.',
] as const

const LEVEL_DONE = [
  'Nível completo! Acendeu mais uma janela.',
  'Passaram! Que sintonia bonita.',
  'Nível completo! Parece até combinado.',
  'Conseguiram! Ninguém falou nada, né?',
] as const

const LAST_DONE = 'Último nível completo! O prédio inteiro acendeu.'

const MISTAKE = [
  'Ops! Alguém ainda tinha uma carta menor.',
  'Calma! Tinha carta menor escondida.',
  'Adiantou demais! A menor ainda estava na mão.',
] as const

const MISTAKE_SELF = 'Ops! A carta menor estava na própria mão.'

const FINAL = {
  team: 'Vitória! Vocês viraram o ano no mesmo pensamento.',
  one: 'Temos um telepata! Feliz ano novo.',
  coopLost: 'Acabaram as taças. Fim de jogo!',
  none: 'Fim de jogo!',
} as const

/** Ninguém jogou a tempo: no co-op quebra uma taça; no contra, alguém sai. */
export const TIMEOUT_LINE = 'Demoraram demais! Quebrou uma taça.'
export const TIMEOUT_VERSUS_LINE = 'O tempo acabou! Alguém saiu do jogo.'

export function newLevelLine(round: number): string {
  return LEVEL[Math.max(0, Math.min(LEVEL.length, round) - 1)]
}

export function levelDoneLine(round: number, maxRounds: number): string {
  return round >= maxRounds ? LAST_DONE : LEVEL_DONE[(Math.max(1, round) - 1) % LEVEL_DONE.length]
}

/** O erro, falado: sem nome e sem número (eles ficam na tela). */
export function mistakeSpoken(m: Pick<Mistake, 'hidden' | 'cutterId' | 'card'>): string {
  const low = m.hidden[0]
  if (low && low.playerId === m.cutterId) return MISTAKE_SELF
  return MISTAKE[m.card % MISTAKE.length]
}

export function finalLine(snap: Pick<TableSnap, 'winner' | 'mode'>): string {
  if (!snap.winner) return snap.mode === 'coop' ? FINAL.coopLost : FINAL.none
  return snap.winner === 'team' ? FINAL.team : FINAL.one
}

export const VOICE_LINES: readonly string[] = [
  ...LEVEL,
  ...LEVEL_DONE,
  LAST_DONE,
  ...MISTAKE,
  MISTAKE_SELF,
  TIMEOUT_LINE,
  TIMEOUT_VERSUS_LINE,
  ...Object.values(FINAL),
]
