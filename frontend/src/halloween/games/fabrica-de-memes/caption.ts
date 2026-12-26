import type { MemeImage } from './content'

/**
 * O texto do meme: onde vai, que tamanho tem e onde quebra.
 *
 * Tudo em unidades da própria imagem (largura = 1000), com as larguras das
 * letras tiradas do arquivo da fonte. Sem medir nada na tela: a mesma legenda
 * quebra igual na TV, no celular e no teste.
 */

/** Largura do desenho, em unidades. A altura sai da proporção da imagem. */
export const MEME_WIDTH = 1000
export const MEME_FONT = "'Bebas Neue', Impact, 'Arial Narrow', sans-serif"
/** Distância entre linhas, em relação ao corpo da letra. */
export const LINE_HEIGHT = 0.94
/** Altura da faixa branca em cima da imagem (molde "faixa"). */
export const BAND_HEIGHT = 230

/** Largura de cada letra da Bebas Neue (1 = o corpo). Minúscula desenha igual à maiúscula. */
const WIDTHS: Record<string, number> = {
  A: 0.401, B: 0.404, C: 0.383, D: 0.406, E: 0.363, F: 0.344, G: 0.391, H: 0.42, I: 0.192, J: 0.265,
  K: 0.414, L: 0.344, M: 0.538, N: 0.427, O: 0.4, P: 0.386, Q: 0.4, R: 0.403, S: 0.372, T: 0.364,
  U: 0.402, V: 0.382, W: 0.557, X: 0.406, Y: 0.394, Z: 0.362,
  ' ': 0.16, '.': 0.188, ',': 0.188, '!': 0.21, '?': 0.363, ':': 0.188, ';': 0.188, "'": 0.188, '"': 0.336,
  '-': 0.27, '–': 0.3, '…': 0.5, '(': 0.276, ')': 0.276, '/': 0.389, '&': 0.417, '%': 0.589, $: 0.4,
  '#': 0.412, '@': 0.696, '*': 0.422, '+': 0.4, '=': 0.4, '“': 0.336, '”': 0.336, '’': 0.188,
}
const DIGIT = 0.4
const EMOJI = 1.3
/** Letra que a tabela não conhece: palpite largo, para sobrar e não faltar. */
const UNKNOWN = 0.6

/** Emoji composto (família, bandeira, tom de pele) conta como um só. */
const SEGMENTER = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('pt-BR', { granularity: 'grapheme' }) : null

function graphemes(text: string): string[] {
  return SEGMENTER ? Array.from(SEGMENTER.segment(text), (part) => part.segment) : Array.from(text)
}

function glyphWidth(glyph: string): number {
  if (/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(glyph)) return EMOJI
  const base = glyph.normalize('NFD')[0]?.toUpperCase() ?? ''
  if (base >= '0' && base <= '9') return DIGIT
  return WIDTHS[base] ?? UNKNOWN
}

/** A prévia refaz a conta a cada tecla, quase sempre com os mesmos pedaços. */
const measured = new Map<string, number>()

/** Largura do texto com corpo 1. */
export function textWidth(text: string): number {
  const known = measured.get(text)
  if (known !== undefined) return known
  const width = graphemes(text).reduce((sum, glyph) => sum + glyphWidth(glyph), 0)
  if (measured.size > 4000) measured.clear()
  measured.set(text, width)
  return width
}

function wrap(words: readonly string[], limit: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const joined = line ? `${line} ${word}` : word
    if (line && textWidth(joined) > limit) {
      lines.push(line)
      line = word
    } else {
      line = joined
    }
  }
  return line ? [...lines, line] : lines
}

/** Quebra a palavra que sozinha não cabe na linha ("KKKKKKKKKKKK…"). */
function chop(word: string, limit: number): string[] {
  const parts: string[] = []
  let part = ''
  for (const glyph of graphemes(word)) {
    if (part && textWidth(part + glyph) > limit) {
      parts.push(part)
      part = glyph
    } else {
      part += glyph
    }
  }
  return part ? [...parts, part] : parts
}

/** Mesmo número de linhas, mas com larguras parecidas (nada de palavra sozinha embaixo). */
function balance(words: readonly string[], limit: number): string[] {
  let best = wrap(words, limit)
  if (best.length < 2) return best
  const widest = Math.max(...words.map(textWidth))
  for (let width = limit * 0.96; width >= widest; width *= 0.96) {
    const lines = wrap(words, width)
    if (lines.length > best.length) break
    best = lines
  }
  return best
}

export type Fit = { size: number; lines: string[]; width: number; height: number }

/** O maior corpo em que o texto cabe na caixa, já com as linhas quebradas. */
export function fitCaption(text: string, box: { w: number; h: number }, max: number, min: number): Fit {
  const words = text.toLocaleUpperCase('pt-BR').split(/\s+/).filter(Boolean)
  const done = (size: number, lines: string[]): Fit => ({
    size,
    lines,
    width: Math.max(0, ...lines.map(textWidth)) * size,
    height: lines.length * size * LINE_HEIGHT,
  })
  // Primeiro sem cortar palavra nenhuma; se nem no menor corpo couber, corta.
  for (const cut of [false, true]) {
    for (let size = max; size >= min; size -= 2) {
      const limit = box.w / size
      if (!cut && words.some((word) => textWidth(word) > limit)) continue
      const lines = balance(cut ? words.flatMap((word) => chop(word, limit)) : words, limit)
      if (lines.length * size * LINE_HEIGHT <= box.h) return done(size, lines)
    }
  }
  return done(min, wrap(words.flatMap((word) => chop(word, box.w / min)), box.w / min))
}

