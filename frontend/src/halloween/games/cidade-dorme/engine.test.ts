import { describe, expect, it } from 'vitest'
import { GRACE_MS } from '../../engine/helpers'
import { makeCtx, makePlayers, runSimulation } from '../../engine/testkit'
import type { EngineCtx, HInput } from '../../engine/types'
import {
  CLUE_SECONDS,
  MORNING_SECONDS,
  NIGHT_MIN_MS,
  NIGHT_SECONDS,
  ROLES_SECONDS,
  RUNOFF_SECONDS,
  TALK_CHOICES,
  TALK_DEFAULT,
  VERDICT_SECONDS,
  VOTE_SECONDS,
  engine,
  freshSecret,
  nightTargets,
  roleCounts,
  roundsFor,
  tallyVotes,
  votersOf,
  type Role,
  type State,
} from './engine'
import { meta } from './meta'
import { tvCue } from './narration'

const NOW = 1_000_000
type Fields = Record<string, unknown>

/** Mesa de `n` com papéis fixos: 1 e 2 penetras, 3 fofoqueira, 4 tia do café, o resto convidado. */
const ROLES: Record<number, Role> = { 1: 'crasher', 2: 'crasher', 3: 'gossip', 4: 'coffee' }

function table(n = 8, options: Fields = {}): State {
  const state = engine.init(makeCtx({ players: makePlayers(n), now: NOW, options }))
  return {
    ...state,
    crashersLeft: 2,
    private: Object.fromEntries(state.roster.map((id) => [String(id), freshSecret(ROLES[id] ?? 'guest', [1, 2])])),
  }
}

function ctxFor(state: State, answers: Record<number, Fields> = {}, extra: Partial<EngineCtx> = {}): EngineCtx {
  const inputs: Record<number, HInput> = {}
  for (const [id, fields] of Object.entries(answers)) inputs[Number(id)] = { ...fields, k: state.inputKey }
  return makeCtx({ players: makePlayers(state.roster.length), now: state.since + 1000, inputs, ...extra })
}

/** Fecha a fase com estas respostas (o host pula). */
function close(state: State, answers: Record<number, Fields> = {}): State {
  return engine.step(state, ctxFor(state, answers, { command: { id: 1, type: 'skip' } }))
}

/** Anda até a fase (sem ninguém responder). */
function until(state: State, phase: State['phase']): State {
  let next = state
  for (let guard = 0; next.phase !== phase; guard += 1) {
    if (guard > 20 || next.over) throw new Error(`não chegou em ${phase}`)
    next = close(next)
  }
  return next
}

const target = (id: number) => ({ target: id })
const votes = (map: Record<number, number>) => Object.fromEntries(Object.entries(map).map(([id, vote]) => [id, { vote }]))

/** Uma rodada: escuro com estes alvos, votação com estes votos. Devolve o veredito. */
function round(state: State, dark: Record<number, number>, ballot: Record<number, number>): State {
  const night = until(state, 'night')
  const dawn = close(night, Object.fromEntries(Object.entries(dark).map(([id, who]) => [id, target(who)])))
  return close(until(dawn, 'vote'), votes(ballot))
}

