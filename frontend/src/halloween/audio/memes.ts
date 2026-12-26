import type { SfxName } from './types'

/**
 * Efeitos de meme da TV: gravações curtas em public/sfx, no lugar de alguns
 * efeitos sintetizados. Deu ruim = "FAAAH"; ganhou = "Receba!".
 *
 * Só na TV, com folga entre um e outro (meme repetido perde a graça). Sem o
 * arquivo carregado, toca o efeito sintetizado de sempre.
 */
export const MEMES = [
  'faaah', 'bruh', 'calma', 'xiii', 'rapaz', 'morreu', 'brincadeira',
  'receba', 'uepa', 'animewow', 'vineboom', 'bonk', 'cano', 'grilo',
  // Pobre Carlitos: só para quem foi massacrado (última vida, eliminação, erro gigante).
  'carlitos',
] as const

export type MemeName = (typeof MEMES)[number]

export const memeUrl = (name: MemeName) => `${import.meta.env.BASE_URL}sfx/${name}.mp3`

/** Que memes podem entrar no lugar de cada efeito, e com que chance. O primeiro da lista abre a noite. */
export const MEME_FOR: Partial<Record<SfxName, { chance: number; names: readonly MemeName[] }>> = {
  fail: { chance: 1, names: ['faaah', 'bruh', 'calma', 'xiii', 'faaah', 'rapaz', 'morreu', 'brincadeira'] },
  win: { chance: 0.5, names: ['receba', 'uepa', 'animewow'] },
  boom: { chance: 0.5, names: ['vineboom'] },
  clang: { chance: 0.5, names: ['cano'] },
}

export const MEME_GAP_SECONDS = 5

/** Sorteia o meme da vez: respeita a folga e percorre a lista toda antes de repetir. */
export function createMemePicker(rng: () => number = Math.random) {
  const turn = new Map<SfxName, number>()
  let last = -Infinity
  return {
    /** Meme para tocar no lugar de `sfx` em `now` (segundos), ou null. */
    pick(sfx: SfxName, now: number): MemeName | null {
      const entry = MEME_FOR[sfx]
      if (!entry || now - last < MEME_GAP_SECONDS || rng() >= entry.chance) return null
      const index = turn.get(sfx) ?? 0
      turn.set(sfx, index + 1)
      return entry.names[index % entry.names.length]
    },
    /** Um meme tocou agora: conta para a folga. */
    played(now: number) {
      last = now
    },
  }
}
