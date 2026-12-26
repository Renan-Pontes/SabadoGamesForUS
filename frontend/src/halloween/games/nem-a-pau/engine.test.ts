import { describe, expect, it } from 'vitest'
import { seededRng } from '../../engine/helpers'
import { makeCtx, makePlayers, runSimulation } from '../../engine/testkit'
import type { EngineCtx, HCommand, HInput } from '../../engine/types'
import { QUESTIONS, familyOf, questionById, sizeOf } from './content'
import {
  CALL_MS,
  FREE_BIDS,
  MAX_BID,
  SWING_MS,
  earnsHelmet,
  engine,
  isValidBid,
  minBid,
  mustDouble,
  type Bid,
  type State,
} from './engine'

/** Mesa de teste: relógio, celulares e host na mão. A pergunta é sempre a dos ossos (206). */
function table(count = 4, options: Record<string, unknown> = {}) {
  let players = makePlayers(count)
  const inputs: Record<number, HInput | undefined> = {}
  const rng = seededRng(5)
  let now = 1_000_000
  const ctx = (command: HCommand | null = null): EngineCtx => makeCtx({ players, inputs: { ...inputs }, command, now, rng, options })
  const fix = (state: State): State => ({ ...state, q: { id: 'co-ossos', cat: 'corpo', text: 'Quantos ossos?', unit: 'ossos' } })
  let state = fix(engine.init(ctx()))
  const run = (command: HCommand | null = null) => {
    const next = engine.step(state, ctx(command))
    // Repetir o passo não pode mudar nada (o juiz faz isso o tempo todo).
    expect(engine.step(next, ctx())).toBe(next)
    state = next
    return state
  }
  const t = {
    get state() { return state },
    get now() { return now },
    set(patch: Partial<State>) { state = { ...state, ...patch }; return t },
    ossos() { state = fix(state); return t },
    galos(record: Record<number, number>) { state = { ...state, book: { ...state.book, galos: { ...state.book.galos, ...record } } }; return t },
    helmets(ids: number[]) { state = { ...state, book: { ...state.book, helmets: ids } }; return t },
    offline(...ids: number[]) { players = players.map((p) => ({ ...p, online: !ids.includes(p.id) })); return t },
    wait(ms: number) { now += ms; run(); return t },
    /** Digita sem rodar o motor (para juntar vários no mesmo passo). */
    put(id: number, fields: Record<string, unknown>, k = state.inputKey) { inputs[id] = { at: now, ...fields, k } as HInput; return t },
    bid(n: number, id = state.turn!) { t.put(id, { bid: n }); run(); return t },
    call(id: number) { t.put(id, { call: true }); run(); return t },
    step() { run(); return t },
    command(type: string, extra: Record<string, unknown> = {}) { run({ id: 1, type, by: 1, ...extra }); return t },
    /** Deixa o carimbo e abre a resposta. */
    reveal() { now += CALL_MS; run(); return t },
    /** Quem está fora do par palpite/vez. */
    other() { const last = state.bids.at(-1)?.id; return state.roster.find((id) => id !== last && id !== state.turn)! },
  }
  return t
}

describe('palpites', () => {
  const bids = (...list: number[]): Bid[] => list.map((n, id) => ({ id, n }))

  it('só vale inteiro maior que o anterior, até o limite', () => {
    expect(minBid([])).toBe(1)
    expect(isValidBid([], 1)).toBe(true)
    expect(isValidBid([], 0)).toBe(false)
    expect(isValidBid(bids(50), 50)).toBe(false)
    expect(isValidBid(bids(50), 51)).toBe(true)
    expect(isValidBid(bids(50), 49)).toBe(false)
    expect(isValidBid(bids(50), MAX_BID)).toBe(true)
    expect(isValidBid(bids(50), MAX_BID + 1)).toBe(false)
    for (const bad of ['60', 60.5, NaN, Infinity, null, undefined]) expect(isValidBid(bids(50), bad)).toBe(false)
  })

  it('depois de muitos palpites só vale dobrar', () => {
    const many = bids(...Array.from({ length: FREE_BIDS }, (_, i) => i + 1))
    expect(mustDouble(many.slice(1))).toBe(false)
    expect(mustDouble(many)).toBe(true)
    expect(isValidBid(many, FREE_BIDS * 2 - 1)).toBe(false)
    expect(isValidBid(many, FREE_BIDS * 2)).toBe(true)
  })

  it('palpite inválido, fora da vez ou de fase velha é ignorado', () => {
    const t = table().bid(50)
    const holder = t.state.turn!
    const before = t.state
    expect(t.bid(50).state).toBe(before)
    expect(t.put(t.other(), { bid: 500 }).step().state).toBe(before)
    expect(t.put(holder, { bid: 500 }, 'vez-0-0').step().state).toBe(before)
  })

  it('a vez roda por todo mundo sem repetir', () => {
    const t = table(5)
    const order: number[] = []
    for (let i = 1; i <= 5; i += 1) { order.push(t.state.turn!); t.bid(i) }
    expect(new Set(order).size).toBe(5)
    expect(t.state.turn).toBe(order[0])
  })
})

