import type { HalloweenGameMeta } from '../../engine/types'

/**
 * Fábrica de Fogos: dois times, uma esteira na TV para cada um
 * e as peças espalhadas pelos celulares — ninguém monta sozinho.
 */
export const meta: HalloweenGameMeta = {
  slug: 'fabrica-de-presentes',
  name: 'Fábrica de Fogos',
  icon: '🏭',
  tagline: 'Montem o show da virada antes do outro time!',
  pitch: 'Cada celular tem só algumas peças. Gritem quem tem o pavio dourado e montem mais fogos que o outro time.',
  howTo: [
    'A TV mostra o pedido: tubo, estampa, pavio e selo.',
    'Cada peça está no celular de uma pessoa só. Gritem quem tem!',
    'Toque na sua peça quando for a vez dela.',
    'Peça errada vira bagunça. Mais pontos ganha!',
  ],
  duration: '10-20 min',
  vibe: 'Cooperativo',
  minPlayers: 2,
  maxPlayers: 15,
  accent: {
    main: '#ff7a45',
    light: '#ffc29e',
    glow: 'rgba(255, 122, 69, 0.45)',
    contrast: '#2b0d02',
    sigil: '🎇',
  },
  options: [
    {
      key: 'rounds',
      label: 'Rodadas',
      help: 'A cada rodada as peças trocam de dono.',
      choices: [
        { value: 2, label: '2' },
        { value: 3, label: '3' },
        { value: 4, label: '4' },
      ],
      default: 3,
    },
    {
      key: 'minutes',
      label: 'Tempo de cada rodada',
      choices: [
        { value: 2, label: '2 min' },
        { value: 3, label: '3 min' },
        { value: 4, label: '4 min' },
      ],
      default: 3,
    },
    {
      key: 'chaos',
      label: 'Imprevistos',
      help: 'A partir da 2ª rodada: esteira ao contrário, encomenda do camarote, molhou o pavio…',
      choices: [
        { value: true, label: 'Sim' },
        { value: false, label: 'Não' },
      ],
      default: true,
    },
  ],
  music: 'virada',
  victoryMusic: 'festa',
  phonePollMs: 1000,
}
