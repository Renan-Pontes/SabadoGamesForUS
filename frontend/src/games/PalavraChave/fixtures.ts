import type { Room } from '../../lib/types'

/** Salas de mentira para os testes: só o que as telas leem. */

export const WORDS = [
  'PRAIA', 'CASTELO', 'PÉ DE MOLEQUE', 'GUARDA-CHUVA', 'LEÃO', 'NAVIO', 'BANCO', 'MANGA', 'FOGUETE', 'ROLHA',
  'CAPIVARA', 'PIPOCA', 'PONTE', 'RELÓGIO', 'VIOLÃO', 'SEREIA', 'BOLETO', 'FAROFA', 'TREM', 'CHAVE',
  'PIRATA', 'NEVE', 'RADAR', 'COXINHA', 'LUA',
]

export const KEY = [
  ...Array<string>(9).fill('azul'),
  ...Array<string>(8).fill('vermelho'),
  ...Array<string>(7).fill('neutro'),
  'assassino',
]

const NAMES = ['Ana', 'Beto', 'Carla', 'Duda', 'Edu', 'Fê', 'Gabi', 'Hugo', 'Isa', 'João', 'Kaká', 'Léo', 'Malu', 'Nina', 'Otávio']

/** Ímpares no azul, pares no dourado; mestres: 1 e 2. */
export function makeRoom(state: Record<string, unknown>, people = 8): Room {
  const ids = Array.from({ length: people }, (_, i) => i + 1)
  const players = ids.map((id) => ({
    id,
    name: NAMES[id - 1],
    is_host: id === 1,
    online: true,
    state: { team: id % 2 ? 'azul' : 'vermelho', is_spymaster: id <= 2, ...(id <= 2 ? { key: KEY } : {}) },
  }))
  return {
    code: 'PRAIA',
    status: state.phase === 'ended' ? 'ended' : 'playing',
    players,
    state: {
      teams: { azul: ids.filter((id) => id % 2), vermelho: ids.filter((id) => id % 2 === 0) },
      spymasters: { azul: 1, vermelho: 2 },
      volunteers: { azul: false, vermelho: false },
      saw_key: [1, 2],
      turn_team: 'azul',
      first_team: 'azul',
      remaining: { azul: 9, vermelho: 8 },
      options: { pack: 'mistura', seconds: 60, double_check: true },
      match: 1,
      wins: { azul: 0, vermelho: 0 },
      now_ts: 1000,
      log: [],
      pointers: {},
      ...state,
    },
  } as unknown as Room
}

export function board(revealed: number[] = []) {
  return WORDS.map((word, index) => ({
    word,
    revealed: revealed.includes(index),
    owner: revealed.includes(index) ? KEY[index] : null,
  }))
}

export const CLUE_LOG = { id: 1, type: 'clue', team: 'azul', player_id: 1, word: 'VERÃO', count: 2 }
export const guess = (id: number, index: number, player = 3, team = 'azul') => ({
  id,
  type: 'guess',
  team,
  player_id: player,
  word: WORDS[index],
  owner: KEY[index],
  index,
})

const clue = { word: 'VERÃO', count: 2, team: 'azul', player_id: 1 }

export const rooms: Record<string, () => Room> = {
  arrumação: () => makeRoom({ phase: 'setup', board: [] }),
  'mestre pensando': () => makeRoom({ phase: 'clue', board: board(), deadline_ts: 1050 }),
  'time apontando': () =>
    makeRoom({
      phase: 'guess',
      board: board([0]),
      clue,
      guesses_left: 2,
      pointers: { 3: 4, 5: 4, 7: 10 },
      ask: { player_id: 3, index: 4, ready_ts: 1006 },
      log: [CLUE_LOG, guess(2, 0)],
      undo: { kind: 'guess', word: 'PRAIA', team: 'azul' },
    }),
  'quinze pessoas': () =>
    makeRoom({ phase: 'guess', board: board([0, 9]), clue, guesses_left: 25, pointers: { 3: 4, 5: 4, 7: 4, 9: 4, 11: 4 }, log: [CLUE_LOG] }, 15),
  'palavra morta, antes do gabarito': () =>
    makeRoom({
      phase: 'ended',
      board: board([0, 24]),
      winner: 'vermelho',
      loss_reason: 'assassino',
      reveal_ts: 1012,
      wins: { azul: 0, vermelho: 1 },
      log: [CLUE_LOG, guess(2, 0), guess(3, 24)],
      undo: { kind: 'guess', word: 'LUA', team: 'azul' },
    }),
  'fim com gabarito': () =>
    makeRoom({ phase: 'ended', board: board([0, 1, 24]), key: KEY, winner: 'azul', loss_reason: 'palavras', reveal_ts: 990, log: [CLUE_LOG, guess(2, 0), guess(3, 1)] }),
}
