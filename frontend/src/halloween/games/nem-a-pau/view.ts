import type { Move, Result, State } from './engine'

/** Contas das telas do Nem a Pau! (puras, com teste). */

const NUMBER = new Intl.NumberFormat('pt-BR')

export function fmt(n: number): string {
  return NUMBER.format(Math.round(n))
}

/** Passo de atalho curtinho para caber no botão: 1.000 → "1 mil", 1.000.000 → "1 mi". */
export function shortNumber(n: number): string {
  if (n >= 1_000_000) return `${fmt(n / 1_000_000)} mi`
  if (n >= 1000) return `${fmt(n / 1000)} mil`
  return fmt(n)
}

/**
 * Atalhos de soma, conforme a grandeza do ÚLTIMO PALPITE — nunca da resposta,
 * senão o teclado entregava o tamanho dela.
 */
export function quickSteps(last: number): [number, number, number] {
  const unit = 10 ** Math.max(0, String(Math.max(0, last)).length - 3)
  return [unit, unit * 10, unit * 100]
}

/** Tamanho do número gigante conforme a quantidade de letras (em unidades de 1/1920 da tela). */
export function giantSize(text: string, max = 250, room = 1000): number {
  return Math.round(Math.min(max, room / (Math.max(1, text.length) * 0.6)))
}

// ---------------------------------------------------------------------------
// A roda
// ---------------------------------------------------------------------------

export type Seat = { x: number; y: number }

/**
 * Lugares numa elipse, com a mesma distância entre vizinhos (ângulos iguais
 * amontoariam gente nas pontas). O primeiro fica no alto, no sentido horário.
 */
export function seatRing(count: number, rx: number, ry: number): Seat[] {
  if (count <= 0) return []
  const SAMPLES = 720
  const point = (i: number): Seat => {
    const angle = (i / SAMPLES) * Math.PI * 2 - Math.PI / 2
    return { x: Math.cos(angle) * rx, y: Math.sin(angle) * ry }
  }
  const lengths = [0]
  for (let i = 1; i <= SAMPLES; i += 1) {
    const a = point(i - 1)
    const b = point(i)
    lengths.push(lengths[i - 1] + Math.hypot(b.x - a.x, b.y - a.y))
  }
  const total = lengths[SAMPLES]
  // Com pouca gente, começa de lado: dois jogadores ficam frente a frente.
  const offset = count === 2 ? 0.25 : count === 4 ? 0.125 : 0
  return Array.from({ length: count }, (_, k) => {
    const target = ((k / count + offset) % 1) * total
    const found = lengths.findIndex((length) => length >= target)
    return point(Math.max(0, found))
  })
}

// ---------------------------------------------------------------------------
// A revelação: o número sobe, para, e o taco desce
// ---------------------------------------------------------------------------

/** Momentos da fase `swing`, em ms desde `swingAt`. */
export const RISE_FROM = 700
export const RISE_TO = 5200
export const STRIKE_AT = 6000
export const STRIKE_MS = 4600
export const FACT_AT = STRIKE_AT + STRIKE_MS
/** Pancadas de cada tacada, em ms desde STRIKE_AT (a última é a que vale). */
export const HITS: Record<Move | 'capacete', readonly number[]> = {
  homerun: [1012],
  sino: [1012],
  pinhata: [1012, 1656, 2300],
  volta: [2300],
  capacete: [1012],
}
export const MOVE_WORD: Record<Move | 'capacete', string> = {
  homerun: 'HOME RUN!',
  sino: 'DÉÉÉM!',
  pinhata: 'PINHATA!',
  volta: 'POR TRÁS!',
  capacete: 'CLANG!',
}

export function moveOf(result: Result): Move | 'capacete' {
  return result.saved ? 'capacete' : result.move
}

/** Quando o celular de quem leva pode vibrar (e o placar mudar) sem estragar a TV. */
export function impactAt(result: Result): number {
  const hits = HITS[moveOf(result)]
  return STRIKE_AT + hits[hits.length - 1]
}

