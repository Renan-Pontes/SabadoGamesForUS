import { describe, expect, it } from 'vitest'
import type { BaseState } from '../engine/types'
import { clearWinners, recordWin, topScorers, type NightWins } from './champions'

const HOUR = 3600_000
const state = (scores?: Record<string, number>) => ({ roster: [1, 2, 3], scores }) as BaseState

describe('campeão repetido', () => {
  it('só na segunda vitória da mesma pessoa no mesmo jogo', () => {
    let night: NightWins = {}
    const win = (slug: string, match: string, names: string[], at: number) => {
      const result = recordWin(night, slug, match, names, at)
      night = result.night
      return result.repeat
    }
    expect(win('duvido', 'a', ['Ana'], 0)).toBe(false)
    expect(win('nem-a-pau', 'b', ['Ana'], 1)).toBe(false)
    expect(win('duvido', 'c', ['Beto'], 2)).toBe(false)
    expect(win('duvido', 'd', [' ANA '], 3)).toBe(true)
    // TV recarregada na tela final: a mesma partida não conta outra vez.
    expect(win('duvido', 'd', ['Ana'], 4)).toBe(false)
    // Outra noite, placar zerado.
    expect(win('duvido', 'e', ['Ana'], 13 * HOUR)).toBe(false)
  })

  it('empate de quase todo mundo não é vitória', () => {
    expect(clearWinners([1], [1, 2])).toEqual([1])
    expect(clearWinners([1, 2], [1, 2, 3, 4, 5, 6])).toEqual([1, 2])
    expect(clearWinners([1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6])).toEqual([])
  })

  it('campeão padrão: mais pontos; ninguém pontuou, ninguém venceu', () => {
    expect(topScorers(state({ 1: 3, 2: 5, 3: 5 }))).toEqual([2, 3])
    expect(topScorers(state({ 1: 0 }))).toEqual([])
    expect(topScorers(state())).toEqual([])
  })
})
