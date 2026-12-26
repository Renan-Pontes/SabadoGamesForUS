/**
 * Uma lista do "Duvido! Top 10". A ordem de `items` é a do ranking (1º primeiro).
 *
 * Lista certa é o coração do jogo: `source` e `year` aparecem na TV quando a
 * lista é revelada, para ninguém brigar com a TV.
 */
export type TopItem = {
  /** Como aparece na TV. */
  name: string
  /** Outros jeitos de dizer que também valem ("EUA", "Estados Unidos da América"). */
  aliases?: readonly string[]
  /** Detalhe curto para a revelação ("1,45 bilhão"). */
  detail?: string
}

export type TopCategory = 'mundo' | 'brasil' | 'natureza' | 'ciencia' | 'esporte' | 'cinema-tv' | 'musica' | 'games-internet' | 'comida' | 'historia' | 'cotidiano'

export type TopList = {
  /** Estável, em kebab-case ("paises-mais-populosos"). */
  id: string
  /** O tema como a TV mostra e fala ("Países com maior população do mundo"). */
  title: string
  category: TopCategory
  /** 1 = todo mundo sabe alguns; 2 = médio; 3 = só nerd. */
  level: 1 | 2 | 3
  /** Exatamente 10. */
  items: readonly TopItem[]
  /** De onde veio ("ONU"), curto. */
  source: string
  /** Ano do dado; ausente quando não muda (tabela periódica). */
  year?: number
}
