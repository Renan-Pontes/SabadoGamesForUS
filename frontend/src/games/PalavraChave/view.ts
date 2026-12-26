import type { Player, Room } from '../../lib/types'
import { playerLabel } from '../utils'
import type { LogEntry, Options, Owner, Phase, Seat, Table, Team } from './types'

/**
 * Contas do Palavra-Chave, sem React. As regras valem no servidor; aqui fica
 * só o que a tela precisa para mostrar (e avisar o mestre antes de enviar).
 */

export const TEAMS: readonly Team[] = ['azul', 'vermelho']
/** "Sem limite": o servidor manda 25 palpites quando o número é zero. */
export const FREE_GUESSES = 25
/** Mesma folga do servidor antes de passar a vez. */
export const GRACE_S = 1.5

type Raw = Record<string, unknown>

const num = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null)
const str = (value: unknown): string => (typeof value === 'string' ? value : '')
const rec = (value: unknown): Raw => (value && typeof value === 'object' && !Array.isArray(value) ? (value as Raw) : {})
const ids = (value: unknown): number[] =>
  Array.isArray(value) ? value.filter((item): item is number => typeof item === 'number') : []
const asTeam = (value: unknown): Team | null => (value === 'azul' || value === 'vermelho' ? value : null)
const asOwner = (value: unknown): Owner | null =>
  asTeam(value) ?? (value === 'neutro' || value === 'assassino' ? value : null)

export function otherTeam(team: Team): Team {
  return team === 'azul' ? 'vermelho' : 'azul'
}

export function readKey(value: unknown): Owner[] | null {
  if (!Array.isArray(value) || !value.length) return null
  return value.map((item) => asOwner(item) ?? 'neutro')
}

function readLog(value: unknown): LogEntry[] {
  if (!Array.isArray(value)) return []
  return value.map((item, position) => {
    const entry = rec(item)
    return {
      id: num(entry.id) ?? position + 1,
      type: str(entry.type) as LogEntry['type'],
      team: asTeam(entry.team) ?? 'azul',
      playerId: num(entry.player_id),
      word: str(entry.word),
      count: num(entry.count) ?? 0,
      owner: asOwner(entry.owner),
      index: num(entry.index),
      kind: str(entry.kind) || null,
    }
  })
}

/** Estado cru da sala → mesa pronta para desenhar. Nunca quebra: o que faltar ganha padrão. */
export function readTable(room: Pick<Room, 'state' | 'players'> | null): Table {
  const state = rec(room?.state)
  const players: Player[] = room?.players ?? []
  const seats: Seat[] = players.map((player) => ({
    id: player.id,
    name: playerLabel(player),
    online: player.online !== false,
    isHost: player.is_host,
  }))
  const perTeam = <T,>(source: unknown, read: (value: unknown) => T): Record<Team, T> => ({
    azul: read(rec(source).azul),
    vermelho: read(rec(source).vermelho),
  })
  const known = new Set(seats.map((seat) => seat.id))
  const teams: Record<Team, number[]> = state.teams
    ? perTeam(state.teams, (value) => ids(value).filter((id) => known.has(id)))
    : {
        // Partida do formato antigo: o time mora no estado de cada um.
        azul: players.filter((p) => p.state?.team === 'azul').map((p) => p.id),
        vermelho: players.filter((p) => p.state?.team === 'vermelho').map((p) => p.id),
      }
  const phase = str(state.phase)
  const clue = rec(state.clue)
  const ask = rec(state.ask)
  const options = rec(state.options)
  const undo = rec(state.undo)
  const pointers: Record<number, number> = {}
  for (const [id, index] of Object.entries(rec(state.pointers))) {
    if (typeof index === 'number') pointers[Number(id)] = index
  }
  return {
    phase: (['setup', 'clue', 'guess', 'ended'].includes(phase) ? phase : 'setup') as Phase,
    board: Array.isArray(state.board)
      ? state.board.map((item) => {
          const cell = rec(item)
          return { word: str(cell.word), revealed: Boolean(cell.revealed), owner: asOwner(cell.owner) }
        })
      : [],
    fullKey: readKey(state.key),
    turnTeam: asTeam(state.turn_team) ?? 'azul',
    clue: str(clue.word)
      ? {
          word: str(clue.word),
          count: num(clue.count) ?? 0,
          team: asTeam(clue.team) ?? 'azul',
          playerId: num(clue.player_id),
        }
      : null,
    guessesLeft: num(state.guesses_left) ?? 0,
    remaining: perTeam(state.remaining, (value) => num(value) ?? 0),
    teams,
    masters: perTeam(state.spymasters, num),
    volunteers: perTeam(state.volunteers, Boolean),
    sawKey: ids(state.saw_key),
    pointers,
    ask:
      num(ask.player_id) !== null && num(ask.index) !== null
        ? { playerId: num(ask.player_id)!, index: num(ask.index)!, readyTs: num(ask.ready_ts) ?? 0 }
        : null,
    options: {
      pack: (str(options.pack) || 'mistura') as Options['pack'],
      seconds: num(options.seconds) ?? 0,
      doubleCheck: options.double_check !== false,
    },
    match: num(state.match) ?? 0,
    wins: perTeam(state.wins, (value) => num(value) ?? 0),
    winner: asTeam(state.winner),
    lossReason: str(state.loss_reason) || null,
    revealTs: num(state.reveal_ts),
    deadlineTs: num(state.deadline_ts),
    nowTs: num(state.now_ts),
    log: readLog(state.log),
    undo: str(undo.kind)
      ? { kind: str(undo.kind), word: str(undo.word), team: asTeam(undo.team) ?? 'azul' }
      : null,
    seats,
  }
}

