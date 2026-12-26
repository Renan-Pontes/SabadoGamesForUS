import { describe, expect, it } from 'vitest'
import { runSimulation } from '../../engine/testkit'
import { montaBaralho } from './baralho'
import { engine } from './engine'
import { aliveIds, circleIds, livesOf, type State } from './regras'
import { FAKE_LISTS, Mesa, fakeEngine } from './testing'

/** Mesa já na primeira vez, com `said` falas. */
function talking(size = 5, said = 1, options: Record<string, unknown> = {}): Mesa {
  const mesa = new Mesa(size, options)
  mesa.expire()
  for (let i = 0; i < said; i += 1) mesa.say()
  return mesa
}

const total = (state: State) => Object.values(state.lives).reduce((sum, lives) => sum + lives, 0)

describe('Duvido!: começo e vez', () => {
  it('um leitor com a lista em segredo, o resto na roda com 5 vidas', () => {
    const { state } = new Mesa(5)
    expect(state.phase).toBe('intro')
    expect(state.reader).not.toBeNull()
    expect(Object.keys(state.private ?? {})).toEqual([String(state.reader)])
    expect(state.reveal).toBeNull()
    expect(circleIds(state)).toHaveLength(4)
    expect(state.starter).not.toBe(state.reader)
    expect(Object.values(state.lives)).toEqual([5, 5, 5, 5, 5])
    expect(new Mesa(5, { vidas: 3 }).state.maxLives).toBe(3)
  })

  it('FALEI passa a vez em roda; o leitor pode tocar pela pessoa, mas não cedo demais', () => {
    const mesa = talking(5, 0)
    const first = mesa.state.turn
    expect(first).toBe(mesa.state.starter)
    mesa.say()
    expect(mesa.state.trail).toEqual([first])
    const second = mesa.state.turn
    mesa.now += 300
    mesa.put(mesa.state.reader as number, { say: true, at: mesa.now })
    expect(mesa.step().turn).toBe(second)
    mesa.now += 1500
    mesa.put(mesa.state.reader as number, { say: true, at: mesa.now })
    expect(mesa.step().trail).toEqual([first, second])
  })

  it('estourou o tempo: perde uma vida e a lista acaba', () => {
    const mesa = talking(5, 1)
    const { turn } = mesa.state
    mesa.expire()
    expect(mesa.state.phase).toBe('result')
    expect(mesa.state.verdict).toMatchObject({ kind: 'time', loser: turn })
    expect(livesOf(mesa.state, turn as number)).toBe(4)
    mesa.expire()
    expect(mesa.state.phase).toBe('reveal')
    expect(mesa.state.reveal?.items).toHaveLength(10)
    mesa.expire()
    expect(mesa.state).toMatchObject({ phase: 'intro', round: 2, starter: turn })
    expect(mesa.state.reveal).toBeNull()
  })
})