const easeOut = (t: number) => 1 - (1 - t) ** 3
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

/**
 * O número da resposta em cada instante. Nos dois casos ele freia perto do
 * palpite: até a freada, ninguém sabe se vai parar ali ou passar direto.
 */
export function risingAnswer(result: Pick<Result, 'answer' | 'bid'>, elapsed: number): number {
  const t = Math.min(1, Math.max(0, (elapsed - RISE_FROM) / (RISE_TO - RISE_FROM)))
  const { answer, bid } = result
  if (t >= 1) return answer
  if (answer <= bid) return Math.min(answer, Math.round(answer * easeOut(t)))
  const brake = 0.68
  if (t < brake) return Math.round(bid * easeOut(t / brake))
  return Math.round(bid + (answer - bid) * easeInOut((t - brake) / (1 - brake)))
}

/** Posição (0–1) na régua: o palpite fica sempre no mesmo lugar, para a escala não entregar o fim. */
export const BID_MARK = 0.7
export function gaugeAt(value: number, bid: number): number {
  if (value <= bid) return BID_MARK * (value / Math.max(1, bid))
  return BID_MARK + (1 - BID_MARK) * (1 - bid / value)
}

export function verdictWord(result: Result): string {
  return result.exact ? 'NA MOSCA!' : result.over ? 'EXAGEROU!' : 'CABIA!'
}

// ---------------------------------------------------------------------------
// Placar: aqui, menos é mais
// ---------------------------------------------------------------------------

/** `nerve`: gritos certeiros e respostas cravadas; desempata quem tem os mesmos galos. */
export type GaloRank = { id: number; galos: number; nerve: number; place: number }

export function galoRanking(state: Pick<State, 'book' | 'roster'>): GaloRank[] {
  const rows = state.roster
    .map((id) => ({ id, galos: state.book.galos[String(id)] ?? 0, nerve: (state.book.busts[String(id)] ?? 0) + (state.book.exacts[String(id)] ?? 0) }))
    .sort((a, b) => a.galos - b.galos || b.nerve - a.nerve || state.roster.indexOf(a.id) - state.roster.indexOf(b.id))
  return rows.map((row) => ({ ...row, place: rows.findIndex((other) => other.galos === row.galos && other.nerve === row.nerve) + 1 }))
}

export function galosText(count: number): string {
  return count === 0 ? 'nenhum galo' : count === 1 ? '1 galo' : `${count} galos`
}

export type Prize = { key: string; icon: string; title: string; detail: string; ids: number[] }

function leaders(record: Record<string, number>, roster: readonly number[]): { ids: number[]; best: number } {
  const best = Math.max(0, ...roster.map((id) => record[String(id)] ?? 0))
  return { best, ids: best > 0 ? roster.filter((id) => (record[String(id)] ?? 0) === best) : [] }
}

/** Prêmios do fim (só com até três donos: prêmio de todo mundo não é prêmio). */
export function prizes(state: Pick<State, 'book' | 'roster'>): Prize[] {
  const { book, roster } = state
  const out: Prize[] = []
  const galos = leaders(book.galos, roster)
  const few = (ids: number[]) => ids.length > 0 && ids.length <= 3
  if (few(galos.ids) && galos.ids.length < roster.length) {
    out.push({ key: 'galinheiro', icon: '🐔', title: 'Dono do galinheiro', detail: galosText(galos.best), ids: galos.ids })
  }
  const busts = leaders(book.busts, roster)
  if (few(busts.ids)) {
    out.push({ key: 'faro', icon: '📣', title: 'Faro de exagero', detail: busts.best === 1 ? '1 grito certeiro' : `${busts.best} gritos certeiros`, ids: busts.ids })
  }
  const exacts = leaders(book.exacts, roster)
  if (few(exacts.ids)) {
    out.push({ key: 'mosca', icon: '🎯', title: 'Na mosca', detail: exacts.best === 1 ? '1 resposta cravada' : `${exacts.best} respostas cravadas`, ids: exacts.ids })
  }
  return out
}
