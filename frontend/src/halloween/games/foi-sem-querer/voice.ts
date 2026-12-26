import { ALL_BLACKS, BLACKS } from './cards'
import { champions, type FsqState } from './engine'

/**
 * Falas da TV, gravadas antes: texto fixo, sem nome nem número sorteado. A TV
 * só fala o que `speechFor` devolve, e tudo que ela devolve sai daqui. No modo
 * Leitor a TV nunca lê carta: quem lê é gente.
 */
const LINES = {
  opening: [
    'Atenção: jogo para maiores de dezoito. Mande a vovó dormir, ou deixe ela ganhar.',
    'Este jogo é para adultos. Se alguém se ofender, foi sem querer.',
  ],
  readerPlay: [
    'Leitor, é com você. Capricha na voz de locutor.',
    'Carta nova! O leitor lê, o resto passa vergonha.',
    'Leitor da vez, de pé e com dignidade. Pode ler.',
  ],
  reveal: [
    'Acabou! Vamos ver o tamanho do estrago.',
    'Cartas na mesa. Ninguém olha para o autor.',
    'Hora da verdade. Quem escreveu isso precisa de terapia.',
    'Preparem a cara de paisagem.',
  ],
  read: ['Todo mundo jogou. Leitor, pode virar a primeira.', 'Silêncio na sala! O leitor vai abrir as cartas.'],
  vote: [
    'Votem na melhor. Na sua não vale, espertinho.',
    'Hora do voto! Escolham a mais indecente.',
    'Qual merece o prêmio? Votem no celular.',
  ],
  rescue: ['O leitor sumiu! A mesa vota no lugar dele.'],
  result: [
    'Temos uma vencedora! E um culpado.',
    'Essa ganhou. Podem apontar para o autor.',
    'Parabéns! Sua mãe estaria preocupada.',
    'Venceu a pior pessoa da rodada.',
  ],
  tie: ['Empatou! Ponto para todos os culpados.', 'Deu empate. Tem mais de um doente nesta sala.'],
  solo: ['Só uma pessoa jogou. Ganhou sem adversário.'],
  none: ['Ninguém jogou? Que mesa mais comportada.', 'Rodada sem vencedor. Que vergonha, mas do jeito errado.'],
  final: [
    'Fim de jogo! Palmas para a pior pessoa da noite.',
    'Acabou! Agora finjam que nada disso foi dito.',
  ],
  finalTie: ['Fim de jogo, com empate no topo. Dividam a culpa e o champanhe.'],
} as const

export const PHASE_LINES: readonly string[] = Object.values(LINES).flat()
export const VOICE_LINES: readonly string[] = [...PHASE_LINES, ...ALL_BLACKS.map((card) => card.fala)]

/** Escolha estável: a mesma fala na mesma rodada, sem repetir a da anterior. */
const choose = (lines: readonly string[], state: Pick<FsqState, 'seed' | 'round'>) => lines[(state.seed + state.round) % lines.length]

/** A fala do momento, ou null quando a TV fica quieta. */
export function speechFor(state: FsqState): string | null {
  if (state.over) return choose(champions(state).length > 1 ? LINES.finalTie : LINES.final, state)
  switch (state.phase) {
    case 'opening':
      return choose(LINES.opening, state)
    case 'play':
      return state.mode === 'reader' ? choose(LINES.readerPlay, state) : (BLACKS.get(state.black)?.fala ?? null)
    case 'reveal':
      return state.table.length === 1 ? choose(LINES.reveal, state) : null
    case 'read':
      return state.table.length === 0 ? choose(LINES.read, state) : null
    case 'vote':
      return choose(state.rescue ? LINES.rescue : LINES.vote, state)
    case 'result': {
      const { how, winners } = state.result ?? { how: 'none', winners: [] }
      if (how === 'none' || how === 'silent') return choose(LINES.none, state)
      if (how === 'solo') return choose(LINES.solo, state)
      return choose(winners.length > 1 ? LINES.tie : LINES.result, state)
    }
    default:
      return null
  }
}
