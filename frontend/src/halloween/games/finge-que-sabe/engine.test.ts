import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { normalizeText, seededRng } from '../../engine/helpers'
import { makePlayers, runSimulation } from '../../engine/testkit'
import { KINDS, KIND_INFO, ORDERS } from './content'
import { COUNT_LEAD_MS, COUNT_MS, HOLD_SECONDS, asCard, drawPlan, engine, finalAwards, mesaOf, phaseTotalMs, scoreRound, targetsFor, type RoundKind, type State } from './engine'
import { meta } from './meta'
import { NOW, ctxAt, next, publicOf, rig, skip, start, toPhase, voteIn } from './testing'
import { GO_MS, beatAt, countAt, resultCopy, spotlightAt } from './view'
import { COUNT, VOICE_LINES, spokenFor } from './voice'

const words = (text: string) => text.split(/\s+/).length

describe('conteúdo', () => {
  it('120 ordens, 24 por tipo, sem repetir, curtas e faláveis', () => {
    const all = KINDS.flatMap((kind) => ORDERS[kind])
    expect(all.length).toBeGreaterThanOrEqual(120)
    expect(new Set(all.map(normalizeText)).size).toBe(all.length)
    for (const kind of KINDS) expect(ORDERS[kind], kind).toHaveLength(24)
    for (const order of all) {
      expect(words(order), order).toBeLessThanOrEqual(16)
      expect(spokenLineProblems(order), order).toEqual([])
      expect(order).not.toMatch(/natal|noel|panetone/i)
    }
  })

  it('o texto do fingidor tem tamanho parecido e cita o gesto certo', () => {
    for (const kind of KINDS) {
      expect(KIND_INFO[kind].fake.length).toBeGreaterThanOrEqual(3)
      for (const text of KIND_INFO[kind].fake) {
        expect(text.length, text).toBeGreaterThanOrEqual(45)
        expect(text.length, text).toBeLessThanOrEqual(85)
      }
      expect(new Set(KIND_INFO[kind].grill).size).toBe(6)
    }
  })

  it('o plano vai do gesto fácil ao difícil, sem repetir tipo', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const plan = drawPlan(seededRng(seed))
      expect(new Set(plan).size).toBe(3)
      expect(['mao', 'dedos', 'apontar']).toContain(plan[0])
      expect(['careta', 'pose']).toContain(plan[2])
    }
  })
})

describe('meta e voz', () => {
  it('passos curtos e faláveis', () => {
    expect(meta.howTo.length).toBeGreaterThanOrEqual(3)
    expect(meta.howTo.length).toBeLessThanOrEqual(5)
    for (const step of meta.howTo) {
      expect(words(step), step).toBeLessThanOrEqual(14)
      expect(spokenLineProblems(step), step).toEqual([])
    }
    expect(spokenLineProblems(meta.pitch, { maxWords: 22, maxChars: 130 })).toEqual([])
  })

  it('falas limpas, sem repetir e em número razoável (fora as ordens)', () => {
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    const orders = new Set(KINDS.flatMap((kind) => ORDERS[kind]))
    const lines = VOICE_LINES.filter((line) => !orders.has(line))
    expect(lines.length).toBeLessThanOrEqual(40)
    for (const line of lines) expect(spokenLineProblems(line, { maxWords: 14 }), line).toEqual([])
  })
})

