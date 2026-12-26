/**
 * Temporada do Sábado Games: Virada 2027 (Ano Novo).
 *
 * O catálogo foi enxugado de propósito — "o povo gosta de jogo simples de
 * entender". Os jogos desta lista são a vitrine da Virada; os outros não foram
 * apagados: vão para a gaveta "Old" do catálogo (fechada por padrão).
 *
 * A ordem é a da vitrine: o primeiro já vem selecionado no lobby.
 */
export const SEASON_SLUGS = [
  'espiao-assombrado', // Espião da Virada
  'fabrica-de-memes', // novo
  'intruso-no-grupo', // novo
  'finge-que-sabe', // novo
  'cidade-dorme', // Cidade Dorme (refeito)
  'foi-sem-querer', // novo: cartas pretas e brancas, 18+
  'quem-e-mais-provavel', // novo
  'duvido-top-10', // novo
  'nem-a-pau', // novo
  'palavra-chave', // Palavra-Chave (refeito)
  'estoura-no-zero', // novo
  'pergunta-trocada',
  'abobora-bomba', // Rojão-Bomba (batata quente)
  'retrato-assombrado', // Retrato da Virada (espião desenhado)
  'duas-verdades', // Duas Verdades, Uma Mentira
  'cozinha-da-ceia', // Ceia da Virada (time contra time)
  'fabrica-de-presentes', // Fábrica de Fogos (time contra time)
  'read-my-mind', // Mente da Virada: cartas de 1 a 100 em ordem, sem falar
  'a-cacada',
] as const

/**
 * Sustos automáticos da TV (o de 4–9 min e o raro). Desligados na Virada: o
 * host ainda solta efeitos na mão pelo painel.
 */
export const AUTO_SCARES = false

/**
 * Visitas automáticas na TV: de tempos em tempos (≈1–2,5 min) uma
 * visita fofa aparece num canto ou no fundo (caramelo de óculos de 2027,
 * cruzeiro no fundo...). Respeita revelações/votações e a narração, e dá para desligar
 * no controle do canto da TV .
 */
export const AMBIENT_CAMEOS = true

export type SeasonSlug = (typeof SEASON_SLUGS)[number]

export function isSeasonSlug(slug: string | null | undefined): slug is SeasonSlug {
  return Boolean(slug) && (SEASON_SLUGS as readonly string[]).includes(slug as string)
}

/** Ordena pela vitrine; o que não estiver na lista fica de fora. */
export function seasonGames<T extends { slug: string }>(games: T[]): T[] {
  return SEASON_SLUGS.map((slug) => games.find((game) => game.slug === slug)).filter(
    (game): game is T => Boolean(game),
  )
}

/** Separa a vitrine (na ordem dela) dos jogos "Old" (na ordem do servidor). */
export function splitSeason<T extends { slug: string }>(games: T[]): { season: T[]; old: T[] } {
  return { season: seasonGames(games), old: games.filter((game) => !isSeasonSlug(game.slug)) }
}
