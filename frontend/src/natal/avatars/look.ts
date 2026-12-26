/**
 * O avatar que cada pessoa monta em "Meu perfil": uma peça por chave, só com
 * ids desta lista. Viaja na conta (`profile.avatar`) e no sync da sala, por
 * isso os ids são curtos. A mesma lista vive em backend/api/avatar.py (um
 * teste compara as duas): peça nova entra nos dois lugares.
 *
 * Funções puras, sem React; os desenhos ficam em PersonArt.tsx.
 */

export type Tone = { base: string; shade: string; line: string; lip: string; blush: string }

/** Tons de pele, do bem claro ao bem escuro. `line` = nariz e contornos do rosto. */
export const SKINS = {
  s1: { name: 'Bem clara', base: '#ffe4d3', shade: '#f0bfa6', line: '#b8705a', lip: '#d8606a', blush: '#ff9a9a' },
  s2: { name: 'Clara', base: '#fbd0ad', shade: '#e6a880', line: '#a86245', lip: '#cf5a5c', blush: '#fb8d80' },
  s3: { name: 'Clara dourada', base: '#efb98a', shade: '#d3935f', line: '#91532f', lip: '#bf4f4c', blush: '#ee7a62' },
  s4: { name: 'Morena clara', base: '#dc9d69', shade: '#bb7a47', line: '#794221', lip: '#ad4340', blush: '#d9644c' },
  s5: { name: 'Morena', base: '#c08050', shade: '#9b6036', line: '#5f3116', lip: '#983a38', blush: '#c2523e' },
  s6: { name: 'Morena escura', base: '#9c6139', shade: '#7a4625', line: '#45220f', lip: '#c4605a', blush: '#b1452f' },
  s7: { name: 'Negra', base: '#774729', shade: '#5a3119', line: '#321507', lip: '#b85a55', blush: '#a03d2b' },
  s8: { name: 'Negra retinta', base: '#5f3825', shade: '#442416', line: '#210d06', lip: '#a9524f', blush: '#8a3426' },
} as const satisfies Record<string, Tone & { name: string }>

export const HAIRS = {
  bald: 'Careca',
  buzz: 'Raspado',
  short: 'Curtinho',
  fringe: 'Franja',
  quiff: 'Topete',
  curly: 'Cacheado',
  afro: 'Black power',
  fade: 'Crespo com degradê',
  puffs: 'Dois pompons',
  dreads: 'Dreads',
  braids: 'Tranças',
  bun: 'Coque',
  long: 'Liso longo',
  wavy: 'Ondulado longo',
  mohawk: 'Moicano',
} as const

/** Cor do cabelo: base, mecha clara e sombra. */
export const HUES = {
  ink: { name: 'Preto', base: '#2f2838', light: '#5a4f6b', dark: '#1d1826' },
  coffee: { name: 'Castanho-escuro', base: '#4d2f20', light: '#7a5139', dark: '#331d12' },
  brown: { name: 'Castanho', base: '#7d4b2a', light: '#a8713f', dark: '#5a331a' },
  honey: { name: 'Mel', base: '#b87a38', light: '#dea55c', dark: '#8d5922' },
  blond: { name: 'Loiro', base: '#ecc464', light: '#ffe49c', dark: '#c79a3a' },
  red: { name: 'Ruivo', base: '#c9512a', light: '#ee8250', dark: '#983717' },
  grey: { name: 'Grisalho', base: '#bfc3d1', light: '#e8eaf2', dark: '#9297a8' },
  pink: { name: 'Rosa', base: '#ff6fae', light: '#ffa9d0', dark: '#d5458a' },
  blue: { name: 'Azul', base: '#3f86f5', light: '#83b6ff', dark: '#2560c0' },
  violet: { name: 'Roxo', base: '#8d58e0', light: '#b991f7', dark: '#6536b0' },
} as const

export const FACES = {
  joy: 'Sorrisão',
  calm: 'De boa',
  wink: 'Piscadinha',
  lol: 'Gargalhada',
  smug: 'Deboche',
  wow: 'Uau!',
} as const

