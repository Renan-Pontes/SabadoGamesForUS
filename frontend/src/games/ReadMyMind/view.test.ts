import { describe, expect, it } from 'vitest'
import { getGameMeta } from '../../lib/gameCatalog'
import { spokenLineProblems } from '../../lib/spokenLines'
import { makePlayers, makeState } from './fixtures'
import {
  cardsLeft,
  windowsLit,
  eventsBetween,
  mistakeIndexes,
  mistakeLine,
  mistakeOf,
  snapOf,
  sortedHand,
  speechFor,
  speechForEvents,
} from './view'
import { VOICE_LINES, finalLine, levelDoneLine, mistakeSpoken, newLevelLine } from './voice'

const card = (value: number, playerId = '1') => ({ value, playerId })

describe('Mente da Virada: leitura do estado', () => {
  it('mão em ordem crescente, sem mexer na original', () => {
    const hand = [70, 3, 41]
    expect(sortedHand(hand)).toEqual([3, 41, 70])
    expect(hand).toEqual([70, 3, 41])
  })

  it('conta só as cartas de quem segue no jogo', () => {
    const players = makePlayers([[1, 2], [3], [4, 5, 6]])
    players[2].isEliminated = true
    expect(cardsLeft(makeState({ players }))).toBe(3)
  })

  it('marca na pilha as cartas jogadas cedo demais', () => {
    expect([...mistakeIndexes([card(5), card(40), card(22), card(40), card(60)])]).toEqual([1])
    expect(mistakeIndexes([card(1), card(2), card(3)]).size).toBe(0)
  })

  it('revela as cartas menores escondidas no erro, da menor para a maior', () => {
    const state = makeState({
      players: makePlayers([[30, 81], [66], [22, 95]]),
      playedCards: [card(5), card(40, '2')],
      lastCutterPlayer: '2',
      lastCutPlayer: '3',
    })
    const m = mistakeOf(state)
    expect(m).not.toBeNull()
    expect(m?.card).toBe(40)
    expect(m?.cutterName).toBe('Beto')
    expect(m?.hidden.map((h) => [h.name, h.value])).toEqual([
      ['Caio', 22],
      ['Ana', 30],
    ])
    expect(mistakeLine(m!)).toMatch(/22|Caio/)
    expect(mistakeOf(makeState({ playedCards: [card(5)] }))).toBeNull()
  })

  it('frase própria quando a menor estava na mão de quem errou', () => {
    const state = makeState({
      players: makePlayers([[10], [50]]),
      playedCards: [card(60, '1')],
      lastCutterPlayer: '1',
    })
    expect(mistakeLine(mistakeOf(state)!)).toContain('própria mão')
  })

  it('janelas da orla: níveis vencidos', () => {
    expect(windowsLit(makeState({ phase: 'waiting' }))).toBe(0)
    expect(windowsLit(makeState({ round: 4 }))).toBe(3)
    expect(windowsLit(makeState({ phase: 'roundBreak', round: 4 }))).toBe(4)
    expect(windowsLit(makeState({ phase: 'gameOver', round: 10, winner: 'team' }))).toBe(10)
  })
})

describe('Mente da Virada: momentos da mesa (sons da TV)', () => {
  const base = makeState({ round: 2, players: makePlayers([[10, 50], [30, 70]]) })

  it('carta nova na mesa', () => {
    const after = { ...base, playedCards: [card(10)] }
    expect(eventsBetween(snapOf(base), snapOf(after))).toEqual(['card'])
  })

  it('erro quebra taça: só o "cut" (sem timeout duplicado)', () => {
    const after = { ...base, lives: 2, playedCards: [card(50, '1')], lastCutterPlayer: '1', lastCutPlayer: '2' }
    expect(eventsBetween(snapOf(base), snapOf(after))).toEqual(['cut'])
  })

  it('erro que acaba o jogo', () => {
    const after = { ...base, phase: 'gameOver' as const, lives: 0, playedCards: [card(50, '1')], lastCutterPlayer: '1' }
    expect(eventsBetween(snapOf(base), snapOf(after))).toEqual(['cut', 'lose'])
  })

  it('demora quebra taça', () => {
    expect(eventsBetween(snapOf(base), snapOf({ ...base, lives: 2 }))).toEqual(['timeout'])
  })

  it('nível vencido, nível novo, vitória e recomeço', () => {
    const done = { ...base, phase: 'roundBreak' as const, playedCards: [] }
    expect(eventsBetween(snapOf(base), snapOf(done))).toEqual(['levelDone'])
    const next = { ...base, round: 3 }
    expect(eventsBetween(snapOf(done), snapOf(next))).toEqual(['newLevel'])
    const won = { ...base, phase: 'gameOver' as const, winner: 'team' }
    expect(eventsBetween(snapOf(done), snapOf(won))).toEqual(['win'])
    const restart = makeState({ round: 1 })
    expect(eventsBetween(snapOf(won), snapOf(restart))).toEqual(['start'])
    expect(eventsBetween(snapOf(makeState({ phase: 'waiting' })), snapOf(restart))).toEqual(['start'])
  })

  it('nada muda, nada toca', () => {
    expect(eventsBetween(snapOf(base), snapOf({ ...base }))).toEqual([])
  })
})

describe('Mente da Virada: falas da TV', () => {
  const base = makeState({ round: 2, players: makePlayers([[10, 50], [30, 70]]) })
  const snap = (state: ReturnType<typeof makeState>) => ({ ...snapOf(state), maxRounds: 10 })

  it('a carta jogada não é lida em voz alta', () => {
    const after = snap({ ...base, playedCards: [card(10)] })
    expect(speechFor('card', after)).toBeNull()
    expect(speechForEvents(['card'], after)).toBeNull()
  })

  it('erro fala curto, sem nome nem número; o que acaba o jogo fala só o fim', () => {
    const cut = snap({ ...base, lives: 2, playedCards: [card(50, '1')], lastCutterPlayer: '1', lastCutPlayer: '2' })
    expect(speechFor('cut', cut)?.text).toBe('Ops! A carta menor estava na própria mão.')
    const other = makeState({ players: makePlayers([[60], [20]]), playedCards: [card(50, '1')], lastCutterPlayer: '1' })
    expect(mistakeSpoken(mistakeOf(other)!)).not.toMatch(/Ana|Beto|\d/)
    const lost = snap({ ...base, phase: 'gameOver', lives: 0, playedCards: [card(50, '1')], lastCutterPlayer: '1' })
    expect(speechForEvents(['cut', 'lose'], lost)?.text).toBe('Acabaram as taças. Fim de jogo!')
  })

  it('toda fala possível está na lista gravada e passa nas regras da voz', () => {
    const lines = [
      ...Array.from({ length: 10 }, (_, index) => [newLevelLine(index + 1), levelDoneLine(index + 1, 10)]).flat(),
      ...([null, 'team', '2'] as const).flatMap((winner) => (['coop', 'versus'] as const).map((mode) => finalLine({ winner, mode }))),
      ...Array.from({ length: 100 }, (_, index) => mistakeSpoken({ cutterId: '1', card: index + 1, hidden: [] })),
    ]
    for (const mode of ['coop', 'versus'] as const) lines.push(speechFor('timeout', { ...snap(base), mode })!.text)
    for (const line of lines) expect(VOICE_LINES).toContain(line)
    for (const line of [...VOICE_LINES, ...getGameMeta('read-my-mind').howTo]) expect(spokenLineProblems(line), line).toEqual([])
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    expect(VOICE_LINES.length).toBeLessThanOrEqual(40)
  })
})
