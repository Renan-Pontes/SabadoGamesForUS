/**
 * Conteúdo da Fábrica de Fogos: as peças da esteira, quem encomendou o show
 * e os imprevistos entre as rodadas. Tudo original, em pt-BR.
 *
 * Um fogo se monta nesta ordem: TUBO → ESTAMPA → PAVIO → SELO. Tubo e
 * estampa sempre; pavio e selo dependem do pedido.
 */

export type Category = 'tubo' | 'estampa' | 'pavio' | 'selo'

export const CATEGORIES: readonly Category[] = ['tubo', 'estampa', 'pavio', 'selo']

export const CATEGORY_LABEL: Record<Category, string> = {
  tubo: 'Tubo',
  estampa: 'Estampa',
  pavio: 'Pavio',
  selo: 'Selo',
}

export type TubeShape = 'foguete' | 'vulcao' | 'bateria' | 'vela'
export type Pattern = 'xadrez' | 'listrada' | 'bolinhas' | 'estrelas' | 'oncinha'

export type PartDef = {
  id: string
  cat: Category
  /** Nome no botão e na TV ("Pavio dourado"). */
  name: string
  /** Cor principal (estampa, pavio, selo). */
  color: string
  /** Segunda cor da estampa (listra, bolinha, estrela). */
  color2?: string
  shape?: TubeShape
  pattern?: Pattern
  /** O desenho no meio do selo. */
  emoji?: string
}

export const PARTS: readonly PartDef[] = [
  { id: 'tb-foguete', cat: 'tubo', name: 'Foguete', color: '#c9b08a', shape: 'foguete' },
  { id: 'tb-vulcao', cat: 'tubo', name: 'Vulcão', color: '#c9b08a', shape: 'vulcao' },
  { id: 'tb-bateria', cat: 'tubo', name: 'Bateria', color: '#c9b08a', shape: 'bateria' },
  { id: 'tb-vela', cat: 'tubo', name: 'Vela comprida', color: '#c9b08a', shape: 'vela' },

  { id: 'es-xadrez', cat: 'estampa', name: 'Estampa xadrez', color: '#fffaf0', color2: '#2b2350', pattern: 'xadrez' },
  { id: 'es-listrada', cat: 'estampa', name: 'Estampa listrada', color: '#fffaf0', color2: '#ff4f9a', pattern: 'listrada' },
  { id: 'es-bolinhas', cat: 'estampa', name: 'Estampa de bolinhas', color: '#0f8f7a', color2: '#ffe9b0', pattern: 'bolinhas' },
  { id: 'es-estrelas', cat: 'estampa', name: 'Estampa de estrelas', color: '#2b3aa8', color2: '#ffd23f', pattern: 'estrelas' },
  { id: 'es-oncinha', cat: 'estampa', name: 'Estampa de oncinha', color: '#f2b04a', color2: '#4a2410', pattern: 'oncinha' },

  { id: 'pv-vermelho', cat: 'pavio', name: 'Pavio vermelho', color: '#ff4057' },
  { id: 'pv-dourado', cat: 'pavio', name: 'Pavio dourado', color: '#ffd23f' },
  { id: 'pv-verde', cat: 'pavio', name: 'Pavio verde', color: '#2fd07a' },
  { id: 'pv-azul', cat: 'pavio', name: 'Pavio azul', color: '#4aa8ff' },

  { id: 'sl-ouro', cat: 'selo', name: 'Selo "Chuva de ouro"', color: '#ffd23f', emoji: '🌟' },
  { id: 'sl-silencio', cat: 'selo', name: 'Selo "Sem barulho"', color: '#bdf1ff', emoji: '🤫' },
  { id: 'sl-praia', cat: 'selo', name: 'Selo "Só na praia"', color: '#ffe0b8', emoji: '🏖️' },
  { id: 'sl-ruim', cat: 'selo', name: 'Selo "Vai dar ruim"', color: '#ff9ab0', emoji: '🙈' },
]

export const PART_BY_ID: Readonly<Record<string, PartDef>> = Object.fromEntries(PARTS.map((part) => [part.id, part]))

export const PART_IDS: readonly string[] = PARTS.map((part) => part.id)

/** Quem encomendou o fogo. `likes` puxa as peças preferidas; `skip` tira pavio/selo. */
export type Recipient = {
  to: string
  emoji: string
  likes: readonly string[]
  skip?: readonly ('pavio' | 'selo')[]
}

