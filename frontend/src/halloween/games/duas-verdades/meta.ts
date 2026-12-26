import type { HalloweenGameMeta } from '../../engine/types'

export const meta: HalloweenGameMeta = {
  slug: 'duas-verdades',
  name: 'Duas Verdades, Uma Mentira',
  icon: '🤞',
  tagline: 'História de pescador na fogueira da praia. Uma das três é lorota.',
  pitch: 'Conte três coisas sobre você, duas verdadeiras e uma inventada, e descubra quem mente com a cara mais lavada da mesa.',
  howTo: [
    'No celular, escreva três frases sobre você: duas verdades e uma mentira.',
    'Na sua vez, as suas frases aparecem grandes na TV.',
    'Os outros fazem perguntas e votam: qual é a mentira?',
    'Quem acerta ganha um ponto. O autor ganha um por pessoa enganada.',
  ],
  duration: '10-20 min',
  vibe: 'Blefe',
  minPlayers: 3,
  maxPlayers: 15,
  accent: {
    main: '#ff8f6b',
    light: '#ffd3c2',
    glow: 'rgba(255, 143, 107, 0.45)',
    contrast: '#2a1104',
    sigil: '✌',
  },
  options: [
    {
      key: 'turns',
      label: 'Quantos jogadores aparecem',
      help: 'Com muita gente, sorteie só alguns para a partida não ficar longa.',
      choices: [
        { value: 0, label: 'Todos' },
        { value: 6, label: '6' },
        { value: 10, label: '10' },
      ],
      default: 0,
    },
    {
      key: 'talkSeconds',
      label: 'Tempo de papo',
      help: 'Por vez: a mesa conversa e vota qual é a mentira.',
      choices: [
        { value: 30, label: '30 s' },
        { value: 45, label: '45 s' },
        { value: 60, label: '60 s' },
      ],
      default: 45,
    },
  ],
  music: 'virada',
  victoryMusic: 'festa',
}