describe('contestação', () => {
  it.each([
    ['maior que a resposta: quem chutou leva', 207, 'bidder'],
    ['igual à resposta: quem gritou leva', 206, 'caller'],
    ['menor que a resposta: quem gritou leva', 205, 'caller'],
  ] as const)('%s', (_, n, who) => {
    const t = table().bid(n)
    const bidder = t.state.bids[0].id
    const caller = t.state.turn!
    t.call(caller).reveal()
    const result = t.state.result!
    expect(t.state.phase).toBe('swing')
    expect(result).toMatchObject({ answer: 206, bid: n, bidder, caller, over: n > 206, exact: n === 206 })
    expect(result.loser).toBe(who === 'bidder' ? bidder : caller)
    expect(t.state.book.galos[result.loser]).toBe(1)
    expect(Object.values(t.state.book.galos).reduce((a, b) => a + b, 0)).toBe(1)
  })

  it('quem abre a rodada não tem o que contestar', () => {
    const t = table()
    const before = t.state
    for (const id of t.state.roster) t.put(id, { call: true })
    expect(t.step().state).toBe(before)
  })

  it('ninguém contesta o próprio palpite', () => {
    const t = table().bid(5)
    const before = t.state
    expect(t.call(t.state.bids[0].id).state).toBe(before)
  })

  it('qualquer um contesta: vale o primeiro toque pelo relógio, mesmo chegando depois', () => {
    const t = table(5).bid(300)
    const [slow, fast] = t.state.roster.filter((id) => id !== t.state.bids[0].id)
    t.put(slow, { call: true, at: t.now + 400 })
    t.wait(500)
    expect(t.state.phase).toBe('call')
    expect(t.state.calls[0].id).toBe(slow)
    t.put(fast, { call: true, at: t.now - 300 }).step()
    expect(t.state.calls.map((call) => call.id)).toEqual([fast, slow])
    expect(t.reveal().state.result!.caller).toBe(fast)
  })

  it('gritos no mesmo milissegundo desempatam pela ordem da fila', () => {
    const t = table(5).bid(300)
    const rivals = t.state.queue.filter((id) => id !== t.state.bids[0].id)
    for (const id of [...rivals].reverse()) t.put(id, { call: true })
    expect(t.step().state.calls.map((call) => call.id)).toEqual(rivals)
  })

  it('relógio adiantado de um celular não fura a fila do tempo', () => {
    const t = table(4).bid(300)
    const [liar, honest] = t.state.roster.filter((id) => id !== t.state.bids[0].id)
    t.wait(8000)
    t.put(liar, { call: true, at: 1 }).put(honest, { call: true, at: t.now }).step()
    // O toque "do passado" é puxado para perto da abertura da vez, nunca antes dela.
    expect(t.state.calls[0].at).toBeGreaterThanOrEqual(t.state.turnAt - 3000)
  })

  it('no modo "só quem está na vez", grito de fora não vale', () => {
    const t = table(4, { mode: 'vez' }).bid(300)
    const before = t.state
    expect(t.call(t.other()).state).toBe(before)
    expect(t.call(t.state.turn!).state.phase).toBe('call')
  })

  it('palpite e grito juntos: vale quem tocou antes', () => {
    for (const callFirst of [true, false]) {
      const t = table(4).bid(100)
      const holder = t.state.turn!
      const rival = t.other()
      t.wait(1000)
      t.put(holder, { bid: 300, at: t.now - (callFirst ? 100 : 400) }).put(rival, { call: true, at: t.now - 250 }).step()
      // Com o palpite antes, o grito passa a valer contra o número novo, que é maior.
      expect(t.state.phase).toBe('call')
      expect(t.state.bids.at(-1)!.n).toBe(callFirst ? 100 : 300)
    }
  })

  it('quem leva abre a próxima rodada', () => {
    const t = table(5).bid(10).bid(300)
    const caller = t.other()
    t.call(caller).reveal()
    const loser = t.state.result!.loser
    t.wait(SWING_MS)
    expect(t.state).toMatchObject({ phase: 'turn', round: 2, turn: loser, bids: [], result: null, calls: [] })
  })
})

