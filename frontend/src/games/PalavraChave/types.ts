/** Palavra-Chave: o que o backend manda (ver backend/api/palavra_chave.py). */

/** Chaves antigas do servidor: 'vermelho' aparece na tela como Dourado. */
export type Team = 'azul' | 'vermelho'
export type Owner = Team | 'neutro' | 'assassino'
export type Phase = 'setup' | 'clue' | 'guess' | 'ended'
export type Pack = 'mistura' | 'classico' | 'virada' | 'memes'

export type Cell = { word: string; revealed: boolean; owner: Owner | null }

export type Clue = { word: string; count: number; team: Team; playerId: number | null }

export type LogEntry = {
  id: number
  type: 'clue' | 'guess' | 'pass' | 'timeout' | 'skip' | 'undo' | 'master'
  team: Team
  playerId: number | null
  word: string
  count: number
  owner: Owner | null
  index: number | null
  /** Só no 'undo': o que foi desfeito. */
  kind: string | null
}

export type Seat = { id: number; name: string; online: boolean; isHost: boolean }

export type Ask = { playerId: number; index: number; readyTs: number }

export type Options = { pack: Pack; seconds: number; doubleCheck: boolean }

/** A mesa pronta para desenhar, com padrão para tudo que faltar (partida antiga). */
export type Table = {
  phase: Phase
  board: Cell[]
  /** Só vem quando a partida acabou e o gabarito já pode aparecer. */
  fullKey: Owner[] | null
  turnTeam: Team
  clue: Clue | null
  guessesLeft: number
  remaining: Record<Team, number>
  teams: Record<Team, number[]>
  masters: Record<Team, number | null>
  volunteers: Record<Team, boolean>
  sawKey: number[]
  /** Quem está com o dedo em cada palavra: id → posição. */
  pointers: Record<number, number>
  ask: Ask | null
  options: Options
  match: number
  wins: Record<Team, number>
  winner: Team | null
  lossReason: string | null
  revealTs: number | null
  deadlineTs: number | null
  /** Relógio do servidor no instante da resposta. */
  nowTs: number | null
  log: LogEntry[]
  undo: { kind: string; word: string; team: Team } | null
  seats: Seat[]
}
