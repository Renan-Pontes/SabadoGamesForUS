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
  'receba', 'uepa', 'animewow', 'vineboom', 'punch', 'cano', 'grilo',
  // Só para quem foi massacrado (última vida, eliminação, erro gigante): ver MASSACRE.
  'carlitos', 'brutal',
  // Dexter: o suspense de quando alguém duvida.
  'dexter',
  // O Mentalista: o time matou a dica inteira no Palavra-Chave.
  'mentalista',
  // "Men-ta-lis-ta": reveza no Palavra-Chave; espião que adivinha o lugar; nível sem erro na Mente da Virada.
  'lista',
  // Homem-Aranha: a lista do Duvido! abrindo uma por uma.
  'aranha',
  // Rizz: a carta vencedora do Foi Sem Querer. De novo: o mesmo campeão repetiu o jogo (framework/champions.ts).
  'rizz', 'denovo',
  // A batidinha que abre a Fábrica de Memes.
  'hub',
  // Agora fudeu: viraram a palavra morta.
  'fudeu',
  // Burning Memory: repetiu o que já tinham falado no Duvido! Evil Morty: o meme coroado da rodada.
  'memoria', 'morty',
  // Giorno: virada épica (NA MOSCA; acusado na última vida que estava certo). To be continued: expulsaram um inocente.
  'giorno', 'continua',
  // Toguro triste: alguém caiu durante a noite na Cidade Dorme.
  'toguro',
  // Love me: alguém entregou a vitória para o outro lado.
  'loveme',
  // Aura: o campeão farmando aura no fim da partida (framework/AuraMoment.tsx).
  'aura',
  // Vitória do Happy Wheels.
  'wheels',
] as const

export type MemeName = (typeof MEMES)[number]

/** Alguém foi massacrado: os dois se revezam. */
export const MASSACRE: readonly MemeName[] = ['carlitos', 'brutal']

export const memeUrl = (name: MemeName) => `${import.meta.env.BASE_URL}sfx/${name}.mp3`

/** Que memes podem entrar no lugar de cada efeito, e com que chance. O primeiro da lista abre a noite. */
export const MEME_FOR: Partial<Record<SfxName, { chance: number; names: readonly MemeName[] }>> = {
  fail: { chance: 1, names: ['faaah', 'bruh', 'calma', 'xiii', 'faaah', 'rapaz', 'morreu', 'brincadeira'] },
  win: { chance: 0.7, names: ['receba', 'wheels', 'uepa', 'animewow'] },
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
