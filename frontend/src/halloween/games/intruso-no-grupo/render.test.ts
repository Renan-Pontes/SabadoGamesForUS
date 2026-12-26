import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { renderAllPhases } from '../../engine/renderSmoke'
import { makePlayers } from '../../engine/testkit'
import type { HInput, HalloweenViewProps } from '../../engine/types'
import { TOPICS } from './content'
import { engine, phaseTotalMs, type State } from './engine'
import Phone from './Phone'
import { NOW, publicOf, rig, start, toPhase, vote, voting } from './testing'
import Tv from './Tv'
import { VERDICT_TIMING } from './view'

const PLAYERS = makePlayers(15)
const noop = () => {}

/** Desenha a TV (viewer null) ou o celular de alguém, como o framework entrega. */
function draw(state: State, viewer: number | null = null, myInput: Record<string, unknown> | null = null, elapsed?: number) {
  const me = viewer === null ? null : PLAYERS[viewer - 1]
  const from = (state.deadline ?? NOW) - phaseTotalMs(state)
  const props: HalloweenViewProps<State> = {
    code: 'TEST',
    view: me ? 'player' : 'tv',
    state: publicOf(state),
    players: PLAYERS.slice(0, Math.max(...state.roster)),
    me,
    isHost: false,
    myInput: myInput ? ({ ...myInput, k: state.inputKey } as HInput) : null,
    mine: me ? (state.private[String(me.id)] as HalloweenViewProps<State>['mine']) : null,
    now: () => (elapsed === undefined ? (state.deadline ?? NOW) - 3000 : from + elapsed),
    send: noop,
    sendSlot: noop,
    command: noop,
    slots: {},
    options: {},
  }
  return renderToString(createElement(me ? Phone : Tv, props))
}

describe('telas do Intruso no Grupo', () => {
  it.each([3, 8, 15])('desenha TV e celulares em todas as fases com %i jogadores', (players) => {
    const phases = new Set<string>()
    for (const seed of [4, 9]) {
      for (const phase of renderAllPhases({ engine, Tv, Phone }, { players, seed, options: { rounds: 3 } }).phases) phases.add(phase)
    }
    for (const phase of ['write', 'chat', 'talk', 'vote', 'verdict', 'result', 'scores', 'final']) expect(phases).toContain(phase)
  }, 60_000)

  it('desenha com gente offline e o host pulando', () => {
    expect(renderAllPhases({ engine, Tv, Phone }, { players: 9, seed: 2, offlineIds: [2, 5], skipProbability: 0.15, actProbability: 0.5 }).renders).toBeGreaterThan(0)
  }, 60_000)

  it('desenha o fim quando o host encerra em qualquer fase', () => {
    for (const state of [start(4), toPhase(start(4), 'chat'), voting(4, [1]), vote(voting(4, [1]), { 2: 1 })]) {
      const over = { ...state, over: true }
      expect(draw(over)).toContain('admin')
      expect(draw(over, 2)).toContain('Você ficou em')
    }
  })

  it('o celular do intruso tem o mesmo desenho dos outros', () => {
    const state = rig(start(5), [2], 'normal', 0)
    const intruder = draw(state, 2)
    const other = draw(state, 3)
    expect(intruder).toContain('Você é o intruso')
    expect(intruder).not.toContain(TOPICS[0].name)
    expect(other).toContain(TOPICS[0].name)
    const shape = (html: string) => html.replace(/>[^<]*</g, '><').replace(/placeholder="[^"]*"/g, '')
    expect(shape(intruder)).toBe(shape(other))
  })

  it('a TV nunca mostra o assunto antes do resultado e conta a conversa aos poucos', () => {
    const talk = toPhase(rig(voting(5, [2]), [2]), 'verdict')
    expect(draw(talk)).not.toContain(TOPICS[0].name)
    const chat = toPhase(rig(start(5), [2]), 'chat')
    expect(draw(chat, null, null, 0)).toContain('0<!-- -->/<!-- -->5'.replace(/<!-- -->/g, ''))
  })

  it('veredito: primeiro as barras, depois a remoção, por fim o carimbo', () => {
    const state = vote(voting(5, [2]), { 1: 2, 3: 2, 4: 2 })
    expect(draw(state, null, null, 500)).toContain('Resultado da enquete')
    const kicked = draw(state, null, null, VERDICT_TIMING.bars + 200)
    expect(kicked).toContain('foi removido')
    expect(kicked).not.toContain('ig-stamp')
    expect(draw(state, null, null, VERDICT_TIMING.removal + 200)).toContain('ig-stamp')
  })

  it('chute: só o removido escolhe', () => {
    const state = toPhase(vote(voting(5, [2]), { 1: 2, 3: 2, 4: 2 }), 'guess')
    expect(draw(state, 2)).toContain(TOPICS[1].name)
    expect(draw(state, 3)).toContain('Cara de pôquer')
    expect(draw(state, 3)).not.toContain(TOPICS[1].name)
  })
})