describe('tempo', () => {
  it('com palpite na mesa, o relógio grita pela pessoa', () => {
    const t = table().bid(100)
    const holder = t.state.turn!
    t.wait(t.state.deadline! - t.now - 1)
    expect(t.state.phase).toBe('turn')
    t.wait(1)
    expect(t.state.phase).toBe('call')
    expect(t.state.calls).toEqual([{ id: holder, at: t.now, clock: true }])
    t.reveal()
    expect(t.state.result).toMatchObject({ caller: holder, clock: true, loser: holder })
  })

  it('na largada, o relógio chuta um', () => {
    const t = table()
    const holder = t.state.turn!
    t.wait(t.state.deadline! - t.now)
    expect(t.state.bids).toEqual([{ id: holder, n: 1, clock: true }])
    expect(t.state.turn).not.toBe(holder)
  })

  it('quem abre ganha uns segundos a mais para ler', () => {
    const t = table()
    const opening = t.state.deadline! - t.now
    t.bid(5)
    expect(opening).toBeGreaterThan(t.state.deadline! - t.now)
  })

  it('grito certeiro do relógio não conta como faro', () => {
    const t = table().bid(300)
    const holder = t.state.turn!
    t.wait(t.state.deadline! - t.now).reveal()
    expect(t.state.result!.loser).toBe(t.state.bids[0].id)
    expect(t.state.book.busts[holder]).toBe(0)
  })
})

describe('na mosca e capacete', () => {
  it('cravar e ser contestado tira um galo de quem cravou', () => {
    const t = table()
    const bidder = t.state.turn!
    t.galos({ [bidder]: 2 }).bid(206)
    t.call(t.state.turn!).reveal()
    expect(t.state.result).toMatchObject({ exact: true, healed: true })
    expect(t.state.book.galos[bidder]).toBe(1)
  })

  it('sem galo, cravar não deixa ninguém negativo', () => {
    const t = table().bid(206)
    const bidder = t.state.bids[0].id
    t.call(t.state.turn!).reveal()
    expect(t.state.result!.healed).toBe(false)
    expect(t.state.book.galos[bidder]).toBe(0)
  })

  it('dobrar e sobreviver ao próximo palpite dá capacete', () => {
    const t = table().bid(20)
    const brave = t.state.turn!
    t.bid(40)
    expect(t.state.book.helmets).toEqual([])
    t.bid(41)
    expect(t.state.book.helmets).toEqual([brave])
  })

  it('dobrar e ser contestado à toa também dá capacete; exagerar, não', () => {
    for (const [n, wins] of [[180, true], [400, false]] as const) {
      const t = table().bid(20)
      const brave = t.state.turn!
      t.bid(n).call(t.state.turn!).reveal()
      expect(t.state.result!.helmetTo).toBe(wins ? brave : null)
      expect(t.state.book.helmets).toEqual(wins ? [brave] : [])
    }
  })

  it('só o primeiro dobro da rodada, com número de tamanho, vale', () => {
    const at = (bids: Bid[], n: number, spice = true) => earnsHelmet({ spice, bids }, n)
    expect(at([{ id: 1, n: 5 }], 10)).toBe(false)
    expect(at([{ id: 1, n: 10 }], 20)).toBe(true)
    expect(at([{ id: 1, n: 10 }], 19)).toBe(false)
    expect(at([{ id: 1, n: 10 }], 20, false)).toBe(false)
    expect(at([{ id: 1, n: 10, dbl: true }], 20)).toBe(false)
    expect(at([], 20)).toBe(false)
  })

  it('o capacete segura uma paulada e quebra; no máximo um por cabeça', () => {
    const t = table()
    const bidder = t.state.turn!
    t.helmets([bidder]).bid(300)
    t.call(t.state.turn!).reveal()
    expect(t.state.result).toMatchObject({ saved: true, loser: bidder })
    expect(t.state.book.galos[bidder]).toBe(0)
    expect(t.state.book.helmets).toEqual([])

    const again = table().bid(20)
    const brave = again.state.turn!
    again.helmets([brave]).bid(40).bid(41)
    expect(again.state.book.helmets).toEqual([brave])
  })

  it('no básico não tem galo devolvido nem capacete', () => {
    const t = table(4, { spice: false }).bid(103)
    const bidder = t.state.turn!
    t.galos({ [bidder]: 2 }).bid(206)
    t.call(t.state.turn!).reveal()
    expect(t.state.result).toMatchObject({ healed: false, helmetTo: null })
    expect(t.state.book.galos[bidder]).toBe(2)
  })
})

