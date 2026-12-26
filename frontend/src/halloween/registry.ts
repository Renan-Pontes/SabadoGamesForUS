import type { HalloweenGameModule } from './engine/types'
import { HALLOWEEN_SLUGS, type HalloweenSlug } from './slugs'
import { game as espiaoAssombrado } from './games/espiao-assombrado'
import { game as cidadeDorme } from './games/cidade-dorme'
import { game as retratoAssombrado } from './games/retrato-assombrado'
import { game as mentiraMacabra } from './games/mentira-macabra'
import { game as respostaDoAlem } from './games/resposta-do-alem'
import { game as quemMorrePrimeiro } from './games/quem-morre-primeiro'
import { game as aboboraBomba } from './games/abobora-bomba'
import { game as portasDoAlem } from './games/portas-do-alem'
import { game as quizDoTerror } from './games/quiz-do-terror'
import { game as corridaDeVassouras } from './games/corrida-de-vassouras'
import { game as perguntaTrocada } from './games/pergunta-trocada'
import { game as duasVerdades } from './games/duas-verdades'
import { game as cozinhaDaCeia } from './games/cozinha-da-ceia'
import { game as fabricaDePresentes } from './games/fabrica-de-presentes'
import { game as fabricaDeMemes } from './games/fabrica-de-memes'
import { game as intrusoNoGrupo } from './games/intruso-no-grupo'
import { game as fingeQueSabe } from './games/finge-que-sabe'
import { game as estouraNoZero } from './games/estoura-no-zero'
import { game as quemEMaisProvavel } from './games/quem-e-mais-provavel'
import { game as foiSemQuerer } from './games/foi-sem-querer'
import { game as duvidoTop10 } from './games/duvido-top-10'
import { game as nemAPau } from './games/nem-a-pau'

/**
 * Os jogos completos (os dez da Noite do Terror e os de Natal): { meta, engine, Tv, Phone }. As telas vêm por
 * React.lazy (cada jogo é um pedaço separado do pacote); os motores ficam
 * no pacote principal, porque a TV-juiz roda o motor assim que a partida
 * começa. Para só listar os jogos, use `catalog.ts`.
 */
export const HALLOWEEN_REGISTRY: Record<HalloweenSlug, HalloweenGameModule> = {
  'espiao-assombrado': espiaoAssombrado,
  'cidade-dorme': cidadeDorme,
  'retrato-assombrado': retratoAssombrado,
  'mentira-macabra': mentiraMacabra,
  'resposta-do-alem': respostaDoAlem,
  'quem-morre-primeiro': quemMorrePrimeiro,
  'abobora-bomba': aboboraBomba,
  'portas-do-alem': portasDoAlem,
  'quiz-do-terror': quizDoTerror,
  'corrida-de-vassouras': corridaDeVassouras,
  'pergunta-trocada': perguntaTrocada,
  'duas-verdades': duasVerdades,
  'cozinha-da-ceia': cozinhaDaCeia,
  'fabrica-de-presentes': fabricaDePresentes,
  'fabrica-de-memes': fabricaDeMemes,
  'intruso-no-grupo': intrusoNoGrupo,
  'finge-que-sabe': fingeQueSabe,
  'estoura-no-zero': estouraNoZero,
  'quem-e-mais-provavel': quemEMaisProvavel,
  'foi-sem-querer': foiSemQuerer,
  'duvido-top-10': duvidoTop10,
  'nem-a-pau': nemAPau,
}

export const HALLOWEEN_MODULES: HalloweenGameModule[] = HALLOWEEN_SLUGS.map((slug) => HALLOWEEN_REGISTRY[slug])

export function getHalloweenGame(slug: string | null | undefined): HalloweenGameModule | null {
  if (!slug) return null
  return (HALLOWEEN_REGISTRY as Record<string, HalloweenGameModule | undefined>)[slug] ?? null
}
