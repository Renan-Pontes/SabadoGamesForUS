import { describe, expect, it } from 'vitest'
import { lerItens, normalizar } from './ajuda'
import { TOP_LISTS } from './index'
import type { TopCategory } from './tipos'

const repetidos = (textos: readonly string[]) => textos.filter((texto, i) => textos.indexOf(texto) !== i)

/** Lista que fala de recorde, venda, população… muda com o tempo e precisa de ano. */
const MUDA =
  /popul|bilheteria|seguid|inscrit|streams|vendid|visitad|recente|últim[oa]s? (dez|10)|maiores? (pib|produtor)|mais (títulos|ouros|gols|faladas|comuns|valiosas|rica|assistid|vist[oa]s|tocad)|produz|exporta|rebanho/i

/** "Mais"/"últimas" que não mudam: a exceção tem de ser escrita à mão. */
const NAO_MUDA: readonly string[] = ['alfabeto-grego-ultimas', 'elementos-crosta-terrestre']

describe('listas do Duvido! Top 10', () => {
  it('lê o formato de texto: nome, apelidos e detalhe', () => {
    expect(lerItens('\n  Estados Unidos | EUA = 342 milhões\n  China\n')).toEqual([
      { name: 'Estados Unidos', aliases: ['EUA'], detail: '342 milhões' },
      { name: 'China' },
    ])
  })

  it('não repete id nem título', () => {
    expect(repetidos(TOP_LISTS.map((lista) => lista.id))).toEqual([])
    expect(repetidos(TOP_LISTS.map((lista) => normalizar(lista.title)))).toEqual([])
  })

  it.each(TOP_LISTS.map((lista) => [lista.id, lista] as const))('%s está bem formada', (id, lista) => {
    expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    expect(lista.title.length).toBeGreaterThan(5)
    expect(lista.title.length).toBeLessThanOrEqual(80)
    expect(lista.items).toHaveLength(10)
    expect(lista.source.trim()).not.toBe('')
    expect([1, 2, 3]).toContain(lista.level)
    if (lista.year !== undefined) {
      expect(lista.year).toBeGreaterThanOrEqual(2015)
      expect(lista.year).toBeLessThanOrEqual(2026)
    }

    for (const item of lista.items) {
      const textos = [item.name, ...(item.aliases ?? []), ...(item.detail === undefined ? [] : [item.detail])]
      for (const texto of textos) {
        expect(texto).toBe(texto.trim())
        expect(texto).not.toBe('')
        expect(texto).not.toMatch(/[|=\n]/)
      }
      // Cabe na linha da TV e na do celular.
      expect(item.name.length, item.name).toBeLessThanOrEqual(48)
      expect(item.detail?.length ?? 0, item.detail).toBeLessThanOrEqual(60)
    }

    // Um jeito de falar aponta para UM item só, e apelido igual ao nome é sobra.
    const falas = lista.items.flatMap((item) => [item.name, ...(item.aliases ?? [])].map(normalizar))
    expect(falas).not.toContain('')
    expect(repetidos(falas)).toEqual([])
  })

  it('lista de dado que muda diz o ano', () => {
    const semAno = TOP_LISTS.filter(
      (lista) => MUDA.test(lista.title) && lista.year === undefined && !NAO_MUDA.includes(lista.id),
    )
    expect(semAno.map((lista) => lista.id)).toEqual([])
  })

  it('tem gosto para todo mundo: categorias e níveis equilibrados', () => {
    const porCategoria = new Map<TopCategory, number>()
    const porNivel = { 1: 0, 2: 0, 3: 0 }
    for (const lista of TOP_LISTS) {
      porCategoria.set(lista.category, (porCategoria.get(lista.category) ?? 0) + 1)
      porNivel[lista.level] += 1
    }
    const total = TOP_LISTS.length
    expect(total).toBeGreaterThanOrEqual(220)

    // As 11 categorias aparecem, e nenhuma toma conta da noite.
    expect(porCategoria.size).toBe(11)
    for (const [categoria, quantas] of porCategoria) {
      expect(quantas, categoria).toBeGreaterThanOrEqual(10)
      expect(quantas / total, categoria).toBeLessThanOrEqual(0.2)
    }

    // Metade fácil, um terço médio, o resto para os nerds.
    expect(porNivel[1] / total).toBeGreaterThanOrEqual(0.45)
    expect(porNivel[2] / total).toBeGreaterThanOrEqual(0.25)
    expect(porNivel[3] / total).toBeGreaterThanOrEqual(0.1)
    expect(porNivel[3] / total).toBeLessThanOrEqual(0.2)
  })
})