export type TextBlock = Fit & {
  /** Centro do texto e a linha de base da primeira linha. */
  x: number
  baseline: number
  /** Branco com contorno (em cima da foto) ou preto (faixa e balão). */
  tone: 'outline' | 'ink'
  balloon?: { x: number; y: number; w: number; h: number; tail: [number, number] }
}

export type MemeLayout = {
  width: number
  height: number
  image: { y: number; h: number }
  blocks: TextBlock[]
}

/** Margem lateral do texto sobre a foto. */
const MARGIN = 28

/** A base da primeira linha num bloco que começa em `top` (a letra ocupa ~0,7 do corpo). */
const firstBaseline = (top: number, size: number) => top + size * 0.82

function inkBlock(text: string, box: { x: number; y: number; w: number; h: number }, max: number): TextBlock {
  const fit = fitCaption(text, box, max, 16)
  return { ...fit, x: box.x + box.w / 2, baseline: firstBaseline(box.y + (box.h - fit.height) / 2, fit.size), tone: 'ink' }
}

/** Monta o meme: o tamanho do desenho, onde vai a foto e cada bloco de texto. */
export function layoutMeme(image: Pick<MemeImage, 'w' | 'h' | 'layout'>, text: readonly string[]): MemeLayout {
  const photo = Math.round((MEME_WIDTH * image.h) / image.w)
  const { layout } = image

  if (layout.kind === 'faixa') {
    const box = { x: MARGIN, y: 16, w: MEME_WIDTH - 2 * MARGIN, h: BAND_HEIGHT - 32 }
    return {
      width: MEME_WIDTH,
      height: photo + BAND_HEIGHT,
      image: { y: BAND_HEIGHT, h: photo },
      blocks: text[0] ? [inkBlock(text[0], box, 104)] : [],
    }
  }

  const base = { width: MEME_WIDTH, height: photo, image: { y: 0, h: photo } }
  if (layout.kind === 'balao') {
    return {
      ...base,
      blocks: layout.balloons.flatMap((balloon, index): TextBlock[] => {
        if (!text[index]) return []
        const area = { x: balloon.x * MEME_WIDTH, y: balloon.y * photo, w: balloon.w * MEME_WIDTH, h: balloon.h * photo }
        const pad = 26
        const inner = { x: area.x + pad, y: area.y + pad, w: area.w - 2 * pad, h: area.h - 2 * pad }
        const block = inkBlock(text[index], inner, 84)
        // O balão abraça o texto (com um mínimo, para "oi" não virar uma pílula).
        const w = Math.min(area.w, Math.max(170, block.width + 2 * pad))
        const h = Math.min(area.h, Math.max(96, block.height + 2 * pad))
        return [
          {
            ...block,
            balloon: {
              x: area.x + (area.w - w) / 2,
              y: area.y + (area.h - h) / 2,
              w,
              h,
              tail: [balloon.tail[0] * MEME_WIDTH, balloon.tail[1] * photo],
            },
          },
        ]
      }),
    }
  }

  const box = { w: MEME_WIDTH - 2 * MARGIN, h: photo * (layout.kind === 'duplo' ? 0.28 : 0.32) }
  const place = (raw: string | undefined, where: 'top' | 'bottom'): TextBlock[] => {
    if (!raw) return []
    const fit = fitCaption(raw, box, 132, 34)
    const top = where === 'top' ? 18 : photo - 22 - fit.height
    return [{ ...fit, x: MEME_WIDTH / 2, baseline: firstBaseline(top, fit.size), tone: 'outline' }]
  }
  if (layout.kind === 'cima') return { ...base, blocks: place(text[0], 'top') }
  if (layout.kind === 'baixo') return { ...base, blocks: place(text[0], 'bottom') }
  return { ...base, blocks: [...place(text[0], 'top'), ...place(text[1], 'bottom')] }
}

/** Rabinho do balão: triângulo que sai do meio do balão e aponta para quem fala. */
export function tailPoints(balloon: NonNullable<TextBlock['balloon']>): string {
  const cx = balloon.x + balloon.w / 2
  const cy = balloon.y + balloon.h / 2
  const [tx, ty] = balloon.tail
  const length = Math.hypot(tx - cx, ty - cy) || 1
  const half = Math.min(34, balloon.w * 0.16, balloon.h * 0.3)
  const nx = (-(ty - cy) / length) * half
  const ny = ((tx - cx) / length) * half
  return [
    [cx + nx, cy + ny],
    [tx, ty],
    [cx - nx, cy - ny],
  ]
    .map(([x, y]) => `${Math.round(x)},${Math.round(y)}`)
    .join(' ')
}
