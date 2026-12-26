import type { HalloweenGameMeta } from '../../engine/types'

export const meta: HalloweenGameMeta = {
  slug: 'retrato-assombrado',
  name: 'Retrato da Virada',
  icon: '🎨',
  tagline: 'O museu do meme abriu. Um dos artistas não faz ideia do que está pintando.',
  pitch: 'Todo mundo desenha a mesma palavra, menos o impostor, que só copia. Rabisque sem entregar e descubra o falsário.',
  howTo: [
    'Todos veem a categoria; só o impostor fica sem a palavra.',
    'Todo mundo desenha junto no celular, em duas etapas.',
    'No meio, a TV mostra os desenhos: o impostor aproveita para copiar.',
    'Na exposição do museu, votem em quem é o impostor.',
    'Se escapar, ele pontua. Se for pego, ainda pode chutar a palavra.',
  ],
  duration: '10-15 min',
  vibe: 'Blefe',
  minPlayers: 3,
  maxPlayers: 15,
  accent: {
    main: '#3ee08f',
    light: '#c0f9d9',
    glow: 'rgba(62, 224, 143, 0.45)',
    contrast: '#03190b',
    sigil: '✎',
  },
  options: [
    {
      key: 'rounds',
      label: 'Rodadas',
      help: 'Cada rodada: palavra secreta, desenho em duas etapas e votação (~3 min).',
      choices: [
        { value: 3, label: '3' },
        { value: 4, label: '4' },
        { value: 5, label: '5' },
      ],
      default: 4,
    },
    {
      key: 'chaos',
      label: 'Rodadas malucas',
      help: 'De vez em quando, todo mundo (ou ninguém) é impostor. Coisa de fim de ano!',
      choices: [
        { value: true, label: 'Sim' },
        { value: false, label: 'Não' },
      ],
      default: true,
    },
  ],
  music: 'virada',
  victoryMusic: 'festa',
}
