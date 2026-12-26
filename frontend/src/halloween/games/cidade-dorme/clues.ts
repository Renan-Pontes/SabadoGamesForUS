import { pick, sample, shuffle } from '../../engine/helpers'
import type { HPlayer } from '../../engine/types'

/**
 * As pistas da "Cidade Dorme". Toda pista é VERDADEIRA e diz a mesma coisa de
 * jeitos diferentes: quantos penetras existem num grupinho de nomes. Isso
 * deixa duas contas possíveis, sem abrir segredo nenhum:
 *
 *  - `suspicion`: a chance de cada um ser penetra só com o que é público;
 *  - `makeClue`: escolhe a pista que ajuda na medida (nunca entrega alguém).
 */

export type ClueKind =
  /** Pelo menos um penetra neste grupo. */
  | 'group'
  /** Dos dois, exatamente um é penetra. */
  | 'pair'
  /** Os dois são do mesmo time. */
  | 'same'
  /** Ninguém aqui é penetra. */
  | 'clean'
  /** Dos que votaram em `target` na última votação, exatamente `count` são penetras. */
  | 'votes'

export type Clue = {
  round: number
  kind: ClueKind
  /** De quem a pista fala (estavam acordados quando ela saiu). */
  ids: number[]
  /** Só em 'votes': quantos penetras há nos `ids`. */
  count: number
  /** Só em 'votes': em quem eles votaram. */
  target: number | null
  /** Só no crachá rasgado: a letra que todos os nomes têm. */
  letter: string | null
  /** Sorteia a historinha da pista (content.ts). */
  flavor: number
  /** Quem os sonâmbulos escolheram para a pista falar. */
  dream: number | null
}

/** O que todo mundo na sala sabe (nada aqui é segredo). */
export type PublicFacts = {
  awake: readonly number[]
  /** Acordados que já se sabe que são convidados. */
  cleared: readonly number[]
  /** Penetras já expulsos. */
  caught: readonly number[]
  /** Quantos penetras ainda estão na festa. */
  left: number
  clues: readonly Clue[]
}

function allows(clue: Clue, crashers: number): boolean {
  switch (clue.kind) {
    case 'group':
      return crashers >= 1
    case 'pair':
      return crashers === 1
    case 'same':
      return crashers !== 1
    case 'clean':
      return crashers === 0
    case 'votes':
      return crashers === clue.count
  }
}

function bitCount(mask: number): number {
  let count = 0
  for (let rest = mask; rest; rest &= rest - 1) count += 1
  return count
}

/** Um grupo vira um número: o bit `i` é a pessoa `awake[i]`. */
function maskOf(ids: readonly number[], awake: readonly number[]): number {
  return awake.reduce((mask, id, index) => (ids.includes(id) ? mask | (1 << index) : mask), 0)
}

/** Todas as escolhas de `size` bits dentro de `pool` (no máximo C(14, 3) = 364). */
function choose(pool: readonly number[], size: number): number[] {
  if (size === 0) return [0]
  return pool.flatMap((bit, index) => choose(pool.slice(index + 1), size - 1).map((rest) => rest | bit))
}

/** Os times de penetras (em bits de `awake`) que ainda batem com tudo o que é público. */
function possibleTeams({ awake, cleared, caught, left, clues }: PublicFacts): number[] {
  const suspects = awake.flatMap((id, index) => (cleared.includes(id) ? [] : [1 << index]))
  const rules = clues.map((clue) => ({
    clue,
    mask: maskOf(clue.ids, awake),
    already: clue.ids.filter((id) => caught.includes(id)).length,
  }))
  return choose(suspects, Math.min(left, suspects.length)).filter((team) =>
    rules.every(({ clue, mask, already }) => allows(clue, already + bitCount(team & mask))),
  )
}

function chances(teams: readonly number[], awake: readonly number[]): number[] {
  return awake.map((_, index) => (teams.length ? teams.filter((team) => team & (1 << index)).length / teams.length : 0))
}

/** Chance (0 a 1) de cada acordado ser penetra, só com o que é público. */
export function suspicion(facts: PublicFacts): Record<number, number> {
  const found = chances(possibleTeams(facts), facts.awake)
  return Object.fromEntries(facts.awake.map((id, index) => [id, found[index]]))
}

export type ClueRequest = {
  facts: PublicFacts
  round: number
  /** Penetras acordados (segredo: só garante que a pista é verdadeira). */
  crashers: readonly number[]
  players: readonly HPlayer[]
  /** De quem os sonâmbulos querem saber. */
  dream: number | null
  /** Última votação: { eleitor: alvo }. */
  lastVotes: Record<string, number> | null
  /** Quanto a pista deve apertar: chance do principal suspeito depois dela. */
  aim: number
  rng: () => number
}

const KIND_WEIGHTS: Record<ClueKind, number> = { group: 4, pair: 2, same: 2, clean: 2, votes: 3 }
/** Quantas tentativas de cada tipo antes de escolher a melhor. */
const TRIES = 14
/** Acima disto, a turma já sabe: a pista nunca leva ninguém até aqui sozinha. */
export const SOLVED = 0.95

function letters(name: string): string[] {
  return [...new Set(name.normalize('NFD').replace(/[^a-z]/gi, '').toUpperCase())]
}

type Draft = Pick<Clue, 'kind' | 'ids'> & Partial<Clue>

