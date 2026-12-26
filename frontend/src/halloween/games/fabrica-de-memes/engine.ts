import {
  addScores,
  answerDeadline,
  deadlineIn,
  emptyScores,
  inputFor,
  onlineRoster,
  pick,
  ranking,
  readOption,
  seededRng,
  shuffle,
  slotFor,
  timeUp,
  withActed,
  type RankEntry,
} from '../../engine/helpers'
import type { BaseState, EngineCtx, HalloweenEngine } from '../../engine/types'
import { IMAGES, slotsOf, wholeIdea } from './content'

/**
 * 🖼️ Fábrica de Memes — cada pessoa ganha uma imagem e inventa a legenda; a
 * TV mostra os memes sem dizer de quem são, e a mesa reage no celular.
 *
 *   write (60 s) ─► intro (4 s) ─► vote ─► result ─┬─► vote da próxima cena
 *      ▲                                           └─ última cena ─► crown (9 s)
 *      └──────────────── scores (7 s) ◄──────────────────────────────┘
 *                                       na última rodada: crown ─► final (over)
 *
 * Ritmo: até 8 memes, um por vez; com mais gente, de dois em dois (15 memes =
 * 8 cenas). A cena fecha assim que todo mundo reagiu, mas nunca antes de dar
 * tempo de ler (`minAt`).
 *
 * As legendas NÃO passam inteiras pelo estado: cada celular grava a sua no
 * slot 'meme' e o motor copia para `scene` só o que está na TV agora. De quem
 * é cada meme fica no `private` ({ pos } = a vez do seu meme no desfile) até o
 * voto fechar.
 */

export const WRITE_CHOICES = [45, 60, 90] as const
export const DEFAULT_WRITE_SECONDS = 60
export const ROUND_CHOICES = [2, 3, 4, 5] as const
export const DEFAULT_ROUNDS = 3
export const INTRO_SECONDS = 4
export const CROWN_SECONDS = 9
export const SCORES_SECONDS = 7
/** Nada para mostrar na rodada (todo mundo caiu): passa reto. */
export const EMPTY_SECONDS = 5

/** Até quantos memes a rodada desfila um por vez; acima disso, em duplas. */
export const SOLO_LIMIT = 8
/** Tempo de voto da cena, por quantidade de memes nela. */
export const VOTE_SECONDS: Record<number, number> = { 1: 12, 2: 17 }
/** Mesmo com todo mundo pronto, a cena fica no ar este tempo (dá para ler). */
export const MIN_SCENE_SECONDS: Record<number, number> = { 1: 4.5, 2: 7 }
export const RESULT_SECONDS: Record<number, number> = { 1: 4, 2: 5 }

/** Reações, na ordem dos botões: nem ri, ri, morri. */
export const REACTION_POINTS = [0, 20, 30] as const
export type Reaction = 0 | 1 | 2
/** Bônus do meme da rodada. */
export const CROWN_POINTS = 30
/** A legenda que a fábrica escreveu vale metade (e nunca leva a coroa). */
export const AUTO_FACTOR = 0.5

/** Trocas de imagem permitidas (o celular recebe 1 + 2 imagens). */
export const SWAPS = 2
/** Letras por campo de legenda (emoji conta 1). */
export const MAX_CAPTION_CHARS = 70
/** Memes guardados para a galeria do fim. */
export const GALLERY_SIZE = 6

export const MEME_SLOT = 'meme'

export type FdmPhase = 'write' | 'intro' | 'vote' | 'result' | 'crown' | 'scores' | 'final'
export type FdmMode = 'own' | 'same'

/** Um meme na tela: imagem (índice de IMAGES) + texto de cada lugar do molde. */
export type FdmMeme = {
  /** Lugar no desfile da rodada (0, 1, 2…). */
  pos: number
  img: number
  text: string[]
}

/** Um meme depois do voto fechado. */
export type FdmResult = FdmMeme & {
  author: number
  /** A pessoa não escreveu: a legenda é da fábrica. */
  auto: boolean
  /** Quantos reagiram com cada uma: [nem ri, ri, morri]. */
  votes: [number, number, number]
  points: number
}