describe('começo da rodada', () => {
  it('todos recebem a mesma ordem, menos o fingidor, que só sabe o gesto', () => {
    const state = start(6)
    const mesa = mesaOf(state)
    for (const id of state.roster) {
      const card = asCard(state.private[String(id)])!
      expect(card.fake).toBe(id === mesa.faker)
      if (card.fake) expect(KIND_INFO[state.kind].fake).toContain(card.text)
      else expect(card.text).toBe(mesa.order)
    }
  })

  it('o público não vê a ordem antes da revelação nem o fingidor antes da hora', () => {
    let state = rig(start(5), 2)
    const order = mesaOf(state).order
    for (const phase of ['order', 'gesture', 'talk', 'vote'] as const) {
      state = toPhase(state, phase)
      const json = JSON.stringify(publicOf(state))
      expect(json.includes(order), phase).toBe(phase === 'talk' || phase === 'vote')
      expect(json).not.toContain('"fake"')
    }
    const wrong = JSON.stringify(publicOf(voteIn(state, { 1: 3, 2: 3 })))
    expect(wrong).not.toMatch(/faker|hits/)
  })

  it('quem ainda não fingiu tem prioridade, e offline não vira fingidor', () => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const { state } = runSimulation(engine, { players: 4, seed, options: { rounds: 4, chaos: false } })
      expect(new Set(state.history.map((entry) => entry.faker)).size).toBe(4)
      const result = toPhase(rig(start(4), 1), 'result')
      const again = engine.step(result, ctxAt(result, result.deadline!, {}, { players: makePlayers(4, { offline: [1, 2] }), rng: seededRng(seed) }))
      expect([3, 4]).toContain(mesaOf(again).faker)
    }
  })
})

describe('gesto', () => {
  it('conta 3, 2, 1, já e segura, junto com a voz', () => {
    expect(COUNT.map((_, index) => beatAt(countAt(index)))).toEqual(['3', '2', '1', 'go'])
    expect(countAt(3)).toBe(COUNT_MS)
    expect(beatAt(0)).toBe('ready')
    expect(beatAt(COUNT_LEAD_MS - 1)).toBe('ready')
    expect(beatAt(COUNT_MS + GO_MS)).toBe('hold')
  })

  it('a fase dura a contagem e a pose, e resposta não a encurta', () => {
    const state = toPhase(start(4), 'gesture')
    expect(phaseTotalMs(state)).toBe(COUNT_MS + HOLD_SECONDS * 1000)
    const ready = Object.fromEntries(state.roster.map((id) => [id, { ready: true }]))
    expect(engine.step(state, ctxAt(state, state.deadline! - 1, ready))).toBe(state)
    expect(next(state).phase).toBe('talk')
  })

  it('todos os online decoraram: a contagem começa antes', () => {
    const state = start(4)
    const partial = engine.step(state, ctxAt(state, NOW + 500, { 1: { ready: true } }))
    expect(partial).toMatchObject({ phase: 'order', acted: [1] })
    const players = makePlayers(4, { offline: [4] })
    expect(engine.step(state, ctxAt(state, NOW + 500, { 1: { ready: true }, 2: { ready: true }, 3: { ready: true } }, { players })).phase).toBe('gesture')
  })
})

describe('pontuação', () => {
  const roster = [1, 2, 3, 4]
  const base = { roster, mode: 'normal' as RoundKind, faker: 1, accused: null }

  it('pego de primeira: mesa +1, voto certo +1, fingidor zero', () => {
    expect(scoreRound({ ...base, hits: { 2: 1, 3: 1 }, caught: true, survived: 0, accused: 1 })).toEqual({ 2: 2, 3: 2, 4: 1 })
  })

  it('pego no terceiro: leva os gestos que sobreviveu', () => {
    expect(scoreRound({ ...base, hits: { 2: 3 }, caught: true, survived: 2, accused: 1 })).toEqual({ 1: 2, 2: 4, 3: 1, 4: 1 })
  })

  it('escapou: três gestos e o bônus; quem votou certo ainda pontua', () => {
    expect(scoreRound({ ...base, hits: { 2: 1 }, caught: false, survived: 3 })).toEqual({ 1: 4, 2: 1 })
  })

  it('malucas: consolo ao acusado; paz se ninguém fingia nem foi acusado', () => {
    const crazy = { roster, faker: null, hits: {}, caught: false, survived: 0 }
    expect(scoreRound({ ...crazy, mode: 'everyone', accused: 3 })).toEqual({ 3: 2 })
    expect(scoreRound({ ...crazy, mode: 'everyone', accused: null })).toEqual({})
    expect(scoreRound({ ...crazy, mode: 'nobody', accused: 3 })).toEqual({ 3: 2 })
    expect(scoreRound({ ...crazy, mode: 'nobody', accused: null })).toEqual({ 1: 1, 2: 1, 3: 1, 4: 1 })
  })
})

