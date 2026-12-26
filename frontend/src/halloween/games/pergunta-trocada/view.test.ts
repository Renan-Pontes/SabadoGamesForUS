import { describe, expect, it } from 'vitest'
import { makePlayers } from '../../engine/testkit'
import type { PtResult } from './engine'
import {
  REVEAL_TIMING,
  answerText,
  clock,
  holdsScares,
  kindHint,
  myOutcome,
  revealCopy,
  revealMeme,
  TALK_TEASERS,
  TEASER_MS,
  tableColumns,
  talkTeaser,
  trackFor,
} from './view'

const players = makePlayers(6)

function result(extra: Partial<PtResult> = {}): PtResult {
  return {
    impostor: 3,
    oddQuestion: 'Quantos copos de água você bebe por dia?',
    realQuestion: 'Quantas uvas você come na virada do ano?',
    votes: { 1: 3, 2: 3, 4: 1 },
    tally: [],
    top: [3],
    accused: 3,
    caught: true,
    sharp: [1, 2],
    gains: { 1: 2, 2: 2, 4: 1 },
    ...extra,
  }
}

const caught = result()
const innocent = result({ accused: 1, top: [1], caught: false, sharp: [], gains: { 3: 3 } })
const tie = result({ accused: null, top: [1, 3], caught: false, sharp: [2], gains: { 3: 3 } })
const silent = result({ accused: null, top: [], caught: false, sharp: [], votes: {}, gains: { 3: 3 } })
const nobody = result({ impostor: null, oddQuestion: null, accused: 2, top: [2], caught: false, sharp: [], gains: { 2: 2 } })

describe('textos das telas', () => {
  it('todo desfecho tem manchete, legenda, som e placa', () => {
    for (const r of [caught, innocent, tie, silent, nobody]) {
      const copy = revealCopy(r, players)
      expect(copy.title.length).toBeGreaterThan(5)
      expect(copy.subtitle.length).toBeGreaterThan(5)
      expect(copy.headline.length).toBeGreaterThan(3)
    }
    // Nomes: makePlayers → 1 Vlad, 2 Mortícia, 3 Gasparzinho.
    expect(revealCopy(caught, players).title).toBe('PEGARAM GASPARZINHO!')
    expect(revealCopy(innocent, players).title).toBe('VLAD ERA INOCENTE!')
    expect(revealCopy(innocent, players).subtitle).toContain('Gasparzinho')
    expect(revealCopy(tie, players).subtitle).toContain('empate')
    expect(revealCopy(silent, players).subtitle).toContain('Ninguém votou')
    expect(revealCopy(nobody, players).title).toBe('NÃO TINHA IMPOSTOR!')
    expect(revealCopy(nobody, players).subtitle).toContain('Mortícia')
  })

  it('desfecho do ponto de vista de cada um', () => {
    expect(myOutcome(caught, 1)).toMatchObject({ title: 'Você votou certo!', good: true })
    expect(myOutcome(caught, 4)).toMatchObject({ title: 'A mesa pegou o impostor!', good: true })
    expect(myOutcome(caught, 3)).toMatchObject({ title: 'Pegaram você…', good: false })
    expect(myOutcome(innocent, 3)).toMatchObject({ title: 'Você escapou!', good: true })
    expect(myOutcome(innocent, 1)).toMatchObject({ good: false })
    expect(myOutcome(nobody, 2)).toMatchObject({ title: 'Inocente injustiçado!', good: true })
    expect(myOutcome(nobody, 1)).toMatchObject({ good: null })
  })

  it('visita depois da manchete só quando a mesa passou vergonha', () => {
    expect(revealMeme(innocent)).toBe('cameo')
    expect(revealMeme(nobody)).toBe('cameo')
    expect(revealMeme(caught)).toBeNull()
    expect(revealMeme(tie)).toBeNull()
  })

  it('provocações da conversa: trocam com o tempo e nunca saem da lista', () => {
    expect(talkTeaser(1, 0)).not.toBe(talkTeaser(1, TEASER_MS))
    expect(talkTeaser(1, 100)).toBe(talkTeaser(1, TEASER_MS - 1))
    for (let round = 1; round <= 7; round += 1) for (let t = -1; t < 12; t += 1) expect(TALK_TEASERS).toContain(talkTeaser(round, t * TEASER_MS))
  })

  it('trilha e efeitos por fase', () => {
    expect(trackFor('question', false)).toBe('virada')
    expect(trackFor('vote', false)).toBe('contagem')
    expect(trackFor('vote', true)).toBe('festa')
    expect(holdsScares('question', false)).toBe(false)
    expect(holdsScares('talk', false)).toBe(false)
    expect(holdsScares('vote', false)).toBe(true)
    expect(holdsScares('result', false)).toBe(true)
  })

  it('miudezas: relógio, dica do tipo, resposta e colunas da mesa', () => {
    expect(clock(61_000)).toBe('1:01')
    expect(clock(null)).toBe('–:––')
    expect(kindHint('numero')).toMatchObject({ inputMode: 'numeric', icon: '🔢' })
    expect(kindHint('nome').inputMode).toBe('text')
    expect(answerText({ 1: 'farofa' }, 1)).toBe('farofa')
    expect(answerText({ 1: 'farofa' }, 2)).toBeNull()
    expect(tableColumns(3)).toBe(2)
    expect(tableColumns(8)).toBe(3)
    expect(tableColumns(15)).toBe(5)
    expect(REVEAL_TIMING.zoomEnd).toBeLessThan(REVEAL_TIMING.drumEnd)
    expect(REVEAL_TIMING.drumEnd).toBeLessThan(REVEAL_TIMING.bigEnd)
  })
})