function draftClue(kind: ClueKind, request: ClueRequest): Draft | null {
  const { facts, crashers, players, dream, lastVotes, rng } = request
  const { awake } = facts
  const guests = awake.filter((id) => !crashers.includes(id))
  /** Completa um grupo com gente sorteada, sempre com o sonhado dentro. */
  const withDream = (ids: number[], size: number, pool: readonly number[]) => {
    const base = dream !== null && pool.includes(dream) && !ids.includes(dream) ? [...ids, dream] : ids
    return shuffle([...base, ...sample(pool.filter((id) => !base.includes(id)), size - base.length, rng)], rng)
  }
  switch (kind) {
    case 'group': {
      if (rng() < 0.4) {
        // Crachá rasgado: todo mundo que tem a letra no nome.
        const nameOf = new Map(players.map((player) => [player.id, player.name]))
        const all = [...new Set(awake.flatMap((id) => letters(nameOf.get(id) ?? '')))]
        if (!all.length) return null
        const letter = pick(all, rng)
        const ids = awake.filter((id) => letters(nameOf.get(id) ?? '').includes(letter))
        if (ids.length < 2 || ids.length > 6 || !ids.some((id) => crashers.includes(id))) return null
        return { kind, ids, letter }
      }
      const biggest = Math.max(2, Math.min(6, Math.ceil(awake.length * 0.6)))
      const size = 2 + Math.floor(rng() * (biggest - 1))
      return { kind, ids: withDream([pick(crashers, rng)], size, awake) }
    }
    case 'pair': {
      if (!guests.length) return null
      const dreamt = dream !== null && awake.includes(dream) ? dream : null
      const crasher = dreamt !== null && crashers.includes(dreamt) ? dreamt : pick(crashers, rng)
      const guest = dreamt !== null && guests.includes(dreamt) ? dreamt : pick(guests, rng)
      return { kind, ids: shuffle([crasher, guest], rng) }
    }
    case 'same': {
      // Com um penetra só, "mesmo time" seria o mesmo que "os dois limpos".
      if (facts.left < 2) return null
      const pool = dream !== null ? (crashers.includes(dream) ? crashers : guests) : rng() < 0.35 ? crashers : guests
      return pool.length < 2 ? null : { kind, ids: withDream([], 2, pool) }
    }
    case 'clean': {
      const size = awake.length >= 9 ? 2 + Math.floor(rng() * 2) : awake.length >= 6 ? 2 : 1
      const pool = guests.filter((id) => !facts.cleared.includes(id) || id === dream)
      return pool.length < size ? null : { kind, ids: withDream([], size, pool) }
    }
    case 'votes': {
      if (!lastVotes) return null
      const target = pick(Object.values(lastVotes), rng)
      const ids = awake.filter((id) => lastVotes[String(id)] === target)
      if (ids.length < 2 || ids.length > 6) return null
      return { kind, ids, target, count: ids.filter((id) => crashers.includes(id)).length }
    }
  }
}

/**
 * A pista da vez, ou null no duelo de dois (ali qualquer verdade entrega o
 * jogo). Sorteia o tipo — sem repetir o de ontem — e, entre várias possíveis,
 * fica com a que aperta mais perto do `aim`.
 */
export function makeClue(request: ClueRequest): Clue | null {
  const { facts, round, dream, lastVotes, aim, rng } = request
  if (!request.crashers.length || facts.awake.length <= 2) return null
  const teams = possibleTeams(facts)
  const before = chances(teams, facts.awake)
  const yesterday = facts.clues.at(-1)?.kind
  const order = (Object.keys(KIND_WEIGHTS) as ClueKind[])
    .filter((kind) => kind !== 'votes' || (lastVotes !== null && Object.keys(lastVotes).length > 0))
    .map((kind) => ({ kind, key: Math.pow(rng(), 1 / KIND_WEIGHTS[kind]) - (kind === yesterday ? 1 : 0) }))
    .sort((a, b) => b.key - a.key)
  // Primeiro tenta falar de quem os sonâmbulos escolheram; se não der, de
  // qualquer um. No fim, quando só falta juntar as pistas, serve até uma que
  // repete em outras palavras o que já dava para deduzir.
  const wishes = dream === null ? [null] : [dream, null]
  const plans = [true, false].flatMap((fresh) => wishes.map((wanted) => ({ fresh, wanted })))
  for (const { fresh, wanted } of plans) {
    for (const { kind } of order) {
      let best: { clue: Clue; gap: number } | null = null
      for (let attempt = 0; attempt < TRIES; attempt += 1) {
        const draft = draftClue(kind, { ...request, dream: wanted })
        if (!draft || (wanted !== null && !draft.ids.includes(wanted))) continue
        const clue: Clue = { round, count: 0, target: null, letter: null, flavor: Math.floor(rng() * 1000), dream: wanted, ...draft }
        const mask = maskOf(clue.ids, facts.awake)
        const after = teams.filter((team) => allows(clue, bitCount(team & mask)))
        const next = chances(after, facts.awake)
        // Aperta quanto? Só conta quem ainda não estava resolvido.
        const top = Math.max(0, ...next.filter((_, index) => before[index] <= SOLVED))
        // Pista que entrega alguém sozinha não serve; que não muda nada, só em último caso.
        if (top > SOLVED || (fresh && next.every((value, index) => Math.abs(value - before[index]) < 0.01))) continue
        const gap = Math.abs(top - aim)
        if (!best || gap < best.gap) best = { clue, gap }
      }
      if (best) return best.clue
    }
  }
  return null
}