describe('votação e gestos seguidos', () => {
  it('pegaram: a rodada acaba no mesmo gesto', () => {
    const verdict = voteIn(rig(start(5), 2), { 1: 2, 3: 2, 4: 5 })
    expect(verdict.verdict).toMatchObject({ accused: 2, guilty: true })
    const result = next(verdict)
    expect(result.phase).toBe('result')
    expect(result.result).toMatchObject({ caught: true, survived: 0, faker: 2 })
    expect(result.scores).toEqual({ 1: 2, 2: 0, 3: 2, 4: 1, 5: 1 })
  })

  it('inocente fica liberado e o mesmo fingidor segue com outro gesto e outra ordem', () => {
    const first = rig(start(5), 2)
    const verdict = voteIn(first, { 1: 3, 2: 3, 4: 2 })
    expect(verdict.cleared).toEqual([3])
    const second = next(verdict)
    expect(second).toMatchObject({ phase: 'order', round: 1, gesture: 2, order: null, verdict: null })
    expect(second.kind).not.toBe(first.kind)
    expect(mesaOf(second).faker).toBe(2)
    expect(targetsFor(second, 1)).toEqual([2, 4, 5])
    // Voto em si mesmo, em liberado ou em quem não existe não conta.
    expect(voteIn(second, { 1: 3, 2: 2, 4: 99, 5: 4 }).verdict?.votes).toEqual({ 5: 4 })
  })

  it('três gestos sem ser pego: escapou, com os votos certos somados', () => {
    let state = rig(start(6), 2)
    for (const accused of [3, 4, 5]) state = next(voteIn(state, { 1: accused, 6: accused, 2: accused, [accused]: 2 }))
    expect(state.phase).toBe('result')
    expect(state.result).toMatchObject({ caught: false, survived: 3, hits: { 3: 1, 4: 1, 5: 1 } })
    expect(state.scores).toEqual({ 1: 0, 2: 4, 3: 1, 4: 1, 5: 1, 6: 0 })
    expect(state.played).toHaveLength(3)
  })

  it('empate não acusa nem libera ninguém', () => {
    const verdict = voteIn(rig(start(4), 2), { 1: 2, 2: 1 })
    expect(verdict.verdict?.accused).toBeNull()
    expect(verdict.cleared).toEqual([])
    expect(next(verdict).gesture).toBe(2)
  })

  it('com três pessoas, para quando só sobraria o fingidor', () => {
    let state = next(voteIn(rig(start(3), 2), { 1: 3, 2: 3 }))
    expect(state.gesture).toBe(2)
    state = next(voteIn(state, { 2: 1, 3: 1 }))
    expect(state.phase).toBe('result')
    expect(state.result).toMatchObject({ caught: false, survived: 2 })
    expect(state.scores['2']).toBe(3)
  })

  it('resposta de outra fase não vale', () => {
    const vote = toPhase(start(4), 'vote')
    const ctx = ctxAt(vote, NOW)
    ctx.inputs = Object.fromEntries(vote.roster.map((id) => [id, { k: 'vote-9-1', vote: id === 1 ? 2 : 1 }]))
    expect(engine.step(vote, ctx)).toBe(vote)
  })

  it('o holofote só chama suspeito, depois que a ordem foi lida', () => {
    const state = { ...toPhase(rig(start(5), 2), 'talk'), cleared: [3] }
    expect(spotlightAt(state, 1000)).toBeNull()
    for (let t = 5000; t < 50_000; t += 4000) expect(spotlightAt(state, t)?.id).not.toBe(3)
  })
})

