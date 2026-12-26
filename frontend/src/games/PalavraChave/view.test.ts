import { describe, expect, it } from 'vitest'
import type { Room } from '../../lib/types'
import { CLUE_LOG, KEY, WORDS, board, guess, makeRoom, rooms } from './fixtures'
import { agentsOf, clueHistory, clueProblem, countLabel, fingersOn, funnyStats, guessesLabel, handedWin, membersOf, momentOf, nailedClue, nextDue, readKey, readTable, roleOf, undoLabel, wordSize } from './view'

const log = (...entries: object[]) => readTable(makeRoom({ phase: 'guess', board: board(), log: entries }))

describe('mentalista: a dica inteira acertada', () => {
  const clue = (count: number) => ({ ...CLUE_LOG, count })
  const mine = WORDS.map((_, index) => index).filter((index) => KEY[index] === CLUE_LOG.team)
  const other = KEY.findIndex((owner) => owner !== CLUE_LOG.team)
  const nailed = (...entries: object[]) => nailedClue(log(...entries))

  it('só na carta que fecha a dica', () => {
    expect(nailed(clue(2), guess(2, mine[0]))).toBe(false)
    const table = log(clue(2), guess(2, mine[0]), guess(3, mine[1]))
    expect(nailedClue(table)).toBe(true)
    expect(momentOf(table, table.log[2])?.title).toBe('Mentalista!')
    // O palpite extra não repete a festa.
    expect(nailed(clue(2), guess(2, mine[0]), guess(3, mine[1]), guess(4, mine[2]))).toBe(false)
  })

  it('erro no meio, dica de uma palavra e vez passada não contam', () => {
    expect(nailed(clue(2), guess(2, mine[0]), guess(3, other))).toBe(false)
    expect(nailed(clue(1), guess(2, mine[0]))).toBe(false)
    expect(nailed(clue(0), guess(2, mine[0]))).toBe(false)
    expect(nailed(clue(2), guess(2, mine[0]), guess(3, mine[1]), { id: 9, type: 'pass', team: CLUE_LOG.team })).toBe(false)
    expect(nailed()).toBe(false)
  })
})

describe('vitória entregue', () => {
  const ended = (winner: string, ...entries: object[]) => handedWin(readTable(makeRoom({ phase: 'ended', board: board(), winner, log: entries })))

  it('só quando a última carta foi virada por quem perdeu', () => {
    expect(ended('vermelho', CLUE_LOG, guess(2, 0, 3, 'azul'))).toBe(true)
    expect(ended('azul', CLUE_LOG, guess(2, 0, 3, 'azul'))).toBe(false)
    expect(ended('azul')).toBe(false)
    expect(handedWin(log(CLUE_LOG, guess(2, 0)))).toBe(false)
  })
})

describe('leitura do estado', () => {
  it('sala vazia, nula ou do formato antigo não quebra', () => {
    expect(readTable(null).phase).toBe('setup')
    expect(readTable({ state: {}, players: [] } as unknown as Room).board).toEqual([])
    const old = makeRoom({ phase: 'guess', board: board(), teams: undefined, spymasters: undefined, options: undefined, clue: { word: 'SOL', count: 1 } })
    const table = readTable(old)
    expect(table.teams.azul).toEqual([1, 3, 5, 7])
    expect(table.clue?.word).toBe('SOL')
    expect(table.options.seconds).toBe(0)
  })

  it('papéis: mestre, agente, quem já viu o gabarito e quem chegou tarde', () => {
    const table = readTable(makeRoom({ phase: 'guess', board: board(), saw_key: [1, 2, 5] }))
    expect(roleOf(table, 1)).toBe('master')
    expect(roleOf(table, 3)).toBe('agent')
    expect(roleOf(table, 5)).toBe('watcher')
    expect(roleOf(table, 99)).toBe('none')
    expect(membersOf(table, 'azul')[0].id).toBe(1)
    expect(agentsOf(table, 'azul').map((seat) => seat.id)).toEqual([3, 7])
  })

  it('dedos por carta e gabarito só quando vem', () => {
    const table = readTable(rooms['time apontando']())
    expect(fingersOn(table, 4).map((seat) => seat.name)).toEqual(['Carla', 'Edu'])
    expect(table.fullKey).toBeNull()
    expect(readKey(undefined)).toBeNull()
    expect(readKey(KEY)).toHaveLength(25)
  })
})

describe('dica', () => {
  const cells = readTable(makeRoom({ phase: 'clue', board: board([4]) })).board
  it.each(['', 'DUAS PALAVRAS', 'praia', 'PRÁIA', 'praias', 'GUARDA', 'CHUVA', 'MOLEQUE', '123', 'oi!'])('recusa "%s"', (word) => {
    expect(clueProblem(cells, word)).toBeTruthy()
  })
  it.each(['VERÃO', 'pôr-do-sol', 'leãozinho', 'sol'])('aceita "%s"', (word) => {
    expect(clueProblem(cells, word)).toBeNull()
  })
  it('rótulos de número e palpites', () => {
    expect(countLabel(0)).toBe('∞')
    expect(guessesLabel(25)).toBe('palpites à vontade')
    expect(guessesLabel(1)).toBe('último palpite')
  })
})

describe('contas da tela', () => {
  it('a letra encolhe para palavras longas e nunca estoura a carta', () => {
    for (const word of WORDS) {
      const longest = Math.max(...word.split(/[\s-]/).map((part) => part.length))
      expect(wordSize(word) * longest * 0.42).toBeLessThanOrEqual(90)
    }
    expect(wordSize('GOD OF WAR')).toBe(wordSize('GAME OVER'))
    expect(wordSize('LUA')).toBeGreaterThan(wordSize('CONSTELAÇÃO'))
  })

  it('o próximo prazo é o primeiro a vencer', () => {
    expect(nextDue(readTable(rooms['time apontando']()))).toBe(1006)
    expect(nextDue(readTable(rooms['mestre pensando']()))).toBe(1051.5)
    expect(nextDue(readTable(rooms['fim com gabarito']()))).toBeNull()
  })

  it('histórico agrupa as cartas por dica', () => {
    const table = log(CLUE_LOG, guess(2, 0), guess(3, 9), { ...CLUE_LOG, id: 4, team: 'vermelho', word: 'MAR' })
    expect(clueHistory(table.log).map((clue) => clue.hits)).toEqual([['azul', 'vermelho'], []])
  })

  it('estatísticas: gênio, dedo de ouro e o azarado da palavra morta', () => {
    const table = log(CLUE_LOG, guess(2, 0), guess(3, 1), guess(4, 9, 5), guess(5, 20, 5), guess(6, 24, 7))
    const stats = Object.fromEntries(funnyStats(table).map((stat) => [stat.label, stat]))
    expect(stats['Dica de gênio'].playerId).toBe(1)
    expect(stats['Dedo de ouro'].playerId).toBe(3)
    expect(stats['Dedo mais azarado']).toMatchObject({ playerId: 7, value: 'achou a palavra morta' })
    expect(funnyStats(log())).toEqual([])
  })

  it('momentos: cada carta tem a sua reação', () => {
    const kinds = [0, 9, 20, 24].map((index) => {
      const table = log(guess(1, index))
      return momentOf(table, table.log[0])?.kind
    })
    expect(kinds).toEqual(['hit', 'rival', 'neutral', 'dead'])
    expect(momentOf(log(), undefined)).toBeNull()
    expect(undoLabel({ kind: 'guess', word: 'LUA', team: 'azul' })).toBe('Desvirar LUA')
  })
})
