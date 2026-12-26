/**
 * Estoura no Zero: as rodadas (que contagem é, onde o número some, que regra
 * muda) e as frases da tela. Nada aqui é falado — as falas moram em voice.ts.
 */

export type RoundKind =
  | 'classica'
  | 'atrasada'
  | 'pagode'
  | 'mentirosa'
  | 'tumulto'
  | 'subindo'
  | 'lenta'
  | 'timida'
  | 'bumbo'
  | 'apressada'
  | 'dupla'
  | 'virada'

export type RoundInfo = {
  title: string
  icon: string
  /** A regra da rodada, em uma ou duas frases curtas (TV e celular). */
  rule: string
  /** Lembrete de uma linha que fica na tela depois que o número some. */
  hint: string
  /** Números na ordem em que são contados; o último é o alvo. */
  numbers: readonly number[]
  /** Último número que aparece: no seguinte, a tela já não mostra nada. */
  lastShown: number
  /** Quanto dura cada número (ms), na ordem. Repete se for mais curta. */
  beats: readonly number[]
}

const down = (from: number) => Array.from({ length: from + 1 }, (_, i) => from - i)

export const ROUNDS: Record<RoundKind, RoundInfo> = {
  classica: {
    title: 'Contagem clássica',
    icon: '🍾',
    rule: 'Um segundo por número. Depois do 5, a TV se cala: continue na cabeça.',
    hint: 'Um segundo por número. Estoure no ZERO!',
    numbers: down(10),
    lastShown: 5,
    beats: [1000],
  },
  atrasada: {
    title: 'Chegou atrasado',
    icon: '🚕',
    rule: 'O Uber demorou: a contagem já começa no 7. O número some depois do 4.',
    hint: 'Um segundo por número. Estoure no ZERO!',
    numbers: down(7),
    lastShown: 4,
    beats: [1000],
  },
  pagode: {
    title: 'Contagem no pagode',
    icon: '🪘',
    rule: 'Um número demorado, dois ligeiros, e repete. Siga o balanço até o zero.',
    hint: 'Demorado, ligeiro, ligeiro… no balanço até o ZERO!',
    numbers: down(10),
    lastShown: 5,
    beats: [1200, 600, 600],
  },
  mentirosa: {
    title: 'TV mentirosa',
    icon: '🤥',
    rule: 'Depois do 6, todo número que aparecer é mentira. Só confie na sua cabeça.',
    hint: 'É tudo mentira! Um segundo por número, até o ZERO.',
    numbers: down(10),
    lastShown: 6,
    beats: [1000],
  },
  tumulto: {
    title: 'Contagem no tumulto',
    icon: '🐕',
    rule: 'O número some depois do 6 e a praia inteira vai tentar te distrair.',
    hint: 'Não se distraia! Um segundo por número, até o ZERO.',
    numbers: down(10),
    lastShown: 6,
    beats: [1000],
  },
  subindo: {
    title: 'Contagem ao contrário',
    icon: '🙃',
    rule: 'Agora a conta sobe: 0, 1, 2… Estoure no DEZ. O número some depois do 5.',
    hint: 'A conta está subindo. Estoure no DEZ!',
    numbers: Array.from({ length: 11 }, (_, i) => i),
    lastShown: 5,
    beats: [1000],
  },
  lenta: {
    title: 'Contagem do tio',
    icon: '🐢',
    rule: 'O tio conta devagar: cada número dura um segundo e meio. Some depois do 4.',
    hint: 'Devagar… um segundo e meio por número, até o ZERO.',
    numbers: down(7),
    lastShown: 4,
    beats: [1500],
  },
  timida: {
    title: 'Contagem tímida',
    icon: '🙈',
    rule: 'Ela tem vergonha: só mostra 10, 9 e 8. O resto é tudo com você.',
    hint: 'Ainda falta chão… um segundo por número, até o ZERO.',
    numbers: down(10),
    lastShown: 8,
    beats: [1000],
  },
  bumbo: {
    title: 'O bumbo ajuda',
    icon: '🥁',
    rule: 'O número some depois do 7, mas o bumbo bate até o 3. Depois, silêncio.',
    hint: 'Siga o bumbo. Ele para no 3, você não!',
    numbers: down(10),
    lastShown: 7,
    beats: [1000],
  },
  apressada: {
    title: 'Contagem com pressa',
    icon: '🏃',
    rule: 'Cada número passa mais rápido que o anterior. O número some depois do 5.',
    hint: 'Está acelerando! Estoure no ZERO.',
    numbers: down(10),
    lastShown: 5,
    beats: [1500, 1400, 1300, 1200, 1100, 1000, 900, 800, 700, 600],
  },
  dupla: {
    title: 'Champanhe a dois',
    icon: '👯',
    rule: 'Vale a média do grupo: um adiantado conserta um atrasado. Todos precisam estourar.',
    hint: 'Vale a média do grupo. Um segundo por número, até o ZERO!',
    numbers: down(10),
    lastShown: 5,
    beats: [1000],
  },
  virada: {
    title: 'A grande virada',
    icon: '🎆',
    rule: 'Última contagem do ano: vale o DOBRO. O número some depois do 6.',
    hint: 'Vale o dobro! Um segundo por número, até o ZERO.',
    numbers: down(10),
    lastShown: 6,
    beats: [1000],
  },
}

