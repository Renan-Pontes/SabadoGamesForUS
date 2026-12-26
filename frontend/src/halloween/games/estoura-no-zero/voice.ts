import type { RoundKind } from './content'
import type { State } from './engine'

/**
 * Falas da TV, todas fixas (são gravadas por uma pessoa): a regra da rodada,
 * o resultado e o fim. Durante a contagem a TV fica calada — uma fala ali
 * daria a noção de tempo que o jogo quer tirar.
 */

const INTRO: Record<RoundKind, string> = {
  classica: 'Um segundo por número. Quando ele sumir, continue contando na cabeça.',
  atrasada: 'O Uber demorou! A contagem já começa no sete.',
  pagode: 'Contagem no pagode: um número demorado e dois ligeiros. Siga o balanço!',
  mentirosa: 'TV mentirosa! Depois do seis, todo número que aparecer é mentira.',
  tumulto: 'Contagem no tumulto! A praia inteira vai tentar te distrair.',
  subindo: 'Agora a conta sobe! Estoure a garrafa no dez.',
  lenta: 'Contagem do tio: cada número dura um segundo e meio.',
  timida: 'Contagem tímida! Ela só mostra três números e se esconde.',
  bumbo: 'O número some, mas o bumbo bate até o três.',
  apressada: 'Contagem com pressa! Cada número passa mais rápido que o anterior.',
  dupla: 'Champanhe a dois! Vale a média do grupo, então todo mundo estoura.',
  virada: 'A grande virada! Última contagem do ano, valendo o dobro.',
}

const RESULT = {
  mosca: [
    'Na mosca! Isso foi exatamente no zero.',
    'No zero cravado! Parece que engoliu um relógio.',
    'Que precisão! Pode comandar a contagem da praia.',
    'Cravou! O ano novo agradece a pontualidade.',
  ],
  perto: [
    'Foi por um fio de espumante! Que pontaria.',
    'Quase no zero! Já dá para brindar.',
    'Bem pertinho! O relógio interno está em dia.',
    'Boa! Essa rolha voou na hora certa.',
  ],
  longe: [
    'Ninguém chegou muito perto, mas alguém tinha que ganhar.',
    'O mais perto passou longe. Valeu a intenção!',
    'Cada um está em um fuso horário diferente.',
    'Essa contagem foi por conta do tio.',
  ],
  ninguem: [
    'Ninguém acertou essa. A praia ficou só na água.',
    'Que desastre bonito! Ninguém pontuou nesta rodada.',
    'Nada de brinde desta vez. Próxima contagem!',
  ],
} as const

const FINAL = {
  um: [
    'Feliz ano novo! Temos o melhor relógio interno da festa.',
    'Fim da contagem! Quem ganhou já pode comandar a próxima virada.',
    'Acabou o espumante! Palmas para quem mais acertou o zero.',
  ],
  empate: ['Fim da contagem com empate! Dividam a garrafa.'],
} as const

export const VOICE_LINES: readonly string[] = [
  ...Object.values(INTRO),
  ...Object.values(RESULT).flat(),
  ...Object.values(FINAL).flat(),
]

function choose(list: readonly string[], seed: number): string {
  return list[Math.abs(Math.trunc(seed)) % list.length]
}

export function introSpoken(kind: RoundKind): string {
  return INTRO[kind]
}

/** A fala do resultado: só pelo tamanho do erro de quem ganhou, sem nome nem número. */
export function resultSpoken(state: Pick<State, 'pops' | 'seed' | 'round'>): string {
  const best = state.pops.filter((pop) => pop.place === 1 && pop.dist !== null)
  if (!best.length) return choose(RESULT.ninguem, state.seed + state.round)
  const dist = best[0].dist as number
  const list = dist <= 100 ? RESULT.mosca : dist <= 700 ? RESULT.perto : RESULT.longe
  return choose(list, state.seed + state.round)
}

export function finalSpoken(state: Pick<State, 'scores' | 'roster' | 'seed'>): string {
  const top = Math.max(0, ...state.roster.map((id) => state.scores[id] ?? 0))
  const winners = state.roster.filter((id) => (state.scores[id] ?? 0) === top).length
  return winners === 1 ? choose(FINAL.um, state.seed) : FINAL.empate[0]
}
