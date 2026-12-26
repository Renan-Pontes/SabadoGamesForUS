import { freq } from './notes'
import { compile, playCompiled, rows } from './score'
import type { Row, TrackDef } from './score'
import { bass, bell, brass, hat, kick, lead, noiseHit, patch, pluck, pluckEnv, snare, strings, tickTock } from './synth'
import type { Voice } from './synth'

/**
 * As trilhas da Virada 2027, todas originais:
 *
 * - `virada`: a levada de festa na praia que fica durante o jogo — surdo,
 *   pandeiro, tamborim, cavaquinho e baixo, com uma flauta que entra e sai;
 * - `contagem`: a tensão da contagem regressiva (tudo sobe até o zero);
 * - `festa`: a marchinha de metais da vitória e da meia-noite.
 */

// ---------------------------------------------------------------------------
// Batucada
// ---------------------------------------------------------------------------

/** Surdo: pele grande, "tum" redondo. Abafado (`open` falso) é o da marcação de resposta. */
function surdo(v: Voice, t: number, vel: number, open: boolean) {
  const p = patch(v)
  const skin = p.osc('sine', open ? 92 : 112)
  skin.frequency.setValueAtTime(open ? 110 : 128, t)
  skin.frequency.exponentialRampToValueAtTime(open ? 66 : 92, t + 0.09)
  const gain = p.gain(0)
  // Um pouco de saturação: caixa de TV não toca 66 Hz, toca os harmônicos dele.
  const drive = p.shaper(1.8)
  const post = p.gain(0.42)
  skin.connect(gain).connect(drive).connect(post)
  pluckEnv(gain.gain, t, 0.85 * vel, 0.004, open ? 0.42 : 0.12)
  p.toOut(post, 0.08)
  skin.start(t)
  skin.stop(t + (open ? 0.48 : 0.18))
  p.finish()
}

/** Tamborim: estalo curto e agudo. */
function tamborim(v: Voice, t: number, vel: number) {
  const p = patch(v)
  const osc = p.osc('triangle', 720)
  osc.frequency.setValueAtTime(860, t)
  osc.frequency.exponentialRampToValueAtTime(640, t + 0.03)
  const gain = p.gain(0)
  osc.connect(gain)
  pluckEnv(gain.gain, t, 0.15 * vel, 0.001, 0.06)
  p.toOut(gain, 0.14)
  osc.start(t)
  osc.stop(t + 0.09)
  p.finish()
  noiseHit(v, t, { type: 'bandpass', freq: 3600, q: 1.6, peak: 0.1 * vel, attack: 0.001, decay: 0.025 })
}

/** Platinelas do pandeiro. */
function pandeiro(v: Voice, t: number, vel: number) {
  noiseHit(v, t, { type: 'highpass', freq: 7200, q: 0.8, peak: 0.1 * vel, decay: 0.05, wet: 0.05 })
}

/** Cuíca: a pele que "fala", subindo ou descendo. */
function cuica(v: Voice, t: number, from: number, to: number, dur: number, vel: number) {
  const p = patch(v)
  const osc = p.osc('triangle', from)
  osc.frequency.setValueAtTime(from, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + dur)
  const band = p.filter('bandpass', 900, 1.1)
  const gain = p.gain(0)
  osc.connect(band).connect(gain)
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(0.16 * vel, t + 0.02)
  gain.gain.linearRampToValueAtTime(0, t + dur)
  p.toOut(gain, 0.2)
  osc.start(t)
  osc.stop(t + dur + 0.03)
  p.finish()
}

/** Cavaquinho: quatro cordas de aço raspadas (para baixo ou para cima). */
function cavaquinho(v: Voice, t: number, notes: readonly number[], vel: number, up: boolean) {
  const order = up ? [...notes].reverse() : notes
  order.forEach((f, i) => pluck(v, t + i * 0.009, f, vel * (1 - i * 0.08), 0.17, 0.12))
}