/** Rodadas do meio (a primeira é a clássica, a última é a virada). */
export const CRAZY_POOL: readonly RoundKind[] = [
  'atrasada', 'pagode', 'mentirosa', 'tumulto', 'subindo', 'lenta', 'timida', 'bumbo', 'apressada', 'dupla',
]

/** Com menos gente que isso, a rodada de duplas viraria uma equipe só. */
export const MIN_FOR_PAIRS = 4

/** Última batida do bumbo que a TV toca na rodada do bumbo. */
export const LAST_DRUM = 3

/** Balões do tumulto: números jogados no ar por quem não tem o que fazer. */
export const HECKLES: readonly string[] = [
  'alguém falou 4?',
  'já deu meia-noite na TV da vizinha!',
  'é 8 ou é 3?',
  'segura a minha farofa!',
  'cadê meu chinelo?',
  'moço, quanto é o milho?',
  'faltam 9, confia!',
  'olha a foto, todo mundo!',
  'já pode comer a uva?',
  'minha mãe disse que é 2',
  'quem pisou na minha oferenda?',
  'o Uber deu 300 reais!',
]

// ---------------------------------------------------------------------------
// Reações da revelação (só na tela)
// ---------------------------------------------------------------------------

export type Bucket = 'mosca' | 'perto' | 'cedo' | 'molhou' | 'tarde' | 'atrasadao' | 'guardou'

/** Até quanto do alvo (ms) conta como "na mosca". */
export const BULLSEYE_MS = 100

/** Antes disso (ms antes do zero) é cedo demais: molhou a festa inteira. */
export const TOO_EARLY_MS = 1500

export function bucketOf(off: number | null): Bucket {
  if (off === null) return 'guardou'
  if (Math.abs(off) <= BULLSEYE_MS) return 'mosca'
  if (off < -TOO_EARLY_MS) return 'molhou'
  if (Math.abs(off) <= 450) return 'perto'
  if (off < 0) return 'cedo'
  return off > 1800 ? 'atrasadao' : 'tarde'
}

export const BUCKET_ICON: Record<Bucket, string> = {
  mosca: '🎯',
  perto: '✨',
  cedo: '⏩',
  molhou: '💦',
  tarde: '🐌',
  atrasadao: '🦥',
  guardou: '🧊',
}

export const REACTIONS: Record<Bucket, readonly string[]> = {
  mosca: ['relógio suíço!', 'tem parente no Observatório', 'nasceu cronometrado', 'contratem pra virada'],
  perto: ['quase cirúrgico', 'por um fio de espumante', 'o caramelo aprovou', 'respeita a contagem'],
  cedo: ['ansiedade de CLT na sexta', 'já queria a rabanada', 'abriu antes do parabéns', 'dedo nervoso'],
  molhou: ['molhou até a oferenda', 'deu banho na tia do zap', 'réveillon às 11 e meia', 'a roupa branca já era'],
  tarde: ['tava tirando selfie', 'delay de TV por satélite', 'foi pegar mais farofa', 'conta igual o tio'],
  atrasadao: ['ainda está em dezembro', 'preso na fila do banheiro químico', 'chegou com o Uber de 300 reais', 'capivara mode'],
  guardou: ['guardou pro ano que vem', 'dormiu no sofá', 'esqueceu o saca-rolha', 'garrafa de enfeite'],
}

export function reactionFor(bucket: Bucket, seed: number): string {
  const list = REACTIONS[bucket]
  return list[Math.abs(Math.trunc(seed)) % list.length]
}
