import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { makeCtx, makePlayers, runSimulation } from '../../engine/testkit'
import type { EngineCtx, HInput } from '../../engine/types'
import { ALL_BLACKS, WILD_IDS, blackDeck, isWild, pickOf, whiteDeck, type PackId } from './cards'
import {
  HAND_SIZE,
  OFFLINE_CARD_SECONDS,
  SWAP_SLOT,
  blackFor,
  champions,
  cleanWritten,
  drawCards,
  engine,
  standings,
  type FsqState,
} from './engine'
import { PHASE_LINES, VOICE_LINES, speechFor } from './voice'

const ONE = ALL_BLACKS.find((card) => card.pick === 1)!.id
const TWO = ALL_BLACKS.find((card) => card.pick === 2)!.id

function ctxOf(state: FsqState, answers: Record<number, Record<string, unknown>> = {}, extra: Partial<EngineCtx> = {}, n = state.roster.length): EngineCtx {
  const inputs = Object.fromEntries(Object.entries(answers).map(([id, fields]) => [id, { ...fields, k: state.inputKey } as HInput]))
  return makeCtx({ players: makePlayers(n), inputs, now: (state.deadline ?? 0) - 5000, ...extra })
}
const skip = (state: FsqState, answers: Record<number, Record<string, unknown>> = {}, extra: Partial<EngineCtx> = {}) =>
  engine.step(state, ctxOf(state, answers, { command: { id: 1, type: 'skip' }, ...extra }))

/** Partida na primeira rodada de cartas, com a preta pedida. */
function atPlay(n = 4, options: Record<string, unknown> = {}, black = ONE): FsqState {
  const start = engine.init(makeCtx({ players: makePlayers(n), options }))
  return { ...skip(start), black }
}
const hand = (state: FsqState, id: number) => state.private[String(id)].hand
const firstCards = (state: FsqState, ids: readonly number[]) =>
  Object.fromEntries(ids.map((id) => [id, { p: hand(state, id).filter((card) => !isWild(card)).slice(0, pickOf(state.black)) }]))

/** Todo mundo joga e o desfile passa inteiro: para no voto (ou na escolha do leitor). */
function atVote(state: FsqState): FsqState {
  let next = engine.step(state, ctxOf(state, firstCards(state, state.roster.filter((id) => id !== state.reader))))
  while (next.phase === 'reveal' || next.phase === 'read') next = skip(next)
  return next
}
const posOf = (state: FsqState, id: number) => state.private[String(id)].pos!

describe('mão e baralho', () => {
  it('dá 5 cartas diferentes para cada um, sem repetir entre as mãos', () => {
    const state = atPlay(15)
    const all = state.roster.flatMap((id) => hand(state, id))
    expect(all.length).toBe(15 * HAND_SIZE)
    expect(new Set(all).size).toBe(all.length)
  })

  it('não repete carta até o baralho acabar; depois as descartadas voltam, e as das mãos não', () => {
    const packs: PackId[] = ['basico']
    const total = whiteDeck(packs).length
    let pile = { seed: 5, cycle: 0, pos: 0, held: [] as number[], packs }
    const first = drawCards(pile, total, [])
    expect(new Set(first.cards).size).toBe(total)
    pile = first.pile as typeof pile
    const inHand = first.cards.slice(0, 100)
    const again = drawCards(pile, 50, inHand)
    expect(again.pile.cycle).toBe(1)
    expect(again.cards.some((card) => inHand.includes(card))).toBe(false)
    expect(new Set(again.cards).size).toBe(50)
  })

  it('baralho menor que o pedido não trava', () => {
    const packs: PackId[] = ['basico']
    const all = whiteDeck(packs)
    expect(drawCards({ seed: 1, cycle: 0, pos: all.length, held: [], packs }, 5, all).cards).toEqual([])
  })

  it('as pretas também não repetem e a primeira tem uma lacuna só', () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const deck = blackDeck(['basico'])
      const seen = deck.map((_, index) => blackFor(seed, ['basico'], index + 1))
      expect(new Set(seen).size).toBe(deck.length)
      expect(pickOf(seen[0])).toBe(1)
    }
  })

  it('expansões desligadas por padrão; ligadas, entram', () => {
    const cardsIn = (options: Record<string, unknown>) => {
      const { history } = runSimulation(engine, { players: 15, seed: 2, options })
      return new Set(history.flatMap((state) => [state.black, ...Object.values(state.private).flatMap((secret) => secret.hand)]))
    }
    expect([...cardsIn({})].every((id) => id < 1000 || isWild(id))).toBe(true)
    const heavy = [...cardsIn({ packPesado: true })]
    expect(heavy.some((id) => id > 2000 && id < 9000)).toBe(true)
    expect(heavy.some((id) => id > 1000 && id < 2000)).toBe(false)
    expect([...cardsIn({ packStandup: true })].some((id) => id > 1000 && id < 2000)).toBe(true)
  })
})

