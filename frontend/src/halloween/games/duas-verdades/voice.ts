import type { DvOutcome, DvPhase, DvState } from './engine'

/**
 * As falas do "Duas Verdades, Uma Mentira". São gravadas antes, com voz
 * natural, então todas são FIXAS: sem nome, sem número da vez, sem ler o que
 * a pessoa escreveu. As frases ficam grandes na tela para a turma ler; o
 * apresentador só anuncia o momento.
 */

const WRITE = [
  'Escrevam no celular duas verdades e uma mentira sobre vocês.',
  'Duas verdades e uma lorota, cada um no seu celular. Caprichem!',
] as const

const TURN = [
  'História nova na fogueira! Leiam as três e achem a mentira.',
  'Olho na tela! Duas são verdade e uma é papo de pescador.',
  'Próxima história! Perguntem bastante, que quem mente se enrola.',
  'Lá vem lorota! Qual dessas três não aconteceu?',
  'Leiam com calma e desconfiem da mais bonitinha.',
  'Mais uma pessoa na roda. Onde está a mentira?',
] as const

const REVEAL: Record<DvOutcome, readonly string[]> = {
  'fooled-all': ['Enganou todo mundo! Que talento perigoso.', 'Ninguém acertou! Isso é história de pescador profissional.', 'A mesa inteira caiu! Alguém confere o resto da vida dessa pessoa.'],
  'all-right': ['Todo mundo acertou! Essa mentira não durou nada.', 'Mentira com perna curta! A mesa inteira pegou.', 'Todos acertaram! Falta treinar a cara de paisagem.'],
  mixed: ['Está aí a mentira! E teve gente que caiu.', 'Olha a lorota aí! Uns farejaram, outros engoliram.', 'Achada a mentira! Quem caiu, assuma.'],
  'no-votes': ['Ninguém votou! A mesa foi pegar mais pavê.', 'Zero votos! Acorda, minha gente.'],
}

const FINAL = ['Fim das histórias! Uma salva de fogos pra quem venceu!', 'Acabou! Olhem quem começa o ano na frente.'] as const
const FINAL_ZERO = 'Fim das histórias! Ninguém pontuou. Que mesa sincera!'
const FINAL_EMPTY = 'Ninguém escreveu nada! Ano que vem a gente tenta de novo.'

/** Toda fala que a TV deste jogo pode pedir (o integrador grava esta lista). */
export const VOICE_LINES: readonly string[] = [...WRITE, ...TURN, ...Object.values(REVEAL).flat(), ...FINAL, FINAL_ZERO, FINAL_EMPTY]

function pickLine(lines: readonly string[], turn: number): string {
  return lines[Math.abs(Math.trunc(turn)) % lines.length]
}

/** A fala da revelação: a variação sai da vez. */
export function revealLine(outcome: DvOutcome, turn: number): string {
  return pickLine(REVEAL[outcome], turn)
}

/** O que o apresentador fala ao entrar em cada momento (uma fala por fase). */
export function spokenLine(state: Pick<DvState, 'round' | 'seed' | 'reveal' | 'queue' | 'scores'>, phase: DvPhase): string {
  switch (phase) {
    case 'write':
      return pickLine(WRITE, state.seed)
    case 'vote':
      return pickLine(TURN, state.round - 1)
    case 'reveal':
      return state.reveal ? revealLine(state.reveal.outcome, state.round) : ''
    case 'final':
      if (!state.queue.length) return FINAL_EMPTY
      return Object.values(state.scores).some((score) => score > 0) ? pickLine(FINAL, state.seed) : FINAL_ZERO
    default:
      return ''
  }
}
