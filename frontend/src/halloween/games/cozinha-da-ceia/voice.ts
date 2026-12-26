import type { CozinhaEvent } from './content'
import { championTeam, type CozinhaState } from './engine'

/**
 * Falas da TV, todas fixas (gravadas por uma pessoa): uma no começo de cada
 * rodada, uma no placar e uma no fim. O nome do time aparece na tela e entra
 * na fala só porque os times são sempre os mesmos dois.
 */

const PREP = [
  'Aventais a postos! A ceia vai começar.',
  'Mais uma rodada! Quem cozinha não lava a louça.',
  'De volta ao fogão! Hoje a farofa sai.',
  'Aventais a postos! A meia-noite não espera ninguém.',
] as const

const EVENT: Record<CozinhaEvent, string> = {
  gas: 'Acabou o gás! Só sobrou uma boca no fogão.',
  vo: 'A vó chegou e quer pavê agora! Vale o dobro.',
  lotada: 'O primo trouxe doze amigos! Preparem mais pratos.',
  turbo: 'O tio soprou a brasa! Agora tudo queima mais rápido.',
  gorjeta: 'A tia está postando tudo! Entrega rápida ganha gorjeta em dobro.',
}

const TALLY = {
  laje: ['Rodada da Turma da Laje!', 'A laje serviu primeiro! Que cheiro bom.'],
  praia: ['Rodada da Turma da Praia!', 'A praia levou essa! Com areia e tudo.'],
  empate: ['Empate na cozinha! Ninguém lava a louça ainda.'],
  otimo: ['Três estrelas! A vó pediu a receita.'],
  bom: ['A ceia saiu! Bom trabalho, brigada.'],
  ruim: ['A ceia atrasou! Alguém pede uma pizza.'],
} as const

const FINAL = {
  laje: 'A Turma da Laje venceu a ceia! A louça é da praia.',
  praia: 'A Turma da Praia venceu a ceia! A louça é da laje.',
  empate: 'Empate! Todo mundo come e todo mundo lava a louça.',
  solo: 'A ceia está servida! Feliz ano novo, brigada.',
} as const

const vary = (list: readonly string[], round: number) => list[(Math.max(1, round) - 1) % list.length]

export function prepLine(state: Pick<CozinhaState, 'round' | 'event'>): string {
  return state.event ? EVENT[state.event] : vary(PREP, state.round)
}

export function tallyLine(state: CozinhaState): string {
  const last = state.history[state.history.length - 1]
  if (!last) return ''
  if (state.solo) return vary(last.stars >= 3 ? TALLY.otimo : last.stars >= 1 ? TALLY.bom : TALLY.ruim, last.round)
  if (last.winner === null) return TALLY.empate[0]
  return vary(last.winner === 0 ? TALLY.laje : TALLY.praia, last.round)
}

export function finalLine(state: CozinhaState): string {
  if (state.solo) return FINAL.solo
  const champ = championTeam(state)
  if (champ === null) return FINAL.empate
  return champ === 0 ? FINAL.laje : FINAL.praia
}

export const VOICE_LINES: readonly string[] = [...PREP, ...Object.values(EVENT), ...Object.values(TALLY).flat(), ...Object.values(FINAL)]
