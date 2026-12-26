/**
 * Visitas da Virada: aparições pequenas e engraçadas nas beiradas e no céu da
 * TV (um caramelo de óculos de 2027, o cruzeiro com faixa, o pombo
 * mafioso...). Nada de tela cheia, nada de susto, nada de fala — só som
 * baixinho e, no máximo, um balãozinho escrito.
 *
 * Puro (sem React): o registro, o sorteio, o barramento e o plano de som.
 * A arte mora em CameoOverlay.tsx; o agendador das visitas automáticas, em
 * fx/ambientCameos.ts.
 */

import type { SfxName } from '../audio/types'

export const CAMEOS = [
  'caramelo',
  'cruzeiro',
  'seteOndas',
  'rolha',
  'pombo',
  'capivara',
  'tioDoPave',
  'drones',
  'milho',
  'aviao',
  'peek',
] as const

/** As visitas que existem hoje. */
export type LiveCameo = (typeof CAMEOS)[number]

/**
 * As visitas de Natal saíram do ar, mas o nome delas ainda vale (jogos
 * antigos chamam): cada uma manda no lugar a visita da Virada que combina.
 */
export const RETIRED_CAMEOS = {
  cookie: 'caramelo',
  santaSleigh: 'aviao',
  snowman: 'tioDoPave',
  penguin: 'capivara',
  shootingStar: 'drones',
  parachuteGift: 'rolha',
  reindeerHop: 'seteOndas',
  chimneyElf: 'pombo',
} as const satisfies Record<string, LiveCameo>

export type RetiredCameo = keyof typeof RETIRED_CAMEOS

export type Cameo = LiveCameo | RetiredCameo

/** Pedido de visita sorteada (botão "Surpresa" do host, "Testar visita" da TV). */
export const CAMEO_RANDOM = 'cameo'

/**
 * O pedido antigo de "efeito de Natal sorteado". Também vira uma visita: um
 * celular de host com a página velha não solta nada alto.
 */
export const LEGACY_FESTIVE_RANDOM = 'festive'

/** Onde a visita aparece: 'front' = na beirada, por cima do jogo; 'back' = no cenário, atrás do conteúdo. */
export type CameoLayer = 'front' | 'back'

export type CameoSound = { sfx: SfxName; delay: number; volume: number }

export type CameoInfo = {
  label: string
  icon: string
  /** Tempo de tela (a animação inteira: entra, faz a graça, sai). */
  durationMs: number
  layer: CameoLayer
  /** Usa o nome de alguém (o balãozinho do desconfiado). */
  named?: boolean
  /** Fica fora do sorteio (o desconfiado só faz sentido num momento do jogo). */
  noRandom?: boolean
  /** Som baixinho, casado com a animação (delay em segundos). */
  sounds: readonly CameoSound[]
  /** Frase do cartão calmo (reduzir movimento) e do aviso do host. */
  caption: string
}

/** Só sons suaves: nada de 'boom', 'buzzer', grito, estática... */
export const CAMEO_SOFT_SFX: readonly SfxName[] = ['chime', 'pop', 'giggle', 'boing', 'whoosh', 'ding', 'cork', 'horn', 'cheer']

/** Teto de volume de qualquer som de visita (o normal dos jogos é 1). */
export const CAMEO_MAX_VOLUME = 0.5

