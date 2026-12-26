import { COUNTDOWN_LINES, HAPPY_NEW_YEAR_LINE, MINUTE_LEFT_LINE } from './commonVoice'

/**
 * A conta da virada: quanto falta para 1º de janeiro (hora local do
 * aparelho), em que fase estamos e o que a TV fala e solta em cada momento.
 *
 * Tudo puro: recebe `now` em ms e devolve o que mostrar. Quem lê o relógio é
 * o `useCountdown` e quem desenha é o `ViradaClock` e a `CountdownStage`.
 */

export const VIRADA_YEAR = 2027

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** A tomada de tela: 10, 9, 8... */
export const FINAL_SECONDS = 10
/** Quanto tempo o "FELIZ 2027!" fica na tela antes de devolver o jogo. */
export const PARTY_MS = 60 * SECOND
/** Dias que o "2027 começou há..." continua aparecendo. */
export const SINCE_DAYS = 5

/** Meia-noite de 1º de janeiro no fuso do aparelho. */
export function newYearAt(year: number = VIRADA_YEAR): number {
  return new Date(year, 0, 1, 0, 0, 0, 0).getTime()
}

/**
 * - `before`: contando dias e horas;
 * - `minute`: último minuto;
 * - `final`: 10…1 (tela cheia na TV);
 * - `party`: FELIZ 2027! (tela cheia na TV por PARTY_MS);
 * - `since`: "2027 começou há...";
 * - `gone`: passou da conta, o relógio some.
 */
export type CountdownPhase = 'before' | 'minute' | 'final' | 'party' | 'since' | 'gone'

export type CountdownState = {
  phase: CountdownPhase
  /** ms até a meia-noite (0 depois dela). */
  remaining: number
  /** ms desde a meia-noite (0 antes dela). */
  elapsed: number
  /** O número da tomada de tela (10…1); null fora dela. */
  count: number | null
}

export function countdownAt(now: number, target: number = newYearAt()): CountdownState {
  const diff = target - now
  if (diff <= 0) {
    const elapsed = -diff
    const phase = elapsed < PARTY_MS ? 'party' : elapsed < SINCE_DAYS * DAY ? 'since' : 'gone'
    return { phase, remaining: 0, elapsed, count: null }
  }
  if (diff <= FINAL_SECONDS * SECOND) {
    return { phase: 'final', remaining: diff, elapsed: 0, count: Math.ceil(diff / SECOND) }
  }
  return { phase: diff <= MINUTE ? 'minute' : 'before', remaining: diff, elapsed: 0, count: null }
}

export type ClockParts = { days: number; hours: number; minutes: number; seconds: number }

/**
 * Parte um intervalo em dias, horas, minutos e segundos. Na contagem
 * regressiva arredonda para cima, para o relógio chegar a 00:00:00 junto com
 * a meia-noite (e não um segundo antes).
 */
