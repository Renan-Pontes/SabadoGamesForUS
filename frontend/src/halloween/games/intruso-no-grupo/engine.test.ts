import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { normalizeText, seededRng } from '../../engine/helpers'
import { makePlayers, runSimulation } from '../../engine/testkit'
import { FAMILIES, GROUPS, SYSTEM_LINES, TOPICS, givesAway, guessPool } from './content'
import {
  CONSOLATION_POINTS,
  ESCAPE_POINTS,
  MESSAGE_MAX,
  PEACE_POINTS,
  STEAL_POINTS,
  asCard,
  chatMs,
  cleanMessage,
  drawTopics,
  engine,
  finalAwards,
  mesaOf,
  phaseTotalMs,
  scoreRound,
  type RoundKind,
  type State,
} from './engine'
import { meta } from './meta'
import { NOW, PLAIN, answerAll, ctxAt, publicOf, rig, skip, start, toPhase, vote, voting } from './testing'
import { feedAt, resultCopy, spotlightAt } from './view'
import { VOICE_LINES, spokenFor } from './voice'

describe('conteúdo', () => {
  it('tem mais de 100 assuntos, em famílias de seis, sem repetir', () => {
    expect(TOPICS.length).toBeGreaterThanOrEqual(150)
    for (const family of FAMILIES) expect(family.topics, family.topics[0]).toHaveLength(6)
    expect(new Set(TOPICS.map((t) => normalizeText(t.name))).size).toBe(TOPICS.length)
    for (const topic of TOPICS) {
      expect(TOPICS[topic.id]).toBe(topic)
      expect(topic.icon, topic.name).toMatch(/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u)
      expect(topic.name.length, topic.name).toBeLessThanOrEqual(34)
      expect(topic.name).not.toMatch(/natal|noel|panetone/i)
      const pool = guessPool(topic.id)
      expect(pool).toHaveLength(6)
      expect(pool).toContain(topic)
    }
  })

  it('grupos e avisos: variados e sem repetir', () => {
    expect(GROUPS.length).toBeGreaterThanOrEqual(20)
    expect(new Set(GROUPS.map((g) => g.name)).size).toBe(GROUPS.length)
    expect(new Set(SYSTEM_LINES).size).toBe(SYSTEM_LINES.length)
  })

  it('avisa quando a mensagem entrega o assunto', () => {
    expect(givesAway('amo pavê demais', 'Pavê')).toBe('pavê')
    expect(givesAway('CAPIVARAS!!', 'Capivara')).toBe('CAPIVARAS')
    expect(givesAway('mandei um pix pro tio', 'Pix errado')).toBe('pix')
    expect(givesAway('minha tia não vive sem', 'Tia do zap')).toBe('tia')
    expect(givesAway('isso é bom no calor', 'Ventilador')).toBeNull()
    expect(givesAway('todo dia em casa', 'Chave de casa')).toBeNull()
    // Todo assunto barra pelo menos o próprio nome.
    for (const topic of TOPICS) expect(givesAway(topic.name, topic.name), topic.name).not.toBeNull()
  })

  it('os assuntos da partida são de categorias diferentes', () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const picked = drawTopics(6, seededRng(seed))
      expect(picked).toHaveLength(6)
      expect(new Set(picked.map((id) => TOPICS[id].category)).size).toBe(6)
    }
  })
})

describe('meta', () => {
  it('passos curtos e falas do tutorial boas para a voz', () => {
    for (const step of meta.howTo) {
      expect(step.split(/\s+/).length, step).toBeLessThanOrEqual(14)
      expect(spokenLineProblems(step), step).toEqual([])
    }
    expect(spokenLineProblems(meta.pitch, { maxWords: 22, maxChars: 130 })).toEqual([])
  })
})

