import { describe, expect, it } from 'vitest'
import { SEASON_SLUGS } from '../../season'
import { seasonTag } from './seasonTag'

describe('selos da vitrine', () => {
  it('quatro novos e a Cidade Dorme refeita, todos na vitrine', () => {
    const tagged = SEASON_SLUGS.map((slug) => [slug, seasonTag(slug)] as const).filter(([, tag]) => tag)
    expect(Object.fromEntries(tagged)).toEqual({
      'fabrica-de-memes': 'NOVO',
      'intruso-no-grupo': 'NOVO',
      'finge-que-sabe': 'NOVO',
      'estoura-no-zero': 'NOVO',
      'cidade-dorme': 'REFEITO',
    })
  })
})
