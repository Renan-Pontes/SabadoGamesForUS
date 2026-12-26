import type { HalloweenGameMeta } from '../../engine/types'

export const meta: HalloweenGameMeta = {
  slug: 'finge-que-sabe',
  name: 'Finge que Sabe',
  icon: '🙋',
  tagline: 'Três, dois, um, já! Todo mundo obedece à ordem secreta. Um só está fingindo.',
  pitch: 'Todo mundo recebe uma ordem secreta e faz o gesto junto. Um de vocês não sabe a ordem e está fingindo!',
  howTo: [
    'Leia a ordem secreta no celular. Um de vocês só sabe o gesto.',
    'No já, todos fazem o gesto ao mesmo tempo e seguram.',
    'A TV revela a ordem. Cobrem explicação de todo mundo!',
    'Votem em quem fingiu. Quem for inocentado sai da lista.',
    'O fingidor tenta escapar por até três gestos seguidos.',
  ],
  duration: '10-15 min',
  vibe: 'Blefe',
  minPlayers: 3,
  maxPlayers: 15,
  accent: {
    main: '#a78bfa',
    light: '#d9ccff',
    glow: 'rgba(167, 139, 250, 0.45)',
    contrast: '#140a2e',
    sigil: '✦',
  },
  options: [
    {
      key: 'rounds',
      label: 'Rodadas',
      help: 'Cada rodada tem outro fingidor e até três gestos.',
      choices: [
        { value: 3, label: '3' },
        { value: 4, label: '4' },
        { value: 6, label: '6' },
      ],
      default: 4,
    },
    {
      key: 'talkSeconds',
      label: 'Tempo de interrogatório',
      help: 'Antes de cada votação. Se todos ficarem prontos, ela abre antes.',
      choices: [
        { value: 20, label: '20 s' },
        { value: 30, label: '30 s' },
        { value: 45, label: '45 s' },
      ],
      default: 30,
    },
    {
      key: 'chaos',
      label: 'Rodadas malucas',
      help: 'De vez em quando, todo mundo finge ou ninguém finge. A TV só conta no fim.',
      choices: [
        { value: true, label: 'Sim' },
        { value: false, label: 'Não' },
      ],
      default: true,
    },
  ],
  music: 'virada',
  victoryMusic: 'festa',
  // O "já" precisa chegar em todo mundo quase junto.
  phonePollMs: 1000,
}