export const BEARDS = { stub: 'Por fazer', stache: 'Bigode', full: 'Barba cheia' } as const

export const TOPS = {
  tee: 'Camiseta',
  tank: 'Regata',
  polo: 'Polo',
  aloha: 'Havaiana',
  linen: 'Branca de réveillon',
  stripe: 'Listrada',
  hoodie: 'Moletom',
  sequin: 'Paetê',
  button: 'Camisa de botão',
  blazer: 'Blazer',
} as const

export const DYES = {
  white: { name: 'Branco', base: '#f7f7ff', light: '#ffffff', dark: '#cdd0e6' },
  black: { name: 'Preto', base: '#37324d', light: '#5d5679', dark: '#231f34' },
  red: { name: 'Vermelho', base: '#e8434f', light: '#ff8088', dark: '#b32a38' },
  orange: { name: 'Laranja', base: '#ff8b3d', light: '#ffb77f', dark: '#d2651b' },
  yellow: { name: 'Amarelo', base: '#ffd043', light: '#ffe88f', dark: '#d6a01c' },
  green: { name: 'Verde', base: '#2fae6b', light: '#73d79f', dark: '#1c7f4a' },
  teal: { name: 'Turquesa', base: '#1fbab5', light: '#74e3de', dark: '#128884' },
  blue: { name: 'Azul', base: '#3f7ff2', light: '#86b0ff', dark: '#2558bd' },
  violet: { name: 'Roxo', base: '#8658df', light: '#b795fa', dark: '#6038ad' },
  pink: { name: 'Rosa', base: '#ff6da9', light: '#ffa8cd', dark: '#d64682' },
} as const

export const ACCS = {
  glasses: 'Óculos',
  shades: 'Óculos de sol',
  y2027: 'Óculos 2027',
  cap: 'Boné',
  straw: 'Chapéu de palha',
  phones: 'Fone de ouvido',
  bandana: 'Bandana',
  crown: 'Coroa de papel',
  hoops: 'Argolas',
  lei: 'Colar havaiano',
  flute: 'Taça na mão',
  hijab: 'Hijab',
  flower: 'Flor no cabelo',
  tiara: 'Tiara de estrelas',
} as const

export const SPECIALS = { zenite: 'Zênite' } as const

export type SkinId = keyof typeof SKINS
export type HairId = keyof typeof HAIRS
export type HueId = keyof typeof HUES
export type FaceId = keyof typeof FACES
export type BeardId = keyof typeof BEARDS
export type TopId = keyof typeof TOPS
export type DyeId = keyof typeof DYES
export type AccId = keyof typeof ACCS
export type SpecialId = keyof typeof SPECIALS

export type PersonLook = {
  skin: SkinId
  hair: HairId
  hue: HueId
  face: FaceId
  top: TopId
  dye: DyeId
  /** Sem a chave = sem barba. */
  beard?: BeardId
  /** Sem a chave = sem acessório. */
  acc?: AccId
}
export type SpecialLook = { special: SpecialId }
export type AvatarLook = PersonLook | SpecialLook

function keysOf<T extends object>(table: T) {
  return Object.keys(table) as (keyof T & string)[]
}

/** Ids de cada peça, na ordem do editor. */
export const PIECES = {
  skin: keysOf(SKINS),
  hair: keysOf(HAIRS),
  hue: keysOf(HUES),
  face: keysOf(FACES),
  top: keysOf(TOPS),
  dye: keysOf(DYES),
  beard: keysOf(BEARDS),
  acc: keysOf(ACCS),
} as const

export const DEFAULT_LOOK: PersonLook = {
  skin: 's4',
  hair: 'short',
  hue: 'coffee',
  face: 'joy',
  top: 'tee',
  dye: 'teal',
}

export function isSpecial(look: AvatarLook): look is SpecialLook {
  return 'special' in look
}

