import type { BaseState, HPlayer } from '../engine/types'

/**
 * Quem já venceu cada jogo nesta noite, guardado na TV: quem repete a vitória
 * no mesmo jogo ganha o "ele fez de novo!". Conta pelo nome, porque o id muda
 * de uma sala para outra.
 */
export type NightWins = Record<string, { at: number; match: string; wins: Record<string, number> }>

const KEY = 'sg_night_wins'
const NIGHT_MS = 12 * 3600_000

/** Campeões da partida: quem tem mais pontos (o jogo que decide de outro jeito diz por `champions`). */
export function topScorers(state: BaseState): number[] {
  const score = (id: number) => state.scores?.[String(id)] ?? 0
  const best = Math.max(0, ...state.roster.map(score))
  return best > 0 ? state.roster.filter((id) => score(id) === best) : []
}

/** Empate de quase todo mundo (partida encerrada cedo) não é vitória: até um terço da mesa, no mínimo uma pessoa. */
export function clearWinners(ids: readonly number[], roster: readonly number[]): readonly number[] {
  return ids.length <= Math.max(1, Math.floor(roster.length / 3)) ? ids : []
}

/** Anota o fim de uma partida. `repeat`: alguém venceu este jogo de novo. A mesma partida só conta uma vez. */
export function recordWin(
  night: NightWins,
  slug: string,
  match: string,
  names: readonly string[],
  now: number,
): { night: NightWins; repeat: boolean } {
  const saved = night[slug]
  const entry = saved && now - saved.at < NIGHT_MS ? saved : null
  if (entry?.match === match) return { night, repeat: false }
  const wins = { ...entry?.wins }
  let repeat = false
  for (const name of new Set(names.map((raw) => raw.trim().toLowerCase()).filter(Boolean))) {
    wins[name] = (wins[name] ?? 0) + 1
    if (wins[name] > 1) repeat = true
  }
  return { night: { ...night, [slug]: { at: now, match, wins } }, repeat }
}

/**
 * Guarda a vitória nesta TV: 'repeat' se alguém repetiu, 'first' se não, null
 * se ninguém venceu ou se a partida já estava anotada (TV recarregada no fim).
 */
export function noteChampions(slug: string, match: string, ids: readonly number[], state: BaseState, players: readonly HPlayer[]): 'first' | 'repeat' | null {
  const winners = clearWinners(ids, state.roster)
  if (!winners.length) return null
  const names = players.filter((player) => winners.includes(player.id)).map((player) => player.name)
  try {
    const before = JSON.parse(localStorage.getItem(KEY) ?? '{}') as NightWins
    const { night, repeat } = recordWin(before, slug, match, names, Date.now())
    if (night === before) return null
    localStorage.setItem(KEY, JSON.stringify(night))
    return repeat ? 'repeat' : 'first'
  } catch {
    return null
  }
}
