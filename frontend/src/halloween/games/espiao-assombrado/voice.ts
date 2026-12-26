import type { EspiaoState, Phase } from './engine'
import type { Outcome } from './rules'

/**
 * As falas do "Espião da Virada". São gravadas antes, com voz natural, então
 * todas são FIXAS: sem nome, sem número da rodada, sem montar frase — quem
 * acusou quem fica grande na tela. Onde o momento se repete há variações, e
 * a escolha sai da rodada (igual em toda TV, e sem repetir em seguida).
 */

const REVEAL_ONE = [
  'Olhem a carta no celular, sem mostrar pra ninguém. Um de vocês é o espião.',
  'Carta nova! Escondam o celular do vizinho. Tem um espião na mesa.',
  'Mais uma rodada! Vejam o lugar e façam cara de paisagem.',
  'Celular na mão e tela escondida. O espião está entre vocês.',
] as const

const REVEAL_TWO = [
  'Olhem a carta no celular, sem mostrar pra ninguém. São dois espiões na mesa.',
  'Carta nova! Cuidado: tem dois espiões, e nem eles sabem um do outro.',
  'Mais uma rodada, e com dois espiões. Façam cara de paisagem.',
] as const

const TALK = [
  'Valendo! Quem está na tela começa perguntando.',
  'Podem perguntar! Só não vale entregar o lugar.',
  'Começou! Pergunta boa confunde o espião. Pergunta ruim entrega tudo.',
  'Valendo! Desconfiem de quem responde bonito demais.',
] as const

const REJECTED = [
  'A mesa não comprou. Voltem pra conversa!',
  'Acusação rejeitada. Segue a fofoca!',
  'Não colou. O relógio voltou a correr.',
] as const

const ACCUSE = [
  'Temos uma acusação! Votem no celular.',
  'Eita! Alguém apontou o dedo. É ou não é o espião?',
  'Para tudo! Acusação na mesa. Votem sim ou não.',
  'Chegou a hora da defesa. Fale agora ou fique com a fama.',
] as const

const FINAL_VOTE = [
  'Acabou o tempo! Votem em quem é o espião.',
  'Chega de conversa! Cada um vota em um suspeito.',
  'O tempo voou, igual ao ano. Votem no espião!',
] as const

const LAST_CHANCE = [
  'É espião! Mas ainda tem uma chance de adivinhar o lugar.',
  'Pegaram um espião! Silêncio total, que lá vem o chute.',
] as const

const RESULT: Record<Outcome, readonly string[]> = {
  caught: ['Pegamos o espião! A mesa venceu.', 'Espião desmascarado! Ponto pra mesa.', 'Caiu a máscara! A mesa levou essa.'],
  escaped: ['Foi pego, mas acertou o lugar! Vitória dos espiões.', 'Que saída! O espião acertou o lugar e escapou.'],
  'guess-right': ['O espião descobriu o lugar! Vitória da espionagem.', 'Acertou em cheio! O espião sabia mais que vocês.'],
  'guess-wrong': ['O espião chutou errado! A mesa venceu.', 'Chutou pra fora! Ponto pra mesa.'],
  innocent: ['Vocês condenaram um inocente! Os espiões agradecem.', 'Era inocente! Alguém aqui deve um pedido de desculpas.', 'Injustiça! O espião está rindo até agora.'],
  tie: ['A mesa não decidiu, e o espião escapou.', 'Ninguém foi condenado. O espião saiu de fininho.'],
  everyone: ['Todo mundo era espião! Ninguém sabia de nada.'],
  'nobody-convicted': ['Não tinha espião nenhum! Condenaram alguém à toa.'],
  'nobody-free': ['Não tinha espião! Vocês desconfiaram do vento.'],
}

const FINAL = ['Fim de jogo! Uma salva de fogos pra quem venceu!', 'Acabou! Olhem quem começa o ano na frente.'] as const
const FINAL_EMPTY = 'Fim de jogo! Ninguém pontuou. Ano que vem vocês conseguem.'

/** Aviso falado quando falta um minuto de conversa. */
export const LAST_MINUTE_LINE = 'Falta um minuto de conversa!'

/** Toda fala que a TV deste jogo pode pedir (o integrador grava esta lista). */
export const VOICE_LINES: readonly string[] = [
  ...REVEAL_ONE,
  ...REVEAL_TWO,
  ...TALK,
  ...REJECTED,
  ...ACCUSE,
  ...FINAL_VOTE,
  ...LAST_CHANCE,
  ...Object.values(RESULT).flat(),
  ...FINAL,
  FINAL_EMPTY,
  LAST_MINUTE_LINE,
]

function pickLine(lines: readonly string[], turn: number): string {
  return lines[Math.abs(Math.trunc(turn)) % lines.length]
}

/** A fala da revelação: a variação sai da rodada. */
export function resultLine(outcome: Outcome, round: number): string {
  return pickLine(RESULT[outcome], round)
}

/**
 * O que o apresentador fala ao entrar em cada momento (no máximo uma fala por
 * fase; '' = fica quieto). Igual em rodada normal e maluca, para não
 * entregar o segredo.
 */
export function spokenLine(state: Pick<EspiaoState, 'round' | 'seg' | 'spyCount' | 'result' | 'scores'>, phase: Phase): string {
  const { round, seg } = state
  switch (phase) {
    case 'reveal':
      return pickLine(state.spyCount > 1 ? REVEAL_TWO : REVEAL_ONE, round - 1)
    case 'talk':
      return seg > 0 ? pickLine(REJECTED, round + seg) : pickLine(TALK, round - 1)
    case 'accuse':
      return pickLine(ACCUSE, round + seg)
    case 'final_vote':
      return pickLine(FINAL_VOTE, round - 1)
    case 'last_chance':
      return pickLine(LAST_CHANCE, round)
    case 'result':
      return state.result ? resultLine(state.result.outcome, round) : ''
    case 'final':
      return Object.values(state.scores).some((score) => score > 0) ? pickLine(FINAL, round) : FINAL_EMPTY
    default:
      return ''
  }
}