export const RECIPIENTS: readonly Recipient[] = [
  { to: 'Pra vó Zuleide', emoji: '👵', likes: ['tb-vulcao', 'es-bolinhas', 'pv-dourado', 'sl-silencio'] },
  { to: 'Pro tio do pavê', emoji: '🧔', likes: ['tb-bateria', 'es-xadrez', 'sl-ruim'] },
  { to: 'Pro chefe que mandou "oi, sumido"', emoji: '👔', likes: ['tb-foguete', 'es-listrada'], skip: ['pavio'] },
  { to: 'Pro grupo da família', emoji: '📱', likes: ['sl-ouro', 'es-estrelas'] },
  { to: 'Pra prima blogueira', emoji: '🤳', likes: ['es-oncinha', 'pv-dourado', 'sl-ouro'] },
  { to: 'Pro caramelo da rua', emoji: '🐶', likes: ['tb-vela', 'es-bolinhas', 'sl-silencio'], skip: ['pavio'] },
  { to: 'Pro vizinho do pagode', emoji: '🥁', likes: ['tb-bateria', 'pv-vermelho'] },
  { to: 'Pra tia do "e os namoradinhos?"', emoji: '💅', likes: ['es-oncinha', 'pv-vermelho', 'sl-ruim'] },
  { to: 'Pro sogro do churrasco', emoji: '🍖', likes: ['tb-vulcao', 'es-xadrez', 'pv-verde'] },
  { to: 'Pra capivara do lago', emoji: '🦫', likes: ['tb-vulcao', 'es-bolinhas', 'pv-azul', 'sl-silencio'] },
  { to: 'Pra turma das sete ondinhas', emoji: '🌊', likes: ['es-listrada', 'pv-azul', 'sl-praia'] },
  { to: 'Pro DJ do quiosque', emoji: '🎧', likes: ['tb-vela', 'pv-verde'], skip: ['selo'] },
  { to: 'Pro motoboy da farofa', emoji: '🛵', likes: ['tb-foguete', 'es-listrada', 'sl-praia'] },
  { to: 'Pro primo que some o ano todo', emoji: '🙄', likes: ['tb-foguete', 'sl-ruim'] },
  { to: 'Pro gato em cima do muro', emoji: '🐱', likes: ['tb-vela', 'es-oncinha'], skip: ['pavio'] },
  { to: 'Pra professora de matemática', emoji: '📐', likes: ['tb-foguete', 'es-xadrez'] },
  { to: 'Pro primo gamer', emoji: '🎮', likes: ['tb-vela', 'es-estrelas', 'pv-azul'] },
  { to: 'Pro cantor da banda do hotel', emoji: '🎤', likes: ['tb-bateria', 'es-oncinha', 'pv-dourado'] },
  { to: 'Pra vizinha que viu tudo', emoji: '👀', likes: ['es-bolinhas', 'sl-silencio'] },
  { to: 'Pro tio que dorme às dez', emoji: '😴', likes: ['tb-vela', 'sl-silencio'] },
  { to: 'Pro time que subiu de divisão', emoji: '⚽', likes: ['es-estrelas', 'pv-verde'], skip: ['selo'] },
  { to: 'Pra madrinha chique', emoji: '💎', likes: ['tb-vulcao', 'es-estrelas', 'pv-dourado', 'sl-ouro'] },
  { to: 'Pro vô das piadas', emoji: '👴', likes: ['es-xadrez', 'pv-vermelho', 'sl-ruim'] },
  { to: 'Pro estagiário de plantão', emoji: '💼', likes: ['tb-foguete', 'pv-verde', 'sl-ruim'] },
  { to: 'Pro síndico do prédio', emoji: '🏢', likes: ['tb-bateria', 'es-listrada', 'sl-silencio'] },
  { to: 'Pra amiga da roupa branca', emoji: '🤍', likes: ['es-bolinhas', 'pv-vermelho', 'sl-praia'] },
  { to: 'Pro cunhado que sabe tudo', emoji: '🤓', likes: ['tb-bateria', 'sl-ruim'] },
  { to: 'Pro barquinho do pescador', emoji: '🚤', likes: ['tb-vulcao', 'pv-dourado', 'sl-praia'], skip: ['selo'] },
]

export type ChaosId = 'invertida' | 'vip' | 'sem-pavio' | 'pressa' | 'troca'

export type ChaosDef = { id: ChaosId; icon: string; title: string; text: string }

/** A fala de cada imprevisto mora em voice.ts. */
export const CHAOS: readonly ChaosDef[] = [
  {
    id: 'invertida',
    icon: '🔄',
    title: 'O estagiário ligou ao contrário!',
    text: 'Monte de trás pra frente: SELO primeiro, TUBO por último.',
  },
  {
    id: 'vip',
    icon: '⭐',
    title: 'Encomenda do camarote',
    text: 'Pedido com estrela vale o DOBRO de pontos.',
  },
  {
    id: 'sem-pavio',
    icon: '💦',
    title: 'Molhou a caixa de pavio!',
    text: 'Nenhum pedido leva pavio. Apertou pavio? BAGUNÇA!',
  },
  {
    id: 'pressa',
    icon: '⏰',
    title: 'Já são onze e cinquenta!',
    text: 'Pedidos com menos tempo, mas valendo +50%.',
  },
  {
    id: 'troca',
    icon: '🔀',
    title: 'Troca de turno',
    text: 'No meio da rodada as peças trocam de mão. Fiquem de olho!',
  },
]

export const CHAOS_BY_ID: Readonly<Record<ChaosId, ChaosDef>> = Object.fromEntries(
  CHAOS.map((chaos) => [chaos.id, chaos]),
) as Record<ChaosId, ChaosDef>

export type TeamId = 'r' | 'g'

export type TeamLook = {
  id: TeamId
  name: string
  short: string
  icon: string
  color: string
  light: string
  dark: string
}

export const TEAM_LOOK: Record<TeamId, TeamLook> = {
  r: { id: 'r', name: 'Turma do Estouro', short: 'Estouro', icon: '💥', color: '#ff4f9a', light: '#ffb0d2', dark: '#7a1550' },
  g: { id: 'g', name: 'Turma do Brilho', short: 'Brilho', icon: '✨', color: '#2bb8e8', light: '#a8ecff', dark: '#0d4a72' },
}

/** O nome do time único quando a turma é pequena (2–3 pessoas, todos contra o relógio). */
export const COOP_NAME = 'Turma da Fábrica'
