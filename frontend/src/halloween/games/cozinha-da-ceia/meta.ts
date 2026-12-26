import type { HalloweenGameMeta } from '../../engine/types'

/**
 * Ceia da Virada: dois times cozinhando a ceia de Ano-Novo contra
 * o relógio. Cada celular é um par de mãos numa estação; a TV é a cozinha.
 */
export const meta: HalloweenGameMeta = {
  slug: 'cozinha-da-ceia',
  name: 'Ceia da Virada',
  icon: '🧑‍🍳',
  tagline: 'Time contra time: a ceia sai antes da meia-noite!',
  pitch: 'Cada celular é uma estação da cozinha. O time que gritar melhor entrega mais pratos, sem queimar a farofa.',
  howTo: [
    'Cada time tem uma cozinha na TV e uma fila de pedidos.',
    'Seu celular é uma estação: tábua, tigela, fogão, forno ou balcão.',
    'Toque para preparar. No fogo, tire antes de queimar.',
    'No balcão, monte e entregue. Mais pontos ganha a rodada.',
  ],
  duration: '10-20 min',
  vibe: 'Cooperativo',
  minPlayers: 2,
  maxPlayers: 15,
  accent: {
    main: '#ff9f43',
    light: '#ffe0b8',
    glow: 'rgba(255, 159, 67, 0.45)',
    contrast: '#2a1402',
    sigil: '✦',
  },
  options: [
    {
      key: 'minutes',
      label: 'Tempo de cozinha',
      help: 'Quanto dura cada rodada de pedidos.',
      choices: [
        { value: 2, label: '2 min' },
        { value: 3, label: '3 min' },
        { value: 4, label: '4 min' },
      ],
      default: 3,
    },
    {
      key: 'rounds',
      label: 'Rodadas',
      help: 'Melhor de N: quem ganhar a maioria das rodadas leva a ceia.',
      choices: [
        { value: 1, label: '1' },
        { value: 3, label: 'Melhor de 3' },
        { value: 5, label: 'Melhor de 5' },
      ],
      default: 3,
    },
    {
      key: 'chaos',
      label: 'Imprevistos',
      help: 'Da 2ª rodada em diante: acabou o gás, a vó chegou, o primo trouxe doze amigos...',
      choices: [
        { value: true, label: 'Sim' },
        { value: false, label: 'Não' },
      ],
      default: true,
    },
  ],
  music: 'virada',
  victoryMusic: 'festa',
  // Toque de cozinha pede resposta rápida (o mínimo do servidor gratuito).
  phonePollMs: 1000,
}
