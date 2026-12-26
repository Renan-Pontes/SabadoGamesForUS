import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { ALL_BLACKS, ALL_WHITES, BLACKS, PACKS, WHITES, WILD_IDS, blackDeck, fillText, whiteDeck } from './cards'

const flat = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

describe('cartas', () => {
  it('ids únicos entre pacotes e fora da faixa das cartas em branco', () => {
    expect(BLACKS.size).toBe(ALL_BLACKS.length)
    expect(WHITES.size).toBe(ALL_WHITES.length)
    for (const card of ALL_WHITES) expect(WILD_IDS).not.toContain(card.id)
    expect(new Set(WILD_IDS).size).toBe(WILD_IDS.length)
  })

  it('tem carta bastante em cada pacote', () => {
    const size = (pack: keyof typeof PACKS) => [ALL_BLACKS, ALL_WHITES].map((list) => list.filter((card) => card.pack === pack).length)
    expect(size('basico')[0]).toBeGreaterThanOrEqual(50)
    expect(size('basico')[1]).toBeGreaterThanOrEqual(200)
    expect(size('standup')[0]).toBeGreaterThanOrEqual(15)
    expect(size('standup')[1]).toBeGreaterThanOrEqual(60)
    expect(size('pesado')[0]).toBeGreaterThanOrEqual(20)
    expect(size('pesado')[1]).toBeGreaterThanOrEqual(80)
  })

  it('nenhuma carta repetida', () => {
    for (const list of [ALL_BLACKS, ALL_WHITES]) {
      const seen = new Map<string, number>()
      for (const card of list) {
        expect(seen.get(flat(card.t)), `${card.id} repete ${seen.get(flat(card.t))}: ${card.t}`).toBeUndefined()
        seen.set(flat(card.t), card.id)
      }
    }
  })

  it('pretas: uma ou duas lacunas, texto que cabe e lacuna que não pede contração', () => {
    for (const { id, t, pick } of ALL_BLACKS) {
      expect(t.split('_').length - 1, `${id}: ${t}`).toBe(pick)
      expect(t.length, `${id}: ${t}`).toBeLessThanOrEqual(120)
      expect(t, `${id}: ${t}`).not.toMatch(/(^|[\s“])(de|do|da|em|no|na|por|pelo|pela|a|à|ao|com|o|um|uma)\s+_/i)
    }
  })

  it('brancas: minúscula, sem ponto no fim, curtas (nome ou coisa simples)', () => {
    for (const { id, t } of ALL_WHITES) {
      expect(t.length, `${id}: ${t}`).toBeLessThanOrEqual(34)
      expect(t, `${id}: ${t}`).not.toMatch(/[.!?_]$|_|\s{2}|^\s|\s$/)
      expect(t, `${id}: ${t}`).toMatch(/^([a-zà-ú]|[A-Z][a-zà-ú]+)/)
    }
  })

  it('nenhuma carta cita criança ou escola (qualquer branca cai em qualquer preta)', () => {
    const banned = /\b(crian[cç]as?|menin[oa]s?|beb[eê]s?|escol(a|ar)|adolescentes?|infantil|creche|colegial|sobrinh[oa]s?|net(o|a|inh[oa])s?|estupr\w*|holocausto|auschwitz|escrav\w*|suic[ií]d\w*)\b/i
    for (const card of [...ALL_BLACKS, ...ALL_WHITES]) expect(card.t, String(card.id)).not.toMatch(banned)
  })

  it('pacote desligado não entra no baralho', () => {
    expect(whiteDeck(['basico']).every((id) => id < 1000 || id >= 9001)).toBe(true)
    expect(blackDeck(['basico']).every((id) => id < 1000)).toBe(true)
    expect(whiteDeck(['basico', 'pesado']).some((id) => id > 1000 && id < 2000)).toBe(false)
    expect(whiteDeck(['basico', 'standup', 'pesado']).length).toBe(ALL_WHITES.length + WILD_IDS.length)
  })

  it('a fala da preta é limpa: sem lacuna, sem aspas, sem algarismo', () => {
    for (const { id, fala } of ALL_BLACKS) {
      expect(spokenLineProblems(fala, { maxChars: 170, maxWords: 32 }), `${id}: ${fala}`).toEqual([])
      expect(fala, String(id)).not.toMatch(/[_“”\d]/)
    }
    expect(new Set(ALL_BLACKS.map((card) => card.fala)).size).toBe(ALL_BLACKS.length)
  })

  it('completar a frase: maiúscula só no começo de frase', () => {
    expect(fillText('Eu bebo para esquecer _.', ['o VAR'])).toBe('Eu bebo para esquecer o VAR.')
    expect(fillText('Que cheiro é esse? _', ['o VAR'])).toBe('Que cheiro é esse? O VAR')
    expect(fillText('Passo um: _. Passo dois: _. Lucro.', ['gansos', 'ímãs'])).toBe('Passo um: gansos. Passo dois: ímãs. Lucro.')
  })
})