/** Desenho de 16 passos ("x" bate, "o" bate fraco, "." cala) → força por passo. */
function pattern(text: string): number[] {
  return [...text.replace(/ /g, '')].map((char) => (char === 'x' ? 1 : char === 'o' ? 0.55 : 0))
}

const hz = (notes: readonly string[]) => notes.map((note) => freq(note))

// ---------------------------------------------------------------------------
// virada — levada de samba em Dó maior (original)
// ---------------------------------------------------------------------------

/** [baixo, quinta, cordas do cavaquinho] por compasso. */
const VIRADA_CHORDS: [string, string, string[]][] = [
  ['C2', 'G2', ['G4', 'C5', 'E5', 'A5']],
  ['A2', 'E2', ['G4', 'C#5', 'E5', 'A5']],
  ['D2', 'A2', ['F4', 'A4', 'D5', 'F5']],
  ['G2', 'D2', ['F4', 'B4', 'D5', 'G5']],
  ['E2', 'B2', ['G4', 'B4', 'E5', 'G5']],
  ['A2', 'E2', ['G4', 'C#5', 'E5', 'G5']],
  ['D2', 'G2', ['F4', 'B4', 'D5', 'F5']],
  ['C2', 'G2', ['G4', 'C5', 'E5', 'G5']],
  ['F2', 'C3', ['A4', 'C5', 'F5', 'A5']],
  ['F2', 'C3', ['Ab4', 'C5', 'F5', 'Ab5']],
  ['E2', 'B2', ['G4', 'B4', 'E5', 'G5']],
  ['A2', 'E2', ['G4', 'C#5', 'E5', 'A5']],
  ['D2', 'A2', ['F4', 'A4', 'D5', 'F5']],
  ['G2', 'D2', ['F4', 'B4', 'D5', 'G5']],
  ['C2', 'G2', ['G4', 'C5', 'E5', 'A5']],
  ['G2', 'D2', ['F4', 'B4', 'D5', 'G5']],
]

const VIRADA_CAVACO = pattern('x.oxo.x. .xo.x.xo')
const VIRADA_TAMBORIM = pattern('x.x.xx.x .x.x.xx.')
const VIRADA_PANDEIRO = pattern('xoox xoox xoox xoox')

const VIRADA_TUNE: Row[] = [
  [1, 1.5, 'E5', 0.5], [1, 2, 'G5', 0.75], [1, 2.75, 'A5', 0.5], [1, 3.5, 'G5', 1.25],
  [2, 1.5, 'E5', 0.5], [2, 2, 'G5', 0.75], [2, 2.75, 'E5', 0.5], [2, 3.5, 'C#5', 1.25],
  [3, 1.5, 'D5', 0.5], [3, 2, 'F5', 0.75], [3, 2.75, 'A5', 0.5], [3, 3.5, 'F5', 1.25],
  [4, 1.5, 'E5', 0.5], [4, 2, 'D5', 0.75], [4, 2.75, 'B4', 1.5],
  [5, 1.5, 'B4', 0.5], [5, 2, 'E5', 0.75], [5, 2.75, 'G5', 0.5], [5, 3.5, 'B5', 1.25],
  [6, 1.5, 'A5', 0.5], [6, 2, 'G5', 0.75], [6, 2.75, 'E5', 1.5],
  [7, 1.5, 'F5', 0.5], [7, 2, 'D5', 0.5], [7, 2.75, 'E5', 0.5], [7, 3.5, 'D5', 0.75],
  [8, 1, 'C5', 2.5],
  [9, 1, 'A5', 1.5], [9, 2.75, 'C6', 0.5], [9, 3.5, 'A5', 1.25],
  [10, 1, 'Ab5', 1.5], [10, 2.75, 'C6', 0.5], [10, 3.5, 'Ab5', 1.25],
  [11, 1.5, 'G5', 0.5], [11, 2, 'B5', 0.75], [11, 2.75, 'G5', 0.5], [11, 3.5, 'E5', 1.25],
  [12, 1.5, 'A5', 0.5], [12, 2, 'G5', 0.5], [12, 2.75, 'E5', 1.5],
  [13, 1.5, 'D5', 0.5], [13, 2, 'F5', 0.5], [13, 2.75, 'A5', 0.5], [13, 3.5, 'C6', 1.25],
  [14, 1.5, 'B5', 0.5], [14, 2, 'A5', 0.5], [14, 2.75, 'G5', 1.5],
  [15, 1, 'E5', 0.75], [15, 1.75, 'G5', 0.75], [15, 2.5, 'C6', 2],
]

