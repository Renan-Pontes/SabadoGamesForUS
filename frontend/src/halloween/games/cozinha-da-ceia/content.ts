/**
 * Conteúdo da Ceia da Virada: as estações, os pratos da ceia de fim de ano
 * (receitas curtinhas) e os imprevistos entre as rodadas. Tudo original.
 *
 * Uma receita é uma lista de componentes; cada componente é uma fila de
 * passos, cada passo numa estação. Quando todos os componentes ficam
 * prontos, o prato vai para o Balcão, onde alguém monta e entrega.
 */

export const STATIONS = ['tabua', 'tigela', 'fogao', 'forno', 'balcao'] as const
export type Station = (typeof STATIONS)[number]

/** Estações de fogo: o item fica lá cozinhando e pode QUEIMAR. */
export const HEAT_STATIONS: readonly Station[] = ['fogao', 'forno']

export type StationInfo = {
  name: string
  emoji: string
  /** O que se faz lá, para o celular e o "como funciona" da rodada. */
  hint: string
}

export const STATION_INFO: Record<Station, StationInfo> = {
  tabua: { name: 'Tábua', emoji: '🔪', hint: 'Toque rápido para cortar.' },
  tigela: { name: 'Tigela', emoji: '🥣', hint: 'Toque para temperar e misturar.' },
  fogao: { name: 'Fogão', emoji: '🍳', hint: 'Ponha no fogo e tire na hora certa!' },
  forno: { name: 'Forno', emoji: '🔥', hint: 'Ponha para assar e tire antes de queimar!' },
  balcao: { name: 'Balcão', emoji: '🛎️', hint: 'Prato completo? Monte e entregue!' },
}

/**
 * Ordem de distribuição das estações: com 2 pessoas, uma fica no "frio"
 * (balcão, tábua, tigela) e a outra no "quente" (fogão, forno).
 */
export const STATION_ORDER: readonly Station[] = ['balcao', 'fogao', 'tabua', 'forno', 'tigela']
/** Com mais de 5 no time, quem sobra reforça estas (na ordem). */
export const EXTRA_ORDER: readonly Station[] = ['tabua', 'fogao', 'forno', 'tigela', 'balcao']

export type Step = {
  st: Station
  /** "Cortar", "Assar"... */
  verb: string
  /** "o pão", "a farofa"... (aparece depois do verbo) */
  what: string
}

export type Dish = {
  id: string
  name: string
  emoji: string
  /** O prêmio de quem mais fez este prato ("Realeza da Farofa"). */
  crown: string
  /** Pontos da entrega (a gorjeta vem por cima). */
  points: number
  comps: Step[][]
}

const s = (st: Station, verb: string, what: string): Step => ({ st, verb, what })

