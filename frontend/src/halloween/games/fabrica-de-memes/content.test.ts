import { describe, expect, it } from 'vitest'
import { BAND_HEIGHT, LINE_HEIGHT, MEME_WIDTH, fitCaption, layoutMeme, textWidth } from './caption'
import { IMAGES, OPENERS, ideaStart, imageUrl, slotsOf, wholeIdea } from './content'
import { MAX_CAPTION_CHARS, cleanCaption } from './engine'

type Fs = { readFileSync: (path: URL, encoding: 'utf8') => string; statSync: (path: URL) => { size: number }; readdirSync: (path: URL) => string[] }
const fs = (await import(/* @vite-ignore */ String('node:fs'))) as Fs
const folder = new URL('../../../../public/memes/', import.meta.url)

/** Legendas chatas de encaixar: curta, longa, palavra gigante, emoji e acento. */
const HARD = [
  'oi',
  'K'.repeat(MAX_CAPTION_CHARS),
  'eu fingindo que entendi a regra do jogo que o meu primo explicou 3x',
  'WWWWWWWWWW WWWWWWWWWW WWWWWWWWWW WWWWWWWWWW WWWWWWWWWW WWWWWWWWWW WWW',
  '😂'.repeat(MAX_CAPTION_CHARS),
  'ÇÃÕÉ às 23h59: "tô chegando" 👨‍👩‍👧 (mentira)',
  'inconstitucionalissimamente otorrinolaringologista paralelepípedo',
]

describe('acervo', () => {
  it('tem imagem para a festa toda, com nomes únicos', () => {
    expect(IMAGES.length).toBeGreaterThanOrEqual(45)
    expect(new Set(IMAGES.map((image) => image.id)).size).toBe(IMAGES.length)
  })

  it('cada imagem existe, é leve e está nos créditos', () => {
    const credits = fs.readFileSync(new URL('CREDITOS.md', folder), 'utf8')
    for (const image of IMAGES) {
      expect(imageUrl(image)).toBe(`/memes/${image.id}.webp`)
      expect(fs.statSync(new URL(`${image.id}.webp`, folder)).size, image.id).toBeLessThanOrEqual(110 * 1024)
      expect(credits, image.id).toContain(`\`${image.id}.webp\``)
    }
    // E nada sobrando na pasta sem ficha.
    const files = fs.readdirSync(folder).filter((name) => name.endsWith('.webp'))
    expect(files.sort()).toEqual(IMAGES.map((image) => `${image.id}.webp`).sort())
  })

  it('cada ficha tem texto alternativo e de 2 a 4 ideias que cabem no molde', () => {
    for (const image of IMAGES) {
      expect(image.alt.length, image.id).toBeGreaterThan(10)
      expect(image.ideas.length, image.id).toBeGreaterThanOrEqual(2)
      expect(image.ideas.length, image.id).toBeLessThanOrEqual(4)
      for (const idea of image.ideas) {
        const whole = wholeIdea(idea)
        expect(whole, `${image.id}: ${idea}`).toHaveLength(slotsOf(image).length)
        for (const line of whole) {
          expect(line, image.id).toBe(cleanCaption(line))
          expect(line, image.id).not.toContain('|')
          expect(line.length, image.id).toBeGreaterThan(1)
        }
        // O botão "me dá uma ideia" entrega só o começo da piada.
        const start = ideaStart(idea)
        expect(start.length, `${image.id}: ${idea}`).toBeGreaterThan(2)
        expect(start.trim(), `${image.id}: ${idea}`).not.toBe(whole.join(' '))
      }
    }
    for (const opener of OPENERS) expect(opener.length).toBeLessThan(MAX_CAPTION_CHARS / 2)
  })
})

describe('texto do meme', () => {
  it('conta emoji composto como um só e desconhece maiúscula', () => {
    expect(textWidth('👨‍👩‍👧')).toBeCloseTo(textWidth('😂'))
    expect(textWidth('ação')).toBeCloseTo(textWidth('ACAO'))
  })

  it('texto curto sai grande e texto longo encolhe, sem perder palavra', () => {
    const box = { w: 944, h: 260 }
    const short = fitCaption('oi', box, 132, 34)
    const long = fitCaption(HARD[2], box, 132, 34)
    expect(short.size).toBe(132)
    expect(long.size).toBeLessThan(short.size)
    expect(long.lines.join(' ')).toBe(HARD[2].toUpperCase())
  })

  it('quebra equilibrada: não deixa uma palavrinha sozinha na última linha', () => {
    const { lines } = fitCaption('quando o tio do pavê chega na ceia já rindo', { w: 944, h: 260 }, 132, 34)
    expect(lines.length).toBeGreaterThan(1)
    const widths = lines.map(textWidth)
    expect(Math.min(...widths) / Math.max(...widths)).toBeGreaterThan(0.6)
  })

  it('em toda imagem, todo texto difícil fica dentro do quadro', () => {
    for (const image of IMAGES) {
      for (const raw of HARD) {
        const text = slotsOf(image).map(() => cleanCaption(raw))
        const layout = layoutMeme(image, text)
        expect(layout.width).toBe(MEME_WIDTH)
        expect(layout.blocks).toHaveLength(text.length)
        for (const block of layout.blocks) {
          const top = block.baseline - block.size * 0.82
          const label = `${image.id}: ${raw.slice(0, 20)}`
          expect(block.x - block.width / 2, label).toBeGreaterThanOrEqual(0)
          expect(block.x + block.width / 2, label).toBeLessThanOrEqual(MEME_WIDTH)
          expect(top, label).toBeGreaterThanOrEqual(0)
          expect(top + block.lines.length * block.size * LINE_HEIGHT, label).toBeLessThanOrEqual(layout.height)
          // No balão, o texto não vaza para fora do branco.
          if (block.balloon) {
            expect(block.width, label).toBeLessThanOrEqual(block.balloon.w)
            expect(block.lines.length * block.size * LINE_HEIGHT, label).toBeLessThanOrEqual(block.balloon.h)
          }
        }
        // Em cima e embaixo não se encostam.
        if (image.layout.kind === 'duplo') {
          const [a, b] = layout.blocks
          expect(a.baseline + (a.lines.length - 1) * a.size * LINE_HEIGHT).toBeLessThan(b.baseline - b.size * 0.7)
        }
      }
    }
  })

  it('lugar vazio não vira bloco, e a faixa cresce o quadro', () => {
    const band = IMAGES.find((image) => image.layout.kind === 'faixa')
    if (band) expect(layoutMeme(band, ['']).height).toBe(Math.round((1000 * band.h) / band.w) + BAND_HEIGHT)
    for (const image of IMAGES) expect(layoutMeme(image, slotsOf(image).map(() => '')).blocks).toEqual([])
  })
})
