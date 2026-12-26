import type { HalloweenGameMeta } from '../../engine/types'

export const meta: HalloweenGameMeta = {
  slug: 'duvido-top-10',
  name: 'Duvido! Top 10',
  icon: '🔟',
  tagline: 'Fale um item do top 10 com cara de quem sabe. Ou duvide.',
  pitch: 'Cada um fala um item do top 10. Desconfiou? Duvida! Quem errar perde uma vida, e são só cinco.',
  howTo: [
    'A TV mostra um tema. Só o leitor vê o top 10 no celular.',
    'Na sua vez, fale um item em voz alta e toque em Falei.',
    'Achou que não está na lista? Toque em Duvido antes do próximo falar.',
    'O leitor confere: quem errou perde uma vida.',
    'O último com vida vence a partida.',
  ],
  duration: '10-20 min',
  vibe: 'Festa',
  minPlayers: 2,
  maxPlayers: 15,
  accent: {
    main: '#2fd4c4',
    light: '#a8f3ea',
    glow: 'rgba(47, 212, 196, 0.45)',
    contrast: '#03211e',
    sigil: '✦',
  },
  options: [
    {
      key: 'temas',
      label: 'Temas',
      choices: [
        { value: 'tudo', label: 'De tudo um pouco' },
        { value: 'mundo-brasil', label: 'Mundo, Brasil e história' },
        { value: 'telas', label: 'Cinema, TV, música, games e internet' },
        { value: 'esporte', label: 'Esporte' },
        { value: 'mesa', label: 'Comida e dia a dia' },
        { value: 'ciencia', label: 'Ciência e natureza' },
      ],
      default: 'tudo',
    },
    {
      key: 'nivel',
      label: 'Nível',
      choices: [
        { value: 'facil', label: 'Fácil' },
        { value: 'misturado', label: 'Misturado' },
        { value: 'dificil', label: 'Difícil' },
      ],
      default: 'misturado',
    },
    {
      key: 'vidas',
      label: 'Vidas',
      choices: [
        { value: 3, label: '3 vidas' },
        { value: 5, label: '5 vidas' },
      ],
      default: 5,
    },
    {
      key: 'duracao',
      label: 'Duração',
      help: 'No fim do tempo, os erros valem 2 vidas e os líderes vão para a final. Com 10 ou mais pessoas, evite "Até sobrar um".',
      choices: [
        { value: 'rapida', label: 'Rápida (uns 10 min)' },
        { value: 'normal', label: 'Normal (até uns 20 min)' },
        { value: 'livre', label: 'Até sobrar um (pode ir longe)' },
      ],
      default: 'normal',
    },
    {
      key: 'tempo',
      label: 'Tempo para falar',
      choices: [
        { value: 15, label: '15 segundos' },
        { value: 20, label: '20 segundos' },
        { value: 30, label: '30 segundos' },
      ],
      default: 20,
    },
  ],
  music: 'virada',
  victoryMusic: 'festa',
  // O botão de duvidar precisa aparecer logo que alguém fala.
  phonePollMs: 700,
}
