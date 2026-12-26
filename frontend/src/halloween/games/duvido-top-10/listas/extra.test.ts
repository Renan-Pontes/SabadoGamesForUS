import { describe, expect, it } from 'vitest'
import { normalizar } from './ajuda'
import { EXTRA_LISTS } from './extra'
import { TOP_LISTS } from './index'

const repetidos = (textos: readonly string[]) => textos.filter((texto, i) => textos.indexOf(texto) !== i)

/** As listas da casa, mesmo depois de alguém juntar as extras a TOP_LISTS. */
const DA_CASA = TOP_LISTS.filter((lista) => !lista.id.startsWith('x-'))

/** Mesma regra de listas.test.ts: dado que muda precisa de ano. */
const MUDA =
  /popul|bilheteria|seguid|inscrit|streams|vendid|visitad|recente|últim[oa]s? (dez|10)|maiores? (pib|produtor)|mais (títulos|ouros|gols|faladas|comuns|valiosas|rica|assistid|vist[oa]s|tocad)|produz|exporta|rebanho/i

describe('listas extras do Duvido! Top 10', () => {
  it('não repete id nem título, nem entre si nem com as da casa', () => {
    const ids = EXTRA_LISTS.map((lista) => lista.id)
    const titulos = EXTRA_LISTS.map((lista) => normalizar(lista.title))
    expect(repetidos(ids)).toEqual([])
    expect(repetidos(titulos)).toEqual([])
    const idsDaCasa = new Set(DA_CASA.map((lista) => lista.id))
    const titulosDaCasa = new Set(DA_CASA.map((lista) => normalizar(lista.title)))
    expect(ids.filter((id) => idsDaCasa.has(id) || idsDaCasa.has(id.slice(2)))).toEqual([])
    expect(titulos.filter((titulo) => titulosDaCasa.has(titulo))).toEqual([])
  })

  it('não repete a resposta de outra lista (mesmos dez itens)', () => {
    const chave = (lista: (typeof TOP_LISTS)[number]) => lista.items.map((item) => normalizar(item.name)).sort().join('|')
    const daCasa = new Map(DA_CASA.map((lista) => [chave(lista), lista.id]))
    const iguais = EXTRA_LISTS.filter((lista) => daCasa.has(chave(lista))).map((lista) => `${lista.id} = ${daCasa.get(chave(lista))}`)
    expect(iguais).toEqual([])
  })

  it.each(EXTRA_LISTS.map((lista) => [lista.id, lista] as const))('%s está bem formada', (id, lista) => {
    expect(id).toMatch(/^x(-[a-z0-9]+)+$/)
    expect(lista.title.length).toBeGreaterThan(5)
    expect(lista.title.length).toBeLessThanOrEqual(80)
    expect(lista.items).toHaveLength(10)
    expect(lista.source.trim()).not.toBe('')
    expect([1, 2, 3]).toContain(lista.level)
    if (lista.year !== undefined) {
      expect(lista.year).toBeGreaterThanOrEqual(2015)
      expect(lista.year).toBeLessThanOrEqual(2026)
    }
    if (MUDA.test(lista.title)) expect(lista.year, 'dado que muda precisa de ano').toBeDefined()

    for (const item of lista.items) {
      for (const texto of [item.name, ...(item.aliases ?? []), ...(item.detail === undefined ? [] : [item.detail])]) {
        expect(texto).toBe(texto.trim())
        expect(texto).not.toBe('')
        expect(texto).not.toMatch(/[|=\n]/)
      }
      expect(item.name.length, item.name).toBeLessThanOrEqual(48)
      expect(item.detail?.length ?? 0, item.detail).toBeLessThanOrEqual(60)
    }

    // Um jeito de falar aponta para UM item só.
    const falas = lista.items.flatMap((item) => [item.name, ...(item.aliases ?? [])].map(normalizar))
    expect(falas).not.toContain('')
    expect(repetidos(falas)).toEqual([])
  })
})