describe('Duvido!: dúvidas', () => {
  it('estava na lista: quem duvidou perde a vida', () => {
    const mesa = talking()
    const target = mesa.state.trail[0]
    const by = mesa.other()
    mesa.doubt(by)
    expect(mesa.state).toMatchObject({ phase: 'verdict', doubt: { by, target } })
    expect(mesa.state.reveal).toBeNull()
    mesa.verdict({ verdict: 'in', item: 2 })
    expect(mesa.state.verdict).toMatchObject({ kind: 'in', loser: by, winner: target, item: 2 })
    expect(mesa.state.verdict?.name).toMatch(/-3$/)
    expect(livesOf(mesa.state, by)).toBe(4)
    expect(livesOf(mesa.state, target)).toBe(5)
  })

  it.each(['out', 'repeat'])('%s: quem falou perde a vida e começa a próxima', (verdict) => {
    const mesa = talking()
    const target = mesa.state.trail[0]
    const by = mesa.other()
    mesa.doubt(by)
    mesa.verdict({ verdict, item: null })
    expect(mesa.state.verdict).toMatchObject({ kind: verdict, loser: target })
    expect(livesOf(mesa.state, target)).toBe(4)
    expect(mesa.state.stats[by].right).toBe(1)
    mesa.expire()
    mesa.expire()
    expect(mesa.state.starter).toBe(target)
    expect(mesa.state.reader).not.toBe(target)
  })

  it('quem está na vez pode duvidar em vez de falar', () => {
    const mesa = talking()
    const by = mesa.state.turn as number
    mesa.doubt(by)
    expect(mesa.state.doubt?.by).toBe(by)
  })

  it('não duvida: o leitor, quem falou, ninguém antes da primeira fala', () => {
    const mesa = talking(5, 0)
    mesa.put(mesa.other(), { doubt: true, at: mesa.now })
    expect(mesa.step().phase).toBe('turn')
    mesa.say()
    mesa.put(mesa.state.reader as number, { doubt: true, at: mesa.now })
    mesa.put(mesa.state.trail[0], { doubt: true, at: mesa.now })
    expect(mesa.step().phase).toBe('turn')
  })

  it('corrida: vale o toque mais antigo, mesmo que chegue depois', () => {
    const mesa = talking(6)
    const slow = mesa.other()
    const fast = mesa.other(slow)
    mesa.now += 1000
    mesa.put(slow, { doubt: true, at: mesa.now })
    expect(mesa.step().phase).toBe('doubt')
    mesa.now += 300
    mesa.put(fast, { doubt: true, at: mesa.now - 700 })
    mesa.step()
    mesa.expire()
    expect(mesa.state.doubt?.by).toBe(fast)
  })

  it('dúvida e fala juntas: ganha quem tocou antes', () => {
    const antes = talking()
    const target = antes.state.trail[0]
    antes.now += 2000
    antes.put(antes.other(), { doubt: true, at: antes.now - 500 })
    antes.put(antes.state.turn as number, { say: true, at: antes.now - 100 })
    antes.step()
    expect(antes.state).toMatchObject({ phase: 'doubt', doubt: { target } })

    // Tocou depois do FALEI: duvidou do item novo.
    const depois = talking()
    const speaker = depois.state.turn
    depois.now += 2000
    depois.put(depois.other(), { doubt: true, at: depois.now - 100 })
    depois.put(speaker as number, { say: true, at: depois.now - 500 })
    depois.step()
    expect(depois.state).toMatchObject({ phase: 'doubt', doubt: { target: speaker } })
    expect(depois.state.trail).toHaveLength(2)
  })

  it('dúvida atrasada pela internet ainda vale contra a fala anterior', () => {
    const mesa = talking()
    const target = mesa.state.trail[0]
    const by = mesa.other()
    const key = mesa.state.inputKey
    const touched = mesa.now + 1000
    mesa.say()
    expect(mesa.state.trail).toHaveLength(2)
    mesa.now += 600
    mesa.put(by, { doubt: true, at: touched }, key)
    mesa.step()
    expect(mesa.state).toMatchObject({ phase: 'doubt', doubt: { by, target } })
    expect(mesa.state.trail).toEqual([target])
  })

  it('o leitor aponta quando a dúvida era de quem acabou de falar', () => {
    const mesa = talking()
    const speaker = mesa.state.turn as number
    mesa.doubt(mesa.other())
    mesa.verdict({ verdict: 'out', item: null, swap: true })
    expect(mesa.state.verdict?.loser).toBe(speaker)
  })

  it('dez falas: última chance, e sem dúvida ninguém perde', () => {
    const mesa = talking(5, 10)
    expect(mesa.state).toMatchObject({ phase: 'last', turn: null })
    mesa.put(mesa.state.reader as number, { all: true })
    mesa.step()
    expect(mesa.state).toMatchObject({ phase: 'result', verdict: { kind: 'all', loser: null } })
    expect(total(mesa.state)).toBe(25)

    const duvidou = talking(5, 10)
    const target = duvidou.state.trail[9]
    duvidou.doubt(duvidou.other())
    expect(duvidou.state.doubt?.target).toBe(target)
  })

  it('"Saíram todos" antes da hora não vale', () => {
    const mesa = talking(5, 3)
    mesa.put(mesa.state.reader as number, { all: true })
    expect(mesa.step().phase).toBe('turn')
  })
})

