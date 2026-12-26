import { ranking, type RankEntry } from '../../engine/helpers'
import { ALMOST, CLEAN, QUESTIONS } from './content'
import type { State } from './engine'

/** Contas das telas: puras, para a TV e o celular mostrarem a mesma coisa. */

export type Portrait = {
  id: number
  trophy: string
  quip: string
  kind: 'trofeu' | 'trave' | 'limpa'
  /** Quantos troféus a pessoa juntou. */
  total: number
}

/**
 * O retrato da turma: cada um com o troféu mais marcante (a maior fatia dos
 * votos; no empate, o mais recente), evitando repetir título na parede.
 * Ninguém fica sem.
 */
export function portraits(state: Pick<State, 'roster' | 'trophies' | 'near' | 'seed'>): Portrait[] {
  const used = new Set<number>()
  return state.roster.map((id, index) => {
    const mine = state.trophies
      .map((trophy, order) => ({ ...trophy, order }))
      .filter((trophy) => trophy.id === id)
      .sort((a, b) => b.share - a.share || b.order - a.order)
    const best = mine.find((trophy) => !used.has(trophy.q)) ?? mine[0]
    const question = best && QUESTIONS[best.q]
    if (question) {
      used.add(best.q)
      return { id, trophy: question.trophy, quip: question.quip, kind: 'trofeu', total: mine.length }
    }
    const near = QUESTIONS[state.near[String(id)]?.q ?? -1]
    if (near) return { id, trophy: `Quase ${near.trophy}`, quip: ALMOST[(state.seed + index) % ALMOST.length], kind: 'trave', total: 0 }
    return { id, ...CLEAN[(state.seed + index) % CLEAN.length], kind: 'limpa', total: 0 }
  })
}

export function finalRanking(state: Pick<State, 'scores' | 'roster'>): RankEntry[] {
  return ranking(state.scores, state.roster)
}

/** Quem ganhou (vazio se ninguém pontuou). */
export function winnersOf(state: Pick<State, 'scores' | 'roster'>): number[] {
  const order = finalRanking(state)
  return order[0]?.score > 0 ? order.filter((entry) => entry.place === 1).map((entry) => entry.id) : []
}

export type Seat = { id: number; x: number; y: number }

/** Lugar de cada um na plateia, em px: uma fileira até 8, duas acima disso. */
export function seatMap(roster: readonly number[], width: number, height: number): Seat[] {
  const rows = roster.length > 8 ? 2 : 1
  const perRow = Math.ceil(roster.length / rows)
  return roster.map((id, index) => {
    const row = Math.floor(index / perRow)
    const inRow = row === rows - 1 ? roster.length - perRow * row : perRow
    const gap = Math.min(width / inRow, 330)
    return {
      id,
      x: width / 2 + (index - perRow * row - (inRow - 1) / 2) * gap,
      y: (height / rows) * (row + 0.5),
    }
  })
}

export function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`
}
