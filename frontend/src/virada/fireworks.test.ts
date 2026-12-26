import { describe, expect, it } from 'vitest'
import { launchFireworks, onFireworks } from './fireworks'
import type { FireworkRequest } from './fireworks'
import {
  QUALITY_LEVELS,
  canvasScale,
  createFireworksEngine,
  createQualityControl,
  planFireworks,
  textPoints,
} from './fireworksEngine'

/** Sorteio repetível. */
function seeded(seed = 7) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return value / 2147483647
  }
}

describe('barramento', () => {
  it('sem ninguém ouvindo não faz nada; com ouvinte, completa o pedido', () => {
    expect(() => launchFireworks()).not.toThrow()
    const got: FireworkRequest[] = []
    const off = onFireworks((request) => got.push(request))
    launchFireworks()
    launchFireworks({ size: 'big', count: 99 })
    launchFireworks({ size: 'finale', sound: false })
    off()
    launchFireworks()
    expect(got).toHaveLength(3)
    expect(got[0]).toMatchObject({ size: 'small', count: 1, sound: true })
    expect(got[1].count).toBe(24)
    expect(got[2]).toMatchObject({ count: 18, sound: false })
  })
})

describe('planFireworks', () => {
  it('o finale escreve 2027, tem coração e chorão e fecha em menos de 10 s', () => {
    const plans = planFireworks({ size: 'finale', count: 18, sound: true }, seeded())
    expect(plans).toHaveLength(18)
    expect(plans.filter((plan) => plan.shape === 'year')).toHaveLength(1)
    const shapes = new Set(plans.map((plan) => plan.shape))
    for (const shape of ['peony', 'willow', 'ring', 'heart']) expect(shapes).toContain(shape)
    expect(Math.max(...plans.map((plan) => plan.delay))).toBeLessThan(8)
  })

  it('respeita o lugar, as cores, o mudo e a camada pedidos', () => {
    const [plan] = planFireworks(
      { size: 'small', count: 1, x: 0.2, y: 0.3, colors: ['#123456'], sound: false, layer: 'back' },
      seeded(),
    )
    expect(plan).toMatchObject({ x: 0.2, y: 0.3, colors: ['#123456', '#123456'], volume: 0, front: false })
  })

  it('nunca estoura fora da tela', () => {
    const random = seeded(3)
    for (const size of ['small', 'big', 'finale'] as const) {
      for (const plan of planFireworks({ size, count: 24, sound: true }, random)) {
        expect(plan.x).toBeGreaterThanOrEqual(0.04)
        expect(plan.x).toBeLessThanOrEqual(0.96)
        expect(plan.y).toBeGreaterThan(0.05)
        expect(plan.y).toBeLessThan(0.81)
      }
    }
  })
})

describe('createFireworksEngine', () => {
  it('sobe, estoura, avisa o som e apaga sozinho', () => {
    const log: string[] = []
    const engine = createFireworksEngine(
      600,
      { onLaunch: () => log.push('sobe'), onBurst: () => log.push('estoura') },
      seeded(),
    )
    engine.launch(planFireworks({ size: 'small', count: 1, sound: true }, seeded()))
    expect(engine.active()).toBe(true)
    let peak = 0
    let seconds = 0
    while (engine.active() && seconds < 20) {
      engine.step(1 / 60)
      seconds += 1 / 60
      peak = Math.max(peak, engine.count())
    }
    expect(log).toEqual(['sobe', 'estoura'])
    expect(peak).toBeGreaterThan(30)
    expect(engine.active()).toBe(false)
    expect(seconds).toBeLessThan(6)
  })

  it('o teto de partículas nunca é furado, nem com três finales juntos', () => {
    const engine = createFireworksEngine(1500, {}, seeded())
    for (let i = 0; i < 3; i += 1) engine.launch(planFireworks({ size: 'finale', count: 24, sound: true }, seeded(i + 1)))
    expect(engine.pending()).toBeLessThanOrEqual(48)
    let peak = 0
    for (let frame = 0; frame < 60 * 15; frame += 1) {
      engine.step(1 / 60)
      peak = Math.max(peak, engine.count())
    }
    expect(peak).toBeGreaterThan(500)
    expect(peak).toBeLessThanOrEqual(1500)
    engine.setLimit(200)
    engine.clear()
    engine.launch(planFireworks({ size: 'finale', count: 24, sound: true }, seeded()))
    for (let frame = 0; frame < 600; frame += 1) {
      engine.step(1 / 60)
      expect(engine.count()).toBeLessThanOrEqual(200)
    }
  })
})

describe('textPoints', () => {
  it('2027 cabe na largura e tem pontos de sobra para ler', () => {
    const points = textPoints('2027')
    expect(points.length).toBeGreaterThan(40)
    for (const point of points) expect(Math.abs(point.x)).toBeLessThanOrEqual(1)
  })
})

describe('qualidade', () => {
  it('TV lenta desce de nível até o mais leve; TV boa fica no primeiro', () => {
    const good = createQualityControl()
    for (let i = 0; i < 500; i += 1) expect(good.frame(16.7)).toBe(false)
    expect(good.level()).toBe(0)
    const weak = createQualityControl()
    for (let i = 0; i < 500; i += 1) weak.frame(60)
    expect(weak.quality()).toBe(QUALITY_LEVELS[QUALITY_LEVELS.length - 1])
  })

  it('aba que acordou não conta como lentidão', () => {
    const control = createQualityControl()
    for (let i = 0; i < 200; i += 1) control.frame(1000)
    expect(control.level()).toBe(0)
  })

  it('4K desenha no máximo Full HD de pixels', () => {
    expect(canvasScale(3840, 2160, 1)).toBeCloseTo(0.5)
    expect(canvasScale(1920, 1080, 1)).toBeCloseTo(1)
    expect(canvasScale(360, 740, 3)).toBe(1.5)
  })
})
