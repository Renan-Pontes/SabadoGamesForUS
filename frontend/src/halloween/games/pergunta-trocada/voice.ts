import { PAIRS } from './content'
import type { Phase, PtResult, State } from './engine'

/**
 * As falas da "Pergunta Trocada". São gravadas antes, com voz natural, então
 * todas são FIXAS: sem nome, sem número da rodada, sem montar frase — quem
 * era o impostor fica grande na tela. A pergunta de verdade é lida inteira,
 * então as duas perguntas de cada par entram na lista.
 */

const QUESTION = [
  'Pergunta no celular! Alguém aqui recebeu outra, e nem sabe.',
  'Chegou pergunta nova. Respondam sem mostrar pra ninguém.',
  'Mais uma! Respondam curtinho e de verdade.',
  'Olhem o celular. Será que a sua é igual à do vizinho?',
] as const

const LAST_QUESTION = 'Última pergunta! Capricha, que ainda dá pra virar o jogo.'

const VOTE = [
  'Hora de votar! Quem recebeu a pergunta trocada?',
  'Chega de papo. Votem em quem respondeu esquisito.',
  'Votação aberta! Confiem no faro, não na amizade.',
  'Apontem o dedo no celular. Quem está disfarçando?',
] as const

const CAUGHT = ['Pegaram o impostor! Ponto pra mesa.', 'Acertaram em cheio! O disfarce caiu.', 'Achado! A resposta entregou tudo.'] as const
const INNOCENT = ['Era inocente! O impostor está rindo até agora.', 'Condenaram a pessoa errada! O impostor escapou.', 'Que injustiça! Alguém deve um pedido de desculpas.'] as const
const TIE = ['Deu empate, e o impostor saiu de fininho!', 'A mesa não decidiu. O impostor agradece.'] as const
const SILENT = 'Ninguém votou! Assim o impostor nem se esforça.'
const NOBODY = 'Não tinha impostor! Todo mundo recebeu a mesma pergunta.'

const FINAL = ['Fim de jogo! Uma salva de fogos pra quem venceu!', 'Acabou! Olhem quem começa o ano na frente.'] as const
const FINAL_EMPTY = 'Fim de jogo! Ninguém pontuou. Ano que vem vocês conseguem.'

/** As falas de apresentador (o resto da lista são as perguntas). */
export const HOST_LINES: readonly string[] = [...QUESTION, LAST_QUESTION, ...VOTE, ...CAUGHT, ...INNOCENT, ...TIE, SILENT, NOBODY, ...FINAL, FINAL_EMPTY]

/** Toda fala que a TV deste jogo pode pedir (o integrador grava esta lista). */
export const VOICE_LINES: readonly string[] = [...HOST_LINES, ...PAIRS.flatMap((pair) => [pair.a, pair.b])]

function pickLine(lines: readonly string[], turn: number): string {
  return lines[Math.abs(Math.trunc(turn)) % lines.length]
}

/** O resultado da rodada: a variação sai da rodada. */
export function resultLine(result: PtResult, round: number): string {
  if (result.impostor === null) return NOBODY
  if (result.caught) return pickLine(CAUGHT, round)
  if (result.accused !== null) return pickLine(INNOCENT, round)
  return result.top.length ? pickLine(TIE, round) : SILENT
}

/**
 * O que o apresentador fala ao entrar em cada momento (uma fala por fase; ''
 * = fica quieto). Igual em rodada normal e sem impostor. As respostas na mesa
 * não têm fala: é a hora de a sala ler em silêncio. Na conversa ele lê só a
 * pergunta de verdade.
 */
export function spokenLine(state: Pick<State, 'round' | 'totalRounds' | 'realQuestion' | 'result' | 'scores'>, phase: Phase): string {
  const { round } = state
  switch (phase) {
    case 'question':
      return round === state.totalRounds && round > 1 ? LAST_QUESTION : pickLine(QUESTION, round - 1)
    case 'talk':
      return state.realQuestion ?? ''
    case 'vote':
      return pickLine(VOTE, round - 1)
    case 'result':
      return state.result ? resultLine(state.result, round) : ''
    case 'final':
      return Object.values(state.scores).some((score) => score > 0) ? pickLine(FINAL, round) : FINAL_EMPTY
    default:
      return ''
  }
}
