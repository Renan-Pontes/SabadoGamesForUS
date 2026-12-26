import { describe, expect, it } from 'vitest'
import { measure, type Table } from './testing'

/**
 * Equilíbrio medido em centenas de partidas de bots por tamanho de mesa. As
 * sementes são fixas: ou passa sempre, ou alguém mexeu nas regras.
 *
 * CIDADE_TABELA=1 npx vitest run src/halloween/games/cidade-dorme/balance.test.ts
 * imprime a tabela completa (mais partidas).
 */
const env = (globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const SIZES = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
const GAMES = 200

describe('equilíbrio da Cidade Dorme', () => {
  it.each(SIZES)('mesa de sofá com %i: perto do meio a meio', (players) => {
    const { party } = measure('sofa', players, GAMES)
    expect(party).toBeGreaterThan(0.36)
    expect(party).toBeLessThan(0.66)
  })

  it.each([6, 8, 11, 15])('com %i, seguir as pistas vale a pena, mas não garante', (players) => {
    const luck = measure('acaso', players, GAMES).party
    const sharp = measure('detetive', players, GAMES).party
    expect(luck).toBeGreaterThan(0.01)
    expect(sharp).toBeGreaterThan(luck + 0.1)
    expect(sharp).toBeLessThan(0.82)
  })

  it.runIf(env.CIDADE_TABELA)('tabela completa', () => {
    const rows = SIZES.map((players) => {
      const cells = (['acaso', 'sofa', 'detetive'] as Table[]).map((table) => {
        const { party, rounds, relegated } = measure(table, players, 600)
        return `${table} ${Math.round(party * 100)}% (${rounds.toFixed(1)} h, rebaixado ${Math.round(relegated * 100)}%)`
      })
      return `${String(players).padStart(2)}: ${cells.join(' | ')}`
    })
    console.log(rows.join('\n'))
  }, 120_000)
})
