import { describe, expect, it } from 'vitest'
import { seededRng } from '../../engine/helpers'
import { makeCtx, makePlayers, runSimulation } from '../../engine/testkit'
import type { EngineCtx } from '../../engine/types'
import { CRAZY_POOL, ROUNDS, TOO_EARLY_MS, bucketOf, type RoundKind } from './content'
import {
  LATE_WINDOW_MS,
  LEAD_MS,
  countSpec,
  engine,
  hiddenIndex,
  judge,
  makeGroups,
  makePlan,
  marksOf,
  readPop,
  type State,
} from './engine'

const KINDS = Object.keys(ROUNDS) as RoundKind[]

/** Leva a partida até a contagem da primeira rodada. */
function toCount(ctx: EngineCtx, patch: Partial<State> = {}): State {
  const intro = { ...engine.init(ctx), ...patch }
  return engine.step(intro, { ...ctx, now: intro.deadline as number })
}

function answer(state: State, offs: Record<number, unknown>) {
  return Object.fromEntries(
    Object.entries(offs).map(([id, off]) => [id, { k: state.inputKey, at: typeof off === 'number' ? state.zeroAt + off : off }]),
  )
}

describe('Estoura no Zero: a contagem de cada rodada', () => {
  it.each(KINDS)('%s: some no meio e deixa tempo para sentir a falta', (kind) => {
    const { numbers, lastShown } = ROUNDS[kind]
    const marks = marksOf(kind)
    expect(marks).toHaveLength(numbers.length)
    expect(marks.every((mark, i) => i === 0 || mark > marks[i - 1])).toBe(true)
    expect(numbers).toContain(lastShown)
    const spec = countSpec(kind, 0)
    // O celular (poll de 0,7 s) descobre a contagem antes de o número sumir.
    expect(spec.hideAt).toBeGreaterThanOrEqual(3000)
    expect(spec.zeroAt - spec.hideAt).toBeGreaterThanOrEqual(3000)
    expect(spec.zeroAt - spec.hideAt).toBeLessThanOrEqual(8000)
    expect(hiddenIndex(kind)).toBeGreaterThanOrEqual(3)
  })

  it('o pagode mostra o balanço inteiro antes de sumir', () => {
    expect(marksOf('pagode').slice(0, 5)).toEqual([0, 1200, 1800, 2400, 3600])
    expect(marksOf('pagode').at(-1)).toBe(8400)
  })

  it('contagem ao contrário termina no dez', () => {
    expect(ROUNDS.subindo.numbers[0]).toBe(0)
    expect(ROUNDS.subindo.numbers.at(-1)).toBe(10)
  })

  it('plano: começa na clássica, termina na virada, sem repetir maluquice', () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const plan = makePlan(10, true, 8, seededRng(seed))
      expect(plan).toHaveLength(10)
      expect(plan[0]).toBe('classica')
      expect(plan.at(-1)).toBe('virada')
      expect(new Set(plan.slice(1, -1)).size).toBe(8)
      expect(makePlan(10, true, 3, seededRng(seed))).not.toContain('dupla')
    }
    expect(CRAZY_POOL.length).toBeGreaterThanOrEqual(9)
    expect(makePlan(5, false, 8, seededRng(1))).toEqual(['classica', 'classica', 'classica', 'classica', 'virada'])
  })
})