export const CAMEO_INFO: Record<LiveCameo, CameoInfo> = {
  caramelo: {
    label: 'Caramelo',
    icon: '🐶',
    durationMs: 8000,
    layer: 'front',
    sounds: [
      { sfx: 'boing', delay: 1.6, volume: 0.25 },
      { sfx: 'giggle', delay: 3.2, volume: 0.25 },
    ],
    caption: 'O caramelo passou de óculos de 2027',
  },
  cruzeiro: {
    label: 'Cruzeiro',
    icon: '🛳️',
    durationMs: 10000,
    layer: 'front',
    sounds: [{ sfx: 'horn', delay: 1, volume: 0.22 }],
    caption: 'Passou um cruzeiro com o som no talo',
  },
  seteOndas: {
    label: 'Sete ondinhas',
    icon: '🌊',
    durationMs: 9500,
    layer: 'front',
    sounds: [
      { sfx: 'boing', delay: 1.2, volume: 0.2 },
      { sfx: 'boing', delay: 3.2, volume: 0.2 },
      { sfx: 'boing', delay: 5.2, volume: 0.2 },
      { sfx: 'whoosh', delay: 7.3, volume: 0.35 },
    ],
    caption: 'Alguém pulou sete ondinhas. O celular foi na sétima',
  },
  rolha: {
    label: 'Rolha',
    icon: '🍾',
    durationMs: 6000,
    layer: 'front',
    sounds: [
      { sfx: 'cork', delay: 1.9, volume: 0.45 },
      { sfx: 'cheer', delay: 2.4, volume: 0.18 },
    ],
    caption: 'Abriram uma champanhe. Cuidado com a rolha!',
  },
  pombo: {
    label: 'Pombo mafioso',
    icon: '🕶️',
    durationMs: 8000,
    layer: 'front',
    sounds: [{ sfx: 'ding', delay: 1.7, volume: 0.25 }],
    caption: 'O pombo mafioso cobrou a taxa da farofa',
  },
  capivara: {
    label: 'Capivara de boia',
    icon: '🛟',
    durationMs: 10000,
    layer: 'front',
    sounds: [{ sfx: 'pop', delay: 1.2, volume: 0.25 }],
    caption: 'Uma capivara passou de boia, sem preocupação nenhuma',
  },
  tioDoPave: {
    label: 'Tio do pavê',
    icon: '🍮',
    durationMs: 8000,
    layer: 'front',
    sounds: [
      { sfx: 'pop', delay: 0.8, volume: 0.25 },
      { sfx: 'giggle', delay: 2.4, volume: 0.35 },
    ],
    caption: 'O tio perguntou se é pavê ou pacumê',
  },
  drones: {
    label: 'Drones',
    icon: '🛸',
    durationMs: 9500,
    layer: 'back',
    sounds: [{ sfx: 'chime', delay: 2.4, volume: 0.3 }],
    caption: 'Os drones escreveram 2027 no céu',
  },
  milho: {
    label: 'Barraca de milho',
    icon: '🌽',
    durationMs: 9000,
    layer: 'front',
    sounds: [
      { sfx: 'pop', delay: 0.9, volume: 0.25 },
      { sfx: 'ding', delay: 4.2, volume: 0.3 },
    ],
    caption: 'O milho subiu de preço enquanto você olhava',
  },
  aviao: {
    label: 'Avião com faixa',
    icon: '🛩️',
    durationMs: 10000,
    layer: 'front',
    sounds: [{ sfx: 'whoosh', delay: 0.5, volume: 0.25 }],
    caption: 'Passou um avião com faixa',
  },
  peek: {
    label: 'Desconfiado',
    icon: '🤨',
    durationMs: 4800,
    layer: 'front',
    named: true,
    noRandom: true,
    sounds: [{ sfx: 'boing', delay: 0.45, volume: 0.3 }],
    caption: 'O pombo desconfiado espiou',
  },
}

/** As que podem sair no sorteio (botão "Surpresa", visitas automáticas). */
export const RANDOM_CAMEOS: readonly LiveCameo[] = CAMEOS.filter((kind) => !CAMEO_INFO[kind].noRandom)

function isLive(value: unknown): value is LiveCameo {
  return typeof value === 'string' && (CAMEOS as readonly string[]).includes(value)
}

function isRetired(value: unknown): value is RetiredCameo {
  return typeof value === 'string' && Object.hasOwn(RETIRED_CAMEOS, value)
}

/** É nome de visita (de hoje ou aposentada). */
export function isCameo(value: unknown): value is Cameo {
  return isLive(value) || isRetired(value)
}

/** É pedido de visita: uma visita pelo nome, 'cameo' ou o antigo 'festive'. */
export function isCameoRequest(value: unknown): boolean {
  return isCameo(value) || value === CAMEO_RANDOM || value === LEGACY_FESTIVE_RANDOM
}

let lastCameo: LiveCameo | null = null

/** Sorteia uma visita (sem o desconfiado), nunca a mesma da última vez. */
export function pickCameo(random: () => number = Math.random, avoid: Cameo | null = lastCameo): LiveCameo {
  const pool = RANDOM_CAMEOS.filter((kind) => kind !== avoid)
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))]
}