/** Um meme guardado para a galeria do fim. */
export type FdmBest = FdmResult & { round: number; crown: boolean }

/** O segredo de cada um: as imagens dele e, no desfile, a vez do meme dele. */
export type FdmSecret = { imgs?: number[]; pos?: number }

export type FdmState = BaseState & {
  phase: FdmPhase
  round: number
  totalRounds: number
  mode: FdmMode
  writeSeconds: number
  /** Sorte fixa da partida: imagens e ordem do desfile saem sempre iguais. */
  seed: number
  scores: Record<string, number>
  acted: number[]
  /** Imagens da rodada (sem dizer de quem): a TV já vai carregando. */
  pool: number[]
  /** Quantos memes no desfile e quantas cenas. */
  memeCount: number
  sceneCount: number
  /** Cena no ar (0, 1, 2…). */
  scene: number
  /** Os memes no ar, anônimos. */
  memes: FdmMeme[]
  /** Quantos podem votar na cena (sem nomes: nome entregaria o autor). */
  voters: number
  /** A cena não fecha antes disto, mesmo com todo mundo pronto. */
  minAt: number | null
  /** Os memes da cena com autor e pontos (só depois do voto). */
  results: FdmResult[]
  /** Resumo dos memes já votados nesta rodada, do mais forte ao mais fraco. */
  parade: FdmBest[]
  /** Pontos ganhos na rodada (com a coroa). */
  gained: Record<string, number>
  gallery: FdmBest[]
  private: Record<string, FdmSecret>
}

export type State = FdmState

// ---------------------------------------------------------------------------
// Imagens
// ---------------------------------------------------------------------------

/**
 * As imagens de cada um numa rodada: a primeira e as reservas da troca.
 *
 * Refaz a partida desde a 1ª rodada com a mesma sorte, sempre escolhendo a
 * imagem menos usada que a pessoa ainda não viu e que ninguém tem agora. Assim
 * a imagem só repete na noite quando acabam as novas, e nunca na mesma mão.
 */
export function dealImages(seed: number, roster: readonly number[], round: number, total = IMAGES.length): Record<string, number[]> {
  const order = shuffle(
    Array.from({ length: total }, (_, index) => index),
    seededRng(seed),
  )
  const uses = new Array<number>(total).fill(0)
  const seen = new Map<number, Set<number>>(roster.map((id) => [id, new Set<number>()]))
  let hands: Record<string, number[]> = {}
  for (let current = 1; current <= round; current += 1) {
    const taken = new Set<number>()
    hands = Object.fromEntries(roster.map((id) => [String(id), [] as number[]]))
    // Uma volta por imagem: primeiro a de todo mundo, depois as reservas.
    for (let lap = 0; lap <= SWAPS; lap += 1) {
      for (const id of roster) {
        const mine = seen.get(id) as Set<number>
        const free = order.filter((img) => !taken.has(img))
        const fresh = free.filter((img) => !mine.has(img))
        const options = fresh.length ? fresh : free.length ? free : order.filter((img) => !hands[String(id)].includes(img))
        if (!options.length) continue
        const chosen = options.reduce((best, img) => (uses[img] < uses[best] ? img : best))
        taken.add(chosen)
        mine.add(chosen)
        // A primeira quase sempre vai para a TV; a reserva, só às vezes.
        uses[chosen] += lap === 0 ? 3 : 1
        hands[String(id)].push(chosen)
      }
    }
  }
  return hands
}

/** No modo "a mesma para todos": uma imagem por rodada, sem repetir. */
export function sharedImage(seed: number, round: number, total = IMAGES.length): number {
  const order = shuffle(
    Array.from({ length: total }, (_, index) => index),
    seededRng(seed),
  )
  return order[(round - 1) % order.length] ?? 0
}

// ---------------------------------------------------------------------------
// Legendas
// ---------------------------------------------------------------------------

