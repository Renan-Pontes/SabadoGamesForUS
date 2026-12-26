import { THEMES } from './content'

/**
 * Falas da TV, todas fixas (gravadas por uma pessoa). O tema da rodada é
 * lido inteiro, sempre com a mesma frase; quem saiu e quem ganhou ficam só
 * na tela, sem nome na fala.
 */

export function themeSpoken(id: number): string {
  return `O tema é: ${(THEMES[id] ?? THEMES[0]).text}.`
}

const OUT = [
  'Acabaram as vidas! Agora é só pular ondinha e torcer.',
  'Mais um fora! A torcida da areia ganhou reforço.',
  'Esse já virou plateia. Passa a farofa para ele!',
  'Foi de rojão! Um a menos na roda.',
] as const

const FINAL = {
  um: ['Fim de jogo! Temos um sobrevivente do rojão.', 'Acabou! Alguém chegou inteiro no ano novo.'],
  varios: ['Fim de jogo! Olhem na TV quem sobreviveu ao rojão.'],
  ninguem: ['Fim de jogo! O rojão ganhou de todo mundo.'],
} as const

export function outSpoken(round: number): string {
  return OUT[(Math.max(1, round) - 1) % OUT.length]
}

/** `count`: quantos venceram; `round` só alterna a frase. */
export function finalSpoken(count: number, round: number): string {
  if (count === 0) return FINAL.ninguem[0]
  if (count > 1) return FINAL.varios[0]
  return FINAL.um[Math.abs(round) % FINAL.um.length]
}

export const VOICE_LINES: readonly string[] = [
  ...THEMES.map((_, id) => themeSpoken(id)),
  ...OUT,
  ...Object.values(FINAL).flat(),
]
