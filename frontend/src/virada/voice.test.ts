import { describe, expect, it } from 'vitest'
import manifest from './voiceManifest.json'
import { voiceKey } from './voice'
import { seasonLines } from './voiceLines'

type Fs = { writeFileSync: (path: string, data: string) => void; existsSync: (path: URL) => boolean }
const fs = (await import(/* @vite-ignore */ String('node:fs'))) as Fs
const env = (globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}

describe('voz gravada da TV', () => {
  const lines = seasonLines()

  it('a chave ignora emoji, espaço e caixa', () => {
    expect(voiceKey('Valendo! 🎆')).toBe(voiceKey('  valendo!'))
    expect(voiceKey('Dez!')).not.toBe(voiceKey('Dois!'))
  })

  it('nenhuma fala tem lacuna de nome ou número', () => {
    for (const { text, from } of lines) expect(text, from).not.toMatch(/undefined|null|NaN|\$\{/)
  })

  // GRAVAR_VOZ=caminho.json npx vitest run src/virada/voice.test.ts → lista para o gravar-voz.py
  it.runIf(env.GRAVAR_VOZ)('exporta as falas para gravar', () => {
    fs.writeFileSync(env.GRAVAR_VOZ as string, JSON.stringify(lines, null, 1))
  })

  it.skipIf(env.GRAVAR_VOZ || Object.keys(manifest).length === 0)('toda fala da temporada está gravada', () => {
    const missing = lines.filter(({ key }) => !(key in manifest)).map(({ from, text }) => `${from}: ${text}`)
    expect(missing).toEqual([])
    for (const { key } of lines) expect(fs.existsSync(new URL(`../../public/voz/${key}.mp3`, import.meta.url)), key).toBe(true)
  })
})
