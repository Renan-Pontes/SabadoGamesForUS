/**
 * Selo do jogo na vitrine da Virada: "NOVO" para os que estreiam e "REFEITO"
 * para o que já existia e mudou de verdade.
 */
const TAGS: Readonly<Record<string, 'NOVO' | 'REFEITO'>> = {
  'fabrica-de-memes': 'NOVO',
  'intruso-no-grupo': 'NOVO',
  'finge-que-sabe': 'NOVO',
  'estoura-no-zero': 'NOVO',
  'cidade-dorme': 'REFEITO',
}

export function seasonTag(slug: string): 'NOVO' | 'REFEITO' | null {
  return TAGS[slug] ?? null
}
