import { freq, transpose } from './notes'
import type { StepEvent } from './scheduler'
import type { Voice } from './synth'

/**
 * A notação das trilhas: linhas [compasso, tempo, nota, duração] viram
 * eventos numa grade de passos. Usada por tracks.ts e viradaTracks.ts.
 */

// ---------------------------------------------------------------------------
// Notação
// ---------------------------------------------------------------------------

/** [compasso, tempo, nota, duração em tempos, força] — compasso e tempo começam em 1. */
export type Row = [bar: number, beat: number, note: string, len: number, vel?: number]
/** [tempo absoluto a partir de 0, nota, duração em tempos, força]. */
export type Abs = [at: number, note: string, len: number, vel?: number]

export type Ev = { at: number; f: number; len: number; vel: number }

export type RowOptions = { barOffset?: number; semitones?: number; vel?: number }

export function rows(beatsPerBar: number, list: Row[], options: RowOptions = {}): Ev[] {
  const { barOffset = 0, semitones = 0, vel = 1 } = options
  return list.map(([bar, beat, note, len, force = 1]) => ({
    at: (bar - 1 + barOffset) * beatsPerBar + (beat - 1),
    f: transpose(freq(note), semitones),
    len,
    vel: force * vel,
  }))
}

export function abs(list: Abs[], vel = 1): Ev[] {
  return list.map(([at, note, len, force = 1]) => ({ at, f: freq(note), len, vel: force * vel }))
}

export type PlayContext = { beatDur: number; cycle: number }
export type Part = { events: Ev[]; play: (v: Voice, t: number, ev: Ev, c: PlayContext) => void }
export type Compiled = Map<number, { part: Part; ev: Ev; offset: number }[]>

/** Indexa os eventos pelo passo da grade em que caem (fora da grade vira deslocamento). */
export function compile(parts: Part[], stepsPerBeat: number): Compiled {
  const map: Compiled = new Map()
  for (const part of parts) {
    for (const ev of part.events) {
      const exact = ev.at * stepsPerBeat
      const step = Math.floor(exact + 1e-6)
      const offset = (exact - step) / stepsPerBeat
      const bucket = map.get(step) ?? []
      bucket.push({ part, ev, offset: Math.abs(offset) < 1e-6 ? 0 : offset })
      map.set(step, bucket)
    }
  }
  return map
}

export function playCompiled(map: Compiled, v: Voice, e: TrackStep) {
  const bucket = map.get(e.loopStep)
  if (!bucket) return
  for (const { part, ev, offset } of bucket) {
    part.play(v, e.time + offset * e.beatDur, ev, { beatDur: e.beatDur, cycle: e.cycle })
  }
}

export function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)]
}

/** Desafina de leve (em cents) — a caixinha de música "cansada" das voltas ímpares. */
export function wobble(f: number, cents: number) {
  return f * Math.pow(2, ((Math.random() * 2 - 1) * cents) / 1200)
}

// ---------------------------------------------------------------------------
// Definição de trilha
// ---------------------------------------------------------------------------

export type TrackStep = StepEvent & { stepDur: number; beatDur: number }

export type TrackRuntime = {
  step(e: TrackStep): void
  /** Desliga camadas contínuas (vento, zumbido) no horário dado. */
  stop?(at: number): void
  /** Solta nós próprios da trilha (filtros compartilhados). */
  dispose?(): void
}

export type TrackDef = {
  bpm: number
  stepsPerBeat: number
  /** Passos do laço (sem a introdução). */
  loopSteps: number
  /** Passos tocados uma vez antes do laço. */
  introSteps?: number
  /** Ganho da trilha: equilibra uma contra a outra. */
  level: number
  create(v: Voice, t0: number): TrackRuntime
}