/** O valor, se for um id próprio da tabela ("constructor" não vale). */
function pick<T extends object>(table: T, value: unknown): (keyof T & string) | undefined {
  return typeof value === 'string' && Object.keys(table).includes(value) ? (value as keyof T & string) : undefined
}

/**
 * Lê o avatar que veio do servidor, com tolerância: peça desconhecida (app
 * desatualizado) vira a padrão; o que não é avatar vira null = mascote.
 */
export function parseLook(raw: unknown): AvatarLook | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null
  const source = raw as Record<string, unknown>
  if ('special' in source) {
    const special = pick(SPECIALS, source.special)
    return special ? { special } : null
  }
  const skin = pick(SKINS, source.skin)
  const hair = pick(HAIRS, source.hair)
  if (!skin && !hair) return null
  const look: PersonLook = {
    skin: skin ?? DEFAULT_LOOK.skin,
    hair: hair ?? DEFAULT_LOOK.hair,
    hue: pick(HUES, source.hue) ?? DEFAULT_LOOK.hue,
    face: pick(FACES, source.face) ?? DEFAULT_LOOK.face,
    top: pick(TOPS, source.top) ?? DEFAULT_LOOK.top,
    dye: pick(DYES, source.dye) ?? DEFAULT_LOOK.dye,
  }
  const beard = pick(BEARDS, source.beard)
  const acc = pick(ACCS, source.acc)
  if (beard) look.beard = beard
  if (acc) look.acc = acc
  return look
}

/** Mesmo avatar? (a ordem das chaves não importa). */
export function sameLook(a: AvatarLook | null, b: AvatarLook | null): boolean {
  if (!a || !b) return a === b
  if (isSpecial(a) || isSpecial(b)) return isSpecial(a) && isSpecial(b) && a.special === b.special
  return (Object.keys(PIECES) as (keyof PersonLook)[]).every((key) => a[key] === b[key])
}

/** Nome para leitor de tela. */
export function lookLabel(look: AvatarLook): string {
  if (isSpecial(look)) return SPECIALS[look.special]
  const hair = look.acc === 'hijab' ? 'hijab' : `cabelo ${HAIRS[look.hair].toLowerCase()}`
  return `Avatar de ${look.hair === 'bald' && look.acc !== 'hijab' ? 'careca' : hair}`
}

/**
 * Sorteio com bom gosto: qualquer pele com qualquer corte, mas cor de cabelo
 * natural quase sempre, camisa que não some no cabelo, barba e acessório só
 * de vez em quando.
 */
export function randomLook(random: () => number = Math.random): PersonLook {
  const one = <T,>(list: readonly T[]): T => list[Math.min(list.length - 1, Math.floor(random() * list.length))]
  const skin = one(PIECES.skin)
  const deep = skin === 's6' || skin === 's7' || skin === 's8'
  const natural: HueId[] = deep ? ['ink', 'ink', 'coffee', 'brown'] : ['ink', 'coffee', 'brown', 'honey', 'blond', 'red']
  const hue = random() < 0.78 ? one(natural) : one(['grey', 'pink', 'blue', 'violet', 'blond'] as const)
  const look: PersonLook = {
    skin,
    hair: one(PIECES.hair),
    hue,
    face: one(PIECES.face),
    top: one(PIECES.top),
    dye: one(PIECES.dye.filter((dye) => dye !== hue && !(dye === 'black' && hue === 'ink'))),
  }
  // Barba não combina com pompom nem com hijab; o resto é festa.
  if (random() < 0.26 && look.hair !== 'puffs' && look.hair !== 'braids') look.beard = one(PIECES.beard)
  if (random() < 0.55) {
    const acc = one(PIECES.acc)
    const hats: readonly AccId[] = ['cap', 'straw', 'crown', 'tiara', 'bandana', 'flower']
    const crest = look.hair === 'mohawk' || look.hair === 'bun'
    if (!(acc === 'hijab' && look.beard) && !(crest && hats.includes(acc))) look.acc = acc
  }
  return look
}
