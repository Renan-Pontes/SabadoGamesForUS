import { QUESTIONS, type Kind } from './content'
import type { State } from './engine'

/** Falas da TV, todas fixas (são gravadas): a pauta, a regra e o resultado. */

const INTRO: Record<Kind, string> = {
  normal: 'Está aberta a última assembleia do ano! Quem for apontado, aceite com dignidade.',
  duel: 'Duelo! Só dois nomes na urna, e a mesa decide.',
  least: 'Agora é o contrário! Aponte quem é menos provável.',
  open: 'Voto aberto! Todo mundo vai ver quem apontou quem.',
  last: 'Última pauta do ano, valendo o dobro!',
}

const RESULT = {
  unanime: ['Foi unânime! Nem precisava de votação.', 'A mesa inteira concordou. Isso quase nunca acontece!', 'Decisão unânime. Não cabe recurso.'],
  entregou: ['Votou em si e acertou! Isso é autoconhecimento.', 'Confissão aceita! Vale ponto extra.', 'Quem se entrega, leva o troféu e o bônus.'],
  empate: ['Deu empate! Podem dividir a vergonha.', 'Troféu compartilhado. Cada um leva em uma semana.'],
  normal: ['A assembleia decidiu! Pode subir para buscar o troféu.', 'Está registrado em ata. Parabéns, eu acho.', 'O condomínio falou. Aceita que dói menos!', 'Palmas para quem mereceu essa vergonha!'],
  arquivada: ['Cada um apontou para um lado. Pauta arquivada!', 'Ninguém se entendeu. Próxima pauta!'],
  vazia: ['Ninguém votou. A assembleia foi buscar gelo.'],
} as const

const FINAL = [
  'Assembleia encerrada! Olha só o retrato da turma.',
  'Fim da ata! Ninguém escapou do retrato oficial.',
  'Acabou! Guardem os troféus e abram o espumante.',
] as const

/** As falas da casa (as perguntas não contam no limite de quarenta). */
export const PHASE_LINES: readonly string[] = [...Object.values(INTRO), ...Object.values(RESULT).flat(), ...FINAL]

export const VOICE_LINES: readonly string[] = [...PHASE_LINES, ...QUESTIONS.map((question) => question.text)]

function choose(list: readonly string[], seed: number): string {
  return list[Math.abs(Math.trunc(seed)) % list.length]
}

function resultSpoken(state: State): string {
  const reveal = state.reveal
  if (!reveal) return ''
  const seed = state.seed + state.round
  if (reveal.shelved) return choose(reveal.shelved === 'vazia' ? RESULT.vazia : RESULT.arquivada, seed)
  const voters = Object.keys(reveal.votes).length
  if (reveal.chosen.length > 1) return choose(RESULT.empate, seed)
  if (voters >= 3 && reveal.top === voters) return choose(RESULT.unanime, seed)
  if (reveal.bold.length) return choose(RESULT.entregou, seed)
  return choose(RESULT.normal, seed)
}

/** A fala do momento, ou '' (o placar fica calado). */
export function spokenFor(state: State): string {
  if (state.over) return choose(FINAL, state.seed)
  if (state.phase === 'intro') return INTRO[state.kind]
  if (state.phase === 'vote') return state.question.text
  if (state.phase === 'reveal') return resultSpoken(state)
  return ''
}