describe('mesa', () => {
  it('papéis para 5 a 15 pessoas: sempre uma fofoqueira, uma tia e mais convidados do que penetras', () => {
    for (let n = meta.minPlayers; n <= meta.maxPlayers; n += 1) {
      const counts = roleCounts(n)
      expect(counts.crasher + counts.gossip + counts.coffee + counts.guest).toBe(n)
      expect([counts.gossip, counts.coffee]).toEqual([1, 1])
      expect(counts.crasher).toBeLessThan(n / 2)
      // Sobra pelo menos uma votação para errar.
      expect(roundsFor(n)).toBeGreaterThan(counts.crasher)
      expect(roundsFor(n)).toBeLessThanOrEqual(5)
      const state = engine.init(makeCtx({ players: makePlayers(n) }))
      const dealt = Object.values(state.private).map((secret) => secret.role)
      for (const role of ['crasher', 'gossip', 'coffee', 'guest'] as const) expect(dealt.filter((other) => other === role)).toHaveLength(counts[role])
    }
  })

  it('a partida mais comprida cabe em uns 13 minutos, no pior caso', () => {
    const talk = TALK_DEFAULT + GRACE_MS / 1000
    const hour = NIGHT_SECONDS + MORNING_SECONDS + CLUE_SECONDS + talk + VOTE_SECONDS + VERDICT_SECONDS + (2 * GRACE_MS) / 1000
    expect((ROLES_SECONDS + 5 * hour + RUNOFF_SECONDS) / 60).toBeLessThan(13.5)
  })

  it('as opções do meta são as do motor', () => {
    const option = meta.options.find(({ key }) => key === 'talkSeconds')
    expect(option?.choices.map(({ value }) => value)).toEqual([...TALK_CHOICES])
    expect(option?.default).toBe(TALK_DEFAULT)
    expect(table(8, { talkSeconds: 120 }).talkSeconds).toBe(120)
    expect(table(8, { talkSeconds: 999 }).talkSeconds).toBe(TALK_DEFAULT)
  })
})

describe('apagão', () => {
  it('na primeira hora ninguém sai: é só um cochilo, e prova que a pessoa é convidada', () => {
    const dawn = close(until(table(), 'night'), { 1: target(5), 2: target(5) })
    expect(dawn.phase).toBe('morning')
    expect(dawn.news).toMatchObject({ kind: 'scare', id: 5 })
    expect(dawn.awake).toHaveLength(8)
    expect(dawn.cleared).toEqual([5])
  })

  it('da segunda em diante quem os penetras escolhem dorme, com o papel revelado', () => {
    const first = round(table(), { 1: 5 }, { 1: 6, 3: 6, 4: 6 })
    const dawn = close(until(first, 'night'), { 1: target(7), 2: target(7) })
    expect(dawn.news).toMatchObject({ kind: 'slept', id: 7 })
    expect(dawn.awake).not.toContain(7)
    expect(dawn.out.at(-1)).toMatchObject({ id: 7, how: 'sleep', role: 'guest' })
  })

  it('o café salva, sem contar quem; e a Tia não repete a mesma pessoa em seguida', () => {
    const first = round(table(), { 1: 5, 4: 6 }, { 1: 8, 3: 8, 4: 8 })
    const night = until(first, 'night')
    expect(nightTargets(night, 4, night.private['4'])).not.toContain(6)
    // Repetir não vale: o café para 6 é ignorado e ele dorme.
    expect(close(night, { 1: target(6), 4: target(6) }).news).toMatchObject({ kind: 'slept', id: 6 })
    const saved = close(night, { 1: target(7), 4: target(7) })
    expect(saved.news).toMatchObject({ kind: 'saved', id: null })
    expect(saved.awake).toContain(7)
    expect(saved.private['4'].coffee?.at(-1)).toMatchObject({ target: 7, saved: true })
  })

  it('a fofoqueira descobre se é penetra; o convidado guarda o palpite', () => {
    const dawn = close(until(table(), 'night'), { 1: target(5), 3: target(2), 5: target(1) })
    expect(dawn.private['3'].gossip).toEqual([{ round: 1, target: 2, crasher: true }])
    expect(dawn.private['5'].hunches).toEqual([{ round: 1, target: 1 }])
  })

  it('penetra não escolhe comparsa, vê ao vivo a escolha do outro, e expulso continua ajudando', () => {
    const night = until(table(), 'night')
    expect(nightTargets(night, 1, night.private['1'])).toEqual([3, 4, 5, 6, 7, 8])
    const shared = engine.step(night, ctxFor(night, { 2: target(6), 5: target(3) }))
    expect(shared.private['1'].picks).toEqual({ 2: 6 })
    expect(shared.private['5']).toEqual(night.private['5'])
    // 2 é expulso; no apagão seguinte só ele escolhe, e vale.
    const verdict = round(table(), { 1: 5 }, { 1: 3, 3: 2, 4: 2, 5: 2 })
    expect(verdict.verdict).toMatchObject({ out: 2, role: 'crasher' })
    expect(close(until(verdict, 'night'), { 2: target(8) }).news).toMatchObject({ kind: 'slept', id: 8 })
  })

  it('o último convidado de pé não dorme: vira duelo', () => {
    const state = { ...until(table(), 'night'), round: 2, awake: [1, 5], crashersLeft: 1 }
    expect(close(state, { 1: target(5) }).news).toMatchObject({ kind: 'duel', id: null })
  })

  it('só acaba antes do prazo depois do clima mínimo, com todo mundo online', () => {
    const night = until(table(), 'night')
    const all = Object.fromEntries(night.roster.map((id) => [id, target(id === 5 ? 6 : 5)]))
    expect(engine.step(night, ctxFor(night, all)).phase).toBe('night')
    expect(engine.step(night, ctxFor(night, all, { now: night.since + NIGHT_MIN_MS })).phase).toBe('morning')
  })
})

