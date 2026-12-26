import type { CSSProperties } from 'react'
import type { MusicTrack, SfxName } from '../../audio'
import { listNames, nameOf } from '../../engine/helpers'
import type { HPlayer } from '../../engine/types'
import { PROMPTS } from './content'
import { MAX_FACT_CHARS, revealSeconds, type DvCard, type DvPhase, type DvReveal, type DvSecret, type EntryProblem } from './engine'

/**
 * Auxiliares das telas do "Duas Verdades, Uma Mentira" (TV e celular). Ficam
 * fora dos `.tsx` porque a regra do react-refresh quer que eles exportem só
 * o componente.
 */

/** Rufar dos tambores antes do carimbo "MENTIRA!". O celular espera o mesmo tanto. */
export const DRUM_MS = 2400
/** O holofote "A vez da Ana!" ocupa a TV no começo de cada vez. */
export const SPOTLIGHT_MS = 2600

/** Letra da carta na mesa (A, B, C): a mesma na TV e no celular. */
export function cardLetter(id: number): string {
  return String.fromCharCode(65 + (((id % 26) + 26) % 26))
}

/** Nomes juntos em português: "Ana", "Ana e Bia", "Ana, Bia e Caio". */
export function namesOf(players: readonly HPlayer[], ids: readonly number[], fallback = 'Ninguém'): string {
  if (!ids.length) return fallback
  return listNames(ids.map((id) => nameOf(players, id)))
}

export function pointsLabel(points: number): string {
  return `${points} ${points === 1 ? 'ponto' : 'pontos'}`
}

export function peopleLabel(count: number): string {
  return `${count} ${count === 1 ? 'pessoa' : 'pessoas'}`
}

/** Corta o que a pessoa digita no limite do motor (emoji conta 1, como lá). */
export function limitFact(text: string): string {
  const chars = Array.from(text)
  return chars.length > MAX_FACT_CHARS ? chars.slice(0, MAX_FACT_CHARS).join('') : text
}

/** O aviso do celular quando as frases ainda não valem. */
export function problemText(problem: EntryProblem | null): string {
  if (problem === 'missing') return 'Escreva as três frases ✍️'
  if (problem === 'duplicate') return 'Tem duas frases iguais 👀'
  if (problem === 'no-lie') return 'Marque qual delas é a mentira 🤥'
  return 'Tudo pronto!'
}

/** Ideias do celular em páginas (o botão "🔀 outras ideias" passa a página). */
export const PROMPTS_PER_PAGE = 6

export function promptPage(page: number): string[] {
  const pages = Math.ceil(PROMPTS.length / PROMPTS_PER_PAGE)
  const index = ((page % pages) + pages) % pages
  return PROMPTS.slice(index * PROMPTS_PER_PAGE, index * PROMPTS_PER_PAGE + PROMPTS_PER_PAGE)
}

/**
 * Começa a frase com a ideia. Frase vazia (ou só com outra ideia, sem nada
 * completado) troca de ideia; com texto da pessoa, a ideia vai no fim — nada
 * do que ela escreveu some.
 */
export function applyPrompt(current: string, prompt: string): string {
  const base = current.trim()
  if (!base || PROMPTS.includes(base)) return limitFact(`${prompt} `)
  return limitFact(`${base} ${prompt} `)
}

/** Qual carta da mesa é a mentira do autor (só o celular do autor sabe). */
export function myLieCard(mine: DvSecret | null | undefined, cards: readonly DvCard[]): number | null {
  if (!mine || !Array.isArray(mine.facts)) return null
  const lie = mine.facts[mine.lie]
  const card = cards.find((candidate) => candidate.text === lie)
  return card ? card.id : null
}

/** Momento do começo da revelação (pelo prazo, como o motor contou). */
export function revealStartedAt(deadline: number | null, reveal: Pick<DvReveal, 'outcome'>): number {
  return (deadline ?? 0) - revealSeconds(reveal.outcome) * 1000
}

/** Trilha da TV: a virada no papo, a contagem regressiva na revelação e a festa no fim. */
export function trackFor(phase: DvPhase, over: boolean): MusicTrack {
  if (over || phase === 'final') return 'festa'
  return phase === 'reveal' ? 'contagem' : 'virada'
}

/** A TV segura os efeitos aleatórios na votação e na revelação. */
export function holdsScares(phase: DvPhase, over: boolean): boolean {
  return !over && (phase === 'vote' || phase === 'reveal')
}