describe('Duvido!: eliminação e leitor', () => {
  it('eliminado vira leitor preferencial; o último vivo vence', () => {
    const mesa = talking(3, 1)
    const dead = mesa.state.trail[0]
    mesa.state = { ...mesa.state, lives: { ...mesa.state.lives, [dead]: 1 } }
    mesa.doubt(mesa.state.turn as number)
    mesa.verdict({ verdict: 'out', item: null })
    expect(mesa.state.fallen).toEqual([dead])
    mesa.expire()
    mesa.expire()
    expect(mesa.state.reader).toBe(dead)
    expect(circleIds(mesa.state)).toHaveLength(2)

    const [a, b] = circleIds(mesa.state)
    mesa.state = { ...mesa.state, lives: { ...mesa.state.lives, [a]: 1, [b]: 1 } }
    mesa.expire()
    mesa.expire()
    mesa.expire()
    expect(mesa.state.phase).toBe('reveal')
    mesa.expire()
    expect(mesa.state).toMatchObject({ phase: 'final', over: true })
    expect(aliveIds(mesa.state)).toHaveLength(1)
    expect(mesa.state.private).toBeUndefined()
  })

  it('rodízio: todos leem antes de alguém repetir', () => {
    const mesa = new Mesa(6)
    const readers = new Set<number | null>()
    for (let i = 0; i < 6; i += 1) {
      readers.add(mesa.state.reader)
      mesa.expire()
      const { round } = mesa.state
      while (mesa.state.round === round) mesa.command('skip')
    }
    // Quem começa não pode ler, então o rodízio pode adiar alguém uma vez.
    expect(readers.size).toBeGreaterThanOrEqual(5)
  })

  it('com 2 não há leitor: a TV abre a lista na dúvida e a dupla decide', () => {
    const mesa = talking(2, 1)
    expect(mesa.state.reader).toBeNull()
    expect(mesa.state.private).toBeUndefined()
    const target = mesa.state.trail[0]
    const by = mesa.state.turn as number
    mesa.doubt(by)
    expect(mesa.state.reveal?.items).toHaveLength(10)
    mesa.put(by, { verdict: 'out', item: null })
    expect(mesa.step().phase).toBe('verdict')
    mesa.put(target, { verdict: 'repeat', item: null })
    mesa.step()
    mesa.expire()
    expect(mesa.state.verdict?.loser).toBe(target)
  })

  it('dupla sem acordo: o host decide', () => {
    const mesa = talking(2, 1)
    const by = mesa.state.turn as number
    const target = mesa.state.trail[0]
    mesa.doubt(by)
    mesa.put(by, { verdict: 'out', item: null })
    mesa.put(target, { verdict: 'in', item: 0 })
    expect(mesa.step()).toMatchObject({ phase: 'verdict', split: true })
    mesa.put(2, { verdict: 'out', item: null })
    expect(mesa.step().phase).toBe('verdict')
    mesa.put(1, { verdict: 'in', item: 0 })
    mesa.step()
    mesa.expire()
    expect(mesa.state.verdict).toMatchObject({ kind: 'in', loser: by })
  })
})