// ---------------------------------------------------------------------------
// Pessoas
// ---------------------------------------------------------------------------

export function nameOf(table: Table, id: number | null | undefined): string {
  return table.seats.find((seat) => seat.id === id)?.name ?? 'Alguém'
}

export function teamOf(table: Table, id: number | null | undefined): Team | null {
  if (!id) return null
  return TEAMS.find((team) => table.teams[team].includes(id)) ?? null
}

/** Mestre primeiro, depois os agentes. */
export function membersOf(table: Table, team: Team): Seat[] {
  const master = table.masters[team]
  return table.seats
    .filter((seat) => table.teams[team].includes(seat.id))
    .sort((a, b) => Number(b.id === master) - Number(a.id === master))
}

/** Quem ainda pode adivinhar: fora o mestre e quem já viu o gabarito. */
export function agentsOf(table: Table, team: Team): Seat[] {
  return membersOf(table, team).filter(
    (seat) => seat.id !== table.masters[team] && !table.sawKey.includes(seat.id),
  )
}

export type Role = 'none' | 'master' | 'agent' | 'watcher'

export function roleOf(table: Table, id: number | null | undefined): Role {
  const team = teamOf(table, id)
  if (!team || !id) return 'none'
  if (table.masters[team] === id) return 'master'
  return table.sawKey.includes(id) ? 'watcher' : 'agent'
}

/** Dedos por carta. */
export function fingersOn(table: Table, index: number): Seat[] {
  return table.seats.filter((seat) => table.pointers[seat.id] === index)
}

// ---------------------------------------------------------------------------
// Dica
// ---------------------------------------------------------------------------

/** Só letras e números, sem acento: a mesma conta do servidor. */
export function normalizeWord(word: string): string {
  return word
    .toUpperCase()
    .normalize('NFD')
    .replace(/[^A-Z0-9]/g, '')
}

function pieces(word: string): string[] {
  const parts = word
    .split(/[\s-]+/)
    .map(normalizeWord)
    .filter((piece) => piece.length >= 3)
  return [normalizeWord(word), ...parts]
}

function overlaps(one: string, other: string): boolean {
  return pieces(one).some((a) => pieces(other).some((b) => a.includes(b) || b.includes(a)))
}

