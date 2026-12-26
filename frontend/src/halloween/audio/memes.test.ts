import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { MEMES, MEME_FOR, MEME_GAP_SECONDS, createMemePicker } from './memes'

describe('efeitos de meme', () => {
  it('todo meme tem arquivo, leve o bastante para a TV baixar na hora', () => {
    for (const name of MEMES) {
      const size = fs.statSync(new URL(`../../../public/sfx/${name}.mp3`, import.meta.url)).size
      expect(size, name).toBeGreaterThan(1000)
      expect(size, name).toBeLessThan(90_000)
    }
    for (const entry of Object.values(MEME_FOR)) for (const name of entry.names) expect(MEMES).toContain(name)
  })

  it('deu ruim: o primeiro é sempre o FAAAH', () => {
    expect(createMemePicker(() => 0.9).pick('fail', 0)).toBe('faaah')
  })

  it('respeita a folga e percorre a lista antes de repetir', () => {
    const picker = createMemePicker(() => 0)
    const heard: (string | null)[] = []
    for (let i = 0; i < 5; i += 1) {
      const now = i * MEME_GAP_SECONDS
      heard.push(picker.pick('win', now))
      picker.played(now)
      expect(picker.pick('fail', now + 1)).toBeNull()
    }
    expect(heard).toEqual(['receba', 'wheels', 'uepa', 'animewow', 'receba'])
  })

  it('efeito sem meme e sorteio perdido seguem no som de sempre', () => {
    expect(createMemePicker(() => 0).pick('tick', 0)).toBeNull()
    expect(createMemePicker(() => 0.99).pick('win', 0)).toBeNull()
  })
})
