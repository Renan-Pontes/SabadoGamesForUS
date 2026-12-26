import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { CATEGORIES, QUESTIONS, questionById, sizeOf, type Size } from './content'
import { MAX_BID } from './engine'
import { VOICE_LINES } from './voice'

const digits = (text: string) => (text.replace(/(\d)\.(?=\d{3})/g, '$1').match(/\d+/g) ?? []).map(Number)

describe('perguntas do Nem a Pau!', () => {
  it('tem mais de trezentas, sem repetir id nem enunciado', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(300)
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length)
    expect(new Set(QUESTIONS.map((q) => q.text.toLowerCase())).size).toBe(QUESTIONS.length)
  })

  it.each(QUESTIONS.map((q) => [q.id, q] as const))('%s está completa', (id, q) => {
    expect(questionById(id)).toBe(q)
    expect(CATEGORIES[q.cat]).toBeTruthy()
    expect(q.text.trim().endsWith('?')).toBe(true)
    expect(Number.isInteger(q.answer)).toBe(true)
    // Menos de 3 não dá jogo; e a resposta precisa caber no teclado com folga.
    expect(q.answer).toBeGreaterThanOrEqual(3)
    expect(q.answer).toBeLessThan(MAX_BID)
    for (const part of [q.unit, q.fact, q.source]) expect(part.trim()).toBeTruthy()
    expect(q.fact.length).toBeLessThanOrEqual(110)
    expect(digits(q.text)).not.toContain(q.answer)
    expect(`${q.text} ${q.fact}`).not.toMatch(/natal\b|papai noel/i)
  })

  it('cada tema tem gente bastante para o sorteio não repetir assunto', () => {
    for (const cat of Object.keys(CATEGORIES)) expect(QUESTIONS.filter((q) => q.cat === cat).length).toBeGreaterThanOrEqual(8)
  })

  it('sobra pergunta de toda grandeza para o sorteio alternar', () => {
    const count = (size: Size) => QUESTIONS.filter((q) => sizeOf(q) === size).length
    for (const size of ['pequena', 'media', 'grande'] as const) expect(count(size), size).toBeGreaterThanOrEqual(45)
    expect(QUESTIONS.filter((q) => q.answer > 1_000_000).length).toBeGreaterThanOrEqual(30)
  })
})

describe('falas', () => {
  it('nenhuma fala engasga a voz', () => {
    const bad = VOICE_LINES.flatMap((line) => spokenLineProblems(line).map((problem) => `${problem}: ${line}`))
    expect(bad).toEqual([])
  })
  it('não repete fala e inclui toda pergunta', () => {
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    for (const q of QUESTIONS) expect(VOICE_LINES).toContain(q.text)
  })
})