export type OutcomeCopy = { icon: string; title: string; subtitle: string; tone: 'blood' | 'pumpkin' | 'toxic' | 'ghost'; sound: SfxName }

/** Variação fixa pela vez (nada de sorteio no render). */
function variant<T>(items: readonly T[], turn: number): T {
  return items[((turn % items.length) + items.length) % items.length]
}

/** A manchete da revelação. */
export function outcomeCopy(reveal: Pick<DvReveal, 'outcome' | 'right' | 'fooled'>, author: string, turn: number): OutcomeCopy {
  switch (reveal.outcome) {
    case 'fooled-all':
      return {
        icon: '🤥',
        title: 'ENGANOU TODO MUNDO!',
        subtitle: variant(
          [
            `${author} mente melhor que “tô chegando” no zap`,
            `${author} merece um Oscar e um cargo de síndico`,
            `Nem o caramelo farejou essa, ${author}`,
            `${author} enrolou a mesa mais que fila de banco em dezembro`,
            `${author} podia vender terreno na lua`,
          ],
          turn,
        ),
        tone: 'blood',
        sound: 'boing',
      }
    case 'all-right':
      return {
        icon: '😅',
        title: 'Mentiroso de carteirinha… só que não!',
        subtitle: variant(
          [
            `A mesa inteira farejou a lorota de ${author}`,
            `${author}, essa mentira durou menos que dieta de janeiro`,
            `Todo mundo acertou! ${author} precisa treinar a cara de paisagem`,
            `${author}, nem a tia do zap compartilhava essa`,
          ],
          turn,
        ),
        tone: 'toxic',
        sound: 'fail',
      }
    case 'no-votes':
      return {
        icon: '😴',
        title: 'Ninguém votou…',
        subtitle: 'A mesa foi buscar mais pavê. Sem pontos nesta vez.',
        tone: 'ghost',
        sound: 'fail',
      }
    default: {
      const fooled = reveal.fooled.length
      return {
        icon: '🎣',
        title: fooled === 1 ? '1 caiu na conversa!' : `${fooled} caíram na conversa!`,
        subtitle: `${peopleLabel(reveal.right.length)} ${reveal.right.length === 1 ? 'acertou' : 'acertaram'} a mentira de ${author}`,
        tone: 'pumpkin',
        sound: 'ding',
      }
    }
  }
}

/** Colunas do placar na TV: até 4 pessoas numa coluna só; mais gente, duas. */
export function rankColumns(count: number): number {
  return Math.min(2, Math.max(1, Math.ceil(count / 4)))
}

/** Letra das frases na TV, pelo tamanho da maior: a turma lê sozinha, então é a maior que cabe. */
export function cardFont(cards: readonly DvCard[]): string {
  const longest = Math.max(0, ...cards.map((card) => Array.from(card.text).length))
  if (longest <= 40) return 'clamp(2.8rem, 4vw, 4.4rem)'
  if (longest <= 60) return 'clamp(2.5rem, 3.4vw, 3.8rem)'
  return 'clamp(2.2rem, 2.9vw, 3.2rem)'
}

/** Vibra o celular. Quem não vibra (iPhone, computador) simplesmente ignora. */
export function buzz(pattern: number | number[] = 30): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(pattern)
  } catch {
    // Sem vibração: tudo bem.
  }
}

/** Rascunho das frases guardado no aparelho (sobrevive a recarregar a página). */
export type Draft = { facts: string[]; lie: number | null }

/** Um rascunho por partida (a `seed` muda no "Jogar de novo"). */
export function draftKey(code: string, me: number, seed: number): string {
  return `dv-draft-${code}-${me}-${seed}`
}

/** Entrada escalonada de listas (classe global `stagger-in`). */
export function stagger(index: number): CSSProperties {
  return { '--stagger-index': index } as CSSProperties
}

export function loadDraft(key: string): Draft | null {
  try {
    if (typeof localStorage === 'undefined') return null
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Draft>
    if (!Array.isArray(parsed.facts) || parsed.facts.length !== 3) return null
    return {
      facts: parsed.facts.map((fact) => (typeof fact === 'string' ? limitFact(fact) : '')),
      lie: typeof parsed.lie === 'number' && parsed.lie >= 0 && parsed.lie < 3 ? parsed.lie : null,
    }
  } catch {
    return null
  }
}

export function saveDraft(key: string, draft: Draft): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(draft))
  } catch {
    // Sem armazenamento (aba anônima): o rascunho só vive na tela.
  }
}
