import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { runSimulation } from '../../engine/testkit'
import { engine, type State } from './engine'
import { tvCue } from './narration'
import { VOICE_LINES } from './voice'

describe('voz da TV', () => {
  it('falas fixas, curtas e boas para gravar', () => {
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    expect(VOICE_LINES.length).toBeLessThanOrEqual(48)
    for (const line of VOICE_LINES) {
      expect(spokenLineProblems(line), line).toEqual([])
      expect(line, line).not.toMatch(/\d/)
      expect(line.split(/\s+/).length, line).toBeLessThanOrEqual(14)
    }
  })

  it('tudo que a TV pede para falar está na lista', () => {
    const heard = new Set<string>()
    const listen = (state: State) => {
      const { speech } = tvCue(state)
      if (state.phase === 'clue' || state.over) expect(speech).not.toBe('')
      if (speech) {
        expect(VOICE_LINES).toContain(speech)
        heard.add(speech)
      }
    }
    for (const players of [5, 8, 11, 15]) {
      for (let seed = 1; seed <= 8; seed += 1) {
        const { history } = runSimulation(engine, { players, seed, stepMs: 5000, actProbability: seed % 4 ? 1 : 0.4 })
        history.forEach(listen)
        // "Encerrar" do host no meio da partida.
        listen({ ...history[Math.floor(history.length / 2)], over: true })
      }
    }
    expect(heard.size).toBeGreaterThan(25)
  })
})