/** Caracteres que não aparecem na tela (largura zero, controle de direção...). */
function isInvisible(code: number): boolean {
  return (
    code === 0x200b ||
    code === 0x200c ||
    code === 0x200e ||
    code === 0x200f ||
    (code >= 0x202a && code <= 0x202e) ||
    (code >= 0x2060 && code <= 0x2069) ||
    code === 0xfeff
  )
}

/** Uma linha de legenda como vai para a TV: sem quebra, sem lixo, até 70 letras. */
export function cleanCaption(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  let out = ''
  for (const char of raw.slice(0, MAX_CAPTION_CHARS * 4)) {
    const code = char.codePointAt(0) ?? 0
    if (code < 32 || code === 127) out += ' '
    else if (!isInvisible(code)) out += char
  }
  const flat = out.replace(/\s+/g, ' ').trim()
  if (!flat.replace(/\u200d|\ufe0f/g, '').trim()) return ''
  return Array.from(flat).slice(0, MAX_CAPTION_CHARS).join('').trim()
}

/** Os textos de um molde; `null` se está tudo vazio (aí não é legenda). */
export function cleanTexts(raw: unknown, img: number): string[] | null {
  const list = Array.isArray(raw) ? raw : []
  const text = slotsOf(IMAGES[img]).map((_, index) => cleanCaption(list[index]))
  return text.some(Boolean) ? text : null
}

const writeKey = (round: number) => `write-${round}`

/** O que a pessoa mandou nesta rodada: a imagem escolhida e o texto. */
export function submissionOf(state: FdmState, ctx: EngineCtx, id: number): { img: number; text: string[] } | null {
  const input = slotFor(ctx, MEME_SLOT, id, writeKey(state.round))
  if (!input) return null
  const hand = handOf(state, id)
  const index = typeof input.i === 'number' ? input.i : 0
  const img = hand[index] ?? hand[0]
  if (img === undefined) return null
  const text = cleanTexts(input.t, img)
  return text ? { img, text } : null
}

/** As imagens da pessoa na rodada atual (refeitas pela sorte: não dependem do `private`). */
export function handOf(state: FdmState, id: number): number[] {
  if (state.mode === 'same') return [sharedImage(state.seed, state.round)]
  return dealImages(state.seed, state.roster, state.round)[String(id)] ?? []
}

/** A legenda da fábrica para quem não escreveu (sempre a mesma na mesma rodada). */
function autoCaption(state: FdmState, id: number): { img: number; text: string[] } {
  const img = handOf(state, id)[0] ?? 0
  const rng = seededRng(state.seed * 13 + state.round * 101 + id * 7)
  return { img, text: wholeIdea(pick(IMAGES[img].ideas, rng)) }
}

// ---------------------------------------------------------------------------
// Votos
// ---------------------------------------------------------------------------

function isReaction(value: unknown): value is Reaction {
  return value === 0 || value === 1 || value === 2
}

/** Quem é o dono de cada lugar do desfile. */
function authorAt(state: FdmState, pos: number): number | null {
  return state.roster.find((id) => state.private?.[String(id)]?.pos === pos) ?? null
}

/** Pode reagir a este meme? (No próprio, não.) */
function canReact(state: FdmState, id: number, meme: FdmMeme): boolean {
  return state.private?.[String(id)]?.pos !== meme.pos
}

/** Reação válida de `id` ao meme `index` da cena, ou null. */
function reactionOf(state: FdmState, ctx: EngineCtx, id: number, index: number): Reaction | null {
  const meme = state.memes[index]
  if (!meme || !canReact(state, id, meme)) return null
  const list = inputFor(ctx, state.inputKey, id)?.v
  const value = Array.isArray(list) ? list[index] : null
  return isReaction(value) ? value : null
}

/** Quem já reagiu a tudo que podia nesta cena. */
function doneVoting(state: FdmState, ctx: EngineCtx): number[] {
  return state.roster.filter((id) => {
    const mine = state.memes.filter((meme) => canReact(state, id, meme))
    if (!mine.length) return false
    return state.memes.every((meme, index) => !canReact(state, id, meme) || reactionOf(state, ctx, id, index) !== null)
  })
}

