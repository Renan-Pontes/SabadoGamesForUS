import type { HalloweenGameMeta } from '../../engine/types'

export const meta: HalloweenGameMeta = {
  slug: 'nem-a-pau',
  name: 'Nem a Pau!',
  icon: '⚾',
  tagline: 'Chute alto demais e o taco da Virada te acha.',
  pitch: 'Cada um chuta um número maior que o anterior. Exagerou? Grita nem a pau e desce o taco!',
  howTo: [
    'A TV faz uma pergunta que se responde com um número.',
    'Na sua vez, chute um número maior que o último.',
    'Achou exagero? Grite nem a pau e a resposta aparece.',
    'Quem exagerou leva a paulada. Se não exagerou, leva quem gritou.',
    'Cada paulada é um galo na cabeça. Menos galos no fim vence.',
  ],
  duration: '9-16 min',
  vibe: 'Blefe',
  minPlayers: 2,
  maxPlayers: 15,
  accent: {
    main: '#c98b4b',
    light: '#f0cfa3',
    glow: 'rgba(201, 139, 75, 0.45)',
    contrast: '#1f1206',
    sigil: '✦',
  },
  options: [
    {
      key: 'rounds',
      label: 'Rodadas',
      help: 'Cada rodada é uma pergunta e termina numa paulada.',
      choices: [
        { value: 8, label: '8 (uns 9 min)' },
        { value: 10, label: '10 (uns 11 min)' },
        { value: 15, label: '15 (uns 16 min)' },
      ],
      default: 10,
    },
    {
      key: 'mode',
      label: 'Quem pode gritar',
      help: 'Com qualquer um, vale o grito mais rápido e ninguém fica só olhando.',
      choices: [
        { value: 'todos', label: 'Qualquer um' },
        { value: 'vez', label: 'Só quem está na vez' },
      ],
      default: 'todos',
    },
    {
      key: 'secs',
      label: 'Tempo por vez',
      help: 'Acabou o tempo? O relógio grita nem a pau no seu lugar.',
      choices: [
        { value: 15, label: '15 s (frenético)' },
        { value: 25, label: '25 s' },
        { value: 40, label: '40 s (com calma)' },
      ],
      default: 25,
    },
    {
      key: 'spice',
      label: 'Na mosca e capacete',
      help: 'Cravar a resposta tira um galo. Dobrar o número e sobreviver dá um capacete.',
      choices: [
        { value: true, label: 'Com tempero' },
        { value: false, label: 'Só o básico' },
      ],
      default: true,
    },
  ],
  music: 'virada',
  victoryMusic: 'festa',
  // Com a vez trocando toda hora, o celular não pode demorar para saber.
  phonePollMs: 700,
}
