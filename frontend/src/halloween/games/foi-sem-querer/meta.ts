import type { HalloweenGameMeta } from '../../engine/types'

export const meta: HalloweenGameMeta = {
  slug: 'foi-sem-querer',
  name: 'Foi Sem Querer',
  icon: '🃏',
  tagline: '18+. Complete a frase com a pior carta da sua mão.',
  pitch: 'Só para maiores de 18. A TV mostra a carta preta e vocês completam com a pior branca da mão. Ganha quem fizer a mesa passar vergonha rindo.',
  howTo: [
    'A TV mostra uma frase com lacuna. Oito cartas brancas chegam no celular.',
    'Mão ruim? Troque algumas cartas antes de jogar.',
    'Jogue em segredo a carta que deixa a frase mais errada.',
    'A mesa vota na melhor, ou o leitor da rodada escolhe.',
    'Ganhou a rodada, ganhou um ponto. Empate dá ponto a todos.',
  ],
  duration: '10-20 min',
  vibe: 'Festa',
  minPlayers: 3,
  maxPlayers: 15,
  accent: {
    main: '#ff3b30',
    light: '#ffb3ae',
    glow: 'rgba(255, 59, 48, 0.45)',
    contrast: '#2a0503',
    sigil: '✦',
  },
  options: [
    {
      key: 'mode',
      label: 'Quem escolhe a melhor?',
      help: 'Leitor: a cada rodada alguém lê as cartas em voz alta e escolhe a vencedora.',
      choices: [
        { value: 'vote', label: 'Votação' },
        { value: 'reader', label: 'Leitor' },
      ],
      default: 'vote',
    },
    {
      key: 'end',
      label: 'A partida vai até',
      help: 'Com 8 rodadas de votação: uns 11 min em 5 pessoas, 15 em 10 e 18 em 15. No Leitor, mais.',
      choices: [
        { value: 'r5', label: '5 rodadas' },
        { value: 'r8', label: '8 rodadas' },
        { value: 'r12', label: '12 rodadas' },
        { value: 'p3', label: '3 pontos' },
        { value: 'p5', label: '5 pontos' },
      ],
      default: 'r8',
    },
    {
      key: 'swap',
      label: 'Trocar cartas por rodada',
      choices: [
        { value: 0, label: 'Nenhuma' },
        { value: 2, label: 'Até 2' },
        { value: 3, label: 'Até 3' },
        { value: 5, label: 'Todas' },
      ],
      default: 3,
    },
    {
      key: 'playSeconds',
      label: 'Tempo para jogar',
      choices: [
        { value: 45, label: '45 s' },
        { value: 60, label: '60 s' },
        { value: 90, label: '90 s' },
      ],
      default: 60,
    },
    {
      key: 'packStandup',
      label: 'Expansão: Stand-up Proibidão',
      help: 'Show cancelado, processo, nota de repúdio e velório com plateia.',
      choices: [
        { value: false, label: 'Desligada' },
        { value: true, label: 'Ligada' },
      ],
      default: false,
    },
    {
      key: 'packPesado',
      label: 'Expansão: Humor Negro 2',
      help: 'O pesado: sexo, morte, drogas, diabo e ditador. Só ligue se a mesa toda topar.',
      choices: [
        { value: false, label: 'Desligada' },
        { value: true, label: 'Ligada' },
      ],
      default: false,
    },
  ],
  music: 'virada',
  victoryMusic: 'festa',
}
