import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { seededRng } from '../../engine/helpers'
import { makeCtx, makePlayers, runSimulation } from '../../engine/testkit'
import type { EngineCtx, HInput } from '../../engine/types'
import { QUESTIONS, type Kind } from './content'
import { CLOSING_MS, HOLD_MS, dealQuestions, engine, flightOrder, planRounds, slamDelay, type State } from './engine'
import { meta } from './meta'
import { portraits, seatMap, winnersOf } from './view'
import { PHASE_LINES, VOICE_LINES, spokenFor } from './voice'

const ctxFor = (players: number, partial: Partial<EngineCtx> = {}) => makeCtx({ players: makePlayers(players), ...partial })

/** Uma votação aberta da rodada pedida. */
function voting(players: number, kind: Kind = 'normal', duel: number[] = []): State {
  const base = engine.init(ctxFor(players))
  return { ...base, phase: 'vote', kind, duel, round: 2, inputKey: 'vote-2', deadline: 1_027_000, live: kind === 'open' ? {} : null }
}

function ballots(key: string, votes: Record<number, unknown>): Record<number, HInput> {
  return Object.fromEntries(Object.entries(votes).map(([id, vote]) => [Number(id), { k: key, vote }]))
}

/** Fecha a votação no prazo com estes votos. */
function close(state: State, votes: Record<number, unknown>, players = state.roster.length): State {
  return engine.step(state, ctxFor(players, { now: state.deadline ?? 0, inputs: ballots(state.inputKey, votes) }))
}

describe('votação e pontos', () => {
  it('maioria vale 1, quem se entregou leva 3, o resto nada', () => {
    const next = close(voting(5), { 1: 3, 2: 3, 3: 3, 4: 1, 5: 4 })
    expect(next.phase).toBe('reveal')
    expect(next.reveal).toMatchObject({ chosen: [3], top: 3, bold: [3], shelved: null, drawn: false })
    expect(next.scores).toEqual({ 1: 1, 2: 1, 3: 3, 4: 0, 5: 0 })
    expect(next.received).toEqual({ 1: 1, 2: 0, 3: 3, 4: 1, 5: 0 })
    expect(next.trophies).toEqual([{ id: 3, q: next.question.id, votes: 3, share: 60 }])
  })

  it('a última rodada vale o dobro', () => {
    expect(close(voting(3, 'last'), { 1: 2, 2: 2, 3: 1 }).scores).toEqual({ 1: 2, 2: 6, 3: 0 })
  })

  it('empate divide o troféu e quem votou em qualquer um deles pontua', () => {
    const next = close(voting(5), { 1: 2, 2: 1, 3: 2, 4: 1, 5: 3 })
    expect(next.reveal?.chosen.sort()).toEqual([1, 2])
    expect(next.scores).toEqual({ 1: 1, 2: 1, 3: 1, 4: 1, 5: 0 })
  })

  it('empate de quatro ou mais: a síndica sorteia um', () => {
    const next = close(voting(8), { 1: 2, 2: 1, 3: 4, 4: 3, 5: 1, 6: 2, 7: 3, 8: 4 })
    expect(next.reveal?.drawn).toBe(true)
    expect(next.reveal?.chosen).toHaveLength(1)
    expect(Object.values(next.scores).reduce((sum, points) => sum + points, 0)).toBe(2)
  })

  it('cada um para um lado, ou ninguém: pauta arquivada, sem ponto nem troféu', () => {
    const split = close(voting(3), { 1: 2, 2: 3, 3: 1 })
    expect(split.reveal).toMatchObject({ shelved: 'dividida', chosen: [] })
    expect(split.trophies).toEqual([])
    const empty = close(voting(3), {})
    expect(empty.reveal).toMatchObject({ shelved: 'vazia', chosen: [] })
    expect(empty.scores).toEqual({ 1: 0, 2: 0, 3: 0 })
  })

  it('voto inválido não conta: fora da mesa, texto ou de outra rodada', () => {
    const state = voting(3)
    const inputs = { ...ballots('vote-2', { 1: 99, 2: 'Ana' }), 3: { k: 'vote-1', vote: 1 } }
    expect(engine.step(state, ctxFor(3, { now: state.deadline ?? 0, inputs })).reveal?.shelved).toBe('vazia')
  })

  it('com todos os votos, a urna espera um instante e ainda dá para trocar', () => {
    const state = voting(3)
    const first = engine.step(state, ctxFor(3, { inputs: ballots('vote-2', { 1: 2, 2: 2, 3: 1 }) }))
    expect(first).toMatchObject({ phase: 'vote', closing: true, deadline: 1_000_000 + CLOSING_MS, acted: [1, 2, 3] })
    const changed = ctxFor(3, { now: 1_000_000 + CLOSING_MS, inputs: ballots('vote-2', { 1: 2, 2: 3, 3: 3 }) })
    expect(engine.step(first, changed).reveal?.chosen).toEqual([3])
  })

  it('offline não segura a urna e o host pode pular', () => {
    const state = voting(4)
    const players = makePlayers(4, { offline: [4] })
    const inputs = ballots('vote-2', { 1: 2, 2: 2, 3: 1 })
    expect(engine.step(state, makeCtx({ players, inputs })).closing).toBe(true)
    expect(engine.step(state, ctxFor(4, { command: { id: 1, type: 'skip' } })).phase).toBe('reveal')
  })
})

