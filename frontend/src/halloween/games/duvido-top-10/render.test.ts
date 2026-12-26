import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { renderAllPhases } from '../../engine/renderSmoke'
import { makePlayers, runSimulation } from '../../engine/testkit'
import type { HalloweenViewProps } from '../../engine/types'
import type { State } from './engine'
import Phone from './Phone'
import { FAKE_LISTS, Mesa, fakeEngine } from './testing'
import Tv from './Tv'
import { GAME_LINES, VOICE_LINES, spokenFor } from './voice'

const noop = () => {}

/** Partida curtinha: as mesmas fases, sem desenhar vinte listas. */
const quickEngine: typeof fakeEngine = {
  ...fakeEngine,
  init: (ctx) => ({ ...fakeEngine.init(ctx), budgetMs: 100_000 }),
}

function draw(mesa: Mesa, viewer: number | null): string {
  const { private: secrets, ...rest } = mesa.state
  const players = makePlayers(mesa.size)
  const me = players.find((player) => player.id === viewer) ?? null
  const props: HalloweenViewProps<State> = {
    code: 'TEST', view: me ? 'player' : 'tv', state: rest as State, players, me, isHost: Boolean(me?.isHost), myInput: null,
    mine: me ? (secrets?.[String(me.id)] ?? null) : null, now: () => mesa.now, send: noop, sendSlot: noop, command: noop, slots: {}, options: {},
  }
  return renderToString(createElement(me ? Phone : Tv, props))
}

describe('Duvido!: telas', () => {
  it.each([2, 8, 15])('desenha todas as fases com %i jogadores', (players) => {
    const result = renderAllPhases({ engine: quickEngine, Tv, Phone }, { players, seed: players })
    expect(result.phases).toEqual(expect.arrayContaining(['intro', 'turn', 'doubt', 'verdict', 'suspense', 'result', 'reveal', 'final']))
  }, 60_000)

  it('a lista só aparece no celular do leitor; o painel do VAR, só no do host', () => {
    const mesa = new Mesa(5)
    mesa.expire()
    mesa.say()
    const item = FAKE_LISTS.find((list) => list.id === mesa.state.list.id)?.items[0].name as string
    expect(draw(mesa, null)).not.toContain(item)
    for (const id of mesa.state.ring) {
      expect(draw(mesa, id).includes(item)).toBe(id === mesa.state.reader)
      expect(draw(mesa, id).includes('Corrigir')).toBe(id === 1)
    }
    expect(draw(mesa, mesa.state.turn)).toContain('FALE OU DUVIDE')
    expect(draw(mesa, null)).toContain('de 10')
  })
})

describe('Duvido!: falas gravadas', () => {
  it('boas de ouvir, sem repetição e poucas', () => {
    for (const line of GAME_LINES) expect(spokenLineProblems(line), line).toEqual([])
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    expect(GAME_LINES.length).toBeLessThanOrEqual(40)
  })

  it('tudo que a TV pede está na lista', () => {
    const allowed = new Set([...VOICE_LINES, ...FAKE_LISTS.map((list) => list.title)])
    for (let seed = 1; seed <= 6; seed += 1) {
      for (const state of runSimulation(fakeEngine, { players: 6, seed }).history) {
        const line = spokenFor(state)
        if (line) expect(allowed).toContain(line)
      }
    }
  })
})
