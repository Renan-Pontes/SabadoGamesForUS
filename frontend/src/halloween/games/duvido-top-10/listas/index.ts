import { BRASIL } from './brasil'
import { CIENCIA } from './ciencia'
import { CINEMA_TV } from './cinema-tv'
import { COMIDA } from './comida'
import { COTIDIANO } from './cotidiano'
import { ESPORTE } from './esporte'
import { EXTRA_LISTS } from './extra'
import { GAMES_INTERNET } from './games-internet'
import { HISTORIA } from './historia'
import { MUNDO } from './mundo'
import { MUSICA } from './musica'
import { NATUREZA } from './natureza'
import type { TopList } from './tipos'

/** Todas as listas do jogo, juntando os arquivos por categoria. */
export const TOP_LISTS: readonly TopList[] = [
  ...MUNDO,
  ...BRASIL,
  ...NATUREZA,
  ...CIENCIA,
  ...ESPORTE,
  ...CINEMA_TV,
  ...MUSICA,
  ...GAMES_INTERNET,
  ...HISTORIA,
  ...COMIDA,
  ...COTIDIANO,
  ...EXTRA_LISTS,
]