describe('Duvido!: quem sumiu e o Pular', () => {
  it('leitor offline: outro assume, sem parar a lista', () => {
    const mesa = talking(5, 2)
    const old = mesa.state.reader as number
    mesa.offline = [old]
    mesa.step()
    mesa.wait(2000)
    expect(mesa.state.reader).toBe(old)
    mesa.wait(2500)
    expect(mesa.state.reader).not.toBe(old)
    expect(Object.keys(mesa.state.private ?? {})).toEqual([String(mesa.state.reader)])
    expect(mesa.state.trail).toHaveLength(2)
  })

  it('leitor parado no veredito: outro assume; se ninguém responde, ninguém perde', () => {
    const mesa = talking(6)
    mesa.doubt(mesa.other())
    const first = mesa.state.reader
    mesa.expire()
    expect(mesa.state.phase).toBe('verdict')
    expect(mesa.state.reader).not.toBe(first)
    expect([mesa.state.doubt?.by, mesa.state.doubt?.target]).not.toContain(mesa.state.reader)
    mesa.expire()
    mesa.expire()
    expect(mesa.state.verdict).toMatchObject({ kind: 'cancel', loser: null })
    expect(total(mesa.state)).toBe(30)
  })

  it('caiu na sua vez: passa sem perder vida', () => {
    const mesa = talking(5, 1)
    const gone = mesa.state.turn as number
    mesa.offline = [gone]
    mesa.step()
    mesa.wait(4500)
    expect(mesa.state.phase).toBe('turn')
    expect(mesa.state.turn).not.toBe(gone)
    expect(total(mesa.state)).toBe(25)
  })

  it('só um celular ligado: espera, e volta quando alguém volta', () => {
    const mesa = new Mesa(3)
    mesa.offline = [2, 3]
    mesa.expire()
    mesa.expire()
    expect(mesa.state.phase).toBe('intro')
    mesa.offline = []
    mesa.expire()
    expect(mesa.state.phase).toBe('turn')
    mesa.offline = [1, 2, 3]
    for (let i = 0; i < 60 && !mesa.state.over; i += 1) mesa.expire()
    expect(mesa.state.over).toBe(true)
  })

  it('Pular na vez passa sem punir; no veredito, ninguém perde', () => {
    const mesa = talking(5, 1)
    const before = mesa.state.turn
    mesa.command('skip')
    expect(mesa.state).toMatchObject({ phase: 'turn' })
    expect(mesa.state.turn).not.toBe(before)
    mesa.doubt(mesa.other())
    mesa.command('skip')
    expect(mesa.state.verdict?.kind).toBe('cancel')
    expect(total(mesa.state)).toBe(25)
  })
})

