import type { HalloweenGameMeta } from '../../engine/types'

export const meta: HalloweenGameMeta = {
  slug: 'cidade-dorme',
  name: 'Cidade Dorme',
  icon: '😴',
  tagline: 'Tem penetra na festa. E tem gente capotando no sofá.',
  pitch: 'Réveillon na casa de praia. Os penetras querem todo mundo dormindo antes da meia-noite. Achem eles primeiro!',
  howTo: [
    'Cada um recebe um papel secreto no celular. Alguns são penetras.',
    'A luz cai! No escuro, todo mundo toca em um nome.',
    'A luz volta: alguém capotou, e a TV dá uma pista verdadeira.',
    'Conversem e votem. O mais votado vai embora da festa.',
    'Quem dormiu continua jogando. Expulsem todos os penetras antes da meia-noite!',
  ],
  duration: '7-12 min',
  vibe: 'Dedução',
  minPlayers: 5,
  maxPlayers: 15,
  accent: {
    main: '#4db5ff',
    light: '#b8e2ff',
    glow: 'rgba(77, 181, 255, 0.45)',
    contrast: '#04121f',
    sigil: '☾',
  },
  options: [
    {
      key: 'talkSeconds',
      label: 'Tempo de conversa',
      help: 'Por rodada. Acaba antes se todo mundo tocar em “pronto”.',
      choices: [
        { value: 60, label: '1 min' },
        { value: 75, label: '1 min 15' },
        { value: 90, label: '1 min 30' },
        { value: 120, label: '2 min' },
      ],
      default: 75,
    },
  ],
  music: 'virada',
  victoryMusic: 'festa',
}