describe('começo da rodada', () => {
  it('todos recebem o assunto, menos um intruso, que só tem a categoria', () => {
    const state = start(6)
    const mesa = mesaOf(state)
    expect(mesa.intruders).toHaveLength(1)
    const topic = TOPICS[mesa.topic]
    for (const id of state.roster) {
      const card = asCard(state.private[String(id)])!
      const intruder = mesa.intruders.includes(id)
      expect(card.intruder).toBe(intruder)
      expect(card.category).toBe(topic.category)
      expect(card.topic).toBe(intruder ? null : topic.name)
    }
  })

  it('nada público entrega o assunto nem o intruso antes do resultado', () => {
    let state = rig(start(5), [2])
    const name = TOPICS[0].name
    for (let i = 0; i < 8 && state.phase !== 'verdict'; i += 1) {
      const json = JSON.stringify(publicOf(state))
      expect(json, state.phase).not.toContain(name)
      expect(json, state.phase).not.toContain('intruder')
      state = answerAll(state, (id) => (state.phase === 'vote' ? { vote: id === 3 ? 1 : 3 } : { msg: 'oi', ready: true }))
    }
    expect(state.phase).toBe('verdict')
  })

  it('quem ainda não foi intruso tem prioridade', () => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const { state } = runSimulation(engine, { players: 4, seed, options: { rounds: 4, chaos: false } })
      expect(new Set(state.history.flatMap((entry) => entry.intruders)).size).toBe(4)
    }
  })

  it('offline no começo da rodada não vira intruso', () => {
    for (let seed = 1; seed <= 15; seed += 1) {
      const state = start(4, PLAIN, { players: makePlayers(4), rng: seededRng(seed) })
      const scores = { ...toPhase(state, 'scores') }
      const next = engine.step(scores, ctxAt(scores, scores.deadline!, {}, { players: makePlayers(4, { offline: [1, 2] }), rng: seededRng(seed) }))
      expect(next.phase).toBe('write')
      expect([3, 4]).toContain(mesaOf(next).intruders[0])
    }
  })
})

describe('mensagens', () => {
  it('limpa, corta e descarta vazio', () => {
    expect(cleanMessage('  oi   gente ')).toBe('oi gente')
    expect(cleanMessage('   ')).toBeNull()
    expect(cleanMessage(7)).toBeNull()
    expect(cleanMessage('x'.repeat(99))).toHaveLength(MESSAGE_MAX)
  })

  it('fecha a leva quando todos os online mandam; quem não mandou só visualizou', () => {
    const state = start(4)
    const partial = engine.step(state, ctxAt(state, NOW + 1000, { 1: { msg: 'oi' }, 2: { msg: '  ' } }))
    expect(partial.phase).toBe('write')
    expect(partial.acted).toEqual([1])
    const players = makePlayers(4, { offline: [4] })
    const done = engine.step(state, ctxAt(state, NOW + 1000, { 1: { msg: 'a' }, 2: { msg: 'b' }, 3: { msg: 'c' } }, { players }))
    expect(done.phase).toBe('chat')
    expect(done.messages).toHaveLength(4)
    expect(done.messages.at(-1)).toEqual({ by: 4, wave: 1, text: null, to: null })
  })

  it('segunda leva: responde a quem escreveu, nunca a si mesmo nem a quem calou', () => {
    let state = answerAll(start(4), (id) => (id === 4 ? null : { msg: `m${id}` }))
    state = toPhase(state, 'write')
    expect(state.wave).toBe(2)
    const targets: Record<number, number> = { 1: 2, 2: 2, 3: 4, 4: 1 }
    state = answerAll(state, (id) => ({ msg: `r${id}`, to: targets[id] }))
    const to = Object.fromEntries(state.messages.filter((m) => m.wave === 2).map((m) => [m.by, m.to]))
    expect(to).toEqual({ 1: 2, 2: null, 3: null, 4: 1 })
  })

  it('resposta de outra fase não vale', () => {
    const state = start(3)
    const ctx = ctxAt(state, NOW + 10)
    ctx.inputs = { 1: { k: 'write-9-1', msg: 'velha' } }
    expect(engine.step(state, ctx)).toBe(state)
  })

  it('a conversa pipoca inteira dentro do tempo da fase', () => {
    for (const n of [3, 8, 15]) {
      const state = answerAll(start(n), (id) => ({ msg: `m${id}` }))
      expect(feedAt(state, 0).shown).toBe(0)
      expect(feedAt(state, chatMs(n) - 3000).shown).toBe(n)
      expect(phaseTotalMs(state)).toBeLessThanOrEqual(30_000)
      const names = feedAt(state, chatMs(n)).items.map((item) => item.key)
      expect(new Set(names).size).toBe(names.length)
    }
  })

  it('o admin só puxa mensagem que existe', () => {
    const state = voting(5, [1])
    for (let t = 0; t < 90_000; t += 8000) expect(spotlightAt(state, t)?.message.text).toBeTruthy()
    expect(spotlightAt({ messages: [], flavor: 3 }, 0)).toBeNull()
  })
})

