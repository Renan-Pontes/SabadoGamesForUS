import type { HalloweenGameMeta } from '../../engine/types'

export const meta: HalloweenGameMeta = {
  slug: 'quem-e-mais-provavel',
  name: 'Quem É Mais Provável?',
  icon: '👉',
  tagline: 'A assembleia do condomínio vai decidir: quem da mesa faria isso?',
  pitch: 'Quem da mesa é mais provável de esquecer a própria senha na virada? Todo mundo aponta, a TV entrega.',
  howTo: [
    'A TV pergunta quem da mesa é mais provável de fazer algo.',
    'Aponte alguém no celular. Vale apontar para você mesmo.',
    'Quem recebe mais votos leva o troféu da vergonha.',
    'Votou com a maioria? Um ponto. Se entregou e acertou? Três.',
    'No fim, a turma inteira ganha um retrato com título.',
  ],
  duration: '8-12 min',
  vibe: 'Festa',
  minPlayers: 3,
  maxPlayers: 15,
  accent: {
    main: '#ff8f1f',
    light: '#ffd0a0',
    glow: 'rgba(255, 143, 31, 0.45)',
    contrast: '#2a1402',
    sigil: '✦',
  },
  options: [
    {
      key: 'rounds',
      label: 'Rodadas',
      help: 'Cada rodada é uma pergunta. A última vale o dobro.',
      choices: [
        { value: 6, label: '6 (rápida)' },
        { value: 10, label: '10 (padrão)' },
        { value: 14, label: '14 (longa)' },
      ],
      default: 10,
    },
    {
      key: 'level',
      label: 'Nível da zoeira',
      help: 'Sem filtro é para maiores de 18: bebida, ficante e ex.',
      choices: [
        { value: 'leve', label: 'Leve (família na sala)' },
        { value: 'misto', label: 'Leve + ácido' },
        { value: 'semfiltro', label: 'Sem filtro (18+)' },
      ],
      default: 'misto',
    },
    {
      key: 'specials',
      label: 'Rodadas especiais',
      help: 'Duelo, voto aberto e “quem é menos provável”.',
      choices: [
        { value: true, label: 'Com especiais' },
        { value: false, label: 'Só a votação' },
      ],
      default: true,
    },
  ],
  music: 'virada',
  victoryMusic: 'festa',
}