/** Quem tem o que votar nesta cena. */
function eligible(state: FdmState, ids: readonly number[]): number[] {
  return ids.filter((id) => state.memes.some((meme) => canReact(state, id, meme)))
}

export function pointsFor(votes: readonly number[], auto: boolean): number {
  const raw = votes.reduce((sum, count, reaction) => sum + count * REACTION_POINTS[reaction], 0)
  return Math.round(raw * (auto ? AUTO_FACTOR : 1))
}

/** Do melhor para o pior: pontos, depois mais 💀, depois a ordem do desfile. */
function byStrength(a: FdmResult, b: FdmResult): number {
  return b.points - a.points || b.votes[2] - a.votes[2] || a.pos - b.pos
}

/** Os memes coroados da rodada (empate exato divide a coroa; legenda da fábrica não leva). */
export function crowned(parade: readonly FdmResult[]): number[] {
  const real = parade.filter((meme) => !meme.auto && meme.points > 0)
  if (!real.length) return []
  const best = [...real].sort(byStrength)[0]
  return real.filter((meme) => meme.points === best.points && meme.votes[2] === best.votes[2]).map((meme) => meme.pos)
}

// ---------------------------------------------------------------------------
// Fases
// ---------------------------------------------------------------------------

const sceneSize = (memeCount: number) => (memeCount > SOLO_LIMIT ? 2 : 1)

export function sceneCountFor(memeCount: number): number {
  return Math.ceil(memeCount / sceneSize(memeCount))
}

function startRound(state: FdmState, now: number, round: number): FdmState {
  const next: FdmState = {
    ...state,
    phase: 'write',
    round,
    inputKey: writeKey(round),
    deadline: answerDeadline(now, state.writeSeconds),
    acted: [],
    memeCount: 0,
    sceneCount: 0,
    scene: 0,
    memes: [],
    voters: 0,
    minAt: null,
    results: [],
    parade: [],
    gained: {},
  }
  if (state.mode === 'same') {
    const img = sharedImage(state.seed, round)
    return { ...next, pool: [img], private: Object.fromEntries(state.roster.map((id) => [String(id), { imgs: [img] }])) }
  }
  const hands = dealImages(state.seed, state.roster, round)
  // As primeiras de cada um vêm antes: são as que quase com certeza aparecem.
  // Embaralhadas, para a ordem não entregar quem ficou com qual.
  const rng = seededRng(state.seed * 17 + round)
  const laps = Array.from({ length: SWAPS + 1 }, (_, lap) => state.roster.flatMap((id) => hands[String(id)][lap] ?? []))
  return {
    ...next,
    pool: [...new Set(laps.flatMap((lap) => shuffle(lap, rng)))],
    private: Object.fromEntries(Object.entries(hands).map(([id, imgs]) => [id, { imgs }])),
  }
}

/** Fecha a escrita: sorteia a ordem do desfile. Quem caiu sem escrever fica de fora. */
function closeWriting(state: FdmState, ctx: EngineCtx): FdmState {
  const online = new Set(onlineRoster(ctx, state.roster))
  const writers = state.roster.filter((id) => submissionOf(state, ctx, id) !== null)
  const authors = state.roster.filter((id) => writers.includes(id) || online.has(id))
  const order = shuffle(authors, seededRng(state.seed * 31 + state.round))
  if (!order.length) {
    return { ...state, phase: 'crown', deadline: deadlineIn(ctx.now, EMPTY_SECONDS), acted: [], pool: [], private: {} }
  }
  const imgs = order.map((id) => (submissionOf(state, ctx, id) ?? autoCaption(state, id)).img)
  return {
    ...state,
    phase: 'intro',
    deadline: deadlineIn(ctx.now, INTRO_SECONDS),
    acted: writers,
    pool: [...new Set(imgs)],
    memeCount: order.length,
    sceneCount: sceneCountFor(order.length),
    private: Object.fromEntries(order.map((id, pos) => [String(id), { pos }])),
  }
}