describe('Duvido!: o host corrige', () => {
  function afterDoubt(kind: 'in' | 'out'): { mesa: Mesa; by: number; target: number } {
    const mesa = talking()
    const target = mesa.state.trail[0]
    const by = mesa.other()
    mesa.doubt(by)
    mesa.verdict({ verdict: kind, item: kind === 'in' ? 0 : null })
    return { mesa, by, target }
  }

  it.each(['in', 'out'] as const)('inverte o veredito "%s" na hora, e inverter de novo desfaz', (kind) => {
    const { mesa, by, target } = afterDoubt(kind)
    const loser = kind === 'in' ? by : target
    const winner = kind === 'in' ? target : by
    const before = mesa.state
    mesa.command('var-flip')
    expect(livesOf(mesa.state, loser)).toBe(5)
    expect(livesOf(mesa.state, winner)).toBe(4)
    expect(mesa.state.verdict).toMatchObject({ kind: kind === 'in' ? 'out' : 'in', loser: winner, winner: loser })
    expect(mesa.state.note).toMatchObject({ type: 'flip', a: loser, b: winner })
    mesa.command('var-flip')
    expect(mesa.state.lives).toEqual(before.lives)
    expect(mesa.state.stats).toEqual(before.stats)
  })

  it('inverter depois, já em outra lista, e ressuscitar quem saiu', () => {
    const mesa = talking()
    const target = mesa.state.trail[0]
    const by = mesa.other()
    mesa.state = { ...mesa.state, lives: { ...mesa.state.lives, [target]: 1 }, cost: 2 }
    mesa.doubt(by)
    mesa.verdict({ verdict: 'out', item: null })
    expect(mesa.state.fallen).toEqual([target])
    mesa.expire()
    mesa.expire()
    mesa.command('var-flip')
    expect(mesa.state.fallen).toEqual([])
    // Só volta a vida que saiu de verdade; do outro lado o erro custa 2.
    expect(livesOf(mesa.state, target)).toBe(1)
    expect(livesOf(mesa.state, by)).toBe(3)
  })

  it('inverter tempo estourado só devolve a vida', () => {
    const mesa = talking(5, 1)
    mesa.expire()
    mesa.command('var-flip')
    expect(total(mesa.state)).toBe(25)
    expect(mesa.state.verdict?.kind).toBe('cancel')
    const again = mesa.state
    expect(mesa.command('var-flip')).toEqual(again)
  })

  it('dá, tira e ressuscita, sem passar do limite; quem cai na vez passa a vez', () => {
    const mesa = talking(5, 1)
    const { turn } = mesa.state
    const same = mesa.state
    expect(mesa.command('var-life', { target: turn, delta: 1 })).toEqual(same)
    expect(mesa.command('var-life', { target: 99, delta: -1 })).toEqual(same)
    for (let i = 0; i < 5; i += 1) mesa.command('var-life', { target: turn, delta: -1 })
    expect(livesOf(mesa.state, turn as number)).toBe(0)
    expect(mesa.state.phase).toBe('turn')
    expect(mesa.state.turn).not.toBe(turn)
    mesa.command('var-life', { target: turn, delta: 1 })
    expect(mesa.state.note?.type).toBe('revive')
    expect(mesa.state.fallen).toEqual([])
    expect(circleIds(mesa.state)).toContain(turn)
  })

  it('tirar todas as vidas sem querer não trava: a lista fecha e dá para devolver', () => {
    const mesa = talking(2, 1, { vidas: 3 })
    for (let i = 0; i < 3; i += 1) mesa.command('var-life', { target: 2, delta: -1 })
    expect(mesa.state).toMatchObject({ phase: 'result', over: false })
    mesa.command('var-life', { target: 2, delta: 1 })
    mesa.expire()
    mesa.expire()
    expect(mesa.state).toMatchObject({ phase: 'intro', over: false })
  })

  it('troca o leitor na lista, no veredito e para a próxima', () => {
    const mesa = talking(6, 1)
    const novo = mesa.state.turn as number
    mesa.command('var-reader', { target: novo })
    expect(mesa.state.reader).toBe(novo)
    expect(mesa.state.turn).not.toBe(novo)
    expect(Object.keys(mesa.state.private ?? {})).toEqual([String(novo)])

    mesa.doubt(mesa.other())
    const outro = mesa.state.ring.find((id) => ![mesa.state.reader, mesa.state.doubt?.by, mesa.state.doubt?.target].includes(id)) as number
    const preso = mesa.state
    expect(mesa.command('var-reader', { target: mesa.state.doubt?.by })).toEqual(preso)
    mesa.command('var-reader', { target: outro })
    expect(mesa.state).toMatchObject({ phase: 'verdict', reader: outro })
    mesa.verdict({ verdict: 'out', item: null })
    const proximo = mesa.state.verdict?.winner as number
    mesa.command('var-reader', { target: proximo })
    mesa.expire()
    mesa.expire()
    expect(mesa.state).toMatchObject({ phase: 'intro', reader: proximo })
  })

  it('troca a lista sem mexer em vida nem em leitor', () => {
    const mesa = talking(5, 3)
    const { list, reader, round } = mesa.state
    mesa.command('var-list')
    expect(mesa.state).toMatchObject({ phase: 'intro', reader, round, trail: [] })
    expect(mesa.state.list.id).not.toBe(list.id)
    expect(mesa.state.private?.[String(reader)].list.id).toBe(mesa.state.list.id)
    expect(total(mesa.state)).toBe(25)
  })

  it('volta a vez, pula a vez e cancela a dúvida', () => {
    const mesa = talking(5, 2)
    const last = mesa.state.trail[1]
    mesa.command('var-back')
    expect(mesa.state).toMatchObject({ phase: 'turn', turn: last })
    expect(mesa.state.trail).toHaveLength(1)
    mesa.command('var-next')
    expect(mesa.state.turn).not.toBe(last)
    const { turn } = mesa.state
    mesa.doubt(mesa.other())
    mesa.command('var-back')
    expect(mesa.state).toMatchObject({ phase: 'turn', turn, doubt: null })
    // A resposta velha não reabre a dúvida cancelada.
    expect(mesa.wait(1000).phase).toBe('turn')
    expect(total(mesa.state)).toBe(25)
  })

  it('comando desconhecido ou fora de hora devolve o mesmo estado', () => {
    const mesa = new Mesa(5)
    const ctx = mesa.ctx({ id: 1, type: 'dancar' })
    expect(fakeEngine.step(mesa.state, ctx)).toBe(mesa.state)
    for (const type of ['var-flip', 'var-back', 'var-next']) {
      expect(fakeEngine.step(mesa.state, mesa.ctx({ id: 2, type }))).toBe(mesa.state)
    }
  })

  it('chuva de correções ao acaso nunca corrompe a partida', () => {
    const types = ['var-flip', 'var-life', 'var-reader', 'var-list', 'var-back', 'var-next', 'skip']
    for (const size of [2, 3, 6]) {
      const mesa = new Mesa(size, { duracao: 'rapida' })
      let roll = size
      for (let i = 0; i < 1500 && !mesa.state.over; i += 1) {
        roll = (roll * 48271) % 2147483647
        const id = (roll % size) + 1
        if (roll % 3 === 0) mesa.command(types[roll % types.length], { target: id, delta: roll % 2 ? 1 : -1 })
        else if (roll % 3 === 1) mesa.put(id, [{ say: true, at: mesa.now }, { doubt: true, at: mesa.now }, { verdict: 'in', item: 1 }, { verdict: 'out', item: null }][roll % 4])
        mesa.wait(roll % 4000)
        const { state } = mesa
        expect(state.turn === null || circleIds(state).includes(state.turn) || state.phase !== 'turn').toBe(true)
        expect(Object.values(state.lives).every((lives) => lives >= 0 && lives <= state.maxLives)).toBe(true)
        expect([...state.fallen].sort()).toEqual(state.ring.filter((x) => !livesOf(state, x)).sort())
        expect(state.phase !== 'verdict' || state.reader !== null || state.reveal !== null).toBe(true)
      }
    }
  })
})

