import { CATEGORIES } from './content'
import type { RaPhase, RaReveal, State } from './engine'

/**
 * As falas do "Retrato da Virada". São gravadas antes, com voz natural, então
 * todas são FIXAS: sem nome, sem número da rodada, sem dizer a palavra (ela
 * fica gigante na tela). A única que muda com o conteúdo é a da categoria,
 * e cada categoria tem a sua, inteira.
 */

const CATEGORY = CATEGORIES.map((category) => `A categoria é ${category.name}. Olhem a palavra no celular.`)

const DRAW1 = ['Valendo! Rabisquem sem entregar o ouro.', 'Podem desenhar! Capricho é opcional.', 'Mãos à obra! Boneco de palito também é arte.'] as const
const PEEK = ['Espiadinha! Quem está copiando de quem?', 'Olhem a TV! O museu abriu antes da hora.', 'Pausa para fofoca! Vejam os desenhos dos outros.'] as const
const DRAW2 = ['Voltem ao desenho! Últimos retoques.', 'Segunda parte! Continuem o mesmo desenho.'] as const
const GALLERY = ['Exposição aberta! Quem desenhou sem saber a palavra?', 'Bem-vindos ao museu do meme! Expliquem essas obras.', 'Olhem com respeito. Alguém chama isso de arte.'] as const
const VOTE = ['Hora de votar! Quem é o impostor?', 'Votem no artista mais suspeito.', 'Votação aberta! Apontem o falsário.'] as const

const CAUGHT = ['Era impostor! A mesa tem olho de curador.', 'Pegaram o falsário!', 'Obra falsa! Impostor desmascarado.'] as const
const INNOCENT = ['Era inocente! Só desenha mal mesmo.', 'Condenaram um artista de verdade! O impostor escapou.', 'Inocente! A arte moderna não foi compreendida.'] as const
const TIE = ['Deu empate! O impostor saiu pela porta dos fundos.', 'A mesa não decidiu. O impostor agradece.'] as const
const SILENT = 'Ninguém votou! O impostor nem precisou fugir.'
const EVERYONE = 'Todo mundo era impostor! Não tinha palavra nenhuma.'
const NOBODY = 'Ninguém era impostor! Todo mundo sabia a palavra.'

const GUESS = ['Última chance! Qual era a palavra?', 'Impostor, é agora. Chuta a palavra!'] as const
const GUESS_RIGHT = ['Acertou a palavra! Que saída de mestre.', 'Acertou! Copiou tão bem que aprendeu.'] as const
const GUESS_WRONG = ['Errou! A palavra está na tela.', 'Passou longe! Olhem a palavra na tela.'] as const
const GUESS_LATE = 'Acabou o tempo! O chute não veio.'
const WORD = ['Olhem a palavra! Agora os desenhos fazem sentido.', 'Era isso! Alguém tinha adivinhado?'] as const

const FINAL = ['Fim da exposição! Uma salva de fogos pra quem venceu!', 'O museu fechou! Olhem quem começa o ano na frente.'] as const
const FINAL_EMPTY = 'Fim da exposição! Ninguém pontuou. Nem a tinta valeu.'

/** Toda fala que a TV deste jogo pode pedir (o integrador grava esta lista). */
export const VOICE_LINES: readonly string[] = [
  ...CATEGORY,
  ...DRAW1,
  ...PEEK,
  ...DRAW2,
  ...GALLERY,
  ...VOTE,
  ...CAUGHT,
  ...INNOCENT,
  ...TIE,
  SILENT,
  EVERYONE,
  NOBODY,
  ...GUESS,
  ...GUESS_RIGHT,
  ...GUESS_WRONG,
  GUESS_LATE,
  ...WORD,
  ...FINAL,
  FINAL_EMPTY,
]

function pickLine(lines: readonly string[], turn: number): string {
  return lines[Math.abs(Math.trunc(turn)) % lines.length]
}

/** O veredito falado depois do rufar. */
export function revealLine(reveal: Pick<RaReveal, 'chaos' | 'caught' | 'accused' | 'tally'>, round: number): string {
  if (reveal.chaos === 'everyone') return EVERYONE
  if (reveal.chaos === 'nobody') return NOBODY
  if (reveal.caught) return pickLine(CAUGHT, round)
  if (reveal.accused !== null) return pickLine(INNOCENT, round)
  return reveal.tally.length ? pickLine(TIE, round) : SILENT
}

/** O que o apresentador fala ao entrar em cada momento (uma fala por fase; '' = fica quieto). */
export function spokenLine(state: Pick<State, 'round' | 'categoryId' | 'reveal' | 'outcome' | 'scores'>, phase: RaPhase): string {
  const { round, reveal, outcome } = state
  switch (phase) {
    case 'show':
      return CATEGORY[state.categoryId] ?? CATEGORY[0]
    case 'draw1':
      return pickLine(DRAW1, round - 1)
    case 'peek':
      return pickLine(PEEK, round - 1)
    case 'draw2':
      return pickLine(DRAW2, round - 1)
    case 'gallery':
      return pickLine(GALLERY, round - 1)
    case 'vote':
      return pickLine(VOTE, round - 1)
    case 'reveal':
      return reveal ? revealLine(reveal, round) : ''
    case 'guess':
      return pickLine(GUESS, round)
    case 'result':
      // Sem palavra (todo mundo era impostor), a tela já conta a piada.
      if (!outcome?.word) return ''
      if (outcome.guess !== null) return pickLine(outcome.guessRight ? GUESS_RIGHT : GUESS_WRONG, round)
      return reveal?.caught ? GUESS_LATE : pickLine(WORD, round)
    case 'final':
      return Object.values(state.scores).some((score) => score > 0) ? pickLine(FINAL, round) : FINAL_EMPTY
    default:
      return ''
  }
}
