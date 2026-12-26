import type { HalloweenGameMeta } from '../../engine/types'

/**
 * Rojão-Bomba: a batata quente da Virada. O slug continua 'abobora-bomba'
 * (salas e links antigos seguem funcionando); só o nome e a roupa mudaram.
 */
export const meta: HalloweenGameMeta = {
  slug: 'abobora-bomba',
  name: 'Rojão-Bomba',
  icon: '🧨',
  tagline: 'Batata quente de rojão aceso: fala e passa!',
  pitch: 'Batata quente com rojão aceso. Quem enrola queima só o próprio pavio, até estourar na mão.',
  howTo: [
    'A TV mostra um tema. Com o rojão na mão, fale algo dele.',
    'Falou? Segure o botão do celular para passar o rojão.',
    'Seu pavio só queima enquanto o rojão está com você.',
    'Acabou o pavio, estourou: perde uma vida. Ganha quem sobrar.',
  ],
  duration: '10-25 min',
  vibe: 'Festa',
  minPlayers: 2,
  maxPlayers: 15,
  accent: {
    main: '#ff4057',
    light: '#ffd23f',
    glow: 'rgba(255, 64, 87, 0.5)',
    contrast: '#2a0509',
    sigil: '✦',
  },
  options: [
    {
      key: 'fuse',
      label: 'Pavio',
      help: 'Quanto pavio cada um tem por rodada. Automático: 15 s até 6 pessoas, 12 s até 10, 10 s com mais.',
      choices: [
        { value: 'auto', label: 'Automático' },
        { value: 10, label: '10 s' },
        { value: 15, label: '15 s' },
        { value: 20, label: '20 s' },
      ],
      default: 'auto',
    },
    {
      key: 'lives',
      label: 'Vidas',
      help: 'Perdeu todas, vai pular ondinha 🌊 e só assiste (e torce).',
      choices: [
        { value: 1, label: '1' },
        { value: 2, label: '2' },
        { value: 3, label: '3' },
      ],
      default: 2,
    },
    {
      key: 'mode',
      label: 'Modo',
      help: 'Falar: diga a palavra em voz alta. Digitar: escreva uma palavra nova do tema para passar (ela aparece na TV).',
      choices: [
        { value: 'falar', label: 'Falar' },
        { value: 'digitar', label: 'Digitar' },
      ],
      default: 'falar',
    },
  ],
  music: 'virada',
  victoryMusic: 'festa',
  phonePollMs: 700,
}
