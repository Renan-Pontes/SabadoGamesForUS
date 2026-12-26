import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { CATEGORIES, QUESTIONS } from './content'
import { EXTRA_QUESTIONS } from './content-extra'
import { MAX_BID } from './engine'

const digits = (text: string) => (text.replace(/(\d)\.(?=\d{3})/g, '$1').match(/\d+/g) ?? []).map(Number)

/** As perguntas da casa, mesmo depois de alguém juntar as extras a QUESTIONS. */
const DA_CASA = QUESTIONS.filter((q) => !q.id.startsWith('x-'))

describe('perguntas extras do Nem a Pau!', () => {
  it('não repete id nem enunciado, nem entre si nem com as da casa', () => {
    const todas = [...DA_CASA, ...EXTRA_QUESTIONS]
    expect(new Set(todas.map((q) => q.id)).size).toBe(todas.length)
    expect(new Set(todas.map((q) => q.text.toLowerCase())).size).toBe(todas.length)
  })

  it.each(EXTRA_QUESTIONS.map((q) => [q.id, q] as const))('%s está completa', (id, q) => {
    expect(id).toMatch(/^x(-[a-z0-9]+)+$/)
    expect(CATEGORIES[q.cat]).toBeTruthy()
    expect(q.text.trim().endsWith('?')).toBe(true)
    expect(Number.isInteger(q.answer)).toBe(true)
    expect(q.answer).toBeGreaterThanOrEqual(3)
    expect(q.answer).toBeLessThan(MAX_BID)
    for (const part of [q.unit, q.fact, q.source]) {
      expect(part.trim()).toBeTruthy()
      expect(part).toBe(part.trim())
    }
    expect(q.fact.length, q.fact).toBeLessThanOrEqual(110)
    expect(digits(q.text)).not.toContain(q.answer)
    expect(`${q.text} ${q.fact}`).not.toMatch(/natal\b|papai noel/i)
    // A TV lê o enunciado em voz alta.
    expect(spokenLineProblems(q.text), q.text).toEqual([])
  })

  it('a maioria é de número grande', () => {
    const grandes = EXTRA_QUESTIONS.filter((q) => q.answer >= 1000).length
    expect(grandes / EXTRA_QUESTIONS.length).toBeGreaterThan(0.75)
  })

  it('as que são pura conta batem com a conta', () => {
    const resposta = (id: string) => EXTRA_QUESTIONS.find((q) => q.id === id)?.answer
    const fatorial = (n: number): number => (n <= 1 ? 1 : n * fatorial(n - 1))
    const combina = (n: number, k: number) => Array.from({ length: k }, (_, i) => i).reduce((t, i) => (t * (n - i)) / (i + 1), 1)
    const dias = (de: number, ate: number) => Math.round((ate - de) / 86_400_000)
    expect(resposta('x-ct-dobro')).toBe(2 ** 29)
    expect(resposta('x-ct-placa')).toBe(26 ** 4 * 10 ** 3)
    expect(resposta('x-ct-placa-velha')).toBe(26 ** 3 * 10 ** 4)
    expect(resposta('x-ct-fila')).toBe(fatorial(10))
    expect(resposta('x-ct-sofa')).toBe(fatorial(8))
    expect(resposta('x-ga-poker')).toBe(combina(52, 5))
    expect(resposta('x-ga-lotofacil')).toBe(Math.round(combina(25, 15)))
    expect(resposta('x-ga-quina')).toBe(Math.round(combina(80, 5)))
    expect(resposta('x-rv-abracos')).toBe(combina(100, 2))
    expect(resposta('x-rv-segundos')).toBe(365 * 86_400)
    expect(resposta('x-rv-dias-2000')).toBe(dias(Date.UTC(2000, 0, 1), Date.UTC(2027, 0, 1)))
    expect(resposta('x-hi-independencia')).toBe(dias(Date.UTC(1822, 8, 7), Date.UTC(2027, 0, 1)))
  })
})
