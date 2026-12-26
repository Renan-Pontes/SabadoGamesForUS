import type { ChaosId } from './content'
import { winningTeam, type FpState } from './engine'

/**
 * Falas da TV, todas fixas (gravadas por uma pessoa): uma por rodada e uma no
 * fim. Os dois times são sempre os mesmos, por isso o nome deles pode entrar.
 */

const OPEN = ['Fábrica aberta! Confiram as peças no celular.', 'O show é hoje e nada está pronto. Fábrica aberta!'] as const

const ROUND = [
  'Mais uma rodada! As peças trocaram de dono.',
  'De volta à esteira! Quem tem o pavio dourado?',
  'Peças novas! Gritem com carinho, a vizinha está ouvindo.',
] as const

const CHAOS_LINE: Record<ChaosId, string> = {
  invertida: 'O estagiário ligou a esteira ao contrário! Comecem pelo selo.',
  vip: 'Chegou encomenda do camarote! Pedido com estrela vale o dobro.',
  'sem-pavio': 'Molhou a caixa de pavio! Nesta rodada, nada de pavio.',
  pressa: 'Já são onze e cinquenta! Menos tempo, mais pontos.',
  troca: 'Troca de turno! As peças mudam de mão no meio da rodada.',
}

const FINAL = {
  r: 'Vitória da Turma do Estouro! O céu é de vocês.',
  g: 'Vitória da Turma do Brilho! O céu é de vocês.',
  empate: 'Empate na fábrica! Dois shows pelo preço de um.',
  coop: 'A fábrica entregou o show! Feliz ano novo, turma.',
} as const

/** A fala de cada momento (no máximo uma por fase; vazio = silêncio). */
export function narrationFor(state: FpState): string {
  if (state.over) {
    if (state.coop || !state.teams?.length) return FINAL.coop
    const win = winningTeam(state)
    return win ? FINAL[win] : FINAL.empate
  }
  if (state.phase !== 'brief') return ''
  if (state.round <= 1) return OPEN[Math.abs(state.seed) % OPEN.length]
  return state.chaos ? CHAOS_LINE[state.chaos] : ROUND[(state.round - 2) % ROUND.length]
}

export const VOICE_LINES: readonly string[] = [...OPEN, ...ROUND, ...Object.values(CHAOS_LINE), ...Object.values(FINAL)]
