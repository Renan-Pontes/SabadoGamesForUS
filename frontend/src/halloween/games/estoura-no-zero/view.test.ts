import { describe, expect, it } from 'vitest'
import { runSimulation } from '../../engine/testkit'
import { ROUNDS, type RoundKind } from './content'
import { LATE_WINDOW_MS, countSpec, engine } from './engine'
import { audibleBeat, awards, faceAt, hecklesOf, liesOf, offText, popMoment, popOrder, trackPosition, trackRange, verdictMoment } from './view'

const KINDS = Object.keys(ROUNDS) as RoundKind[]
const clockOf = (kind: RoundKind, seed = 7) => ({ kind, seed, ...countSpec(kind, 10_000) })

describe('Estoura no Zero: o que a TV mostra', () => {
  it.each(KINDS)('%s: mostra até o último número combinado e nunca mais', (kind) => {
    const clock = clockOf(kind)
    const values: number[] = []
    for (let t = 9000; t <= clock.zeroAt + LATE_WINDOW_MS; t += 50) {
      const face = faceAt(clock, t)
      if (face.kind === 'shown' && values.at(-1) !== face.value) values.push(face.value)
      if (t >= clock.hideAt) expect(face).toEqual({ kind: 'hidden' })
    }
    expect(values.at(-1)).toBe(ROUNDS[kind].lastShown)
    expect(values).toEqual(ROUNDS[kind].numbers.slice(0, values.length))
  })

  it.each(KINDS)('%s: nenhuma batida entrega o zero', (kind) => {
    const clock = clockOf(kind)
    const silentFrom = kind === 'bumbo' ? clock.zeroAt - 2000 : clock.hideAt
    for (let t = silentFrom; t <= clock.zeroAt + LATE_WINDOW_MS; t += 50) expect(audibleBeat(clock, t)).toBeNull()
  })

  it('mentiras e palpites vêm em hora quebrada, só nas rodadas deles', () => {
    for (const kind of KINDS) {
      if (kind !== 'mentirosa') expect(liesOf(clockOf(kind))).toEqual([])
      if (kind !== 'tumulto') expect(hecklesOf(clockOf(kind))).toEqual([])
    }
    for (let seed = 1; seed < 40; seed += 1) {
      for (const list of [liesOf(clockOf('mentirosa', seed)), hecklesOf(clockOf('tumulto', seed))]) {
        expect(list.length).toBeGreaterThan(3)
        const gaps = list.slice(1).map((item, i) => item.at - list[i].at)
        expect(Math.max(...gaps) - Math.min(...gaps)).toBeGreaterThan(200)
      }
    }
  })

  it('tempo por extenso', () => {
    expect(offText(120)).toBe('0,12 s depois')
    expect(offText(-1504)).toBe('1,50 s antes')
    expect(offText(3)).toBe('no zero!')
    expect(offText(-2, 'dez')).toBe('no dez!')
    expect(offText(null)).toBe('não estourou')
  })
})

describe('Estoura no Zero: revelação e prêmios', () => {
  const pop = (id: number, off: number | null) => ({ id, off, dist: null, place: null, pts: 0 })

  it('garrafas na ordem de verdade, guardadas por último', () => {
    expect(popOrder([pop(1, 400), pop(2, null), pop(3, -900), pop(4, 0)]).map((p) => p.id)).toEqual([3, 4, 1, 2])
  })

  it('cabe no tempo da fase, com 2 ou com 15', () => {
    for (const n of [1, 2, 8, 15]) {
      expect(popMoment(n - 1, n)).toBeLessThanOrEqual(5600)
      expect(verdictMoment(n)).toBeLessThan(7000)
    }
  })

  it('a linha do tempo tem o zero no meio e ninguém fora dela', () => {
    const pops = [pop(1, -4800), pop(2, 3900), pop(3, 0)]
    const range = trackRange(pops)
    expect(trackPosition(0, range)).toBe(0.5)
    for (const { off } of pops) {
      expect(trackPosition(off as number, range)).toBeGreaterThan(0.02)
      expect(trackPosition(off as number, range)).toBeLessThan(0.98)
    }
  })

  it('prêmios só com número para mostrar e no máximo quatro', () => {
    expect(awards({ roster: [1, 2], stats: {} })).toEqual([])
    const { state } = runSimulation(engine, { players: 8, seed: 4, stepMs: 250 })
    const list = awards(state)
    expect(list.length).toBeGreaterThan(0)
    expect(list.length).toBeLessThanOrEqual(4)
    for (const prize of list) expect(prize.ids.every((id) => state.roster.includes(id))).toBe(true)
  })
})