describe('sonâmbulos', () => {
  /** 6 foi expulso à toa e 7 dormiu. */
  const started = () => close(until(round(table(), { 1: 5 }, { 1: 6, 3: 6, 4: 6 }), 'night'), { 1: target(7), 6: target(8) })

  it('escolhem de quem a pista fala', () => {
    const dawn = started()
    const clue = dawn.clues.at(-1)
    expect(clue?.round).toBe(2)
    expect(clue?.dream).toBe(8)
    expect(clue?.ids).toContain(8)
  })

  it('murmuram um nome na conversa sem segurar a votação', () => {
    const day = until(started(), 'day')
    const talking = engine.step(day, ctxFor(day, { 7: { murmur: 1 }, 5: { ready: true } }))
    expect(talking.murmurs).toEqual({ 7: 1 })
    expect(talking.acted).toEqual([5])
    const ready = Object.fromEntries(day.awake.map((id) => [id, { ready: true }]))
    expect(engine.step(day, ctxFor(day, ready)).phase).toBe('vote')
  })

  it('valem meio voto e desempatam; penetra expulso não vota', () => {
    const vote = until(started(), 'vote')
    expect(votersOf(vote)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    const verdict = close(vote, votes({ 1: 5, 2: 5, 3: 1, 4: 1, 7: 1 }))
    expect(verdict.verdict).toMatchObject({ out: 1, how: 'votes', role: 'crasher' })
    expect(verdict.verdict?.tally[0]).toEqual({ id: 1, halves: 5, voters: [3, 4, 7] })
    expect(votersOf(verdict)).not.toContain(1)
  })
})

describe('votação', () => {
  it('voto em si mesmo, em quem já saiu ou de fora não conta', () => {
    const vote = until(table(), 'vote')
    const verdict = close(vote, { ...votes({ 5: 5, 3: 99, 4: 6 }), 99: { vote: 5 } })
    expect(verdict.ballots.at(-1)?.votes).toEqual({ 4: 6 })
    expect(verdict.verdict).toMatchObject({ out: 6, how: 'votes' })
  })

  it('empate abre o desempate só entre os empatados; novo empate, a garrafa decide', () => {
    const vote = until(table(), 'vote')
    const runoff = close(vote, votes({ 3: 5, 4: 5, 5: 6, 6: 3, 7: 6 }))
    expect(runoff.phase).toBe('runoff')
    expect(runoff.tied).toEqual([5, 6])
    expect(close(runoff, votes({ 3: 6, 4: 1, 7: 6, 8: 5 })).verdict).toMatchObject({ out: 6, how: 'runoff' })
    const bottle = close(runoff, votes({ 3: 6, 4: 5 }))
    expect(bottle.verdict?.how).toBe('bottle')
    expect([5, 6]).toContain(bottle.verdict?.out)
    // Ninguém votou no desempate: a garrafa também resolve.
    expect([5, 6]).toContain(close(runoff).verdict?.out)
  })

  it('só não sai ninguém quando ninguém vota', () => {
    const verdict = close(until(table(), 'vote'))
    expect(verdict.verdict).toMatchObject({ out: null, how: 'none' })
    expect(verdict.awake).toHaveLength(8)
  })

  it('soma em metades', () => {
    const state = { ...table(), awake: [1, 2, 3] }
    expect(tallyVotes(state, { 1: 2, 4: 3, 5: 3, 6: 3 }).map(({ id, halves }) => [id, halves])).toEqual([[3, 3], [2, 2]])
  })
})

describe('fim', () => {
  it('festa salva quando o último penetra sai', () => {
    const first = round(table(), { 1: 5 }, { 3: 1, 4: 1, 5: 1 })
    const second = round(first, { 2: 6 }, { 3: 2, 4: 2, 5: 2 })
    const end = close(second)
    expect(end.over).toBe(true)
    expect(end.final).toMatchObject({ winner: 'party', reason: 'caught' })
    expect(end.final?.roles['3']).toBe('gossip')
    expect(end.final?.awards.find(({ key }) => key === 'nose')).toMatchObject({ value: 2 })
    expect(end.final?.awards.find(({ key }) => key === 'sleeper')?.ids).toEqual([6])
  })

  it('mais penetra do que votação: rebaixados, sem enrolar', () => {
    const first = round(table(), {}, { 3: 5, 4: 5 })
    const second = close(round(first, {}, { 3: 6, 4: 6 }))
    expect(second.final).toMatchObject({ winner: 'crashers', reason: 'relegated' })
    // Expulsaram um inocente e acabou: a TV toca o "entregou".
    expect(tvCue(second).stinger).toBe('handed')
  })

  it('deu meia-noite com penetra na festa', () => {
    const first = round(table(), {}, { 3: 1, 4: 1 })
    const second = round(first, {}, { 3: 5, 4: 5 })
    const third = close(round(second, {}, { 3: 6, 4: 6 }))
    expect(third.final).toMatchObject({ winner: 'crashers', reason: 'midnight' })
    expect(third.final?.awards.find(({ key }) => key === 'ninja')?.ids).toEqual([2])
  })

  it('sem convidado de pé, acabou', () => {
    const vote = { ...until(table(), 'vote'), awake: [1, 5], crashersLeft: 1 }
    expect(close(close(vote, votes({ 1: 5 }))).final).toMatchObject({ winner: 'crashers', reason: 'asleep' })
  })
})

describe('partidas inteiras (contrato do juiz)', () => {
  it.each([5, 6, 7, 8, 9, 11, 15])('com %i pessoas, em várias sementes', (players) => {
    for (let seed = 1; seed <= 5; seed += 1) {
      const { state, history } = runSimulation(engine, { players, seed, stepMs: 3000 })
      expect(state.final).not.toBeNull()
      expect(state.round).toBeLessThanOrEqual(roundsFor(players))
      // Quase sempre alguém sai: só não quando ninguém vota.
      for (const moment of history) if (moment.phase === 'verdict') expect(moment.verdict?.out).not.toBeNull()
      // Nenhum segredo vaza para o que é público antes do fim.
      for (const moment of history) if (!moment.over) expect(moment.final).toBeNull()
    }
  })

  it('com gente offline, gente lenta e o host pulando', () => {
    for (let seed = 1; seed <= 6; seed += 1) {
      const { state } = runSimulation(engine, { players: 9, seed, offlineIds: [3, 7], actProbability: 0.3, skipProbability: 0.15 })
      expect(state.over).toBe(true)
    }
  })

  it('quem dormiu tem o que fazer em toda fase de resposta', () => {
    const { history } = runSimulation(engine, { players: 15, seed: 2, stepMs: 3000 })
    let checked = 0
    for (const state of history) {
      for (const { id, role } of state.out) {
        if (role === 'crasher' || !['night', 'day', 'vote', 'runoff'].includes(state.phase)) continue
        const reply = engine.bot(state, id, ctxFor(state))
        if (state.phase === 'runoff' && !reply) continue
        expect(reply, state.phase).not.toBeNull()
        checked += 1
      }
    }
    expect(checked).toBeGreaterThan(10)
  })
})