describe('troca de cartas', () => {
  const swapCtx = (state: FsqState, id: number, cards: unknown, k = state.inputKey) => ctxOf(state, {}, { slots: { [SWAP_SLOT]: { [id]: { k, c: cards } } } })

  it('troca até o limite, uma vez por rodada, e mantém 5 cartas', () => {
    const state = atPlay(4, { swap: 2 })
    const before = hand(state, 2)
    const ctx = swapCtx(state, 2, before.slice(0, 5))
    const next = engine.step(state, ctx)
    const after = hand(next, 2)
    expect(after.length).toBe(HAND_SIZE)
    expect(before.filter((card) => !after.includes(card))).toEqual(before.slice(0, 2))
    expect(next.swapped).toEqual([2])
    expect(engine.step(next, ctx)).toBe(next)
    expect(engine.step(next, swapCtx(next, 2, after.slice(0, 1)))).toBe(next)
    expect(hand(next, 1)).toEqual(hand(state, 1))
  })

  it('opção "nenhuma", carta que não tem e pedido de outra rodada não trocam nada', () => {
    const off = atPlay(4, { swap: 0 })
    expect(engine.step(off, swapCtx(off, 2, hand(off, 2)))).toBe(off)
    const state = atPlay(4)
    expect(engine.step(state, swapCtx(state, 2, hand(state, 1)))).toBe(state)
    expect(engine.step(state, swapCtx(state, 2, 'lixo'))).toBe(state)
    expect(engine.step(state, swapCtx(state, 2, hand(state, 2), 'play-0'))).toBe(state)
  })

  it('"todas" troca a mão inteira', () => {
    const state = atPlay(3, { swap: HAND_SIZE })
    const next = engine.step(state, swapCtx(state, 3, hand(state, 3)))
    expect(hand(next, 3).some((card) => hand(state, 3).includes(card))).toBe(false)
  })

  it.each(['vote', 'reader'])('partida inteira no modo %s, com todo mundo trocando em toda rodada', (mode) => {
    let state = atPlay(5, { mode, end: 'r5' })
    let trades = 0
    for (let guard = 0; !state.over && guard < 200; guard += 1) {
      if (state.phase === 'play') {
        const players = state.roster.filter((id) => id !== state.reader)
        const before = state
        const asks = Object.fromEntries(state.roster.map((id) => [id, { k: state.inputKey, c: hand(state, id).slice(0, 3) }]))
        state = engine.step(state, ctxOf(state, {}, { slots: { [SWAP_SLOT]: asks } }))
        // O leitor não joga, então também não troca.
        expect([...state.swapped].sort()).toEqual([...players].sort())
        for (const id of players) {
          expect(hand(state, id).length).toBe(HAND_SIZE)
          expect(hand(before, id).filter((card) => !hand(state, id).includes(card)).length).toBe(3)
        }
        trades += players.length
        state = engine.step(state, ctxOf(state, firstCards(state, players)))
        expect(state.phase).toBe(mode === 'reader' ? 'read' : 'reveal')
      } else if (state.phase === 'read') state = engine.step(state, ctxOf(state, { [state.reader!]: { next: true } }))
      else if (state.phase === 'pick') state = engine.step(state, ctxOf(state, { [state.reader!]: { v: 0 } }))
      else state = skip(state)
    }
    expect(state.over).toBe(true)
    expect(state.round).toBe(5)
    expect(trades).toBe(mode === 'reader' ? 20 : 25)
    if (mode === 'reader') expect(Object.values(state.scores).reduce((sum, points) => sum + points, 0)).toBe(5)
  })
})