/** Põe a cena no ar: lê do slot só a legenda da vez. */
function openScene(state: FdmState, ctx: EngineCtx, scene: number): FdmState {
  const size = sceneSize(state.memeCount)
  const memes: FdmMeme[] = []
  for (let pos = scene * size; pos < Math.min(state.memeCount, (scene + 1) * size); pos += 1) {
    const author = authorAt(state, pos)
    if (author === null) continue
    const meme = submissionOf(state, ctx, author) ?? autoCaption(state, author)
    memes.push({ pos, img: meme.img, text: meme.text })
  }
  const next: FdmState = {
    ...state,
    phase: 'vote',
    scene,
    inputKey: `vote-${state.round}-${scene}`,
    deadline: answerDeadline(ctx.now, VOTE_SECONDS[memes.length] ?? VOTE_SECONDS[1]),
    minAt: deadlineIn(ctx.now, MIN_SCENE_SECONDS[memes.length] ?? MIN_SCENE_SECONDS[1]),
    acted: [],
    memes,
    results: [],
  }
  return { ...next, voters: eligible(next, onlineRoster(ctx, next.roster)).length }
}

/** Fecha o voto da cena: conta as reações, paga os autores e revela quem fez. */
function closeScene(state: FdmState, ctx: EngineCtx): FdmState {
  const results = state.memes.flatMap((meme, index): FdmResult[] => {
    const author = authorAt(state, meme.pos)
    if (author === null) return []
    const votes: [number, number, number] = [0, 0, 0]
    for (const id of state.roster) {
      const reaction = reactionOf(state, ctx, id, index)
      if (reaction !== null) votes[reaction] += 1
    }
    const auto = submissionOf(state, ctx, author) === null
    return [{ ...meme, author, auto, votes, points: pointsFor(votes, auto) }]
  })
  const gained = Object.fromEntries(results.map((meme) => [String(meme.author), meme.points]))
  return {
    ...state,
    phase: 'result',
    deadline: deadlineIn(ctx.now, RESULT_SECONDS[results.length] ?? RESULT_SECONDS[1]),
    minAt: null,
    acted: doneVoting(state, ctx),
    results,
    parade: [...state.parade, ...results.map((meme) => ({ ...meme, round: state.round, crown: false }))].sort(byStrength),
    gained: addScores(state.gained, gained),
    scores: addScores(state.scores, gained),
  }
}

/** Fim do desfile: a coroa do meme da rodada. */
function openCrown(state: FdmState, ctx: EngineCtx): FdmState {
  const winners = crowned(state.parade)
  const parade = state.parade.map((meme) => ({ ...meme, crown: winners.includes(meme.pos) }))
  const bonus = Object.fromEntries(parade.filter((meme) => meme.crown).map((meme) => [String(meme.author), CROWN_POINTS]))
  return {
    ...state,
    phase: 'crown',
    deadline: deadlineIn(ctx.now, CROWN_SECONDS),
    memes: [],
    results: [],
    private: {},
    // Só o pódio da rodada: o resto da lista já cumpriu o papel.
    parade: parade.filter((meme, index) => meme.crown || index < 3).slice(0, 4),
    gained: addScores(state.gained, bonus),
    scores: addScores(state.scores, bonus),
    gallery: mergeGallery(state.gallery, parade),
  }
}

/** Os melhores memes da noite: os coroados e os mais votados, sem os da fábrica. */
function mergeGallery(gallery: readonly FdmBest[], parade: readonly FdmBest[]): FdmBest[] {
  return [...gallery, ...parade.filter((meme) => !meme.auto && meme.points > 0)]
    .sort((a, b) => b.points - a.points || b.votes[2] - a.votes[2] || a.round - b.round || a.pos - b.pos)
    .slice(0, GALLERY_SIZE)
}

function finish(state: FdmState): FdmState {
  return { ...state, phase: 'final', deadline: null, over: true, acted: [], pool: [], memes: [], results: [], parade: [], private: {} }
}

// ---------------------------------------------------------------------------
// O motor
// ---------------------------------------------------------------------------