describe('rodadas especiais', () => {
  it('duelo: só vale voto nos dois nomes, e um a um empata', () => {
    const next = close(voting(4, 'duel', [2, 4]), { 1: 3, 2: 4, 3: 2 })
    expect(next.reveal?.votes).toEqual({ 2: 4, 3: 2 })
    expect(next.reveal?.chosen.sort()).toEqual([2, 4])
  })

  it('voto aberto mostra ao vivo quem aponta quem; a votação comum, não', () => {
    const inputs = ballots('vote-2', { 1: 2 })
    expect(engine.step(voting(3, 'open'), ctxFor(3, { inputs })).live).toEqual({ 1: 2 })
    const secret = engine.step(voting(3), ctxFor(3, { inputs }))
    expect(secret.live).toBeNull()
    expect(secret.acted).toEqual([1])
  })

  it('o plano começa normal, termina valendo o dobro e tem um terço de especiais', () => {
    for (const total of [6, 10, 14]) {
      for (let seed = 1; seed <= 30; seed += 1) {
        const plan = planRounds(total, true, seededRng(seed))
        expect(plan).toHaveLength(total)
        expect(plan.slice(0, 2)).toEqual(['normal', 'normal'])
        expect(plan[total - 1]).toBe('last')
        expect(plan.filter((kind) => kind !== 'normal' && kind !== 'last')).toHaveLength(Math.floor(total / 3))
      }
      expect(planRounds(total, false, seededRng(1)).filter((kind) => kind !== 'normal')).toEqual(['last'])
    }
  })
})

describe('perguntas', () => {
  it('nunca repetem na partida e respeitam o nível e a forma', () => {
    for (const level of ['leve', 'misto', 'semfiltro'] as const) {
      for (let seed = 1; seed <= 40; seed += 1) {
        const rng = seededRng(seed)
        const plan = planRounds(14, true, rng)
        const deck = dealQuestions(plan, level, rng)
        expect(new Set(deck).size).toBe(14)
        deck.forEach((id, index) => {
          const question = QUESTIONS[id]
          expect(question.form).toBe(plan[index] === 'least' ? 'menos' : 'mais')
          if (level === 'leve') expect(question.level).toBe('leve')
          if (level === 'misto') expect(question.level).not.toBe('adulto')
        })
      }
    }
  })

  it('são mais de 110, sem texto nem troféu repetido e curtas para a TV', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(110)
    expect(new Set(QUESTIONS.map((question) => question.text)).size).toBe(QUESTIONS.length)
    expect(new Set(QUESTIONS.map((question) => question.trophy)).size).toBe(QUESTIONS.length)
    for (const question of QUESTIONS) {
      expect(question.text.length, question.text).toBeLessThanOrEqual(92)
      expect(question.trophy.length, question.trophy).toBeLessThanOrEqual(28)
      expect(question.quip.length, question.quip).toBeLessThanOrEqual(56)
    }
  })
})

