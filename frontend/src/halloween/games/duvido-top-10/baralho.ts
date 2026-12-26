import { shuffle } from '../../engine/helpers'
import { TOP_LISTS } from './listas'
import type { TopCategory, TopList } from './listas/tipos'

/**
 * Qual lista sai agora: tema e nível escolhidos primeiro, sem repetir na
 * partida e deixando por último o que esta TV já mostrou nas anteriores.
 */

export type Tema = 'tudo' | 'mundo-brasil' | 'telas' | 'esporte' | 'mesa' | 'ciencia'
export type Nivel = 'facil' | 'misturado' | 'dificil'

export const TEMAS: Record<Exclude<Tema, 'tudo'>, readonly TopCategory[]> = {
  'mundo-brasil': ['mundo', 'brasil', 'historia'],
  telas: ['cinema-tv', 'musica', 'games-internet'],
  esporte: ['esporte'],
  mesa: ['comida', 'cotidiano'],
  ciencia: ['ciencia', 'natureza'],
}

/** Só sai se não houver mais nenhuma lista: a partida nunca quebra por falta de tema. */
export const RESERVA: TopList = {
  id: 'reserva-elementos-quimicos',
  title: 'Os dez primeiros elementos da tabela periódica',
  category: 'ciencia',
  level: 2,
  items: ['Hidrogênio', 'Hélio', 'Lítio', 'Berílio', 'Boro', 'Carbono', 'Nitrogênio', 'Oxigênio', 'Flúor', 'Neônio']
    .map((name, index) => ({ name, detail: `número ${index + 1}` })),
  source: 'Tabela periódica',
}

export const LISTAS: readonly TopList[] = TOP_LISTS.length ? TOP_LISTS : [RESERVA]

/** Tamanho do baralho guardado no estado (o estado viaja para todos os celulares). */
const DECK_SIZE = 40

export function listaPorId(lists: readonly TopList[], id: string): TopList {
  return lists.find((list) => list.id === id) ?? lists[0] ?? RESERVA
}

/** Baralho novo de ids. `exclude` nunca entra (a não ser que não sobre nada). */
export function montaBaralho(
  lists: readonly TopList[],
  tema: Tema,
  nivel: Nivel,
  rng: () => number,
  recentes: readonly string[] = [],
  exclude: readonly string[] = [],
): string[] {
  const free = lists.filter((list) => !exclude.includes(list.id))
  const pool = shuffle(free.length ? free : lists, rng)
  const recent = new Set(recentes)
  const ofTheme = (list: TopList) => tema === 'tudo' || TEMAS[tema].includes(list.category)
  const ofLevel = (list: TopList) => (nivel === 'facil' ? list.level === 1 : nivel === 'dificil' ? list.level >= 2 : true)
  const rank = (list: TopList) => {
    const theme = ofTheme(list)
    const fresh = !recent.has(list.id)
    if (theme && ofLevel(list) && fresh) return 0
    if (theme && fresh) return 1
    if (theme) return 2
    return fresh ? 3 : 4
  }
  const deck = pool.map((list) => ({ list, rank: rank(list) })).sort((a, b) => a.rank - b.rank)
  // Para aquecer, as duas primeiras são das fáceis (quando o nível deixa).
  if (nivel === 'misturado') {
    for (let slot = 0; slot < 2; slot += 1) {
      const from = deck.findIndex((entry, index) => index >= slot && entry.rank === 0 && entry.list.level === 1)
      if (from > slot) deck.splice(slot, 0, ...deck.splice(from, 1))
    }
  }
  return deck.slice(0, DECK_SIZE).map((entry) => entry.list.id)
}

// ---------------------------------------------------------------------------
// O que esta TV já mostrou (só um empurrãozinho: sem isso, o jogo segue igual)
// ---------------------------------------------------------------------------

const CHAVE = 'duvido-top-10:vistas'
const LEMBRAR = 80

export function listasVistas(): string[] {
  try {
    if (typeof window === 'undefined') return []
    const saved: unknown = JSON.parse(window.localStorage.getItem(CHAVE) ?? '[]')
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function lembraLista(id: string): void {
  try {
    if (typeof window === 'undefined') return
    const next = [...listasVistas().filter((seen) => seen !== id), id].slice(-LEMBRAR)
    window.localStorage.setItem(CHAVE, JSON.stringify(next))
  } catch {
    // Navegador sem armazenamento: a lista pode repetir na próxima partida.
  }
}
