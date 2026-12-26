import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { renderAllPhases } from '../../engine/renderSmoke'
import { makeCtx, makePlayers } from '../../engine/testkit'
import type { HalloweenViewProps } from '../../engine/types'
import { ROUNDS, type RoundKind } from './content'
import { engine, type State } from './engine'
import Phone from './Phone'
import Tv from './Tv'

const noop = () => {}

function props(state: State, at: number, view: 'tv' | 'player'): HalloweenViewProps<State> {
  const players = makePlayers(4)
  return {
    code: 'TEST', view, state, players, me: view === 'tv' ? null : players[0], isHost: false, myInput: null, mine: null,
    now: () => at, send: noop, sendSlot: noop, command: noop, slots: {}, options: {},
  }
}

function countOf(kind: RoundKind): State {
  const ctx = makeCtx({ players: makePlayers(4) })
  const intro = { ...engine.init(ctx), kind }
  return engine.step(intro, { ...ctx, now: intro.deadline as number })
}

describe('Estoura no Zero: telas', () => {
  it.each([2, 8, 15])('desenha todas as fases com %i jogadores', (players) => {
    const result = renderAllPhases({ engine, Tv, Phone }, { players, seed: players, stepMs: 250, options: { rounds: players > 8 ? 5 : 10 } })
    expect(result.phases).toEqual(expect.arrayContaining(['intro', 'count', 'reveal', 'final']))
  })

  it.each(Object.keys(ROUNDS) as RoundKind[])('%s: antes de sumir há número; no zero a TV não muda', (kind) => {
    const state = countOf(kind)
    const draw = (at: number) => renderToString(createElement(Tv, props(state, at, 'tv')))
    expect(draw(state.startAt + 100)).toContain(`>${ROUNDS[kind].numbers[0]}<`)
    if (kind === 'mentirosa' || kind === 'tumulto') return
    expect(draw(state.zeroAt - 40)).toBe(draw(state.zeroAt + 40))
  })

  it('a garrafa do celular fica travada até o número sumir', () => {
    const state = countOf('classica')
    const draw = (at: number) => renderToString(createElement(Phone, props(state, at, 'player')))
    expect(draw(state.hideAt - 50)).toContain('Espere o número sumir')
    expect(draw(state.hideAt + 50)).toContain('Toque no ZERO!')
    expect(draw(state.zeroAt + 60)).toBe(draw(state.hideAt + 50))
  })
})
