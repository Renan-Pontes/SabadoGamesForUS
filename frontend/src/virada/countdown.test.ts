import { afterEach, describe, expect, it } from 'vitest'
import { COUNTDOWN_LINES, HAPPY_NEW_YEAR_LINE, MINUTE_LEFT_LINE } from './commonVoice'
import {
  PARTY_MS,
  SINCE_DAYS,
  activeTarget,
  countdownAt,
  countdownTestTarget,
  createCountdownDirector,
  newYearAt,
  nextCheckMs,
  onCountdownTest,
  shortClock,
  sinceText,
  splitTime,
  startCountdownTest,
  stopCountdownTest,
} from './countdown'
import type { CountdownCue } from './countdown'

const T = newYearAt()
/** Os testes rodam no Node, mas o app não tem os tipos dele. */
const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env
const DAY = 86_400_000

describe('newYearAt', () => {
  it('é a meia-noite LOCAL de 1º de janeiro de 2027, seja qual for o fuso', () => {
    const date = new Date(T)
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes()]).toEqual([2027, 0, 1, 0, 0])
  })

  it('acompanha o fuso do aparelho', () => {
    const before = env.TZ
    try {
      env.TZ = 'America/Sao_Paulo'
      const brasilia = newYearAt()
      env.TZ = 'America/Manaus'
      const manaus = newYearAt()
      env.TZ = 'Europe/Lisbon'
      const lisboa = newYearAt()
      expect(new Date(brasilia).toISOString()).toBe('2027-01-01T03:00:00.000Z')
      expect(manaus - brasilia).toBe(3_600_000)
      expect(lisboa - brasilia).toBe(-3 * 3_600_000)
    } finally {
      if (before === undefined) delete env.TZ
      else env.TZ = before
    }
  })
})

describe('countdownAt', () => {
  it('passa por todas as fases', () => {
    expect(countdownAt(T - 5 * DAY, T).phase).toBe('before')
    expect(countdownAt(T - 60_001, T).phase).toBe('before')
    expect(countdownAt(T - 60_000, T).phase).toBe('minute')
    expect(countdownAt(T - 10_001, T)).toMatchObject({ phase: 'minute', count: null })
    expect(countdownAt(T - 10_000, T)).toMatchObject({ phase: 'final', count: 10 })
    expect(countdownAt(T - 9_000, T).count).toBe(9)
    expect(countdownAt(T - 1, T).count).toBe(1)
    expect(countdownAt(T, T)).toMatchObject({ phase: 'party', count: null, remaining: 0 })
    expect(countdownAt(T + PARTY_MS, T).phase).toBe('since')
    expect(countdownAt(T + SINCE_DAYS * DAY, T).phase).toBe('gone')
  })
})

describe('textos do relógio', () => {
  it('chega a zero junto com a meia-noite, não antes', () => {
    expect(splitTime(1)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 1 })
    expect(splitTime(0).seconds).toBe(0)
    expect(splitTime(2 * DAY + 3_600_000 * 5 + 61_000)).toEqual({ days: 2, hours: 5, minutes: 1, seconds: 1 })
  })

  it('shortClock encolhe conforme chega perto', () => {
    expect(shortClock(5 * DAY + 11.5 * 3_600_000)).toBe('5d 11:30')
    expect(shortClock(2 * 3_600_000 + 5_000)).toBe('02:00:05')
    expect(shortClock(59_000)).toBe('00:59')
  })

  it('sinceText em português, com singular', () => {
    expect(sinceText(5_000)).toBe('2027 começou há segundos')
    expect(sinceText(60_000)).toBe('2027 começou há 1 minuto')
    expect(sinceText(3 * 3_600_000)).toBe('2027 começou há 3 horas')
    expect(sinceText(DAY)).toBe('2027 começou há 1 dia')
  })
})

describe('nextCheckMs', () => {
  it('nunca dorme além do aviso de 1 minuto nem do "Dez!"', () => {
    for (const left of [60_120, 60_010, 10_090, 10_005]) {
      const now = T - left
      const goal = left > 60_000 ? 60_000 : 10_000
      expect(now + nextCheckMs(now, T)).toBeLessThanOrEqual(T - goal + 20)
    }
  })
})

/** Roda o diretor de `from` a `to` e junta as deixas. */
function run(from: number, to: number, step = 80) {
  const director = createCountdownDirector()
  const cues: CountdownCue[] = []
  for (let now = from; now <= to; now += step) cues.push(...director.tick(now, T))
  return cues
}

const spoken = (cues: CountdownCue[]) => cues.flatMap((cue) => (cue.type === 'speak' ? [cue.line] : []))

describe('createCountdownDirector', () => {
  it('avisa o minuto, conta de dez a um e comemora, cada coisa uma vez', () => {
    const cues = run(T - 65_000, T + PARTY_MS + 5_000)
    expect(spoken(cues)).toEqual([MINUTE_LEFT_LINE, ...COUNTDOWN_LINES, HAPPY_NEW_YEAR_LINE])
    expect(cues.filter((cue) => cue.type === 'midnight')).toHaveLength(1)
    const salvos = cues.filter((cue) => cue.type === 'salvo')
    expect(salvos.length).toBeGreaterThanOrEqual(8)
    expect(salvos.some((cue) => cue.type === 'salvo' && cue.size === 'finale')).toBe(true)
  })

  it('aba que dormiu no nove e acordou no quatro fala só o quatro', () => {
    const director = createCountdownDirector()
    expect(spoken(director.tick(T - 8_900, T))).toEqual(['Nove!'])
    expect(spoken(director.tick(T - 3_900, T))).toEqual(['Quatro!'])
  })

  it('quem acorda faltando 30 s não ouve "falta um minuto"', () => {
    expect(spoken(createCountdownDirector().tick(T - 30_000, T))).toEqual([])
  })

  it('aba que acorda 20 s depois da meia-noite ainda comemora; 10 min depois, silêncio', () => {
    expect(createCountdownDirector().tick(T + 20_000, T).some((cue) => cue.type === 'midnight')).toBe(true)
    expect(createCountdownDirector().tick(T + 600_000, T)).toEqual([])
  })
})

describe('Testar contagem', () => {
  afterEach(() => stopCountdownTest())

  it('começa a contagem sem esperar, avisa quem ouve e pode ser encerrada', () => {
    let calls = 0
    const off = onCountdownTest(() => (calls += 1))
    const now = T - 3 * DAY
    startCountdownTest(now)
    const test = countdownTestTarget()
    expect(test).toBe(now + 10_600)
    expect(activeTarget(now, T, test)).toBe(test)
    // Acabou a festa do teste: volta a valer a meia-noite de verdade.
    expect(activeTarget((test ?? 0) + PARTY_MS, T, test)).toBe(T)
    stopCountdownTest()
    expect(countdownTestTarget()).toBeNull()
    expect(calls).toBe(2)
    off()
  })

  it('o teste não rouba a meia-noite de verdade', () => {
    const now = T - 30_000
    startCountdownTest(now)
    expect(activeTarget(now, T, countdownTestTarget())).toBe(T)
  })
})
