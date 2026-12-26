import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { renderAllPhases } from '../../engine/renderSmoke'
import { makePlayers } from '../../engine/testkit'
import type { HInput, HalloweenViewProps } from '../../engine/types'
import { KINDS, KIND_INFO, ORDERS } from './content'
import { COUNT_LEAD_MS, COUNT_MS, engine, phaseTotalMs, type State } from './engine'
import Phone from './Phone'
import { NOW, next, publicOf, rig, start, toPhase, voteIn } from './testing'
import Tv from './Tv'
import { GO_MS, VERDICT_TIMING } from './view'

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

describe('telas do Finge que Sabe', () => {
  it.each([3, 8, 15])('desenha TV e celulares em todas as fases com %i jogadores', (players) => {
    const { phases } = renderAllPhases({ engine, Tv, Phone }, { players, seed: 4, options: { rounds: 3 } })
    for (const phase of ['order', 'gesture', 'talk', 'vote', 'verdict', 'result', 'final']) expect([...phases]).toContain(phase)
  }, 60_000)

  it('desenha com gente offline e o host pulando', () => {
    expect(renderAllPhases({ engine, Tv, Phone }, { players: 9, seed: 2, offlineIds: [2, 5], skipProbability: 0.15, actProbability: 0.5 }).renders).toBeGreaterThan(0)
  }, 60_000)

  it('desenha o fim quando o host encerra em qualquer fase', () => {
    for (const state of [start(4), toPhase(start(4), 'gesture'), voteIn(rig(start(4), 1), { 2: 1 })]) {
      const over = { ...state, over: true }
      expect(draw(over)).toContain('Estrela da virada')
      expect(draw(over, 2)).toContain('Você ficou em')
    }
  })

  it('o celular do fingidor é idêntico ao dos outros, fora o texto, em todos os gestos', () => {
    const shape = (html: string) => html.replace(/>[^<]*</g, '><')
    for (const kind of KINDS) {
      const state = rig(start(5), 2, 'normal', kind)
      for (const phase of ['order', 'gesture', 'talk'] as const) {
        const at = toPhase(state, phase)
        expect(shape(draw(at, 2)), `${kind} ${phase}`).toBe(shape(draw(at, 3)))
      }
      expect(draw(state, 2)).toContain(KIND_INFO[kind].fake[0])
      expect(draw(state, 2)).not.toContain(ORDERS[kind][0])
      expect(draw(state, 3)).toContain(ORDERS[kind][0])
    }
  })

  it('a TV só mostra a ordem depois do gesto', () => {
    const state = rig(start(5), 2, 'normal', 'careta')
    expect(draw(state)).not.toContain(ORDERS.careta[0])
    expect(draw(toPhase(state, 'gesture'))).not.toContain(ORDERS.careta[0])
    expect(draw(toPhase(state, 'talk'))).toContain(ORDERS.careta[0])
  })

  it('contagem gigante na TV: 3, 2, 1, JÁ e segura', () => {
    const state = toPhase(start(5), 'gesture')
    expect(draw(state, null, null, COUNT_LEAD_MS + 100)).toMatch(/>3</)
    expect(draw(state, null, null, COUNT_LEAD_MS + 2100)).toMatch(/>1</)
    expect(draw(state, null, null, COUNT_MS + 100)).toContain('JÁ!')
    expect(draw(state, null, null, COUNT_MS + GO_MS + 100)).toContain('fs-hold')
    expect(draw(state, 2, null, COUNT_MS + 100)).toContain('JÁ!')
  })

  it('veredito: primeiro os dedos, depois o acusado, por fim o carimbo', () => {
    const state = voteIn(rig(start(5), 2), { 1: 3, 2: 3, 4: 3 })
    expect(draw(state, null, null, 500)).toContain('A mesa aponta')
    expect(draw(state, null, null, VERDICT_TIMING.accused + 200)).not.toContain('fs-stamp')
    expect(draw(state, null, null, VERDICT_TIMING.stamp + 200)).toContain('fs-stamp')
    // No gesto seguinte, o inocentado aparece liberado na TV e fora do voto.
    const second = toPhase(next(state), 'vote')
    expect(draw(second)).toContain('LIBERADO')
    expect(draw(second, 1)).toContain('liberado(a)')
  })
})