export function splitTime(ms: number, round: 'up' | 'down' = 'up'): ClockParts {
  const total = Math.max(0, round === 'up' ? Math.ceil(ms / SECOND) : Math.floor(ms / SECOND))
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

/** Curtinho, para o cabeçalho da TV: "5d 11:30" longe, "11:30:07" no último dia. */
export function shortClock(ms: number): string {
  const { days, hours, minutes, seconds } = splitTime(ms)
  if (days > 0) return `${days}d ${pad2(hours)}:${pad2(minutes)}`
  if (hours > 0) return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`
  return `${pad2(minutes)}:${pad2(seconds)}`
}

/** "2027 começou há 3 minutos" / "há 2 horas" / "há 1 dia". */
export function sinceText(elapsed: number, year: number = VIRADA_YEAR): string {
  const { days, hours, minutes } = splitTime(elapsed, 'down')
  const amount =
    days > 0
      ? `${days} ${days === 1 ? 'dia' : 'dias'}`
      : hours > 0
        ? `${hours} ${hours === 1 ? 'hora' : 'horas'}`
        : minutes > 0
          ? `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`
          : 'segundos'
  return `${year} começou há ${amount}`
}

/** Cada quanto olhar o relógio: de perto no fim, com calma quando falta muito. */
export function nextCheckMs(now: number, target: number = newYearAt()): number {
  const { phase, remaining } = countdownAt(now, target)
  if (phase === 'final' || phase === 'party') return 80
  if (phase === 'gone') return HOUR
  if (phase === 'since') return 1000
  // O aviso de 1 minuto e a tomada precisam cair na hora: nunca dorme além deles.
  const toMinute = remaining - MINUTE
  const toFinal = remaining - FINAL_SECONDS * SECOND
  const next = toMinute > 0 ? toMinute : toFinal
  return Math.min(250, Math.max(20, next))
}

// ---------------------------------------------------------------------------
// O que a TV fala, toca e solta
// ---------------------------------------------------------------------------

export type CountdownCue =
  | { type: 'speak'; line: string }
  | { type: 'count'; count: number }
  | { type: 'midnight' }
  /** Mais fogos durante a festa: 'big' de tempos em tempos, 'finale' no meio e no fim. */
  | { type: 'salvo'; size: 'big' | 'finale' }

/** De quanto em quanto tempo sai uma salva durante o "FELIZ 2027!". */
const SALVO_EVERY_MS = 5_500

/** Só avisa "falta um minuto" se ainda faltar mais ou menos um minuto. */
const MINUTE_LINE_MIN_MS = 50 * SECOND

/**
 * Transforma leituras do relógio em deixas, cada uma uma vez só. Aguenta
 * pulo: aba que dormiu no 9 e acordou no 4 fala só "Quatro!"; quem acorda
 * meia hora depois da virada não vê contagem nenhuma.
 */
export function createCountdownDirector() {
  let target: number | null = null
  let minuteSaid = false
  let lastCount: number | null = null
  let midnightDone = false
  let salvos = 0

  return {
    tick(now: number, goal: number): CountdownCue[] {
      if (goal !== target) {
        // Contagem nova (o "Testar contagem"): começa do zero.
        target = goal
        minuteSaid = false
        lastCount = null
        midnightDone = false
        salvos = 0
      }
      const state = countdownAt(now, goal)
      const cues: CountdownCue[] = []

      if (state.phase === 'minute' && !minuteSaid) {
        minuteSaid = true
        if (state.remaining >= MINUTE_LINE_MIN_MS) cues.push({ type: 'speak', line: MINUTE_LEFT_LINE })
      }
      if (state.phase === 'final' && state.count !== null && state.count !== lastCount) {
        lastCount = state.count
        cues.push({ type: 'count', count: state.count }, { type: 'speak', line: COUNTDOWN_LINES[FINAL_SECONDS - state.count] })
      }
      if (state.phase === 'party') {
        if (!midnightDone) {
          midnightDone = true
          salvos = Math.floor(state.elapsed / SALVO_EVERY_MS)
          cues.push({ type: 'midnight' }, { type: 'speak', line: HAPPY_NEW_YEAR_LINE })
        } else {
          const due = Math.floor(state.elapsed / SALVO_EVERY_MS)
          if (due > salvos) {
            salvos = due
            cues.push({ type: 'salvo', size: due % 4 === 0 ? 'finale' : 'big' })
          }
        }
      }
      return cues
    },
  }
}

// ---------------------------------------------------------------------------
// "Testar contagem": os amigos podem brindar em outra hora
// ---------------------------------------------------------------------------

/** Folga antes do "Dez!" para a tela escurecer. */
const TEST_LEAD_MS = 600

let testTarget: number | null = null
const testListeners = new Set<() => void>()

function emitTest() {
  for (const listener of [...testListeners]) listener()
}

/** Dispara a tomada de 10 s agora. `now` no mesmo relógio que a contagem usa. */
export function startCountdownTest(now: number): void {
  testTarget = now + FINAL_SECONDS * SECOND + TEST_LEAD_MS
  emitTest()
}

/** Encerra a contagem de teste (ou a festa dela) e devolve a tela. */
export function stopCountdownTest(): void {
  if (testTarget === null) return
  testTarget = null
  emitTest()
}

export function countdownTestTarget(): number | null {
  return testTarget
}

export function onCountdownTest(listener: () => void): () => void {
  testListeners.add(listener)
  return () => {
    testListeners.delete(listener)
  }
}

/**
 * Qual contagem vale agora: a de teste, menos quando a de verdade está no
 * último minuto ou na festa (ninguém perde a meia-noite por causa de um teste).
 */
export function activeTarget(now: number, real: number, test: number | null): number {
  if (test === null) return real
  const { phase } = countdownAt(now, real)
  if (phase === 'minute' || phase === 'final' || phase === 'party') return real
  return countdownAt(now, test).elapsed >= PARTY_MS ? real : test
}