export const DISHES: readonly Dish[] = [
  {
    id: 'pernil',
    crown: 'Realeza do Pernil',
    name: 'Pernil da sorte',
    emoji: '🍖',
    points: 40,
    comps: [[s('tigela', 'Temperar', 'o pernil'), s('forno', 'Assar', 'o pernil')]],
  },
  {
    id: 'pao-de-alho',
    crown: 'Realeza do Pão de Alho',
    name: 'Pão de alho',
    emoji: '🥖',
    points: 30,
    comps: [[s('tabua', 'Cortar', 'o pão'), s('fogao', 'Tostar', 'o pão de alho')]],
  },
  {
    id: 'farofa',
    crown: 'Realeza da Farofa',
    name: 'Farofa da tia',
    emoji: '🥓',
    points: 30,
    comps: [[s('tabua', 'Picar', 'bacon e cebola'), s('fogao', 'Refogar', 'a farofa')]],
  },
  {
    id: 'salpicao',
    crown: 'Defensor da Uva-passa',
    name: 'Salpicão polêmico',
    emoji: '🥗',
    points: 35,
    comps: [[s('tabua', 'Desfiar', 'o frango')], [s('tigela', 'Esconder', 'as passas')]],
  },
  {
    id: 'arroz',
    crown: 'Realeza do Arroz à Grega',
    name: 'Arroz à grega',
    emoji: '🍚',
    points: 25,
    comps: [[s('fogao', 'Cozinhar', 'o arroz')], [s('tigela', 'Misturar', 'os coloridinhos')]],
  },
  {
    id: 'pave',
    crown: 'Herdeiro do Tio do Pavê',
    name: 'Pavê (pra comer)',
    emoji: '🍮',
    points: 30,
    comps: [[s('tigela', 'Bater', 'o creme')], [s('tabua', 'Quebrar', 'as bolachas')]],
  },
  {
    id: 'uva',
    crown: 'Realeza das Doze Uvas',
    name: 'Uva no chocolate',
    emoji: '🍇',
    points: 35,
    comps: [[s('tabua', 'Separar', 'as doze uvas')], [s('fogao', 'Derreter', 'o chocolate')]],
  },
  {
    id: 'peixe',
    crown: 'Realeza do Peixe',
    name: 'Peixe do cunhado',
    emoji: '🐟',
    points: 45,
    comps: [[s('tabua', 'Limpar', 'o peixe'), s('forno', 'Assar', 'o peixe')]],
  },
  {
    id: 'churrasco',
    crown: 'Realeza da Laje',
    name: 'Churrasco na laje',
    emoji: '🥩',
    points: 40,
    comps: [[s('tigela', 'Salgar', 'a carne'), s('forno', 'Assar', 'a carne')]],
  },
  {
    id: 'costelinha',
    crown: 'Realeza da Costelinha',
    name: 'Costela e abacaxi',
    emoji: '🍍',
    points: 45,
    comps: [[s('tabua', 'Fatiar', 'o abacaxi')], [s('tigela', 'Pincelar', 'o molho'), s('forno', 'Assar', 'a costelinha')]],
  },
  {
    id: 'lentilha',
    crown: 'Realeza da Lentilha',
    name: 'Lentilha da sorte',
    emoji: '🍲',
    points: 25,
    comps: [[s('fogao', 'Cozinhar', 'a lentilha')]],
  },
]

export const PAVE_INDEX = DISHES.findIndex((dish) => dish.id === 'pave')

/** Toques para terminar um passo de preparo em cada estação. */
export const PREP_TAPS: Record<Station, number> = {
  tabua: 3,
  tigela: 2,
  fogao: 0,
  forno: 0,
  balcao: 2,
}

// ---------------------------------------------------------------------------
// Imprevistos (um por rodada, da 2ª em diante)
// ---------------------------------------------------------------------------

export const EVENTS = ['gas', 'vo', 'lotada', 'turbo', 'gorjeta'] as const
export type CozinhaEvent = (typeof EVENTS)[number]

export const EVENT_INFO: Record<CozinhaEvent, { emoji: string; title: string; text: string }> = {
  gas: { emoji: '🧯', title: 'Acabou o gás!', text: 'Logo hoje. O fogão só tem uma boca nesta rodada.' },
  vo: { emoji: '👵', title: 'A vó chegou e quer pavê JÁ!', text: 'O primeiro pedido é um pavê que vale o dobro.' },
  lotada: { emoji: '🚐', title: 'O primo trouxe doze amigos!', text: 'Ninguém avisou: mais pedidos ao mesmo tempo.' },
  turbo: { emoji: '⚡', title: 'O tio soprou a brasa!', text: 'Tudo cozinha mais rápido, e queima mais rápido.' },
  gorjeta: { emoji: '📱', title: 'A tia está postando tudo!', text: 'Gorjeta em dobro para quem entregar rápido.' },
}

// ---------------------------------------------------------------------------
// Times
// ---------------------------------------------------------------------------

export type TeamLook = { name: string; short: string; emoji: string; color: string; light: string }

export const TEAM_LOOKS: readonly TeamLook[] = [
  { name: 'Turma da Laje', short: 'Laje', emoji: '☀️', color: '#ff5f8f', light: '#ffc2d4' },
  { name: 'Turma da Praia', short: 'Praia', emoji: '🌊', color: '#38d6ff', light: '#bdf1ff' },
]

/** O time único (2–3 pessoas): todos juntos contra o relógio. */
export const SOLO_LOOK: TeamLook = { name: 'Brigada da Virada', short: 'Brigada', emoji: '⭐', color: '#ffd23f', light: '#ffe9b0' }
