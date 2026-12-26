import type { FdmState } from './engine'
import { crowned, finalAwards } from './engine'

/**
 * Falas da TV, gravadas antes: texto fixo, sem nome nem número sorteado.
 * A TV só fala o que `speechFor` devolve, e tudo que ela devolve sai daqui.
 */
const LINES = {
  first: [
    'Abriu a fábrica! Olhem o celular e escrevam a legenda.',
    'Chegou imagem no celular de cada um. Caprichem na legenda!',
    'Turno da noite na fábrica de memes. Todo mundo escrevendo!',
  ],
  same: [
    'Hoje a imagem é igual para todo mundo. Quero ver quem é mais engraçado.',
    'Uma imagem só, para a mesa inteira. Que vença a melhor legenda.',
  ],
  write: [
    'Imagem nova no celular. Capricha, que a tia do zap está esperando.',
    'Mais uma leva! Podem escrever.',
    'De volta ao trabalho! Aqui é escala seis por um de meme.',
    'Imagem fresquinha no celular. Quem travar, pede uma ideia.',
  ],
  intro: [
    'Acabou o tempo! Vamos ver o que saiu dessa fábrica.',
    'Fechou a produção! Agora a mesa julga, sem dó.',
    'Os memes estão prontos. Reajam no celular!',
    'Controle de qualidade! Quem fez, faz cara de paisagem.',
  ],
  dead: ['Esse matou a sala inteira!', 'Morreu todo mundo! Esse vai para o grupo da família.', 'Ninguém sobreviveu a esse.'],
  silent: ['Silêncio na praia. Deu até para ouvir as ondas.', 'Esse foi piada do pavê.', 'Nem o tio riu desse.'],
  auto: ['Essa quem escreveu foi a fábrica. Alguém dormiu no serviço.', 'Legenda de fábrica! O funcionário bateu o ponto e sumiu.'],
  crown: [
    'E a coroa da rodada vai para este aqui!',
    'Temos o meme da rodada! Pode mandar no grupo.',
    'Este ganhou a coroa. Palmas para o artista!',
    'O melhor meme da rodada é este!',
  ],
  tie: ['Deu empate! A coroa hoje é dividida, igual conta de bar.', 'Empatou! Tem coroa para todo mundo que merece.'],
  none: ['Ninguém levou a coroa. A fábrica pede desculpas pelo transtorno.', 'Rodada sem coroa. O estagiário vai ser avisado.'],
  final: [
    'Fim de expediente! Olha aí quem mandou melhor nos memes.',
    'A fábrica fechou. Palmas para quem fez a mesa chorar de rir!',
    'Acabou! Esses são os memes da noite.',
  ],
  finalTie: ['Fim de expediente com empate no topo! Dividam o champanhe.'],
} as const

export const VOICE_LINES: readonly string[] = Object.values(LINES).flat()

/** Escolha estável: a mesma fala na mesma rodada, sem repetir a da rodada anterior. */
function choose(lines: readonly string[], state: Pick<FdmState, 'seed'>, step: number): string {
  return lines[(state.seed + step) % lines.length]
}

/** A fala do momento, ou null quando a TV fica quieta (a maioria das cenas). */
export function speechFor(state: FdmState): string | null {
  const { round } = state
  if (state.over) {
    const { champions } = finalAwards(state)
    return choose(champions.length > 1 ? LINES.finalTie : LINES.final, state, round)
  }
  switch (state.phase) {
    case 'write':
      if (round > 1) return choose(LINES.write, state, round)
      return choose(state.mode === 'same' ? LINES.same : LINES.first, state, round)
    case 'intro':
      return choose(LINES.intro, state, round)
    case 'result': {
      // Só fala quando a mesa foi unânime (ou quando alguém não escreveu):
      // uma fala por cena, com quinze memes, ninguém aguenta.
      const count = (votes: readonly number[]) => votes.reduce((sum, value) => sum + value, 0)
      const all = (reaction: 0 | 2) =>
        state.results.some((meme) => !meme.auto && count(meme.votes) >= 2 && meme.votes[reaction] === count(meme.votes))
      if (all(2)) return choose(LINES.dead, state, state.scene + round)
      if (state.results.length === 1 && all(0)) return choose(LINES.silent, state, state.scene + round)
      if (state.results.length === 1 && state.results[0].auto) return choose(LINES.auto, state, state.scene + round)
      return null
    }
    case 'crown': {
      const winners = crowned(state.parade).length
      return choose(winners > 1 ? LINES.tie : winners === 1 ? LINES.crown : LINES.none, state, round)
    }
    default:
      return null
  }
}