describe('Duvido!: baralho e partidas inteiras', () => {
  it('respeita tema e nível, deixa as recentes por último e não repete', () => {
    const rng = () => 0.3
    const byId = new Map(FAKE_LISTS.map((list) => [list.id, list]))
    const deck = montaBaralho(FAKE_LISTS, 'esporte', 'facil', rng)
    expect(new Set(deck).size).toBe(deck.length)
    expect(byId.get(deck[0])).toMatchObject({ category: 'esporte' })
    const facil = montaBaralho(FAKE_LISTS, 'tudo', 'facil', rng)
    expect(facil.slice(0, 20).every((id) => byId.get(id)?.level === 1)).toBe(true)
    const recentes = facil.slice(0, 5)
    expect(montaBaralho(FAKE_LISTS, 'tudo', 'facil', rng, recentes).slice(0, 15).some((id) => recentes.includes(id))).toBe(false)
  })

  it.each([2, 3, 8, 15])('%i jogadores: termina, sem repetir lista, em até 20 minutos', (players) => {
    for (let seed = 1; seed <= 6; seed += 1) {
      const { state, steps, history } = runSimulation(fakeEngine, { players, seed })
      expect(state.over).toBe(true)
      expect(aliveIds(state).length).toBeGreaterThanOrEqual(1)
      expect(steps / 60).toBeLessThanOrEqual(21)
      const lists = new Map(history.map((entry) => [entry.round, entry.list.id]))
      expect(new Set(lists.values()).size).toBe(lists.size)
      for (const entry of history) if (entry.phase === 'turn') expect(entry.reveal).toBeNull()
    }
  })

  it('termina com gente parada, host pulando, modo livre e as listas de verdade', () => {
    for (const players of [2, 8, 15]) {
      expect(runSimulation(fakeEngine, { players, seed: 3, actProbability: 0.3, skipProbability: 0.15 }).state.over).toBe(true)
      expect(runSimulation(engine, { players, seed: 5, offlineIds: players > 2 ? [3] : [] }).state.over).toBe(true)
    }
    expect(runSimulation(fakeEngine, { players: 8, seed: 2, options: { duracao: 'livre', vidas: 3 } }).state.over).toBe(true)
    expect(runSimulation(fakeEngine, { players: 4, seed: 2, actProbability: 0 }).state.over).toBe(true)
  })
})
