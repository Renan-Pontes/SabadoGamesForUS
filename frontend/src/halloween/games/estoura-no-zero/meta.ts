import type { HalloweenGameMeta } from '../../engine/types'

export const meta: HalloweenGameMeta = {
  slug: 'estoura-no-zero',
  name: 'Estoura no Zero',
  icon: '🍾',
  tagline: 'A contagem some no meio e só o seu instinto sabe a hora.',
  pitch: 'A contagem some no meio e só o seu instinto sabe a hora. Estoure a champanhe exatamente no zero.',
  howTo: [
    'A TV começa a contagem e, no meio, o número some.',
    'Continue contando na cabeça e toque na garrafa no zero.',
    'O mais perto do zero ganha. Muito cedo, molha a festa inteira.',
  ],
  duration: '5-10 min',
  vibe: 'Festa',
  minPlayers: 2,
  maxPlayers: 15,
  accent: {
    main: '#ffd23f',
    light: '#ffeb9c',
    glow: 'rgba(255, 210, 63, 0.45)',
    contrast: '#2a1e02',
    sigil: '✦',
  },
  options: [
    {
      key: 'rounds',
      label: 'Rodadas',
      help: 'A primeira é simples, a última é a virada e vale o dobro.',
      choices: [
        { value: 5, label: '5 (rápida)' },
        { value: 7, label: '7 (padrão)' },
        { value: 10, label: '10 (réveillon completo)' },
      ],
      default: 7,
    },
    {
      key: 'crazy',
      label: 'Rodadas malucas',
      help: 'A contagem muda de regra: pagode, câmera lenta, TV mentirosa, duplas.',
      choices: [
        { value: true, label: 'Com maluquice' },
        { value: false, label: 'Só a contagem simples' },
      ],
      default: true,
    },
  ],
  music: 'virada',
  victoryMusic: 'festa',
  // O celular precisa saber que a contagem começou antes de o número sumir.
  phonePollMs: 700,
}