describe('pontuação', () => {
  const roster = [1, 2, 3, 4]
  const base = { roster, kind: 'normal' as RoundKind, intruders: [1], stole: false }

  it('pegaram: mesa +1 e voto certo +1', () => {
    const { gains, sharp, caught } = scoreRound({ ...base, votes: { 1: 2, 2: 1, 3: 1, 4: 2 }, removed: 1 })
    expect(caught).toBe(true)
    expect(sharp).toEqual([2, 3])
    expect(gains).toEqual({ 2: 2, 3: 2, 4: 1 })
  })

  it('pego que adivinha rouba os pontos da mesa', () => {
    const { gains } = scoreRound({ ...base, votes: { 2: 1, 3: 1, 4: 2 }, removed: 1, stole: true })
    expect(gains).toEqual({ 1: STEAL_POINTS, 2: 1, 3: 1 })
  })

  it('escapou: só o intruso pontua', () => {
    expect(scoreRound({ ...base, votes: { 2: 1, 3: 2, 4: 2 }, removed: 2 }).gains).toEqual({ 1: ESCAPE_POINTS })
    expect(scoreRound({ ...base, votes: {}, removed: null }).gains).toEqual({ 1: ESCAPE_POINTS })
  })

  it('dois intrusos: um pego, o outro escapa', () => {
    const { gains } = scoreRound({ ...base, kind: 'two', intruders: [1, 2], votes: { 3: 1, 4: 1, 1: 3 }, removed: 1 })
    expect(gains).toEqual({ 2: ESCAPE_POINTS, 3: 2, 4: 2 })
  })

  it('malucas: consolo para o removido, paz se ninguém saiu', () => {
    expect(scoreRound({ ...base, kind: 'everyone', intruders: roster, votes: {}, removed: 3 }).gains).toEqual({ 3: CONSOLATION_POINTS })
    expect(scoreRound({ ...base, kind: 'everyone', intruders: roster, votes: {}, removed: 3, stole: true }).gains).toEqual({ 3: CONSOLATION_POINTS + STEAL_POINTS })
    expect(scoreRound({ ...base, kind: 'nobody', intruders: [], votes: {}, removed: 3 }).gains).toEqual({ 3: CONSOLATION_POINTS })
    expect(scoreRound({ ...base, kind: 'nobody', intruders: [], votes: {}, removed: null }).gains).toEqual({ 1: PEACE_POINTS, 2: PEACE_POINTS, 3: PEACE_POINTS, 4: PEACE_POINTS })
  })
})

describe('votação, chute e resultado', () => {
  it('voto em si mesmo ou em quem não joga não conta', () => {
    const state = vote(voting(4, [1]), { 1: 1, 2: 99, 3: 1 })
    expect(state.verdict?.votes).toEqual({ 3: 1 })
  })

  it('intruso removido chuta entre seis opções e a resposta decide na hora', () => {
    const verdict = vote(voting(4, [1]), { 1: 2, 2: 1, 3: 1, 4: 1 })
    expect(verdict.verdict).toMatchObject({ removed: 1, guilty: true })
    const guess = toPhase(verdict, 'guess')
    expect(guess.options).toHaveLength(6)
    expect(guess.options).toContain(TOPICS[0].name)
    // Outra pessoa tentando chutar não muda nada.
    expect(engine.step(guess, ctxAt(guess, NOW, { 2: { guess: TOPICS[0].name } }))).toBe(guess)
    const right = engine.step(guess, ctxAt(guess, NOW, { 1: { guess: TOPICS[0].name } }))
    expect(right.phase).toBe('result')
    expect(right.result).toMatchObject({ stole: true, caught: true, topic: TOPICS[0].name })
    expect(right.scores).toEqual({ 1: 2, 2: 1, 3: 1, 4: 1 })
    const wrong = engine.step(guess, ctxAt(guess, NOW, { 1: { guess: TOPICS[1].name } }))
    expect(wrong.scores).toEqual({ 1: 0, 2: 2, 3: 2, 4: 2 })
    // Assunto fora da lista não vale; o prazo vence e ele perde.
    const junk = engine.step(guess, ctxAt(guess, guess.deadline!, { 1: { guess: 'qualquer coisa' } }))
    expect(junk.result).toMatchObject({ stole: false, guess: null })
  })

  it('intruso removido que caiu da internet não segura a sala', () => {
    const guess = toPhase(vote(voting(4, [1]), { 2: 1, 3: 1 }), 'guess')
    const next = engine.step(guess, ctxAt(guess, NOW, {}, { players: makePlayers(4, { offline: [1] }) }))
    expect(next.phase).toBe('result')
  })

  it('inocente ou empate vai direto ao resultado e o intruso pontua', () => {
    const innocent = vote(voting(4, [1]), { 1: 2, 3: 2, 4: 2 })
    expect(innocent.verdict).toMatchObject({ removed: 2, guilty: false })
    expect(toPhase(innocent, 'result').scores).toEqual({ 1: 3, 2: 0, 3: 0, 4: 0 })
    const tie = vote(voting(4, [1]), { 1: 2, 2: 1, 3: 2, 4: 1 })
    expect(tie.verdict?.removed).toBeNull()
    const after = engine.step(tie, ctxAt(tie, tie.deadline!))
    expect(after.phase).toBe('result')
    expect(after.result?.caught).toBe(false)
  })

  it('todo mundo intruso: o removido chuta e só depois a sala descobre', () => {
    const state = vote(voting(4, [1, 2, 3, 4], 'everyone'), { 1: 3, 2: 3, 4: 3 })
    expect(JSON.stringify(publicOf(state))).not.toContain('everyone')
    const guess = toPhase(state, 'guess')
    const done = toPhase(guess, 'result')
    expect(done.result?.kind).toBe('everyone')
    expect(done.scores).toEqual({ 1: 0, 2: 0, 3: 2, 4: 0 })
    expect(resultCopy(done.result!, 0).title).toContain('TODO MUNDO')
  })
})