describe('Estoura no Zero: o toque', () => {
  const clock = { hideAt: 100_000, zeroAt: 105_000 }

  it('mede a distância até o zero', () => {
    expect(readPop(105_120, clock)).toBe(120)
    expect(readPop(104_900.4, clock)).toBe(-100)
    expect(readPop(105_000, clock)).toBe(0)
  })

  it('recusa toque ausente, impossível ou fora da janela', () => {
    for (const bad of [undefined, null, 'agora', Number.NaN, Infinity, {}, [105_000]]) expect(readPop(bad, clock)).toBeNull()
    expect(readPop(99_999, clock)).toBeNull()
    expect(readPop(100_000, clock)).toBe(-5000)
    expect(readPop(105_000 + LATE_WINDOW_MS, clock)).toBe(LATE_WINDOW_MS)
    expect(readPop(105_001 + LATE_WINDOW_MS, clock)).toBeNull()
  })

  it('a rede atrasada não muda o resultado', () => {
    const ctx = makeCtx({ players: makePlayers(2) })
    const state = toCount(ctx)
    // A resposta de 1 chega bem depois da de 2, mas o dedo dele foi melhor.
    const first = engine.step(state, { ...ctx, now: state.zeroAt + 900, inputs: answer(state, { 2: 400 }) })
    expect(first.phase).toBe('count')
    const done = engine.step(first, { ...ctx, now: state.zeroAt + 3500, inputs: answer(state, { 1: 50, 2: 400 }) })
    expect(done.phase).toBe('reveal')
    expect(done.pops.find((pop) => pop.id === 1)?.place).toBe(1)
    expect(done.pops.find((pop) => pop.id === 2)?.place).toBe(2)
  })

  it('espera quem falta até o prazo, com folga para a rede', () => {
    const ctx = makeCtx({ players: makePlayers(3) })
    const state = toCount(ctx)
    expect(state.startAt).toBe((engine.init(ctx).deadline as number) + LEAD_MS)
    expect(state.deadline).toBeGreaterThan(state.zeroAt + LATE_WINDOW_MS)
    const inputs = answer(state, { 1: 10, 2: 20 })
    expect(engine.step(state, { ...ctx, now: (state.deadline as number) - 1, inputs }).phase).toBe('count')
    const done = engine.step(state, { ...ctx, now: state.deadline as number, inputs })
    expect(done.phase).toBe('reveal')
    expect(done.pops.find((pop) => pop.id === 3)).toMatchObject({ off: null, place: null, pts: 0 })
  })

  it('resposta de outra rodada não vale', () => {
    const ctx = makeCtx({ players: makePlayers(2) })
    const state = toCount(ctx)
    const inputs = { 1: { k: 'pop-9', at: state.zeroAt }, 2: { k: state.inputKey, at: state.zeroAt } }
    const done = engine.step(state, { ...ctx, now: state.deadline as number, inputs })
    expect(done.pops.map((pop) => pop.off)).toEqual([null, 0])
  })
})

describe('Estoura no Zero: a conta', () => {
  const offs = (...list: (number | null)[]) => list.map((off, i) => ({ id: i + 1, off }))

  it('3, 2 e 1 para os mais perto; o lado do erro não importa', () => {
    const { pops } = judge(offs(300, -200, 900, -1200), [], [], false)
    expect(pops.map((pop) => pop.pts)).toEqual([2, 3, 1, 0])
  })

  it('na mosca ganha um a mais', () => {
    expect(judge(offs(-100, 300, 400, 500), [], [], false).pops[0].pts).toBe(4)
    expect(judge(offs(-101, 300, 400, 500), [], [], false).pops[0].pts).toBe(3)
  })

  it('com duas pessoas o segundo leva só um', () => {
    expect(judge(offs(300, 500), [], [], false).pops.map((pop) => pop.pts)).toEqual([3, 1])
  })

  it('empate no centésimo divide o lugar', () => {
    const { pops } = judge(offs(302, -298, 700, 900), [], [], false)
    expect(pops.map((pop) => pop.place)).toEqual([1, 1, 3, 4])
    expect(pops.map((pop) => pop.pts)).toEqual([3, 3, 1, 0])
  })

  it('cedo demais molha a festa: fora do pódio e perde um', () => {
    const { pops } = judge(offs(-TOO_EARLY_MS - 1, -TOO_EARLY_MS, null, 3000), [], [], false)
    expect(pops.map((pop) => pop.pts)).toEqual([-1, 3, 0, 2])
    expect(bucketOf(-TOO_EARLY_MS - 1)).toBe('molhou')
    expect(bucketOf(-TOO_EARLY_MS)).not.toBe('molhou')
  })

  it('a virada vale o dobro, mas a multa não dobra', () => {
    expect(judge(offs(20, 500, -3000, 800), [], [], true).pops.map((pop) => pop.pts)).toEqual([8, 4, -1, 2])
  })

  it('dupla: vale a média, um conserta o outro', () => {
    const { pops, groupOffs } = judge(offs(-900, 800, 200, 300), [[1, 2], [3, 4]], [], false)
    expect(groupOffs).toEqual([-50, 250])
    expect(pops.map((pop) => pop.pts)).toEqual([4, 4, 1, 1])
    expect(pops[0].off).toBe(-900)
  })

  it('dupla com garrafa guardada não pontua; quem caiu da sala não atrapalha', () => {
    const list = offs(100, null, 300, 400)
    expect(judge(list, [[1, 2], [3, 4]], [], false).pops.map((pop) => pop.pts)).toEqual([0, 0, 3, 3])
    expect(judge(list, [[1, 2], [3, 4]], [2], false).pops.map((pop) => pop.pts)).toEqual([4, 4, 1, 1])
  })

  it('grupos: todo mundo entra uma vez, sobra vira trio', () => {
    for (const n of [4, 5, 8, 15]) {
      const ids = Array.from({ length: n }, (_, i) => i + 1)
      const groups = makeGroups(ids, seededRng(n))
      expect(groups.flat().sort((a, b) => a - b)).toEqual(ids)
      expect(groups.every((group) => group.length === 2 || group.length === 3)).toBe(true)
    }
  })

  it('o placar nunca fica negativo', () => {
    const ctx = makeCtx({ players: makePlayers(2) })
    const state = toCount(ctx)
    const done = engine.step(state, { ...ctx, now: state.deadline as number, inputs: answer(state, { 1: -3000, 2: 0 }) })
    expect(done.pops[0].pts).toBe(-1)
    expect(done.scores).toEqual({ 1: 0, 2: 4 })
  })
})