export const engine: HalloweenEngine<FdmState> = {
  init(ctx) {
    const roster = onlineRoster(ctx)
    const blank: FdmState = {
      phase: 'write',
      inputKey: '',
      deadline: null,
      roster,
      over: false,
      acted: [],
      round: 0,
      totalRounds: readOption<number>(ctx.options, 'rounds', DEFAULT_ROUNDS, ROUND_CHOICES),
      mode: readOption<string>(ctx.options, 'mode', 'own', ['own', 'same']) as FdmMode,
      writeSeconds: readOption<number>(ctx.options, 'writeSeconds', DEFAULT_WRITE_SECONDS, WRITE_CHOICES),
      seed: Math.floor(ctx.rng() * 2 ** 31),
      scores: emptyScores(roster),
      pool: [],
      memeCount: 0,
      sceneCount: 0,
      scene: 0,
      memes: [],
      voters: 0,
      minAt: null,
      results: [],
      parade: [],
      gained: {},
      gallery: [],
      private: {},
    }
    return startRound(blank, ctx.now, 1)
  },

  step(state, ctx) {
    if (state.over) return state
    switch (state.phase) {
      case 'write': {
        const writers = state.roster.filter((id) => submissionOf(state, ctx, id) !== null)
        const online = onlineRoster(ctx, state.roster)
        const everyone = online.length > 0 && online.every((id) => writers.includes(id))
        if (timeUp(state, ctx) || everyone) return closeWriting(state, ctx)
        return withActed(state, writers)
      }
      case 'intro':
        return timeUp(state, ctx) ? openScene(state, ctx, 0) : state
      case 'vote': {
        const done = doneVoting(state, ctx)
        const online = eligible(state, onlineRoster(ctx, state.roster))
        const everyone = online.length > 0 && online.every((id) => done.includes(id)) && ctx.now >= (state.minAt ?? 0)
        if (timeUp(state, ctx) || everyone) return closeScene(state, ctx)
        // Alguém caiu ou voltou: o "7 de 12" da TV acompanha.
        const voters = new Set([...online, ...done]).size
        return withActed(voters === state.voters ? state : { ...state, voters }, done)
      }
      case 'result':
        if (!timeUp(state, ctx)) return state
        return state.scene + 1 < state.sceneCount ? openScene(state, ctx, state.scene + 1) : openCrown(state, ctx)
      case 'crown':
        if (!timeUp(state, ctx)) return state
        if (state.round >= state.totalRounds) return finish(state)
        return { ...state, phase: 'scores', deadline: deadlineIn(ctx.now, SCORES_SECONDS), parade: [] }
      case 'scores':
        return timeUp(state, ctx) ? startRound(state, ctx.now, state.round + 1) : state
      default:
        return state
    }
  },

  bot(state, playerId, ctx) {
    if (state.phase === 'write') {
      // De vez em quando o bot trava, como gente: a fábrica escreve por ele.
      if (ctx.rng() < 0.08) return null
      const hand = state.private?.[String(playerId)]?.imgs ?? []
      const index = ctx.rng() < 0.3 && hand.length > 1 ? 1 : 0
      const img = hand[index]
      if (img === undefined) return null
      return { _slot: MEME_SLOT, i: index, t: wholeIdea(pick(IMAGES[img].ideas, ctx.rng)) }
    }
    if (state.phase === 'vote') {
      if (!eligible(state, [playerId]).length) return null
      return {
        v: state.memes.map((meme) => (canReact(state, playerId, meme) ? pick([0, 1, 1, 2, 2] as const, ctx.rng) : null)),
      }
    }
    return null
  },
}

// ---------------------------------------------------------------------------
// O fim
// ---------------------------------------------------------------------------

export type FdmAwards = {
  ranking: RankEntry[]
  /** Quem venceu (mais de um no empate; vazio se ninguém pontuou). */
  champions: number[]
}

export function finalAwards(state: Pick<FdmState, 'scores' | 'roster'>): FdmAwards {
  const table = ranking(state.scores, state.roster)
  return { ranking: table, champions: table.filter((entry) => entry.place === 1 && entry.score > 0).map((entry) => entry.id) }
}