/** Visita pelo nome fica (a de Natal vira a substituta); 'cameo', 'festive' ou qualquer outra coisa vira sorteio. */
export function resolveCameo(kind: unknown, random: () => number = Math.random): LiveCameo {
  if (isLive(kind)) return kind
  return isRetired(kind) ? RETIRED_CAMEOS[kind] : pickCameo(random)
}

// --- Piadas escritas (mudam a cada visita) -----------------------------------

/** Faixas do aviãozinho. */
export const PLANE_BANNERS: readonly string[] = [
  'UBER A R$ 300',
  'ALUGO SOMBRA: R$ 50 A HORA',
  'MÃE, TÔ NA PRAIA',
  'DIETA SÓ NA SEGUNDA',
  'A MEGA NÃO FOI VOCÊ',
  'GELO ACABOU. FUJAM.',
  'QUEM PEGOU MEU CHINELO?',
  '13º: FOI BOM ENQUANTO DUROU',
  'VENDO FARDO DE ÁGUA: 12X NO CARTÃO',
  'VOLTA SÓ DIA 5, VIU?',
  'PIX DO CHURRASCO ATÉ HOJE',
  'SINAL DE CELULAR: DESCULPA',
]

/** Faixas do cruzeiro. */
export const SHIP_BANNERS: readonly string[] = [
  'Cruzeiro do Neymar 🎶',
  'Cruzeiro da firma 🥲',
  'Cruzeiro do Neymar 🎶',
  'Cruzeiro all inclusive (menos água) 🧾',
]

const PIGEON_LINES: readonly string[] = [
  'Bela farofa. Seria uma pena…',
  'Eu não vi nada. Passa o milho.',
  'Essa areia tem dono, chefia.',
]

const UNCLE_LINES: readonly string[] = [
  'É pavê ou pacumê?',
  'Vai chover. Eu avisei.',
  'E os namoradinhos?',
  'No meu tempo tinha onda melhor.',
]

export function cameoLine(list: readonly string[], variant: number): string {
  return list[((variant % list.length) + list.length) % list.length]
}

/** O balãozinho: "Hmm… Ana?" do desconfiado e a frase da vez do pombo e do tio. As outras visitas não falam. */
export function cameoBubble(kind: Cameo, name?: string, variant = 0): string | null {
  if (kind === 'peek') return `Hmm… ${name?.trim() || 'alguém aqui'}?`
  if (kind === 'pombo') return cameoLine(PIGEON_LINES, variant)
  if (kind === 'tioDoPave') return cameoLine(UNCLE_LINES, variant)
  return null
}

// --- Barramento --------------------------------------------------------------

export type CameoRequest = { id: number; kind: LiveCameo; name?: string }

type Listener = (request: CameoRequest) => void

const listeners = new Set<Listener>()
let sequence = 0
let showing = false

/** Manda uma visita para o palco (CameoOverlay.tsx). Devolve o pedido (ou null se ninguém está ouvindo). */
export function emitCameo(kind: unknown, options: { name?: string | null } = {}): CameoRequest | null {
  const cameo = resolveCameo(kind)
  lastCameo = cameo
  const name = CAMEO_INFO[cameo].named ? options.name?.trim() || undefined : undefined
  const request: CameoRequest = { id: (sequence += 1), kind: cameo, name }
  if (listeners.size === 0) return null
  for (const listener of [...listeners]) listener(request)
  return request
}

export function onCameo(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setCameoShowing(value: boolean) {
  showing = value
}

/** Tem visita na tela agora (a automática espera ela sair). */
export function isCameoShowing(): boolean {
  return showing
}

// --- Botões do host -------------------------------------------------------

export type HostCameoButton = {
  kind: LiveCameo
  label: string
  icon: string
  /** A visita usa o nome de alguém da mesa (sorteado na hora). */
  named?: boolean
  done: (name?: string) => string
}

/** O que o painel "EFEITOS DA TV" do host oferece: só visitas. */
export const HOST_CAMEO_BUTTONS: readonly HostCameoButton[] = CAMEOS.map((kind) => {
  const info = CAMEO_INFO[kind]
  return {
    kind,
    label: info.label,
    icon: info.icon,
    named: info.named,
    done: (name?: string) =>
      kind === 'peek'
        ? `🤨 O pombo vai espiar ${name ?? 'a mesa'} desconfiado...`
        : `${info.icon} ${info.label} a caminho! Olhe a TV.`,
  }
})
