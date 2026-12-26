import type { HalloweenGameMeta } from '../../engine/types'

export const meta: HalloweenGameMeta = {
  slug: 'fabrica-de-memes',
  name: 'Fábrica de Memes',
  icon: '🖼️',
  tagline: 'Você ganha uma imagem, inventa a legenda, e a mesa julga.',
  pitch: 'Cada um ganha uma imagem e inventa a legenda. A mesa decide quem merece ir para o grupo da família.',
  howTo: [
    'Chega uma imagem no seu celular. Não gostou? Troque até duas vezes.',
    'Escreva a legenda mais engraçada antes de o tempo acabar.',
    'A TV mostra os memes, sem dizer de quem são.',
    'Reaja no celular: morri vale mais, ri vale bem, nem ri vale nada.',
    'O melhor meme da rodada ganha a coroa e pontos extras.',
  ],
  duration: '8-12 min',
  vibe: 'Festa',
  minPlayers: 3,
  maxPlayers: 15,
  accent: {
    main: '#ff5fa8',
    light: '#ffb6d7',
    glow: 'rgba(255, 95, 168, 0.45)',
    contrast: '#2a0416',
    sigil: '✦',
  },
  options: [
    {
      key: 'mode',
      label: 'Imagens',
      help: 'Com a mesma imagem, dá para ver quem teve a melhor ideia.',
      choices: [
        { value: 'own', label: 'Cada um com a sua' },
        { value: 'same', label: 'Todo mundo com a mesma' },
      ],
      default: 'own',
    },
    {
      key: 'rounds',
      label: 'Rodadas',
      help: 'Com 3 rodadas: uns 7 min em 6 pessoas, 8 em 10 e 11 em 15.',
      choices: [
        { value: 2, label: '2' },
        { value: 3, label: '3' },
        { value: 4, label: '4' },
        { value: 5, label: '5' },
      ],
      default: 3,
    },
    {
      key: 'writeSeconds',
      label: 'Tempo para escrever',
      choices: [
        { value: 45, label: '45 s' },
        { value: 60, label: '60 s' },
        { value: 90, label: '90 s' },
      ],
      default: 60,
    },
  ],
  music: 'virada',
  victoryMusic: 'festa',
}
