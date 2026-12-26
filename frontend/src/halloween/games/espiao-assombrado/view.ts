import type { CSSProperties } from 'react'
import type { MusicTrack, SfxName } from '../../audio'
import { listNames, nameOf } from '../../engine/helpers'
import type { HPlayer } from '../../engine/types'
import type { RevealTone } from '../../ui'
import type { EspiaoState, Phase, RoundResult } from './engine'
import { winnerOf, type Outcome } from './rules'

/**
 * Auxiliares das telas do "Espião da Virada" (TV e celular): textos de cada
 * desfecho, relógio "m:ss", trilha por fase, piadas da tela e vibração. Ficam
 * fora dos .tsx porque o react-refresh pede que esses arquivos exportem só o
 * componente. As falas da TV moram em voice.ts.
 */

/** "6:05" (arredonda para cima, como o relógio de prazo). */
export function clock(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return '–:––'
  const total = Math.ceil(Math.max(0, ms) / 1000)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export function spiesLabel(count: number): string {
  return count === 1 ? '1 espião' : `${count} espiões`
}

export function namesOf(players: readonly HPlayer[], ids: readonly number[]): string {
  return listNames(ids.map((id) => nameOf(players, id)))
}

/** Entrada escalonada de listas (classe global `stagger-in`). */
export function stagger(index: number): CSSProperties {
  return { '--stagger-index': index } as CSSProperties
}

/** Vibra o celular, se der (desktop e iPhone não vibram — tudo bem). */
export function buzz(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined') navigator.vibrate?.(pattern)
  } catch {
    // Sem vibração.
  }
}

/** Trilha da TV: festa na praia durante o jogo, tensão subindo nas votações e a comemoração no fim. */
export function trackFor(phase: Phase, over: boolean): MusicTrack {
  if (over) return 'festa'
  if (phase === 'accuse' || phase === 'final_vote' || phase === 'last_chance') return 'contagem'
  return 'virada'
}

/** Fases em que piada aleatória da TV atrapalharia (votações e revelações). */
export function holdsScares(phase: Phase, over: boolean): boolean {
  return over || phase === 'accuse' || phase === 'final_vote' || phase === 'last_chance' || phase === 'result'
}

/** O que o desconfiado da TV diz quando ninguém é inocente ("Hmm… TODO MUNDO?"). */
export const EVERYONE_PEEK_NAME = 'TODO MUNDO'

/**
 * Visita da revelação (só na TV, uma vez por partida cada — repetida perde a
 * graça): inocente condenado ou chute errado = uma visita sorteada; todo mundo
 * era espião = o desconfiado de "TODO MUNDO".
 */
export function revealMeme(outcome: Outcome): 'cameo' | 'peek' | null {
  switch (outcome) {
    case 'innocent':
    case 'guess-wrong':
      return 'cameo'
    case 'everyone':
      return 'peek'
    default:
      return null
  }
}

/**
 * Ideias de pergunta que rodam na TV durante a conversa. Servem para quase
 * todo lugar — destravam a mesa e não entregam nada (nem ajudam o espião de
 * graça).
 */
export const QUESTION_IDEAS = [
  'Dá pra ir de chinelo?',
  'Quanto tempo você aguenta aí?',
  'Você levaria sua mãe?',
  'Tem fila?',
  'O que você faz quando chega?',
  'Que cheiro tem esse lugar?',
  'Você iria de novo?',
  'Quanto custa um lanche aí?',
  'Aí o pessoal grita ou cochicha?',
  'O que não pode faltar na mochila?',
  'Dá pra levar o caramelo?',
  'Que música está tocando?',
  'Você postaria uma foto daí?',
  'Quem é a pessoa mais chata desse lugar?',
  'Aí tem ar-condicionado?',
  'O que você faria se acabasse a luz?',
] as const

/** De quanto em quanto tempo a ideia de pergunta troca na TV. */
export const IDEA_MS = 14_000

/** A ideia da vez, pelo tempo que falta de conversa (igual em toda TV, sem sorteio). */
export function questionIdea(round: number, msLeft: number | null): string {
  const step = Math.floor(Math.max(0, msLeft ?? 0) / IDEA_MS)
  return QUESTION_IDEAS[(step + round * 5) % QUESTION_IDEAS.length]
}

/** Provocação embaixo do nome do acusado (varia a cada acusação). */
const ACCUSE_JOKES = [
  'Cara de quem pulou só seis ondinhas.',
  '“Eu posso explicar” não é explicação.',
  'Vai começar 2027 na lista de suspeitos?',
  'Respondeu “depende” em três perguntas seguidas.',
  'O caramelo farejou alguma coisa aí.',
  'Defesa em até trinta segundos, sem chorar.',
] as const

export function accuseJoke(round: number, seg: number): string {
  return ACCUSE_JOKES[(round * 2 + seg) % ACCUSE_JOKES.length]
}

export type RevealCopy = {
  icon: string
  /** Manchete da revelação (BigReveal). */
  title: string
  subtitle: string
  tone: RevealTone
  /** Som depois do rufar. */
  sound: SfxName
  /** Quem venceu, curtinho (placa da TV). */
  headline: string
}

