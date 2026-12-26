import { describe, expect, it } from 'vitest'
import type { Result } from './engine'
import { verdictSpoken, finalSpoken, VOICE_LINES } from './voice'
import { BID_MARK, FACT_AT, HITS, RISE_FROM, RISE_TO, STRIKE_AT, fmt, galoRanking, gaugeAt, impactAt, prizes, quickSteps, risingAnswer, seatRing, shortNumber } from './view'

const result = (patch: Partial<Result>): Result => ({ answer: 206, fact: '', source: '', bid: 100, bidder: 1, caller: 2, clock: false, exact: false, over: false, loser: 2, saved: false, healed: false, helmetTo: null, move: 'homerun', ...patch })

describe('contas das telas', () => {
  it('atalhos seguem o tamanho do palpite', () => {
    expect(quickSteps(0)).toEqual([1, 10, 100])
    expect(quickSteps(999)).toEqual([1, 10, 100])
    expect(quickSteps(1000)).toEqual([10, 100, 1000])
    expect(quickSteps(2_500_000)).toEqual([10_000, 100_000, 1_000_000])
    expect([fmt(12345), shortNumber(10_000), shortNumber(1_000_000), shortNumber(100)]).toEqual(['12.345', '10 mil', '1 mi', '100'])
  })

  it.each([[206, 300], [206, 206], [206, 20], [2_693_000, 5000]])('o número sobe até %i sem voltar nem passar', (answer, bid) => {
    let last = 0
    for (let ms = 0; ms <= RISE_TO + 200; ms += 25) {
      const value = risingAnswer({ answer, bid }, ms)
      expect(value).toBeGreaterThanOrEqual(last)
      expect(value).toBeLessThanOrEqual(answer)
      last = value
    }
    expect(risingAnswer({ answer, bid }, RISE_FROM)).toBe(0)
    expect(last).toBe(answer)
  })

  it('a régua põe o palpite sempre no mesmo lugar', () => {
    expect(gaugeAt(300, 300)).toBeCloseTo(BID_MARK)
    expect(gaugeAt(200, 300)).toBeLessThan(BID_MARK)
    expect(gaugeAt(1e9, 300)).toBeLessThanOrEqual(1)
  })

  it('todas as pancadas caem dentro da cena, depois do número parar', () => {
    for (const hits of Object.values(HITS)) for (const hit of hits) {
      expect(STRIKE_AT + hit).toBeGreaterThan(RISE_TO)
      expect(STRIKE_AT + hit).toBeLessThan(FACT_AT)
    }
    expect(impactAt(result({ move: 'pinhata' }))).toBe(STRIKE_AT + 2300)
    expect(impactAt(result({ move: 'pinhata', saved: true }))).toBe(STRIKE_AT + 1012)
  })

  it.each([2, 5, 8, 15])('na roda de %i ninguém senta em cima de ninguém', (count) => {
    const seats = seatRing(count, 815, 290)
    expect(seats).toHaveLength(count)
    const size = count > 11 ? 96 : count > 7 ? 112 : 132
    for (let i = 0; i < count; i += 1) for (let j = i + 1; j < count; j += 1) {
      expect(Math.hypot(seats[i].x - seats[j].x, seats[i].y - seats[j].y)).toBeGreaterThan(size * 1.4)
    }
  })

  it('menos galos na frente, com empate dividindo o lugar', () => {
    const book = { galos: { 1: 2, 2: 0, 3: 0, 4: 5 }, helmets: [], hits: {}, busts: { 1: 3 }, exacts: {} }
    const state = { roster: [1, 2, 3, 4], book }
    const brave = { ...state, book: { ...book, busts: { 1: 3, 3: 1 } } }
    expect(galoRanking(brave).map((row) => [row.id, row.place])).toEqual([[3, 1], [2, 2], [1, 3], [4, 4]])
    expect(finalSpoken({ ...brave, seq: 4 })).not.toMatch(/empate/)
    expect(galoRanking(state).map((row) => [row.id, row.place])).toEqual([[2, 1], [3, 1], [1, 3], [4, 4]])
    expect(prizes(state).map((prize) => [prize.key, prize.ids])).toEqual([['galinheiro', [4]], ['faro', [1]]])
    expect(VOICE_LINES).toContain(finalSpoken({ ...state, seq: 4 }))
    expect(finalSpoken({ ...state, seq: 4 })).toMatch(/empate/)
    expect(prizes({ roster: [1, 2], book: { ...book, galos: { 1: 0, 2: 0 }, busts: {} } })).toEqual([])
  })

  it('o veredito falado combina com o que aconteceu', () => {
    for (const patch of [{ over: true }, { exact: true }, { saved: true }, {}]) {
      for (let seq = 0; seq < 12; seq += 1) expect(VOICE_LINES).toContain(verdictSpoken({ result: result(patch), round: seq, seq }))
    }
    expect(verdictSpoken({ result: null, round: 1, seq: 1 })).toBe('')
  })
})