export const virada: TrackDef = {
  bpm: 102,
  stepsPerBeat: 4,
  loopSteps: 16 * 16,
  level: 0.95,
  create(v) {
    const tune = compile(
      [{ events: rows(4, VIRADA_TUNE), play: (voice, t, ev, c) => lead(voice, t, ev.f, ev.len * c.beatDur * 0.85, 0.62, 0.35) }],
      4,
    )
    const chords = VIRADA_CHORDS.map(([root, fifth, strum]) => ({ root: freq(root), fifth: freq(fifth), strum: hz(strum) }))
    return {
      step(e) {
        const bar = Math.floor(e.loopStep / 16)
        const step = e.loopStep % 16
        const chord = chords[bar]
        const t = e.time
        // A volta 1 e as ímpares são só batucada e cavaquinho; nas pares entra a melodia.
        const singing = e.cycle % 2 === 1 || e.cycle < 0

        if (step === 0 || step === 8) surdo(v, t, 0.55, false)
        if (step === 4 || step === 12) surdo(v, t, 1, true)
        if (step === 14 && bar % 2 === 1) surdo(v, t, 0.5, false)

        const jingles = VIRADA_PANDEIRO[step]
        pandeiro(v, t, jingles * (step % 4 === 0 ? 1 : 0.72))
        const tap = VIRADA_TAMBORIM[step]
        if (tap) tamborim(v, t, tap * (singing ? 0.6 : 0.85))

        const strum = VIRADA_CAVACO[step]
        if (strum) cavaquinho(v, t, chord.strum, strum * 0.5, step % 4 === 3)

        // Baixo sincopado: fundamental no 1, quinta no "e" do 2 e de novo no 4.
        if (step === 0) bass(v, t, chord.root * 2, e.beatDur * 0.85, 0.75)
        if (step === 6) bass(v, t, chord.fifth * 2, e.beatDur * 0.4, 0.55)
        if (step === 8) bass(v, t, chord.fifth * 2, e.beatDur * 0.8, 0.65)
        if (step === 14) bass(v, t, chord.root * 2, e.beatDur * 0.4, 0.5)

        if (singing) playCompiled(tune, v, e)
        else if (bar % 4 === 3 && step === 8) {
          cuica(v, t, 420, 760, e.beatDur * 0.45, 0.9)
          cuica(v, t + e.beatDur * 0.75, 780, 430, e.beatDur * 0.6, 0.9)
        }
        // Repique avisando que a volta acabou.
        if (bar === 15 && step >= 12) noiseHit(v, t, { type: 'bandpass', freq: 900, q: 1.3, peak: 0.3, decay: 0.06, wet: 0.15 })
      },
    }
  },
}

// ---------------------------------------------------------------------------
// contagem — a tensão da contagem regressiva (original)
// ---------------------------------------------------------------------------

/** Um degrau por compasso (2 s): a nota pedal sobe enquanto a sala grita. */
const CONTAGEM_STEPS = hz(['D3', 'E3', 'F#3', 'G#3', 'A3', 'A3', 'A3', 'A3'])