describe('rodadas malucas', () => {
  it('param no primeiro gesto e só contam a verdade no resultado', () => {
    const all = voteIn(rig(start(5), null, 'everyone'), { 1: 3, 2: 3 })
    expect(all.verdict).toMatchObject({ accused: 3, guilty: true })
    expect(JSON.stringify(publicOf(all))).not.toContain('everyone')
    const done = next(all)
    expect(done.result).toMatchObject({ mode: 'everyone', faker: null })
    expect(done.scores['3']).toBe(2)
    expect(resultCopy(done.result!, 0).title).toContain('TODO MUNDO')
    const none = next(voteIn(rig(start(5), null, 'nobody'), {}))
    expect(none.result?.mode).toBe('nobody')
    expect(Object.values(none.scores)).toEqual([1, 1, 1, 1, 1])
  })

  it('opção desligada nunca sorteia; ligada é rara, da segunda em diante e uma vez cada', () => {
    const over = (chaos: boolean) => {
      const entries: State['history'] = []
      for (let seed = 1; seed <= 40; seed += 1) entries.push(...runSimulation(engine, { players: 6, seed, options: { rounds: 6, chaos } }).state.history)
      return entries
    }
    expect(over(false).every((entry) => entry.mode === 'normal')).toBe(true)
    const all = over(true)
    const crazy = all.filter((entry) => entry.mode !== 'normal')
    expect(new Set(crazy.map((entry) => entry.mode))).toEqual(new Set(['everyone', 'nobody']))
    expect(crazy.length / all.length).toBeGreaterThan(0.06)
    expect(crazy.length / all.length).toBeLessThan(0.26)
    expect(crazy.every((entry) => entry.round >= 2)).toBe(true)
  })
})

describe('partidas inteiras', () => {
  it.each([3, 8, 15])('termina com %i jogadores, sem repetir ordem, e toda fala está gravável', (players) => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const { state, history } = runSimulation(engine, { players, seed, options: { rounds: 4, chaos: true } })
      expect(state.over).toBe(true)
      expect(state.history).toHaveLength(4)
      const orders: string[] = []
      for (const moment of history) {
        const line = spokenFor(moment)
        if (line) expect(VOICE_LINES).toContain(line)
        if (moment.phase === 'result') orders.push(...moment.played.map((played) => played.order))
      }
      expect(new Set(orders).size).toBe(orders.length)
      expect(finalAwards(state).ranking).toHaveLength(players)
    }
  })

  it('gente offline e host pulando', () => {
    for (let seed = 1; seed <= 10; seed += 1) {
      const { state } = runSimulation(engine, { players: 9, seed, offlineIds: [2, 7], skipProbability: 0.25, actProbability: 0.4 })
      expect(state.over).toBe(true)
    }
  })

  it('pular anda uma fase por vez, até sem ninguém responder', () => {
    let state = start(3)
    const phases: string[] = []
    for (let i = 0; i < 60 && !state.over; i += 1) {
      phases.push(state.phase)
      state = engine.step(state, ctxAt(state, NOW, {}, { command: skip }))
    }
    expect(state.over).toBe(true)
    expect(phases.slice(0, 6)).toEqual(['order', 'gesture', 'talk', 'vote', 'verdict', 'order'])
  })

  it('a partida padrão com 8, respondendo em ritmo de gente, fica entre 8 e 15 minutos', () => {
    // Cada pessoa tem uma chance em cinco de responder a cada segundo.
    const minutes = Array.from({ length: 20 }, (_, index) => runSimulation(engine, { players: 8, seed: index + 1, actProbability: 0.2 }).steps / 60)
    const average = minutes.reduce((sum, value) => sum + value, 0) / minutes.length
    expect(average).toBeGreaterThan(8)
    expect(average).toBeLessThan(15)
  })
})