describe('jogar', () => {
  it('jogada inválida não conta: carta alheia, quantidade errada, repetida', () => {
    const state = atPlay(4)
    for (const p of [[hand(state, 1)[0]], [], hand(state, 2).slice(0, 2), 'x']) expect(engine.step(state, ctxOf(state, { 2: { p } }))).toBe(state)
    const two = atPlay(4, {}, TWO)
    const card = hand(two, 2)[0]
    expect(engine.step(two, ctxOf(two, { 2: { p: [card, card] } }))).toBe(two)
    expect(engine.step(two, ctxOf(two, firstCards(two, [2]))).acted).toEqual([2])
  })

  it('fecha quando todos jogam; a jogada sai da mão e o desfile é anônimo', () => {
    const state = atPlay(4)
    const answers = firstCards(state, state.roster)
    const next = engine.step(state, ctxOf(state, answers))
    expect(next.phase).toBe('reveal')
    expect(next.count).toBe(4)
    expect(next.table.length).toBe(1)
    expect(JSON.stringify(next.table)).not.toContain('author')
    for (const id of state.roster) {
      expect(hand(next, id)).not.toContain(answers[id].p[0])
      expect(hand(next, id).length).toBe(HAND_SIZE - 1)
    }
  })

  it('duas lacunas guardam a ordem', () => {
    const state = atPlay(3, {}, TWO)
    const [a, b] = hand(state, 1).filter((card) => !isWild(card))
    const next = engine.step(state, ctxOf(state, { ...firstCards(state, [2, 3]), 1: { p: [b, a] } }))
    expect(next.private['1'].play).toEqual({ c: [b, a] })
  })

  it('carta em branco: precisa de texto, que chega limpo na TV', () => {
    const base = atPlay(3)
    const wild = WILD_IDS[0]
    const state = { ...base, private: { ...base.private, 1: { hand: [wild, ...hand(base, 1).slice(1)] } } }
    expect(engine.step(state, ctxOf(state, { 1: { p: [wild], w: ['   '] } }))).toBe(state)
    let next = engine.step(state, ctxOf(state, { ...firstCards(state, [2, 3]), 1: { p: [wild], w: ['  meu\nchefe_ de sunga.  '] } }))
    while (next.phase === 'reveal') next = skip(next)
    expect(next.table[posOf(next, 1)]).toEqual({ c: [wild], w: ['meu chefe de sunga'] })
    expect(cleanWritten('x'.repeat(200)).length).toBe(60)
    expect(cleanWritten(42)).toBe('')
  })

  it('ninguém jogou passa reto; um só ganha por W.O.', () => {
    const state = atPlay(4)
    const none = skip(state)
    expect(none.phase).toBe('result')
    expect(none.result).toMatchObject({ how: 'none', winners: [] })
    const solo = skip(state, firstCards(state, [3]))
    expect(solo.result).toMatchObject({ how: 'solo', winners: [0] })
    expect(solo.scores['3']).toBe(1)
  })
})

describe('votação', () => {
  it('a mais votada ganha um ponto; voto na própria não vale', () => {
    const vote = atVote(atPlay(4))
    expect(vote.phase).toBe('vote')
    const target = posOf(vote, 2)
    const own = engine.step(vote, ctxOf(vote, { 1: { v: posOf(vote, 1) } }))
    expect(own).toBe(vote)
    const done = engine.step(vote, ctxOf(vote, { 1: { v: target }, 3: { v: target }, 4: { v: target }, 2: { v: posOf(vote, 1) } }))
    expect(done.phase).toBe('result')
    expect(done.result).toMatchObject({ how: 'vote', winners: [target] })
    expect(done.scores).toEqual({ 1: 0, 2: 1, 3: 0, 4: 0 })
    expect(done.votes).toEqual({ 1: 1, 2: 3, 3: 0, 4: 0 })
    expect(done.best[0]).toMatchObject({ author: 2, votes: 3, b: vote.black })
  })

  it('empate dá ponto aos dois; ninguém votou não dá ponto', () => {
    const vote = atVote(atPlay(4))
    const tie = engine.step(vote, ctxOf(vote, { 1: { v: posOf(vote, 2) }, 2: { v: posOf(vote, 1) }, 3: { v: posOf(vote, 2) }, 4: { v: posOf(vote, 1) } }))
    expect(tie.result?.winners.length).toBe(2)
    expect(tie.scores).toEqual({ 1: 1, 2: 1, 3: 0, 4: 0 })
    const silent = skip(vote)
    expect(silent.result).toMatchObject({ how: 'silent', winners: [] })
    expect(Object.values(silent.scores).every((score) => score === 0)).toBe(true)
  })

  it('na rodada seguinte todos voltam a ter 5 cartas', () => {
    let state = atVote(atPlay(5))
    while (state.phase !== 'play') state = skip(state)
    expect(state.round).toBe(2)
    for (const id of state.roster) expect(hand(state, id).length).toBe(HAND_SIZE)
    expect(state.swapped).toEqual([])
  })
})

