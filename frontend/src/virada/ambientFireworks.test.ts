import { describe, expect, it } from 'vitest'
import {
  AMBIENT_FIREWORK_TIMING,
  ambientFireworksDecision,
  fireworksPlace,
  showsMoon,
  startAmbientFireworks,
} from './ambientFireworks'
import type { AmbientFireworksState } from './ambientFireworks'

const free: AmbientFireworksState = {
  enabled: true,
  hidden: false,
  suppressed: false,
  effectShowing: false,
  narrating: false,
  countdown: false,
}

describe('fogos ambientes', () => {
  it('só na TV e na página inicial; o celular jogando fica quieto', () => {
    expect(fireworksPlace('/tv/ABCD', true)).toBe('lobby')
    expect(fireworksPlace('/game/ABCD/cidade-dorme', true)).toBe('game')
    expect(fireworksPlace('/', false)).toBe('landing')
    expect(fireworksPlace('/play/ABCD', false)).toBeNull()
    expect(fireworksPlace('/host/ABCD', false)).toBeNull()
  })

  it('a lua some onde o canto direito tem texto ou botão', () => {
    expect(showsMoon('/', false)).toBe(true)
    expect(showsMoon('/pagina-que-nao-existe', false)).toBe(true)
    for (const path of ['/play/ABCD', '/host/ABCD', '/game/ABCD/cidade-dorme', '/lobby', '/profile']) {
      expect(showsMoon(path, false), path).toBe(false)
    }
    expect(showsMoon('/tv/ABCD', true)).toBe(false)
    expect(showsMoon('/game/ABCD/cidade-dorme', true)).toBe(false)
  })

  it('espera revelação, narração, outro efeito e a contagem', () => {
    expect(ambientFireworksDecision(free)).toBe('fire')
    for (const key of ['hidden', 'suppressed', 'effectShowing', 'narrating', 'countdown'] as const) {
      expect(ambientFireworksDecision({ ...free, [key]: true })).toBe('wait')
    }
    expect(ambientFireworksDecision({ ...free, enabled: false, narrating: true })).toBe('skip')
  })

  it('durante o jogo são bem mais raros que no lobby', () => {
    expect(AMBIENT_FIREWORK_TIMING.game.minDelayMs).toBeGreaterThan(AMBIENT_FIREWORK_TIMING.lobby.maxDelayMs * 2)
  })

  it('solta no intervalo combinado', () => {
    let clock = 0
    let fired = 0
    const queue: { at: number; fn: () => void }[] = []
    const stop = startAmbientFireworks('lobby', {
      check: () => 'fire',
      fire: () => (fired += 1),
      random: () => 0.5,
      now: () => clock,
      setTimer: (fn, ms) => queue.push({ at: clock + ms, fn }),
      clearTimer: () => undefined,
    })
    while (queue.length && queue[0].at <= 60_000) {
      const next = queue.shift()
      if (!next) break
      clock = next.at
      next.fn()
    }
    stop()
    expect(fired).toBe(3)
  })
})
