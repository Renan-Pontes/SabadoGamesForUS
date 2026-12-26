import type { HalloweenGameMeta } from '../../engine/types'

export const meta: HalloweenGameMeta = {
  slug: 'intruso-no-grupo',
  name: 'Intruso no Grupo',
  icon: '💬',
  tagline: 'Todo mundo sabe o assunto do grupo. O intruso finge que sabe.',
  pitch: 'Todo mundo sabe o assunto do grupo, menos o intruso. Descubram quem está fingindo e removam do grupo!',
  howTo: [
    'Todos recebem o mesmo assunto secreto. O intruso só recebe a categoria.',
    'Mande uma mensagem sobre o assunto, sem entregar qual é.',
    'Leiam a conversa na TV e mandem mais uma mensagem.',
    'Conversem e votem em quem deve ser removido do grupo.',
    'O intruso pego ainda pode adivinhar o assunto e roubar os pontos.',
  ],
  duration: '10-15 min',
  vibe: 'Dedução',
  minPlayers: 3,
  maxPlayers: 15,
  accent: {
    main: '#25d366',
    light: '#9af0bb',
    glow: 'rgba(37, 211, 102, 0.45)',
    contrast: '#03210f',
    sigil: '✦',
  },
  options: [
    {
      key: 'rounds',
      label: 'Rodadas',
      help: 'Cada rodada é um grupo novo, com outro assunto e outro intruso.',
      choices: [
        { value: 2, label: '2' },
        { value: 3, label: '3' },
        { value: 4, label: '4' },
        { value: 6, label: '6' },
      ],
      default: 3,
    },
    {
      key: 'talkSeconds',
      label: 'Tempo de conversa',
      help: 'Antes da votação. Se todos ficarem prontos, a enquete abre antes.',
      choices: [
        { value: 30, label: '30 s' },
        { value: 45, label: '45 s' },
        { value: 75, label: '1 min 15' },
      ],
      default: 45,
    },
    {
      key: 'chaos',
      label: 'Rodadas malucas',
      help: 'De vez em quando: dois intrusos, todo mundo intruso ou nenhum. Ninguém avisa.',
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
