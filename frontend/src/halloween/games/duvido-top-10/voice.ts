import { TOP_LISTS } from './listas'
import type { State, VerdictKind } from './regras'

/** Falas da TV, todas fixas (gravadas): o tema da lista, a dúvida, o resultado e o fim. */

const DOUBT = [
  'Duvido! Leitor, pode conferir.',
  'Opa, alguém não acreditou. Confere aí!',
  'Duvidaram! Agora é com o leitor.',
  'Sentiram cheiro de chute. Vamos ver na lista.',
] as const

const LAST = ['Dez falas e nenhuma dúvida! Última chance de duvidar.'] as const

const RESULT: Record<VerdictKind, readonly string[]> = {
  in: [
    'Está na lista! Quem duvidou perde vida.',
    'Estava lá! Duvidar também custa caro.',
    'Era verdade! Mais fé nos amigos da próxima vez.',
    'Na lista, sim senhor! Quem duvidou paga a conta.',
  ],
  out: [
    'Não está na lista! Chute descoberto.',
    'Não tem isso aí, não! Quem falou perde vida.',
    'Pegaram no pulo! Esse item não existe na lista.',
    'Falou com tanta certeza, e era tudo invenção.',
  ],
  repeat: [
    'Já tinham falado esse! Faltou prestar atenção.',
    'Item repetido não vale. Quem falou perde vida.',
  ],
  time: [
    'O tempo acabou! Quem travou perde vida.',
    'Deu branco! O relógio não perdoa.',
    'Demorou mais que fila de banheiro químico. Perdeu vida!',
  ],
  all: [
    'Saíram todos! Ninguém perde vida. Que turma sabida!',
    'Lista completa! Hoje a mesa está inteligente.',
  ],
  cancel: ['Essa lista não valeu. Ninguém perde vida.', 'Deixa essa para lá. Próxima lista!'],
}

const FINAL = {
  um: [
    'Acabou! Temos a pessoa mais desconfiada da festa.',
    'Fim de jogo! Sobrou uma só, e ninguém duvida mais.',
    'Temos um vencedor! Pode abrir o espumante.',
  ],
  empate: ['Fim de jogo com empate na frente! Dividam o espumante.'],
} as const

const TITLES = [...new Set(TOP_LISTS.map((list) => list.title))]

/** Sem os títulos: o que é fala do jogo mesmo. */
export const GAME_LINES: readonly string[] = [
  ...DOUBT,
  ...LAST,
  ...Object.values(RESULT).flat(),
  ...FINAL.um,
  ...FINAL.empate,
]

export const VOICE_LINES: readonly string[] = [...GAME_LINES, ...TITLES]

function choose(list: readonly string[], seed: number): string {
  return list[Math.abs(Math.trunc(seed)) % list.length]
}

/** A fala do momento, ou '' se a TV fica calada. */
export function spokenFor(
  state: Pick<State, 'phase' | 'over' | 'round' | 'seq' | 'list' | 'verdict' | 'lives'>,
): string {
  if (state.over) {
    const top = Math.max(0, ...Object.values(state.lives))
    return Object.values(state.lives).filter((lives) => lives === top).length === 1 ? choose(FINAL.um, state.seq) : FINAL.empate[0]
  }
  if (state.phase === 'intro') return state.list.title
  if (state.phase === 'last') return LAST[0]
  if (state.phase === 'verdict') return choose(DOUBT, state.round)
  if (state.phase === 'result' && state.verdict) return choose(RESULT[state.verdict.kind], state.round)
  return ''
}