describe('leitor', () => {
  it('não joga carta, vira uma por uma e escolhe a vencedora', () => {
    const state = atPlay(5, { mode: 'reader' })
    const reader = state.reader!
    expect(state.roster).toContain(reader)
    expect(engine.step(state, ctxOf(state, firstCards(state, [reader])))).toBe(state)
    let next = engine.step(state, ctxOf(state, firstCards(state, state.roster.filter((id) => id !== reader))))
    expect(next.phase).toBe('read')
    expect(next.count).toBe(4)
    expect(next.table).toEqual([])
    const other = next.roster.find((id) => id !== reader)!
    expect(engine.step(next, ctxOf(next, { [other]: { next: true } }))).toBe(next)
    for (let shown = 1; shown <= 4; shown += 1) {
      next = engine.step(next, ctxOf(next, { [reader]: { next: true } }))
      expect(next.table.length).toBe(shown)
    }
    next = engine.step(next, ctxOf(next, { [reader]: { next: true } }))
    expect(next.phase).toBe('pick')
    expect(engine.step(next, ctxOf(next, { [other]: { v: 0 } }))).toBe(next)
    const done = engine.step(next, ctxOf(next, { [reader]: { v: 2 } }))
    expect(done.result).toMatchObject({ how: 'reader', winners: [2] })
    const author = done.result!.rows.find((row) => row.pos === 2)!.author
    expect(done.scores[String(author)]).toBe(1)
  })

  it('leitor offline: as cartas viram sozinhas e a mesa vota', () => {
    const state = atPlay(5, { mode: 'reader' })
    const reader = state.reader!
    const players = makePlayers(5, { offline: [reader] })
    let next = engine.step(state, ctxOf(state, firstCards(state, state.roster.filter((id) => id !== reader)), { players }))
    let now = next.deadline! - 27_000
    let steps = 0
    while (next.phase !== 'vote') {
      now += OFFLINE_CARD_SECONDS * 1000
      next = engine.step(next, ctxOf(next, {}, { players, now }))
      steps += 1
      expect(steps).toBeLessThan(10)
    }
    expect(next.rescue).toBe(true)
    expect(next.table.length).toBe(4)
  })

  it('leitor parado: o prazo vira as cartas e também cai no voto', () => {
    let next = atPlay(4, { mode: 'reader' })
    next = engine.step(next, ctxOf(next, firstCards(next, next.roster.filter((id) => id !== next.reader))))
    for (let guard = 0; guard < 10 && next.phase !== 'vote'; guard += 1) next = engine.step(next, ctxOf(next, {}, { now: next.deadline! }))
    expect(next.phase).toBe('vote')
  })

  it('rodízio: cada rodada um leitor, pulando quem caiu', () => {
    let state = atPlay(4, { mode: 'reader' })
    const readers = [state.reader]
    for (let round = 2; round <= 5; round += 1) {
      do state = skip(state)
      while (state.phase !== 'play')
      readers.push(state.reader)
    }
    expect(new Set(readers.slice(0, 4)).size).toBe(4)
    expect(readers[4]).toBe(readers[0])
    const order = state.roster
    const nextUp = order[(order.indexOf(state.reader!) + 1) % 4]
    const players = makePlayers(4, { offline: [nextUp] })
    do state = skip(state, {}, { players })
    while (state.phase !== 'play')
    expect(state.reader).toBe(order[(order.indexOf(nextUp) + 1) % 4])
  })
})

