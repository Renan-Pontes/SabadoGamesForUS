import { basico } from './packs/basico'
import { pesado } from './packs/pesado'
import { standup } from './packs/standup'
import type { Pack } from './packs/types'

/**
 * O baralho inteiro, por id. No estado da partida só viajam ids: cada tela
 * busca o texto aqui.
 */
export type PackId = 'basico' | 'standup' | 'pesado'

export const PACKS: Record<PackId, Pack> = { basico, standup, pesado }
export const PACK_NAMES: Record<PackId, string> = {
  basico: 'Básico',
  standup: 'Stand-up Proibidão',
  pesado: 'Humor Negro 2',
}

export type BlackCard = { id: number; t: string; fala: string; pick: 1 | 2; pack: PackId }
export type WhiteCard = { id: number; t: string; pack: PackId }

export const BLANK = '_'
/** Cartas em branco (a pessoa escreve a própria). Poucas, só no básico. */
export const WILD_IDS: readonly number[] = [9001, 9002, 9003, 9004, 9005, 9006]
export const isWild = (id: number) => id >= 9001

/** O que a voz diz no lugar da lacuna, para a frase soar como gente falando. */
const GAPS = ['sei lá o quê', 'tal coisa', 'um negócio aí']

/** A fala da carta: pergunta sai só a pergunta; o resto troca a lacuna por "sei lá o quê". */
export function spokenBlack(id: number, text: string): string {
  let gap = id
  return text
    .replace(/\? _$/, '?')
    .replace(/_/g, () => GAPS[gap++ % GAPS.length])
    .replace(/[“”]/g, '')
    .replace(/([:.?!]\s+|^)(\p{Ll})/gu, (_all, before: string, letter: string) => before + (before.startsWith(':') ? letter : letter.toLocaleUpperCase('pt-BR')))
    .replace(/([!?])\./g, '$1')
    .trim()
}

const packEntries = Object.entries(PACKS) as [PackId, Pack][]

const blackList: BlackCard[] = packEntries.flatMap(([pack, cards]) =>
  Object.entries(cards.black).map(([key, entry]): BlackCard => {
    const id = Number(key)
    const t = typeof entry === 'string' ? entry : entry.t
    return { id, t, fala: typeof entry === 'string' ? spokenBlack(id, t) : entry.fala, pick: t.split(BLANK).length === 3 ? 2 : 1, pack }
  }),
)

const whiteList: WhiteCard[] = packEntries.flatMap(([pack, cards]) =>
  Object.entries(cards.white).map(([key, t]): WhiteCard => ({ id: Number(key), t, pack })),
)

export const BLACKS: ReadonlyMap<number, BlackCard> = new Map(blackList.map((card) => [card.id, card]))
export const WHITES: ReadonlyMap<number, WhiteCard> = new Map(whiteList.map((card) => [card.id, card]))
export const ALL_BLACKS: readonly BlackCard[] = blackList
export const ALL_WHITES: readonly WhiteCard[] = whiteList

/** Ids das brancas dos pacotes ligados (as em branco vão junto). */
export function whiteDeck(packs: readonly PackId[]): number[] {
  return [...whiteList.filter((card) => packs.includes(card.pack)).map((card) => card.id), ...WILD_IDS]
}

export function blackDeck(packs: readonly PackId[]): number[] {
  return blackList.filter((card) => packs.includes(card.pack)).map((card) => card.id)
}

export const blackText = (id: number) => BLACKS.get(id)?.t ?? `${BLANK}`
export const pickOf = (id: number) => BLACKS.get(id)?.pick ?? 1

/** O texto de uma branca; a escrita à mão vem no `written`. */
export function whiteText(id: number, written?: string): string {
  if (isWild(id)) return written || 'carta em branco'
  return WHITES.get(id)?.t ?? 'carta perdida no sofá'
}

export const upperFirst = (text: string) => text.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase('pt-BR'))

export type Piece = { text: string; blank: number | null }

/**
 * A frase em pedaços: texto fixo e lacunas (`blank` = 0 ou 1). Lacuna no
 * começo da frase ganha maiúscula; sem `fills`, o pedaço vem vazio.
 */
export function pieces(text: string, fills: readonly (string | undefined)[] = []): Piece[] {
  const parts = text.split(BLANK)
  const out: Piece[] = []
  parts.forEach((part, index) => {
    if (part) out.push({ text: part, blank: null })
    if (index === parts.length - 1) return
    const fill = fills[index] ?? ''
    const before = parts.slice(0, index + 1).join('x').trimEnd()
    out.push({ text: !before || /[.?!“]$/.test(before) ? upperFirst(fill) : fill, blank: index })
  })
  return out
}

/** A frase completa em texto corrido (testes, cartas.txt e leitor de tela). */
export function fillText(text: string, fills: readonly string[]): string {
  return pieces(text, fills).map((piece) => piece.text).join('')
}