describe('rodadas malucas', () => {
  const kindsOver = (players: number, options: Record<string, unknown>) => {
    const seen: State['history'] = []
    for (let seed = 1; seed <= 40; seed += 1) seen.push(...runSimulation(engine, { players, seed, options }).state.history)
    return seen
  }

  it('desligadas: nunca acontecem', () => {
    expect(new Set(kindsOver(7, { rounds: 4, chaos: false }).map((entry) => entry.kind))).toEqual(new Set(['normal']))
  })

  it('ligadas: raras, nunca na primeira, os três tipos aparecem, no máximo uma vez cada', () => {
    const all = kindsOver(8, { rounds: 6, chaos: true })
    const crazy = all.filter((entry) => entry.kind !== 'normal')
    expect(new Set(crazy.map((entry) => entry.kind))).toEqual(new Set(['two', 'everyone', 'nobody']))
    expect(crazy.length / all.length).toBeGreaterThan(0.08)
    expect(crazy.length / all.length).toBeLessThan(0.28)
    expect(crazy.every((entry) => entry.round >= 2)).toBe(true)
    expect(all.filter((entry) => entry.kind === 'two').every((entry) => entry.intruders.length === 2)).toBe(true)
  })

  it('dois intrusos só com seis ou mais pessoas', () => {
    expect(kindsOver(5, { rounds: 6, chaos: true }).some((entry) => entry.kind === 'two')).toBe(false)
  })
})

describe('partidas inteiras', () => {
  it.each([3, 8, 15])('termina com %i jogadores, em várias sementes, e toda fala está gravável', (players) => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const { state, history } = runSimulation(engine, { players, seed, options: { rounds: 3, chaos: true } })
      expect(state.over).toBe(true)
      expect(state.history).toHaveLength(3)
      for (const moment of history) {
        const line = spokenFor(moment)
        if (line) expect(VOICE_LINES).toContain(line)
      }
      const awards = finalAwards(state)
      expect(awards.ranking).toHaveLength(players)
    }
  })

  it('gente offline e host pulando', () => {
    for (let seed = 1; seed <= 10; seed += 1) {
      const { state } = runSimulation(engine, { players: 9, seed, offlineIds: [2, 7], skipProbability: 0.25, actProbability: 0.4 })
      expect(state.over).toBe(true)
    }
  })

  it('pular anda uma fase por vez, até sem ninguém responder', () => {
    let state = start(3, { rounds: 2, chaos: false })
    const phases: string[] = []
    for (let i = 0; i < 40 && !state.over; i += 1) {
      phases.push(state.phase)
      state = engine.step(state, ctxAt(state, NOW, {}, { command: skip }))
    }
    expect(state.over).toBe(true)
    expect(phases.slice(0, 9)).toEqual(['write', 'chat', 'write', 'chat', 'talk', 'vote', 'verdict', 'result', 'scores'])
  })

  it('no pior caso (todos os prazos cheios) a partida padrão com 8 fica perto de 15 minutos', () => {
    const { steps } = runSimulation(engine, { players: 8, seed: 3, actProbability: 0, options: { rounds: 3, chaos: false } })
    expect(steps / 60).toBeLessThan(15)
  })
})

describe('voz', () => {
  it('falas curtas, limpas e em número razoável', () => {
    expect(VOICE_LINES.length).toBeLessThanOrEqual(40)
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    for (const line of VOICE_LINES) expect(spokenLineProblems(line, { maxWords: 14 }), line).toEqual([])
  })
})
