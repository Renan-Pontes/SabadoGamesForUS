/**
 * Fontes e cores do kit dos jogos. Importar este módulo carrega as fontes
 * (a camada global já importa; os jogos só precisam das constantes).
 *
 * Virada 2027: os NOMES ficaram os da Noite do Terror e do Natal (os jogos
 * importam `CREEPY_FONT`, `SPOOKY_COLORS` e `XMAS_COLORS`), mas os valores
 * agora são da festa — o mesmo truque das variáveis de `index.css`.
 * `BLOODY_FONT` continua a Nosifer, para os jogos "Old" de Halloween.
 */
import '@fontsource/creepster'
import '@fontsource/nosifer'
import './spooky.css'

/** Letra dos títulos e chamadas: redonda e cheia, lê bem do sofá. */
export const CREEPY_FONT = "'Fredoka', 'Rajdhani', sans-serif"

/** Letra de título redonda e fofinha, que lê bem de longe (números e frases grandes). */
export const FESTIVE_ROUND_FONT = "'Fredoka', 'Rajdhani', sans-serif"

/** Letra "sangrando" — use pouco (só palavras curtas: SUSTO, MORREU). */
export const BLOODY_FONT = "'Nosifer', 'Creepster', cursive"

/** Paleta da Virada 2027: noite de praia, ouro de champanhe e cores de fogos. Use esta em código novo. */
export const VIRADA_COLORS = {
  gold: '#ffd23f',
  champagne: '#ffe9b0',
  pink: '#ff4f9a',
  coral: '#ff7a59',
  violet: '#9b6bff',
  cyan: '#38d6ff',
  green: '#3ee08f',
  white: '#fffaf0',
  sea: '#0f3b66',
  night: '#080a24',
} as const

/**
 * Paleta do kit (funciona sobre fundo escuro). Nomes da Noite do Terror,
 * valores da Virada: abóbora → rosa de fogos, vela → ouro, gosma → verde,
 * bruxa → violeta, osso → branco quente.
 */
export const SPOOKY_COLORS = {
  pumpkin: '#ff4f9a', // = var(--pumpkin)
  pumpkinDeep: '#c2266e',
  candle: '#ffd23f', // = var(--status-waiting)
  blood: '#ff4d6d', // = var(--blood)
  bone: '#fffaf0',
  ghost: '#fffaf0',
  toxic: '#3ee08f',
  witch: '#9b6bff',
  night: '#080a24',
  moon: '#fffbe8',
} as const

/** Paleta com os nomes do Natal (telas antigas), repintada com as cores da festa. */
export const XMAS_COLORS = {
  red: '#ff4d6d',
  candy: '#ff4f9a',
  green: '#1fae74',
  pine: '#3ee08f',
  gold: '#ffd23f',
  snow: '#fffaf0',
  ice: '#38d6ff',
  cookie: '#e8b877',
  night: '#080a24',
} as const