describe('partida inteira', () => {
  it.each([3, 8, 15])('com %i jogadores: termina, cabe no tempo e todos ganham título', (players) => {
    for (let seed = 1; seed <= 8; seed += 1) {
      const { state, history } = runSimulation(engine, { players, seed })
      expect(state).toMatchObject({ over: true, phase: 'final', round: 10 })
      const wall = portraits(state)
      expect(wall.map((portrait) => portrait.id)).toEqual(state.roster)
      for (const portrait of wall) expect(portrait.trophy && portrait.quip).toBeTruthy()
      for (const moment of history) {
        const line = spokenFor(moment)
        if (line) expect(VOICE_LINES).toContain(line)
      }
    }
  })

  it('sobrevive a gente offline, votos lentos e host pulando', () => {
    for (let seed = 1; seed <= 6; seed += 1) {
      const { state } = runSimulation(engine, { players: 9, seed, offlineIds: [2, 6], actProbability: 0.3, skipProbability: 0.2 })
      expect(state.over).toBe(true)
    }
    expect(runSimulation(engine, { players: 5, actProbability: 0 }).state.trophies).toEqual([])
  })
})

describe('retrato e telas', () => {
  it('escolhe o troféu de maior fatia, não repete na parede e acolhe quem não levou', () => {
    const wall = portraits({
      roster: [1, 2, 3, 4],
      seed: 0,
      near: { 1: { q: 1, share: 100 }, 2: { q: 1, share: 100 }, 3: { q: 5, share: 20 } },
      trophies: [
        { id: 1, q: 0, votes: 3, share: 60 },
        { id: 1, q: 1, votes: 5, share: 100 },
        { id: 2, q: 1, votes: 5, share: 100 },
        { id: 2, q: 2, votes: 2, share: 40 },
      ],
    })
    expect(wall.map((portrait) => portrait.kind)).toEqual(['trofeu', 'trofeu', 'trave', 'limpa'])
    expect(wall[0].trophy).toBe(QUESTIONS[1].trophy)
    expect(wall[1].trophy).toBe(QUESTIONS[2].trophy)
    expect(wall[2].trophy).toBe(`Quase ${QUESTIONS[5].trophy}`)
    expect(wall[3].trophy).toContain('Ficha Limpa')
  })

  it('os aviões saem alternados e o voto que decide fica para o fim', () => {
    const order = flightOrder({ 1: 9, 2: 9, 3: 9, 4: 8, 5: 7 })
    expect([...order].sort()).toEqual([1, 2, 3, 4, 5])
    expect(order.slice(-2).every((voter) => [1, 2, 3].includes(voter))).toBe(true)
    expect(slamDelay(15) + HOLD_MS).toBeLessThan(18_000)
  })

  it('cada um tem o seu lugar na plateia, dentro da tela', () => {
    for (const count of [3, 8, 9, 15]) {
      const seats = seatMap(Array.from({ length: count }, (_, id) => id), 1840, 400)
      expect(new Set(seats.map((seat) => `${seat.x}|${seat.y}`)).size).toBe(count)
      for (const seat of seats) expect(seat.x > 90 && seat.x < 1750 && seat.y > 0 && seat.y < 400).toBe(true)
    }
  })

  it('ninguém ganha com placar zerado', () => {
    expect(winnersOf({ roster: [1, 2], scores: { 1: 0, 2: 0 } })).toEqual([])
    expect(winnersOf({ roster: [1, 2], scores: { 1: 2, 2: 2 } })).toEqual([1, 2])
  })
})

describe('voz', () => {
  it('toda fala é boa de ouvir e não se repete', () => {
    for (const line of [...VOICE_LINES, ...meta.howTo]) expect(spokenLineProblems(line), line).toEqual([])
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    expect(PHASE_LINES.length).toBeLessThanOrEqual(40)
  })
})