export const contagem: TrackDef = {
  // 120 bpm: dois tempos por segundo, cada número da contagem cai num tempo forte.
  bpm: 120,
  stepsPerBeat: 4,
  loopSteps: 8 * 16,
  level: 1,
  create(v) {
    return {
      step(e) {
        const bar = Math.floor(e.loopStep / 16)
        const step = e.loopStep % 16
        const t = e.time
        // De 0 (calmo) a 1 (no quinto compasso, a hora do zero).
        const heat = Math.min(1, (e.loopStep / 16 + 0.4) / 5)
        const root = CONTAGEM_STEPS[bar]

        if (step % 8 === 0) kick(v, t, 0.95)
        if (step % 8 === 6 && heat > 0.4) kick(v, t, 0.5)
        if (step % 4 === 0) tickTock(v, t, 0.6, step % 8 === 0)
        // Cordas em semicolcheias, cada vez mais fortes.
        strings(v, t, root * (step % 4 === 3 ? 2 : 1), e.stepDur * 0.7, 0.55 + heat * 0.65)
        if (step % 8 === 0) bass(v, t, root / 2, e.beatDur * 1.6, 0.8)
        // Rufo de caixa crescendo.
        noiseHit(v, t, { type: 'bandpass', freq: 2100, q: 0.8, peak: 0.05 + heat * 0.2, decay: 0.05, wet: 0.12 })
        if (step === 0) brass(v, t, root * 2, e.beatDur * 0.5, 0.5 + heat * 0.5, 0.35)
        if (bar >= 3 && step % 4 === 2) brass(v, t, root * 3, e.beatDur * 0.22, 0.35 + heat * 0.35, 0.3)
      },
    }
  },
}

// ---------------------------------------------------------------------------
// festa — marchinha de metais em Fá maior (original)
// ---------------------------------------------------------------------------

const FESTA_CHORDS: [string, string, string[]][] = [
  ['F2', 'C3', ['A4', 'C5', 'F5']],
  ['F2', 'C3', ['A4', 'C5', 'F5']],
  ['C3', 'G2', ['G4', 'Bb4', 'E5']],
  ['C3', 'G2', ['G4', 'Bb4', 'E5']],
  ['G2', 'D3', ['G4', 'Bb4', 'D5']],
  ['C3', 'G2', ['G4', 'Bb4', 'E5']],
  ['F2', 'D3', ['A4', 'D5', 'F5']],
  ['C3', 'G2', ['G4', 'Bb4', 'E5']],
  ['F2', 'C3', ['A4', 'C5', 'F5']],
  ['A2', 'E3', ['A4', 'C#5', 'E5']],
  ['D3', 'A2', ['A4', 'D5', 'F5']],
  ['Bb2', 'F2', ['Bb4', 'D5', 'F5']],
  ['F2', 'C3', ['A4', 'C5', 'F5']],
  ['D3', 'A2', ['A4', 'D5', 'F5']],
  ['G2', 'C3', ['G4', 'Bb4', 'E5']],
  ['F2', 'C3', ['A4', 'C5', 'F5']],
]

