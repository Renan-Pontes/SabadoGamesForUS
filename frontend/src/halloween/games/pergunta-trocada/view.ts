import type { CSSProperties } from 'react'
import type { MusicTrack, SfxName } from '../../audio'
import { listNames, nameOf } from '../../engine/helpers'
import type { HPlayer } from '../../engine/types'
import type { RevealTone } from '../../ui'
import { KIND_HINT, type AnswerKind } from './content'
import { CONSOLATION_POINTS, ESCAPE_POINTS, GROUP_POINTS, SHARP_BONUS, type Phase, type PtResult, type State } from './engine'

/**
 * Auxiliares das telas da "Pergunta Trocada" (TV e celular): textos de cada
 * desfecho, narração, trilha por fase, tempos da revelação e vibração. Ficam
 * fora dos .tsx porque o react-refresh pede que esses arquivos exportem só
 * o componente.
 */

/** Linha do tempo da revelação na TV (ms desde o começo do `result`). */
export const REVEAL_TIMING = {
  /** Até aqui: o mais votado na mesa (com a visita desconfiada espiando no canto). */
  zoomEnd: 2600,
  /** Até aqui: o rufar "E o impostor era…". */
  drumEnd: 4600,
  /** Até aqui: a manchete em tela cheia (BigReveal). */
  bigEnd: 8600,
} as const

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

/** "1:05" (arredonda para cima, como o relógio de prazo). */
export function clock(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return '–:––'
  const total = Math.ceil(Math.max(0, ms) / 1000)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export function pointsLabel(points: number): string {
  return `${points} ${points === 1 ? 'ponto' : 'pontos'}`
}

/** Dica do tipo de resposta, com o teclado certo no celular. */
export function kindHint(kind: AnswerKind) {
  const hint = KIND_HINT[kind] ?? KIND_HINT.curta
  return { ...hint, inputMode: kind === 'numero' ? ('numeric' as const) : ('text' as const) }
}

/** A resposta de alguém, como a TV escreve (quem não respondeu fica de bico fechado). */
export function answerText(answers: Record<string, string> | undefined, id: number): string | null {
  const text = answers?.[String(id)]
  return typeof text === 'string' && text ? text : null
}

/** Grade das cartas da mesa: colunas por quantidade de gente (até 15 cabem na TV). */
export function tableColumns(count: number): number {
  if (count <= 4) return 2
  if (count <= 9) return 3
  if (count <= 12) return 4
  return 5
}

/**
 * Trilha da TV: a música da virada na maior parte do tempo, a contagem
 * regressiva na votação e na revelação (tensão) e a festa no fim.
 */
export function trackFor(phase: Phase, over: boolean): MusicTrack {
  if (over) return 'festa'
  return phase === 'vote' || phase === 'result' ? 'contagem' : 'virada'
}

/** Fases em que efeito aleatório da TV atrapalharia (respostas, votação e revelação). */
export function holdsScares(phase: Phase, over: boolean): boolean {
  return over || phase === 'answers' || phase === 'vote' || phase === 'result'
}

export type RevealCopy = {
  icon: string
  /** Manchete da revelação (BigReveal). */
  title: string
  subtitle: string
  tone: RevealTone
  /** Som da manchete. */
  sound: SfxName
  /** Quem venceu, curtinho (placa da TV). */
  headline: string
}

/** O que a TV mostra na revelação de cada desfecho. */
export function revealCopy(result: PtResult, players: readonly HPlayer[]): RevealCopy {
  const impostor = nameOf(players, result.impostor)
  const accused = nameOf(players, result.accused)
  if (result.impostor === null) {
    return {
      icon: '😇',
      title: 'NÃO TINHA IMPOSTOR!',
      subtitle: result.top.length
        ? `Todo mundo recebeu a mesma pergunta. ${namesOf(players, result.top)} leva +${CONSOLATION_POINTS} de consolação`
        : 'Todo mundo recebeu a mesma pergunta, e ninguém votou!',
      tone: 'ghost',
      sound: 'cork',
      headline: '😇 Rodada sem impostor',
    }
  }
  if (result.caught) {
    return {
      icon: '🎯',
      title: `PEGARAM ${impostor.toUpperCase()}!`,
      subtitle: `${impostor} recebeu outra pergunta. A mesa ganha +${GROUP_POINTS} (e +${GROUP_POINTS + SHARP_BONUS} quem votou nele)`,
      tone: 'toxic',
      sound: 'win',
      headline: '🎉 A mesa venceu',
    }
  }
  if (result.accused !== null) {
    return {
      icon: '😇',
      title: `${accused.toUpperCase()} ERA INOCENTE!`,
      subtitle: `O impostor era ${impostor}, que escapou: +${ESCAPE_POINTS}`,
      tone: 'blood',
      sound: 'boing',
      headline: '🥸 O impostor escapou',
    }
  }
  return {
    icon: '🥸',
    title: `ERA ${impostor.toUpperCase()}!`,
    subtitle: result.top.length ? `Deu empate na votação: ${impostor} escapou e leva +${ESCAPE_POINTS}` : `Ninguém votou: ${impostor} escapou e leva +${ESCAPE_POINTS}`,
    tone: 'pumpkin',
    sound: 'horn',
    headline: '🥸 O impostor escapou',
  }
}

/**
 * Visita depois da manchete: alguém da turma da virada aparece quando a mesa
 * passou vergonha (condenou inocente ou caçou impostor que não existia).
 */
export function revealMeme(result: PtResult): 'cameo' | null {
  if (result.impostor === null) return 'cameo'
  return !result.caught && result.accused !== null ? 'cameo' : null
}

/** Provocações que passam na TV durante a conversa (uma de cada vez). */
export const TALK_TEASERS = [
  '“Eu li errado” também é uma defesa.',
  'Quem se explica demais está suando frio.',
  'Resposta estranha pode ser só o seu amigo mesmo.',
  'O caramelo da rua já sabe quem é.',
  'Peça pra pessoa repetir a pergunta. Olho no olho.',
  'Quem ficou quieto agora? Pois é.',
  'Se colar, colou. Se não colar, a pergunta era outra.',
  'Tia do zap já teria espalhado o nome do culpado.',
] as const
export const TEASER_MS = 9000

export function talkTeaser(round: number, elapsedMs: number): string {
  return TALK_TEASERS[(round * 3 + Math.floor(Math.max(0, elapsedMs) / TEASER_MS)) % TALK_TEASERS.length]
}

export type MyOutcome = { icon: string; title: string; good: boolean | null }

/** O desfecho do ponto de vista de quem segura o celular. */
export function myOutcome(result: PtResult, meId: number): MyOutcome {
  if (result.impostor === null) {
    if (result.top.includes(meId)) return { icon: '😇', title: 'Inocente injustiçado!', good: true }
    return { icon: '😇', title: 'Não tinha impostor!', good: null }
  }
  if (result.impostor === meId) {
    return result.caught ? { icon: '🥶', title: 'Pegaram você…', good: false } : { icon: '😎', title: 'Você escapou!', good: true }
  }
  if (result.caught) {
    return result.sharp.includes(meId)
      ? { icon: '🎯', title: 'Você votou certo!', good: true }
      : { icon: '🎉', title: 'A mesa pegou o impostor!', good: true }
  }
  return { icon: '😱', title: 'O impostor escapou…', good: false }
}

/** Pontos ganhos por alguém nesta rodada. */
export function gainOf(state: Pick<State, 'result'>, id: number): number {
  return state.result?.gains[String(id)] ?? 0
}