describe('Estoura no Zero: partidas inteiras', () => {
  it.each([2, 3, 8, 15])('%i jogadores, várias sementes', (players) => {
    for (let seed = 1; seed <= 6; seed += 1) {
      const { state, history } = runSimulation(engine, { players, seed, stepMs: 250 })
      expect(state.phase).toBe('final')
      expect(history.filter((entry) => entry.phase === 'reveal')).toHaveLength(7)
      expect(Object.values(state.scores).some((score) => score > 0)).toBe(true)
      for (const entry of history) if (entry.phase === 'reveal') expect(entry.pops).toHaveLength(players)
    }
  })

  it('uma partida de sete rodadas dura de 3 a 7 minutos', () => {
    for (let seed = 1; seed <= 5; seed += 1) {
      const { steps } = runSimulation(engine, { players: 8, seed, stepMs: 250 })
      const minutes = (steps * 250) / 60_000
      expect(minutes).toBeGreaterThan(3)
      expect(minutes).toBeLessThan(7)
    }
  })

  it('gente offline não trava nem entra em dupla', () => {
    const players = makePlayers(6, { offline: [2, 5] })
    const { state } = runSimulation(engine, { players, seed: 3, stepMs: 250, options: { rounds: 10 } })
    expect(state.roster).toEqual([1, 3, 4, 6])

    const everyone = makePlayers(5)
    const start = engine.init(makeCtx({ players: everyone }))
    const dropped = everyone.map((p) => (p.id === 5 ? { ...p, online: false } : p))
    const reveal = { ...start, phase: 'reveal' as const, plan: ['classica', 'dupla', 'virada'] as RoundKind[], totalRounds: 3 }
    const next = engine.step(reveal, makeCtx({ players: dropped, now: start.deadline as number }))
    expect(next.kind).toBe('dupla')
    expect(next.groups.flat()).not.toContain(5)
  })

  it('o host pulando tudo chega ao fim', () => {
    for (const players of [2, 8, 15]) {
      const { state } = runSimulation(engine, { players, seed: 5, skipProbability: 0.5, options: { rounds: 5 } })
      expect(state.over).toBe(true)
    }
  })

  it('ninguém toca: sem ponto, sem trava', () => {
    const { state } = runSimulation(engine, { players: 3, seed: 2, actProbability: 0, options: { rounds: 5 } })
    expect(state.scores).toEqual({ 1: 0, 2: 0, 3: 0 })
    expect(state.stats[1].miss).toBe(5)
  })

  it('fase desconhecida encerra', () => {
    const ctx = makeCtx({ players: makePlayers(2) })
    const odd = { ...engine.init(ctx), phase: 'outra' } as unknown as State
    expect(engine.step(odd, ctx)).toMatchObject({ over: true, deadline: null })
  })
})