const FESTA_TUNE: Row[] = [
  [1, 1, 'C5', 0.5], [1, 1.5, 'F5', 0.5], [1, 2, 'A5', 1], [1, 3, 'G5', 0.5], [1, 3.5, 'A5', 0.5], [1, 4, 'F5', 1],
  [2, 1, 'A5', 0.5], [2, 1.5, 'C6', 1.5], [2, 3.5, 'A5', 0.5], [2, 4, 'F5', 1],
  [3, 1, 'E5', 0.5], [3, 1.5, 'G5', 0.5], [3, 2, 'Bb5', 1], [3, 3, 'A5', 0.5], [3, 3.5, 'Bb5', 0.5], [3, 4, 'G5', 1],
  [4, 1, 'E5', 0.5], [4, 1.5, 'G5', 2], [4, 4, 'C5', 1],
  [5, 1, 'D5', 0.5], [5, 1.5, 'G5', 0.5], [5, 2, 'Bb5', 1], [5, 3, 'D6', 1], [5, 4, 'Bb5', 1],
  [6, 1, 'C6', 0.5], [6, 1.5, 'Bb5', 0.5], [6, 2, 'G5', 1], [6, 3, 'E5', 1], [6, 4, 'G5', 1],
  [7, 1, 'A5', 0.5], [7, 1.5, 'G5', 0.5], [7, 2, 'F5', 1], [7, 3, 'D5', 1], [7, 4, 'F5', 1],
  [8, 1, 'E5', 0.5], [8, 1.5, 'F5', 0.5], [8, 2, 'G5', 2],
  [9, 1, 'C6', 1.5], [9, 2.5, 'A5', 0.5], [9, 3, 'C6', 1], [9, 4, 'A5', 1],
  [10, 1, 'C#6', 1.5], [10, 2.5, 'A5', 0.5], [10, 3, 'E5', 2],
  [11, 1, 'D6', 1.5], [11, 2.5, 'A5', 0.5], [11, 3, 'D6', 1], [11, 4, 'F6', 1],
  [12, 1, 'D6', 1], [12, 2, 'Bb5', 1], [12, 3, 'F5', 2],
  [13, 1, 'A5', 0.5], [13, 1.5, 'C6', 0.5], [13, 2, 'F6', 1], [13, 3, 'E6', 0.5], [13, 3.5, 'F6', 0.5], [13, 4, 'C6', 1],
  [14, 1, 'D6', 0.5], [14, 1.5, 'C6', 0.5], [14, 2, 'A5', 1], [14, 3, 'F5', 1], [14, 4, 'A5', 1],
  [15, 1, 'G5', 0.5], [15, 1.5, 'A5', 0.5], [15, 2, 'Bb5', 0.5], [15, 2.5, 'G5', 0.5], [15, 3, 'E5', 1], [15, 4, 'G5', 1],
  [16, 1, 'F5', 2], [16, 3, 'C5', 0.5], [16, 3.5, 'F5', 1],
]

export const festa: TrackDef = {
  bpm: 138,
  stepsPerBeat: 4,
  loopSteps: 16 * 16,
  level: 0.95,
  create(v) {
    const tune = compile(
      [
        {
          events: rows(4, FESTA_TUNE),
          play: (voice, t, ev, c) => {
            const dur = Math.min(ev.len * c.beatDur * 0.8, 0.7)
            brass(voice, t, ev.f, dur, 0.85, 0.28)
            // Terça abaixo não acompanha todo acorde; a oitava encorpa sem errar.
            brass(voice, t, ev.f / 2, dur, 0.5, 0.2)
          },
        },
      ],
      4,
    )
    const chords = FESTA_CHORDS.map(([root, fifth, stab]) => ({ root: freq(root), fifth: freq(fifth), stab: hz(stab) }))
    return {
      step(e) {
        const bar = Math.floor(e.loopStep / 16)
        const step = e.loopStep % 16
        const t = e.time
        const chord = chords[bar]

        if (step % 8 === 0) kick(v, t, 0.9)
        if (step % 8 === 4) snare(v, t, 0.75)
        // Caixa de frevo: rufinho antes da volta do tempo.
        if (step % 8 === 6 || step % 8 === 7) snare(v, t, 0.3)
        if (step % 2 === 0) hat(v, t, step % 4 === 2 ? 0.8 : 0.45, step % 8 === 2)
        if (step === 0 && bar % 8 === 0) {
          noiseHit(v, t, { type: 'highpass', freq: 5200, q: 0.5, peak: 0.26, decay: 1.1, wet: 0.35 })
          bell(v, t, freq('F5'), 0.35, 1.6, 0.4)
        }

        if (step % 8 === 0) bass(v, t, chord.root * 2, e.beatDur * 0.7, 0.8)
        if (step % 8 === 4) bass(v, t, chord.fifth * 2, e.beatDur * 0.6, 0.65)
        // Contratempo do cavaquinho.
        if (step % 4 === 2) cavaquinho(v, t, chord.stab, 0.45, step % 8 === 6)

        playCompiled(tune, v, e)
      },
    }
  },
}