describe('fim da partida', () => {
  it('acaba nas rodadas pedidas ou na meta de pontos', () => {
    expect(runSimulation(engine, { players: 5, seed: 1, options: { end: 'r5' } }).state.round).toBe(5)
    const goal = runSimulation(engine, { players: 4, seed: 3, options: { end: 'p3' } }).state
    expect(Math.max(...Object.values(goal.scores))).toBeGreaterThanOrEqual(goal.round < 20 ? 3 : 0)
    expect(goal.round).toBeLessThanOrEqual(20)
  })

  it('desempata por votos; empate total divide o topo', () => {
    const roster = [1, 2, 3]
    expect(standings({ roster, scores: { 1: 2, 2: 2, 3: 0 }, votes: { 1: 3, 2: 5, 3: 9 } }).map((entry) => entry.id)).toEqual([2, 1, 3])
    expect(champions({ roster, scores: { 1: 2, 2: 2, 3: 0 }, votes: { 1: 5, 2: 5, 3: 0 } })).toEqual([1, 2])
    expect(champions({ roster, scores: { 1: 0, 2: 0, 3: 0 }, votes: {} })).toEqual([])
  })

  it.each([3, 8, 15])('simulações com %i pessoas, nos dois modos e com tudo ligado', (players) => {
    for (const mode of ['vote', 'reader']) {
      for (let seed = 1; seed <= 6; seed += 1) {
        const all = seed % 2 === 0
        const { state, history } = runSimulation(engine, { players, seed, options: { mode, swap: all ? 8 : 3, end: 'r12', packStandup: all, packPesado: all } })
        expect(state.over).toBe(true)
        for (const moment of history) {
          const held = Object.values(moment.private).flatMap((secret) => [...secret.hand, ...(secret.play?.c ?? [])])
          expect(new Set(held).size).toBe(held.length)
          if (moment.phase === 'play') for (const secret of Object.values(moment.private)) expect(secret.hand.length).toBe(HAND_SIZE)
        }
      }
    }
  }, 60_000)

  it('gente offline, gente lenta e host pulando não travam', () => {
    for (const mode of ['vote', 'reader']) {
      for (let seed = 1; seed <= 8; seed += 1) {
        const { state } = runSimulation(engine, { players: 9, seed, offlineIds: [2, 6], actProbability: 0.3, skipProbability: 0.15, options: { mode } })
        expect(state.over).toBe(true)
      }
    }
    expect(runSimulation(engine, { players: 4, seed: 1, offlineIds: [2, 3, 4], options: { mode: 'reader' } }).state.over).toBe(true)
  }, 60_000)

  it('o estado fica enxuto e sem texto de carta', () => {
    const { history } = runSimulation(engine, { players: 15, seed: 4, options: { end: 'r12', packStandup: true, packPesado: true } })
    const biggest = Math.max(...history.map((state) => JSON.stringify(state).length))
    expect(biggest).toBeLessThan(5000)
    expect(JSON.stringify(history)).not.toContain('Cruzeiro')
  })
})

describe('voz', () => {
  it('tudo que a TV pede está em VOICE_LINES, e o leitor nunca é atropelado', () => {
    const asked = new Set<string>()
    for (const mode of ['vote', 'reader']) {
      for (let seed = 1; seed <= 12; seed += 1) {
        const { history } = runSimulation(engine, { players: 3 + (seed % 5), seed, actProbability: seed % 3 ? 1 : 0.1, options: { mode, packStandup: true, packPesado: true, end: 'r12' } })
        for (const state of history) {
          const line = speechFor(state)
          if (line === null) continue
          asked.add(line)
          if (mode === 'reader') expect(PHASE_LINES).toContain(line)
        }
      }
    }
    for (const line of asked) expect(VOICE_LINES).toContain(line)
    expect(asked.size).toBeGreaterThan(40)
    for (const card of ALL_BLACKS) expect(VOICE_LINES).toContain(card.fala)
  }, 60_000)

  it('falas de fase curtas, limpas e até 40', () => {
    expect(PHASE_LINES.length).toBeLessThanOrEqual(40)
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    for (const line of PHASE_LINES) expect(spokenLineProblems(line), line).toEqual([])
  })
})
