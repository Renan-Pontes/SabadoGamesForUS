import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { renderAllPhases } from '../../engine/renderSmoke'
import { makeCtx, makePlayers } from '../../engine/testkit'
import type { HalloweenViewProps } from '../../engine/types'
import { engine, freshSecret, type Role, type State } from './engine'
import Phone from './Phone'
import { REVEAL_SLOT, clockText, minutesToMidnight, revealedRoles, votesText } from './screens'
import Tv from './Tv'

const ROLES: Record<number, Role> = { 1: 'crasher', 2: 'crasher', 3: 'gossip', 4: 'coffee' }
const players = makePlayers(8)

/** O primeiro apagão de uma mesa de 8, com o penetra 2 já decidido pelo 6. */
function firstNight(): State {
  const begin = engine.init(makeCtx({ players, now: 1_000_000 }))
  const dealt: State = { ...begin, private: Object.fromEntries(begin.roster.map((id) => [String(id), freshSecret(ROLES[id] ?? 'guest', [1, 2])])) }
  const night = engine.step(dealt, makeCtx({ players, now: 1_000_000, command: { id: 1, type: 'skip' } }))
  return engine.step(night, makeCtx({ players, now: 1_001_000, inputs: { 2: { k: night.inputKey, target: 6 } } }))
}

function props(state: State, id: number | null, slots: HalloweenViewProps<State>['slots'] = {}): HalloweenViewProps<State> {
  const { private: secrets, ...publicState } = state
  return {
    code: 'TESTE',
    view: id === null ? 'tv' : id === 1 ? 'host' : 'player',
    state: publicState as State,
    players,
    me: id === null ? null : players[id - 1],
    isHost: id === 1,
    myInput: null,
    mine: id === null ? null : (secrets[String(id)] ?? null),
    now: () => 1_002_000,
    send: () => {},
    sendSlot: () => {},
    command: () => {},
    slots,
    options: {},
  }
}

describe('apagão no celular', () => {
  it('a tela é idêntica para todos os papéis: só o próprio nome sai da grade', () => {
    const night = firstNight()
    const names = new RegExp(players.map((player) => player.name).join('|'), 'g')
    const pages = night.awake.map((id) => {
      const html = renderToString(createElement(Phone, props(night, id))).replace(/<style.*?<\/style>/gs, '')
      expect(html).toContain('Escolha um nome')
      expect(html).toContain('Meu segredo')
      expect(html).not.toContain('escolheu')
      return html.replace(names, 'NOME')
    })
    expect(new Set(pages).size).toBe(1)
  })
})

describe('host encerrou no meio', () => {
  it('os celulares contam o próprio papel, e só depois do fim', () => {
    const night = firstNight()
    const k = night.inputKey
    const slots = { [REVEAL_SLOT]: { 1: { k, role: 'crasher' }, 3: { k, role: 'gossip' }, 5: { k, role: 'rei' }, 99: { k, role: 'crasher' } } }
    expect(revealedRoles(night, slots)).toEqual({})
    const ended: State = { ...night, over: true, deadline: null }
    expect(revealedRoles(ended, slots)).toEqual({ 1: 'crasher', 3: 'gossip' })
    const tv = renderToString(createElement(Tv, props(ended, null, slots)))
    expect(tv).toContain('A festa acabou mais cedo')
    expect(tv).toContain('Penetra')
  })
})

describe('relógio e votos', () => {
  it('anda de hora em hora até a meia-noite', () => {
    const night = firstNight()
    expect(clockText(minutesToMidnight(night, night.since))).toBe('21:00')
    expect(clockText(minutesToMidnight({ ...night, round: 3, phase: 'verdict' }, night.since))).toBe('23:56')
    expect(clockText(0)).toBe('00:00')
  })

  it('escreve meio voto', () => {
    expect([1, 2, 3, 4, 5].map(votesText)).toEqual(['½ voto', '1 voto', '1½ votos', '2 votos', '2½ votos'])
  })
})

describe('telas em todas as fases', () => {
  it.each([5, 8, 15])(
    'desenha TV e celulares com %i pessoas',
    (count) => {
      const result = renderAllPhases({ engine, Tv, Phone }, { players: count, seed: count + 1 })
      expect(result.phases).toEqual(expect.arrayContaining(['roles', 'night', 'morning', 'clue', 'day', 'vote', 'verdict', 'end']))
    },
    40_000,
  )

  it('com gente sem responder e o host pulando', () => {
    const result = renderAllPhases({ engine, Tv, Phone }, { players: 9, seed: 4, actProbability: 0.4, skipProbability: 0.15, options: { talkSeconds: 60 } })
    expect(result.renders).toBeGreaterThan(0)
  }, 40_000)
})

describe('nada de Natal', () => {
  it('nem na arte, nem no texto', async () => {
    type Fs = { readFileSync: (path: URL, encoding: 'utf8') => string; readdirSync: (path: URL) => string[] }
    const fs = (await import(/* @vite-ignore */ String('node:fs'))) as Fs
    const base = new URL('./', import.meta.url)
    for (const file of fs.readdirSync(base)) {
      if (!/\.(tsx?|css)$/.test(file) || /\.test\./.test(file)) continue
      const code = fs.readFileSync(new URL(file, base), 'utf8')
      expect(code, file).not.toMatch(/duende|rena\b|neve|noel|panetone|gorro|bengala|⛄|☃|🎄|🎅|🦌|❄|sleigh|jingle|hohoho|XMAS/i)
    }
  })
})