describe('quem cai da sala', () => {
  it('passa a vez sem pena', () => {
    const t = table(4).bid(10)
    const gone = t.state.turn!
    t.offline(gone).step()
    expect(t.state.turn).not.toBe(gone)
    expect(t.state.bids).toHaveLength(1)
    expect(t.state.book.galos[gone]).toBe(0)
  })

  it('se só sobrou quem chutou, a rodada segue sozinha quando o tempo acaba', () => {
    const t = table(3).bid(10)
    const alone = t.state.bids[0].id
    t.offline(...t.state.roster.filter((id) => id !== alone)).step()
    t.wait(60_000)
    expect(t.state.round).toBe(2)
    expect(Object.values(t.state.book.galos).every((n) => n === 0)).toBe(true)
  })
})

describe('correções do host', () => {
  it('dá e tira galo, sem passar de zero para baixo', () => {
    const t = table().command('fix-galo', { target: 2, delta: 1 }).command('fix-galo', { target: 2, delta: 1 }).command('fix-galo', { target: 2, delta: -1 })
    expect(t.state.book.galos[2]).toBe(1)
    const same = t.command('fix-galo', { target: 3, delta: -1 }).state
    expect(same.book.galos[3]).toBe(0)
    for (const bad of [{ target: 99, delta: 1 }, { target: 2, delta: 5 }, { target: '2', delta: 1 }]) expect(t.command('fix-galo', bad).state).toBe(same)
  })

  it('anular a rodada desfaz galo e capacete, e troca a pergunta', () => {
    const t = table().bid(300)
    t.call(t.state.turn!).reveal()
    const { loser } = t.state.result!
    expect(t.state.book.galos[loser]).toBe(1)
    t.command('fix-rodada')
    expect(t.state).toMatchObject({ phase: 'turn', round: 1, bids: [], result: null })
    expect(t.state.book.galos[loser]).toBe(0)
    expect(t.state.used).toHaveLength(2)
  })

  it('o galo dado na mão sobrevive a uma rodada anulada', () => {
    const t = table().command('fix-galo', { target: 2, delta: 1 }).command('fix-rodada')
    expect(t.state.book.galos[2]).toBe(1)
  })

  it('troca a pergunta e pula a vez só enquanto a rodada corre', () => {
    const t = table().bid(10)
    const holder = t.state.turn!
    t.command('fix-vez')
    expect(t.state.turn).not.toBe(holder)
    expect(t.state.book.galos[holder]).toBe(0)
    const old = t.state.used[0]
    t.command('fix-pergunta')
    expect(t.state.round).toBe(1)
    expect(t.state.bids).toEqual([])
    expect(t.state.q.id).not.toBe(old)
    t.ossos().bid(300).call(t.state.turn!)
    const calling = t.state
    expect(t.command('fix-vez').state).toBe(calling)
    expect(t.command('fix-pergunta').state).toBe(calling)
    expect(t.command('comando-que-nao-existe').state).toBe(calling)
  })

  it('pular a vez de todo mundo encerra a pergunta em vez de girar para sempre', () => {
    const t = table(3)
    for (let i = 0; i < 3; i += 1) t.command('skip')
    expect(t.state.round).toBe(2)
  })
})

