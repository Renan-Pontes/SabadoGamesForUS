import { ranking } from '../../engine/helpers'
import { scatter } from '../../ui/motion'
import { HECKLES, LAST_DRUM, ROUNDS, type RoundKind } from './content'
import { LATE_WINDOW_MS, hiddenIndex, marksOf, type Pop, type State } from './engine'

/** Contas das telas (sem React): que número mostrar, a revelação, os prêmios. */

// ---------------------------------------------------------------------------
// Contagem
// ---------------------------------------------------------------------------

export type CountFace = { kind: 'ready' } | { kind: 'shown'; index: number; value: number } | { kind: 'hidden' }

type Clock = Pick<State, 'kind' | 'startAt' | 'hideAt' | 'zeroAt'>

/** Posição do número da vez, contando também os que ninguém vê. */
function beatIndex(state: Clock, t: number): number {
  const marks = marksOf(state.kind)
  let index = -1
  while (index + 1 < marks.length && state.startAt + marks[index + 1] <= t) index += 1
  return index
}

/** O que a TV mostra agora. Depois que some, é sempre a mesma coisa: nada entrega o zero. */
export function faceAt(state: Clock, t: number): CountFace {
  if (t < state.startAt) return { kind: 'ready' }
  if (t >= state.hideAt) return { kind: 'hidden' }
  const index = Math.max(0, beatIndex(state, t))
  return { kind: 'shown', index, value: ROUNDS[state.kind].numbers[index] }
}

/** Batida que a TV pode tocar agora: a dos números visíveis e, no bumbo, as avisadas na regra. */
export function audibleBeat(state: Clock, t: number): number | null {
  const index = beatIndex(state, t)
  if (index < 0) return null
  if (index < hiddenIndex(state.kind)) return index
  if (state.kind !== 'bumbo') return null
  return ROUNDS.bumbo.numbers[index] >= LAST_DRUM ? index : null
}

export type Lie = { at: number; until: number; value: number; x: number; y: number }

/** Os números de mentira: em hora quebrada, para não virarem um relógio. */
export function liesOf(state: Clock & Pick<State, 'seed'>): Lie[] {
  if (state.kind !== 'mentirosa') return []
  const lies: Lie[] = []
  let at = state.hideAt + 500
  for (let i = 0; at < state.zeroAt + LATE_WINDOW_MS; i += 1) {
    const gap = 480 + Math.round(scatter(i, state.seed % 997) * 1250)
    lies.push({
      at,
      until: at + Math.min(gap - 80, 900),
      value: 1 + Math.floor(scatter(i, (state.seed % 991) + 3) * 9),
      x: 0.24 + scatter(i, (state.seed % 983) + 5) * 0.52,
      y: 0.24 + scatter(i, (state.seed % 977) + 7) * 0.4,
    })
    at += gap
  }
  return lies
}

export type Heckle = { at: number; until: number; text: string; right: boolean; x: number; y: number }

/** Os palpites do tumulto, também em hora quebrada. */
export function hecklesOf(state: Clock & Pick<State, 'seed'>): Heckle[] {
  if (state.kind !== 'tumulto') return []
  const out: Heckle[] = []
  let at = state.hideAt + 250
  const first = state.seed % HECKLES.length
  for (let i = 0; at < state.zeroAt + LATE_WINDOW_MS; i += 1) {
    out.push({
      at,
      until: at + 2300,
      text: HECKLES[(first + i * 5) % HECKLES.length],
      // Pares colados na esquerda, ímpares na direita (frase comprida não sai da TV).
      right: i % 2 === 1,
      x: 0.02 + scatter(i, state.seed % 997) * 0.14,
      y: 0.08 + scatter(i, (state.seed % 991) + 3) * 0.62,
    })
    at += 620 + Math.round(scatter(i, (state.seed % 983) + 5) * 1100)
  }
  return out
}

export function activeAt<T extends { at: number; until: number }>(items: readonly T[], t: number): number[] {
  return items.flatMap((item, index) => (t >= item.at && t < item.until ? [index] : []))
}

// ---------------------------------------------------------------------------
// Tempo por extenso
// ---------------------------------------------------------------------------

/** 1234 → "1,23 s" (sem sinal). */
export function secondsText(ms: number): string {
  return `${(Math.round(Math.abs(ms) / 10) / 100).toFixed(2).replace('.', ',')} s`
}

