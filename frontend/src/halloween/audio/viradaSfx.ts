import { holdEnv, noiseHit, patch, pluckEnv, startNoise } from './synth'
import type { Voice } from './synth'

/**
 * Efeitos da Virada 2027: rojão subindo, fogo estourando, rolha de
 * champanhe, galera gritando e corneta de festa. Mesmo contrato dos outros
 * (sfx.ts): agendam a partir de `t` e devolvem a duração.
 */

/** Rojão subindo: assobio que sobe e treme, com o chiado da pólvora atrás. */
export function rocket(v: Voice, t: number, vol: number): number {
  const dur = 0.95
  const pitch = 0.9 + Math.random() * 0.25
  const p = patch(v)
  const osc = p.osc('sine', 620 * pitch)
  osc.frequency.setValueAtTime(620 * pitch, t)
  osc.frequency.exponentialRampToValueAtTime(2500 * pitch, t + dur * 0.85)
  osc.frequency.exponentialRampToValueAtTime(2100 * pitch, t + dur)
  const lfo = p.osc('sine', 23)
  const depth = p.gain(38)
  lfo.connect(depth).connect(osc.frequency)
  const whistle = p.gain(0)
  holdEnv(whistle.gain, t, 0.11 * vol, 0.12, dur * 0.75, dur * 0.25)
  osc.connect(whistle)

  const hiss = p.noise('white')
  const band = p.filter('bandpass', 1400, 1.1)
  band.frequency.setValueAtTime(1100, t)
  band.frequency.exponentialRampToValueAtTime(4200, t + dur)
  const air = p.gain(0)
  // Forte na largada, sumindo na subida.
  pluckEnv(air.gain, t, 0.3 * vol, 0.02, dur * 0.95)
  hiss.connect(band).connect(air)

  p.toOut(whistle, 0.35)
  p.toOut(air, 0.2)
  for (const source of [osc, lfo]) {
    source.start(t)
    source.stop(t + dur + 0.05)
  }
  startNoise(hiss, t, t + dur + 0.05)
  p.finish()
  return dur
}

/** Fogo estourando ao longe: pancada grave, o ar abrindo e a chuva de estalinhos. */
export function firework(v: Voice, t: number, vol: number): number {
  const size = 0.85 + Math.random() * 0.35
  const p = patch(v)
  const thump = p.osc('sine', 130 / size)
  thump.frequency.setValueAtTime(130 / size, t)
  thump.frequency.exponentialRampToValueAtTime(38, t + 0.28)
  const body = p.gain(0)
  const drive = p.shaper(2.2)
  const post = p.gain(0.5)
  pluckEnv(body.gain, t, 0.95 * vol, 0.004, 0.5 * size)
  thump.connect(body).connect(drive).connect(post)
  p.toOut(post, 0.3)

  const blast = p.noise('brown')
  const low = p.filter('lowpass', 1800, 0.6)
  low.frequency.setValueAtTime(2600, t)
  low.frequency.exponentialRampToValueAtTime(260, t + 0.7)
  const air = p.gain(0)
  pluckEnv(air.gain, t, 0.85 * vol, 0.004, 0.75 * size)
  blast.connect(low).connect(air)
  p.toOut(air, 0.5)
  thump.start(t)
  thump.stop(t + 0.75)
  startNoise(blast, t, t + 0.95)
  p.finish()

  // Estalinhos: cada um num lugar do ar, mais ralos no fim.
  const crackles = 13
  for (let i = 0; i < crackles; i += 1) {
    const at = t + 0.28 + Math.pow(i / crackles, 1.35) * 1.15 + Math.random() * 0.06
    noiseHit(v, at, {
      type: 'bandpass',
      freq: 3200 + Math.random() * 4200,
      q: 2.4,
      peak: (0.42 - i * 0.02) * vol,
      attack: 0.001,
      decay: 0.03 + Math.random() * 0.03,
      wet: 0.35,
    })
  }
  return 1.6
}

/** Rolha: o "plóc" gordo e a espuma chiando. */
export function cork(v: Voice, t: number, vol: number): number {
  const p = patch(v)
  const pop = p.osc('sine', 260)
  // Sobe num estalo: é a boca da garrafa abrindo.
  pop.frequency.setValueAtTime(240, t)
  pop.frequency.exponentialRampToValueAtTime(980, t + 0.035)
  pop.frequency.exponentialRampToValueAtTime(420, t + 0.1)
  const gain = p.gain(0)
  pluckEnv(gain.gain, t, 0.75 * vol, 0.003, 0.11)
  pop.connect(gain)
  p.toOut(gain, 0.25)

  const fizz = p.noise('white')
  const high = p.filter('highpass', 5200, 0.6)
  const foam = p.gain(0)
  foam.gain.setValueAtTime(0, t)
  foam.gain.linearRampToValueAtTime(0.13 * vol, t + 0.12)
  foam.gain.linearRampToValueAtTime(0.05 * vol, t + 0.6)
  foam.gain.linearRampToValueAtTime(0, t + 1.15)
  fizz.connect(high).connect(foam)
  p.toOut(foam, 0.1)
  pop.start(t)
  pop.stop(t + 0.16)
  startNoise(fizz, t, t + 1.2)
  p.finish()

  noiseHit(v, t, { type: 'bandpass', freq: 1500, q: 1.2, peak: 0.6 * vol, attack: 0.001, decay: 0.035, wet: 0.2 })
  return 1.2
}