describe('segredo', () => {
  it('a resposta e o comentário só entram no estado na hora da tacada', () => {
    const { history } = runSimulation(engine, { players: 8, seed: 3 })
    for (const state of history) {
      const question = questionById(state.q.id)!
      const raw = JSON.stringify(state)
      if (state.phase === 'turn' || state.phase === 'call') {
        expect(state.result).toBeNull()
        expect(raw).not.toContain(question.fact)
        expect(raw).not.toContain('"answer"')
      }
    }
  })
})

describe('partidas inteiras', () => {
  const play = (players: number, options: Record<string, unknown> = {}, extra = {}) => runSimulation(engine, { players, options, seed: players * 3 + 1, actProbability: 0.35, ...extra })

  it.each([2, 3, 8, 15])('termina com %i pessoas, sem repetir pergunta', (players) => {
    const { state } = play(players)
    expect(state).toMatchObject({ over: true, phase: 'final', round: 10 })
    expect(new Set(state.used).size).toBe(state.used.length)
    expect(state.used.every((id) => questionById(id))).toBe(true)
  })

  it('termina nas opções todas, com gente fora e com o host pulando', () => {
    for (const rounds of [8, 15]) for (const mode of ['todos', 'vez']) for (const spice of [true, false]) {
      expect(play(6, { rounds, mode, spice, secs: 15 }, { offlineIds: [2, 5], skipProbability: 0.05 }).state.over).toBe(true)
    }
  })

  it('termina mesmo que ninguém toque no celular', () => {
    const { state } = play(4, {}, { actProbability: 0 })
    expect(state.over).toBe(true)
  })

  it('com quinze, quase todo mundo fala, e a rodada não se arrasta', () => {
    let longest = 0
    const spoke = new Set<number>()
    for (const state of play(15).history) {
      longest = Math.max(longest, state.bids.length)
      for (const bid of state.bids) spoke.add(bid.id)
    }
    expect(spoke.size).toBeGreaterThanOrEqual(13)
    expect(longest).toBeLessThanOrEqual(FREE_BIDS + 20)
  })

  it('opção estranha cai no padrão', () => {
    const state = engine.init(makeCtx({ options: { rounds: 999, mode: 'x', secs: 'y' } }))
    expect(state).toMatchObject({ totalRounds: 10, mode: 'todos', secs: 25, spice: true })
  })

  it('o sorteio alterna grandezas e não traz duas perguntas parentes', () => {
    let big = 0
    for (let seed = 1; seed <= 60; seed += 1) {
      let state = engine.init(makeCtx({ options: { rounds: 15 }, rng: seededRng(seed) }))
      for (let i = 1; i < 15; i += 1) state = engine.step(state, makeCtx({ options: { rounds: 15 }, rng: seededRng(seed * 100 + i), command: { id: i, type: 'fix-pergunta' } }))
      const drawn = state.used.map((id) => questionById(id)!)
      expect(drawn).toHaveLength(15)
      for (let i = 1; i < drawn.length; i += 1) expect(sizeOf(drawn[i])).not.toBe(sizeOf(drawn[i - 1]))
      expect(new Set(drawn.map(familyOf)).size).toBe(15)
      big += drawn.filter((q) => sizeOf(q) === 'grande').length
    }
    // Perto de um terço: número alto aparece sempre, sem dominar a partida.
    expect(big / 900).toBeGreaterThan(0.25)
    expect(big / 900).toBeLessThan(0.42)
  })

  it('o sorteio varia o assunto', () => {
    const { state } = play(8, { rounds: 15 })
    const cats = state.used.map((id) => questionById(id)!.cat)
    for (let i = 1; i < cats.length; i += 1) expect(cats[i]).not.toBe(cats[i - 1])
    expect(QUESTIONS.length).toBeGreaterThan(15 * 10)
  })
})
