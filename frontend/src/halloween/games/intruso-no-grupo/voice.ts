import type { State } from './engine'

/**
 * Falas gravadas do "Intruso no Grupo" (texto fixo, sem nome nem número
 * sorteado). `spokenFor` escolhe a da vez pelo `flavor` da rodada: a mesma
 * rodada fala sempre a mesma coisa, e rodadas seguidas variam.
 */
export const LINES = {
  open: [
    'Grupo criado! Olhem o assunto no celular e mandem uma mensagem.',
    'Grupo novo na área. Escrevam sem entregar o assunto.',
    'Tem intruso neste grupo. Escrevam com carinho e malícia.',
    'Uma mensagem cada um, e ninguém entrega o ouro.',
  ],
  last: ['Último grupo do ano! Caprichem na mensagem.', 'Última rodada. Quem ainda não foi suspeito, se prepare.'],
  second: ['Agora respondam alguém. Pode cutucar!', 'Leram tudo? Então mandem a segunda mensagem.', 'Mais uma mensagem. Vale cobrar explicação do coleguinha.'],
  talk: [
    'Hora do papo. Quem está fingindo que sabe?',
    'Podem se acusar, com respeito e volume moderado.',
    'Alguém aí não faz ideia do que está falando.',
    'Peçam explicação. Intruso odeia explicação.',
  ],
  vote: ['Enquete aberta! Quem vai ser removido do grupo?', 'Votem no celular. Empate salva o intruso.', 'Chegou a hora de remover alguém. Com amor.'],
  guilty: ['Era intruso mesmo! Pode devolver o crachá do grupo.', 'Pegaram no pulo! Era intruso.', 'Removido com razão. O grupo respira.'],
  innocent: ['Era inocente! Que vergonha, hein, grupo.', 'Removeram gente boa. O intruso agradece.', 'Injustiça! Quem vai pedir desculpa primeiro?'],
  tie: ['Empatou! Ninguém sai e o intruso respira aliviado.', 'A enquete não decidiu nada. Típico de grupo.'],
  guess: ['Última chance, intruso. Qual era o assunto?', 'Se acertar o assunto, rouba os pontos da mesa.'],
  stole: ['Acertou o assunto! Roubou os pontos na cara dura.', 'Saiu do grupo levando os pontos. Que classe!'],
  caught: ['Vitória da mesa! Intruso fora e ponto no bolso.', 'Não fazia ideia do assunto. A mesa ganhou!'],
  escaped: ['O intruso continua no grupo, quietinho, somando pontos.', 'Ninguém desconfiou direito. Ponto para o intruso!'],
  two: ['Eram dois intrusos neste grupo!'],
  everyone: ['Surpresa! Todo mundo era intruso e ninguém sabia o assunto.'],
  nobody: ['Não tinha intruso nenhum. Vocês brigaram de graça!'],
  final: ['Grupo encerrado. Parabéns para quem enganou melhor!', 'Acabou! Podem silenciar o grupo por um ano.', 'Fim de papo. A amizade a gente conserta amanhã.'],
} as const

export const VOICE_LINES: readonly string[] = Object.values(LINES).flat()

type Public = Pick<State, 'phase' | 'over' | 'round' | 'totalRounds' | 'wave' | 'flavor' | 'verdict' | 'result' | 'history'>

/** A fala do momento ('' = a TV fica quieta: é hora de ler ou rir). */
export function spokenFor(state: Public): string {
  const say = (lines: readonly string[]) => lines[(state.flavor + state.round) % lines.length]
  if (state.over) return say(LINES.final)
  switch (state.phase) {
    case 'write':
      if (state.wave === 2) return say(LINES.second)
      return say(state.round === state.totalRounds && state.round > 1 ? LINES.last : LINES.open)
    case 'talk':
      return say(LINES.talk)
    case 'vote':
      return say(LINES.vote)
    case 'verdict':
      if (!state.verdict) return ''
      return say(state.verdict.removed === null ? LINES.tie : state.verdict.guilty ? LINES.guilty : LINES.innocent)
    case 'guess':
      return say(LINES.guess)
    case 'result': {
      const result = state.result
      if (!result) return ''
      if (result.kind === 'everyone') return say(LINES.everyone)
      if (result.kind === 'nobody') return say(LINES.nobody)
      if (result.kind === 'two') return say(LINES.two)
      return say(result.stole ? LINES.stole : result.caught ? LINES.caught : LINES.escaped)
    }
    default:
      return ''
  }
}