/** Uma garganta da multidão: "ê" sustentado que sobe e desce. */
function shout(v: Voice, t: number, vol: number, f0: number, dur: number, pan: number) {
  const p = patch(v)
  const voice = p.osc('sawtooth', f0)
  voice.frequency.setValueAtTime(f0 * 0.82, t)
  voice.frequency.linearRampToValueAtTime(f0 * 1.12, t + dur * 0.35)
  voice.frequency.linearRampToValueAtTime(f0 * 0.9, t + dur)
  const wobble = p.osc('sine', 5 + Math.random() * 2.5)
  const depth = p.gain(f0 * 0.02)
  wobble.connect(depth).connect(voice.frequency)
  const out = p.gain(0)
  // Vogal "ê": 480 e 2000 Hz.
  for (const [formant, level] of [
    [480, 1],
    [2000, 0.5],
  ] as const) {
    const band = p.filter('bandpass', formant * (0.92 + Math.random() * 0.16), 4)
    const gain = p.gain(level)
    voice.connect(band).connect(gain).connect(out)
  }
  holdEnv(out.gain, t, vol, dur * 0.2, dur * 0.55, dur * 0.45)
  const side = p.pan(pan)
  out.connect(side)
  p.toOut(side, 0.45)
  for (const source of [voice, wobble]) {
    source.start(t)
    source.stop(t + dur + 0.1)
  }
  p.finish()
}

/** A galera: um monte de "êêê", o bafo da multidão, palmas e dois assobios. */
export function cheer(v: Voice, t: number, vol: number): number {
  const dur = 2.6
  const voices = [196, 233, 262, 311, 349, 415, 494, 554]
  voices.forEach((f0, i) => {
    const start = t + Math.random() * 0.3
    shout(v, start, 0.16 * vol, f0 * (0.96 + Math.random() * 0.08), dur - 0.55 - Math.random() * 0.35, ((i % 4) - 1.5) * 0.5)
  })

  const p = patch(v)
  const crowd = p.noise('white')
  const band = p.filter('bandpass', 1300, 0.7)
  const swell = p.gain(0)
  swell.gain.setValueAtTime(0, t)
  swell.gain.linearRampToValueAtTime(0.2 * vol, t + 0.35)
  swell.gain.linearRampToValueAtTime(0.13 * vol, t + dur * 0.6)
  swell.gain.linearRampToValueAtTime(0, t + dur)
  crowd.connect(band).connect(swell)
  p.toOut(swell, 0.3)
  startNoise(crowd, t, t + dur + 0.05)
  p.finish()

  for (let i = 0; i < 16; i += 1) {
    noiseHit(v, t + 0.35 + i * 0.125 + Math.random() * 0.05, {
      type: 'bandpass',
      freq: 1100 + Math.random() * 900,
      q: 1.4,
      peak: 0.22 * vol * (1 - i / 26),
      decay: 0.04,
      wet: 0.3,
    })
  }

  for (const [offset, base] of [
    [0.45, 1750],
    [1.15, 2050],
  ] as const) {
    const w = patch(v)
    const whistle = w.osc('sine', base)
    whistle.frequency.setValueAtTime(base, t + offset)
    whistle.frequency.linearRampToValueAtTime(base * 1.5, t + offset + 0.16)
    whistle.frequency.linearRampToValueAtTime(base * 0.95, t + offset + 0.5)
    const gain = w.gain(0)
    holdEnv(gain.gain, t + offset, 0.06 * vol, 0.04, 0.38, 0.12)
    whistle.connect(gain)
    w.toOut(gain, 0.4)
    whistle.start(t + offset)
    whistle.stop(t + offset + 0.55)
    w.finish()
  }
  return dur
}

/** Corneta de festa: "fué, fué, fuééé", anasalada e meio desafinada. */
export function horn(v: Voice, t: number, vol: number): number {
  const blows: [number, number, number][] = [
    [0, 0.16, 392],
    [0.22, 0.16, 392],
    [0.46, 0.62, 466],
  ]
  for (const [offset, dur, f0] of blows) {
    const start = t + offset
    const p = patch(v)
    const out = p.gain(0)
    const nose = p.filter('bandpass', 1150, 1.6)
    const bright = p.filter('peaking', 2400, 1.2)
    bright.gain.value = 9
    nose.connect(bright).connect(out)
    for (const detune of [-9, 11]) {
      const reed = p.osc('sawtooth', f0)
      reed.detune.value = detune
      reed.frequency.setValueAtTime(f0 * 0.78, start)
      reed.frequency.exponentialRampToValueAtTime(f0, start + 0.05)
      // A última murcha no fim, como toda corneta de papel.
      if (dur > 0.4) reed.frequency.linearRampToValueAtTime(f0 * 0.93, start + dur)
      reed.connect(nose)
      reed.start(start)
      reed.stop(start + dur + 0.1)
    }
    holdEnv(out.gain, start, 0.2 * vol, 0.02, dur, 0.06)
    p.toOut(out, 0.2)
    p.finish()
  }
  return 1.2
}