/** O que a TV mostra na revelação de cada desfecho. */
export function revealCopy(result: RoundResult, players: readonly HPlayer[]): RevealCopy {
  const spies = namesOf(players, result.spies)
  const spyWord = result.spies.length > 1 ? 'Os espiões eram' : 'O espião era'
  const convicted = nameOf(players, result.convicted)
  const guesser = nameOf(players, result.guess?.by)
  const place = `${result.place.icon} ${result.place.name}`
  const guessText = result.guess ? `“${result.guess.text}”` : ''
  switch (result.outcome) {
    case 'caught':
      return {
        icon: '🎯',
        title: 'PEGAMOS O ESPIÃO!',
        subtitle: result.guess ? `${convicted} chutou ${guessText} — era ${place}` : `${convicted} não adivinhou o lugar a tempo`,
        tone: 'toxic',
        sound: 'cheer',
        headline: '🎉 A mesa venceu',
      }
    case 'escaped':
      return {
        icon: '😎',
        title: `${convicted.toUpperCase()} ESCAPOU!`,
        subtitle: `Foi pego, mas acertou o lugar: ${place}`,
        tone: 'blood',
        sound: 'horn',
        headline: '🕵️ Os espiões venceram',
      }
    case 'guess-right':
      return {
        icon: '🎆',
        title: `${guesser.toUpperCase()} ACERTOU!`,
        subtitle: `O espião adivinhou o lugar: ${place}`,
        tone: 'pumpkin',
        sound: 'cork',
        headline: '🕵️ Os espiões venceram',
      }
    case 'guess-wrong':
      return {
        icon: '❌',
        title: 'CHUTE ERRADO!',
        subtitle: `${guesser} era espião e chutou ${guessText} — era ${place}`,
        tone: 'toxic',
        sound: 'fail',
        headline: '🎉 A mesa venceu',
      }
    case 'innocent':
      return {
        icon: '😇',
        title: `${convicted.toUpperCase()} ERA INOCENTE!`,
        subtitle: `${spyWord} ${spies}`,
        tone: 'blood',
        sound: 'boing',
        headline: '🕵️ Os espiões venceram',
      }
    case 'tie':
      return {
        icon: '🕵️',
        title: `${spyWord.toUpperCase()} ${spies.toUpperCase()}!`,
        subtitle: result.spies.length > 1 ? 'Ninguém foi condenado — saíram ilesos' : 'Ninguém foi condenado — saiu ileso',
        tone: 'blood',
        sound: 'horn',
        headline: '🕵️ Os espiões venceram',
      }
    case 'everyone':
      return {
        icon: '🤡',
        title: 'TODO MUNDO ERA ESPIÃO!',
        subtitle: `Ninguém sabia o lugar: era ${place}`,
        tone: 'pumpkin',
        // O desconfiado de "TODO MUNDO" vem logo em seguida.
        sound: 'boing',
        headline: '🤡 Rodada maluca — sem pontos',
      }
    case 'nobody-convicted':
      return {
        icon: '😇',
        title: 'NÃO TINHA ESPIÃO!',
        subtitle: `${convicted} foi condenado à toa: +2 de indenização`,
        tone: 'ghost',
        sound: 'ding',
        headline: '😇 Rodada maluca',
      }
    case 'nobody-free':
      return {
        icon: '😇',
        title: 'NÃO TINHA ESPIÃO!',
        subtitle: 'Desconfiaram do vento: +1 de brinde pra todo mundo',
        tone: 'ghost',
        sound: 'cork',
        headline: '😇 Rodada maluca',
      }
  }
}

export type MyOutcome = { icon: string; title: string; good: boolean | null }

/** O desfecho do ponto de vista de quem segura o celular. */
export function myOutcome(result: RoundResult, meId: number): MyOutcome {
  const winner = winnerOf(result.outcome)
  const iWasSpy = result.spies.includes(meId)
  if (result.outcome === 'everyone') return { icon: '🤡', title: 'Todo mundo era espião!', good: null }
  if (winner === 'none') {
    if (result.convicted === meId) return { icon: '😇', title: 'Inocente injustiçado!', good: true }
    return { icon: '😇', title: 'Não tinha espião!', good: null }
  }
  if (winner === 'table') {
    if (!iWasSpy) return { icon: '🎉', title: 'A mesa venceu!', good: true }
    if (result.convicted === meId) return { icon: '📸', title: 'Você foi pego…', good: false }
    if (result.guess?.by === meId) return { icon: '📸', title: 'Você errou o chute…', good: false }
    return { icon: '🫠', title: 'A mesa venceu os espiões…', good: false }
  }
  return iWasSpy ? { icon: '😎', title: 'Você venceu, espião!', good: true } : { icon: '😱', title: 'O espião venceu…', good: false }
}

/** Pontos ganhos por alguém nesta rodada. */
export function gainOf(state: EspiaoState, id: number): number {
  return state.result?.gains[String(id)] ?? 0
}