/** "0,12 s antes", "0,40 s depois", "no zero!", "não estourou". */
export function offText(off: number | null, target = 'zero'): string {
  if (off === null) return 'não estourou'
  if (Math.round(Math.abs(off) / 10) === 0) return `no ${target}!`
  return `${secondsText(off)} ${off < 0 ? 'antes' : 'depois'}`
}

export function targetWord(kind: RoundKind): string {
  return kind === 'subindo' ? 'dez' : 'zero'
}

// ---------------------------------------------------------------------------
// Revelação: as garrafas estouram na ordem em que estouraram de verdade
// ---------------------------------------------------------------------------

/** Quem estourou primeiro vem em cima; quem não estourou, por último. */
export function popOrder(pops: readonly Pop[]): Pop[] {
  return [...pops].sort((a, b) => {
    if (a.off === null) return b.off === null ? 0 : 1
    return b.off === null ? -1 : a.off - b.off
  })
}

export const FIRST_POP_MS = 1200

/** Quando a linha `index` estoura, em ms depois de a revelação abrir. */
export function popMoment(index: number, total: number): number {
  const step = Math.min(700, 4300 / Math.max(1, total - 1))
  return Math.round(FIRST_POP_MS + index * step)
}

/** Quando o vencedor aparece. */
export function verdictMoment(total: number): number {
  return popMoment(Math.max(0, total - 1), total) + 900
}

/** Meia largura da linha do tempo (ms): cabe todo mundo, com um respiro. */
export function trackRange(pops: readonly Pop[]): number {
  const far = Math.max(0, ...pops.map((pop) => Math.abs(pop.off ?? 0)))
  return Math.max(900, Math.ceil((far * 1.12) / 100) * 100)
}

/** Posição na linha do tempo, de 0 a 1 (0,5 = zero). */
export function trackPosition(off: number, range: number): number {
  return Math.min(1, Math.max(0, 0.5 + off / (2 * range)))
}

export function winnersOf(state: Pick<State, 'pops'>): Pop[] {
  return state.pops.filter((pop) => pop.place === 1)
}

// ---------------------------------------------------------------------------
// Fim
// ---------------------------------------------------------------------------

export type Award = { key: string; icon: string; title: string; ids: number[]; detail: string }

/** Prêmios de brincadeira do fim: só sai quem tem número para mostrar. */
export function awards(state: Pick<State, 'stats' | 'roster'>): Award[] {
  const rows = state.roster.map((id) => ({ id, ...(state.stats[id] ?? { pops: 0, sum: 0, early: 0, late: 0, miss: 0, best: null }) }))
  const out: Award[] = []
  const add = (
    key: string,
    icon: string,
    title: string,
    value: (row: (typeof rows)[number]) => number | null,
    better: 'min' | 'max',
    detail: (best: number) => string,
  ) => {
    const scored = rows.flatMap((row) => {
      const v = value(row)
      return v === null ? [] : [{ id: row.id, v }]
    })
    if (!scored.length) return
    const best = better === 'min' ? Math.min(...scored.map((s) => s.v)) : Math.max(...scored.map((s) => s.v))
    const ids = scored.filter((s) => s.v === best).map((s) => s.id)
    if (ids.length <= 3) out.push({ key, icon, title, ids, detail: detail(best) })
  }
  add('sniper', '🎯', 'Rolha teleguiada', (row) => (row.best === null ? null : Math.round(row.best / 10)), 'min', (v) => (v === 0 ? 'cravou o zero' : `${secondsText(v * 10)} do alvo`))
  add('suico', '⌚', 'Relógio suíço da Shopee', (row) => (row.pops >= 3 ? Math.round(row.sum / row.pops / 10) : null), 'min', (v) => `erro médio de ${secondsText(v * 10)}`)
  add('chuveirao', '🚿', 'Chuveirão da festa', (row) => (row.early > 0 ? row.early : null), 'max', (v) => `molhou a festa ${v} ${v === 1 ? 'vez' : 'vezes'}`)
  add('atraso', '🚕', 'Veio de Uber', (row) => (row.late >= 2 ? row.late : null), 'max', (v) => `${v} vezes depois da hora`)
  add('enfeite', '🧊', 'Garrafa de enfeite', (row) => (row.miss > 0 ? row.miss : null), 'max', (v) => `${v} ${v === 1 ? 'garrafa guardada' : 'garrafas guardadas'}`)
  return out.slice(0, 4)
}

export function finalRanking(state: Pick<State, 'scores' | 'roster'>) {
  return ranking(state.scores, state.roster)
}