/** Aviso na hora, enquanto o mestre digita. null = pode mandar (o servidor confere de novo). */
export function clueProblem(board: Table['board'], word: string): string | null {
  const clue = word.trim().normalize('NFC')
  if (!clue) return 'Escreva uma dica.'
  if (/\s/.test(clue)) return 'A dica é uma palavra só, sem espaço.'
  if (!/^[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*$/u.test(clue)) return 'Use só letras na dica.'
  const plain = normalizeWord(clue)
  if (plain.length < 2 || !/[A-Z]/.test(plain)) return 'Escreva uma palavra de verdade.'
  if (board.some((cell) => normalizeWord(cell.word) === plain)) {
    return `${clue.toUpperCase()} está no quadro. Escolha outra.`
  }
  const close = board.find((cell) => !cell.revealed && overlaps(clue, cell.word))
  return close ? `${clue.toUpperCase()} é parecida demais com ${close.word}, que está no quadro.` : null
}

export function countLabel(count: number): string {
  return count === 0 ? '∞' : String(count)
}

export function guessesLabel(left: number): string {
  if (left > 9) return 'palpites à vontade'
  return left === 1 ? 'último palpite' : `até ${left} palpites`
}

// ---------------------------------------------------------------------------
// Carta: tamanho da letra
// ---------------------------------------------------------------------------

/**
 * Tamanho da letra (em % da largura da carta) para a palavra caber inteira.
 * A carta tem no máximo duas linhas: "GOD OF WAR" vira "GOD OF / WAR", na
 * quebra que deixa a linha mais comprida menor.
 */
export function wordSize(word: string, max = 27): number {
  const parts = word.replace(/-/g, '- ').split(/\s+/).filter(Boolean)
  const splits = parts.map((_, cut) =>
    Math.max(parts.slice(0, cut).join(' ').length, parts.slice(cut).join(' ').length),
  )
  const longest = Math.max(1, Math.min(...splits))
  // Duas linhas também precisam caber na altura.
  const cap = max * (parts.length > 1 ? 0.86 : 1)
  // Bebas Neue: cada letra ocupa ~0,42 da altura; sobra uma margem dos lados.
  return Math.min(Math.round(cap * 10) / 10, Math.round((88 / (longest * 0.42)) * 10) / 10)
}

// ---------------------------------------------------------------------------
// Relógio
// ---------------------------------------------------------------------------

/** Próximo instante (relógio do servidor) em que alguém precisa chamar o tick. */
export function nextDue(table: Table): number | null {
  if (table.phase !== 'clue' && table.phase !== 'guess') return null
  const dues = [
    table.ask ? table.ask.readyTs : null,
    table.deadlineTs !== null ? table.deadlineTs + GRACE_S : null,
  ].filter((due): due is number => due !== null)
  return dues.length ? Math.min(...dues) : null
}

// ---------------------------------------------------------------------------
// Histórico e estatísticas
// ---------------------------------------------------------------------------

export type ClueRecord = {
  id: number
  team: Team
  word: string
  count: number
  playerId: number | null
  /** O dono de cada carta virada com esta dica, na ordem. */
  hits: Owner[]
}

export function clueHistory(log: LogEntry[]): ClueRecord[] {
  const out: ClueRecord[] = []
  for (const entry of log) {
    if (entry.type === 'clue') {
      out.push({ id: entry.id, team: entry.team, word: entry.word, count: entry.count, playerId: entry.playerId, hits: [] })
    } else if (entry.type === 'guess' && entry.owner && out.length) {
      out[out.length - 1].hits.push(entry.owner)
    }
  }
  return out
}

export type Stat = { icon: string; label: string; value: string; playerId: number | null }

/** As estatísticas bobas do fim. Só entra o que de fato aconteceu. */
export function funnyStats(table: Table): Stat[] {
  const out: Stat[] = []
  const clues = clueHistory(table.log)
  const good = (clue: ClueRecord) => clue.hits.filter((owner) => owner === clue.team).length

  const best = [...clues].sort((a, b) => good(b) - good(a))[0]
  if (best && good(best) >= 2) {
    out.push({ icon: '🎯', label: 'Dica de gênio', value: `${best.word}: ${good(best)} acertos`, playerId: best.playerId })
  }
  const bold = clues.filter((clue) => clue.count >= 2 && clue.id !== (out[0] ? best.id : -1)).sort((a, b) => b.count - a.count)[0]
  if (bold) {
    const got = good(bold)
    out.push({
      icon: '🎢',
      label: 'Dica mais ousada',
      value: `${bold.word} para ${bold.count}${got ? `, vieram ${got}` : ', não veio nenhuma'}`,
      playerId: bold.playerId,
    })
  }

  const wrong = new Map<number, number>()
  const right = new Map<number, number>()
  for (const entry of table.log) {
    if (entry.type !== 'guess' || entry.playerId === null) continue
    // A palavra morta pesa mais que qualquer tropeço.
    const map = entry.owner === entry.team ? right : wrong
    map.set(entry.playerId, (map.get(entry.playerId) ?? 0) + (entry.owner === 'assassino' ? 100 : 1))
  }
  const top = (map: Map<number, number>) => [...map].sort((a, b) => b[1] - a[1])[0]
  const golden = top(right)
  if (golden) {
    out.push({
      icon: '👆',
      label: 'Dedo de ouro',
      value: `${golden[1]} ${golden[1] === 1 ? 'carta certa' : 'cartas certas'}`,
      playerId: golden[0],
    })
  }
  const unlucky = top(wrong)
  if (unlucky) {
    const slips = unlucky[1] % 100
    out.push({
      icon: '🫠',
      label: 'Dedo mais azarado',
      value: unlucky[1] >= 100 ? 'achou a palavra morta' : `${slips} ${slips === 1 ? 'tropeço' : 'tropeços'}`,
      playerId: unlucky[0],
    })
  }
  return out
}

// ---------------------------------------------------------------------------
// O que acabou de acontecer
// ---------------------------------------------------------------------------

export type Moment = {
  id: number
  kind: 'clue' | 'hit' | 'rival' | 'neutral' | 'dead' | 'pass' | 'timeout' | 'skip' | 'undo' | 'master'
  team: Team
  title: string
  detail: string
  index: number | null
}

/** A última carta fechou a dica: acertaram todas as palavras dela (dica de duas ou mais), sem errar nenhuma. */
export function nailedClue(table: Table): boolean {
  const from = table.log.map((entry) => entry.type).lastIndexOf('clue')
  const clue = table.log[from]
  if (!clue || clue.count < 2 || table.log[table.log.length - 1].type !== 'guess') return false
  const guesses = table.log.slice(from + 1).filter((entry) => entry.type === 'guess')
  return guesses.length === clue.count && guesses.every((entry) => entry.owner === clue.team)
}

/** Quem perdeu entregou: virou a palavra morta ou a última palavra do rival. */
export function handedWin(table: Table): boolean {
  const last = table.log[table.log.length - 1]
  return table.winner !== null && last?.type === 'guess' && last.team !== table.winner
}

/** A frase grande da TV para a última linha do histórico. */
export function momentOf(table: Table, entry: LogEntry | undefined): Moment | null {
  if (!entry) return null
  const base = { id: entry.id, team: entry.team, index: entry.index }
  const nailed = entry === table.log[table.log.length - 1] && nailedClue(table)
  const who = nameOf(table, entry.playerId)
  const pick = (options: string[]) => options[entry.id % options.length]
  switch (entry.type) {
    case 'clue':
      return { ...base, kind: 'clue', title: `${entry.word} · ${countLabel(entry.count)}`, detail: `dica de ${who}` }
    case 'guess': {
      const detail = `${entry.word} · dedo de ${who}`
      if (entry.owner === 'assassino') return { ...base, kind: 'dead', title: 'Palavra morta!', detail }
      if (entry.owner === entry.team) {
        return { ...base, kind: 'hit', title: nailed ? 'Mentalista!' : pick(['É essa!', 'Acertou!', 'Boa demais!', 'Aí sim!']), detail }
      }
      if (entry.owner === 'neutro') {
        return { ...base, kind: 'neutral', title: pick(['Nada a ver…', 'Era de ninguém.', 'Passou longe.']), detail }
      }
      return { ...base, kind: 'rival', title: pick(['Presente pro rival!', 'Uuuh! Era do rival.', 'O rival agradece.']), detail }
    }
    case 'pass':
      return { ...base, kind: 'pass', title: 'Pararam por aqui', detail: 'jogada de quem tem juízo' }
    case 'timeout':
      return { ...base, kind: 'timeout', title: 'Acabou o tempo!', detail: 'passou a vez' }
    case 'skip':
      return { ...base, kind: 'skip', title: 'Vez pulada', detail: 'ordens do host' }
    case 'undo':
      return { ...base, kind: 'undo', title: 'Corrigido!', detail: entry.word ? `${entry.word} voltou atrás` : 'a jogada voltou atrás' }
    case 'master':
      return { ...base, kind: 'master', title: 'Mestre novo!', detail: `${who} assume o gabarito` }
    default:
      return null
  }
}

/** "Corrigir": o que exatamente vai voltar. */
export function undoLabel(undo: NonNullable<Table['undo']>): string {
  switch (undo.kind) {
    case 'guess':
      return `Desvirar ${undo.word}`
    case 'clue':
      return `Cancelar a dica ${undo.word}`
    default:
      return 'Devolver a vez'
  }
}
