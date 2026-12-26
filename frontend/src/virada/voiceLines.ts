import { SEASON_SLUGS } from '../season'
import { getGameMeta } from '../lib/gameCatalog'
import { getHalloweenMeta } from '../halloween/catalog'
import { cleanForSpeech } from '../lib/narrator'
import { VOICE_LINES as COMMON } from './commonVoice'
import { voiceKey } from './voice'

/**
 * Todas as falas da temporada, sem repetir: as de cada jogo (`voice.ts` da
 * pasta) e o "como jogar" que a TV lê no tutorial. Só os testes e o script de
 * gravação importam isto — o app não carrega a lista.
 */
const modules = import.meta.glob<{ VOICE_LINES: readonly string[] }>(
  ['../halloween/games/*/voice.ts', '../games/*/voice.ts'],
  { eager: true },
)

/** Nome que a TV fala na abertura do tutorial (igual ao TutorialOverlay). */
function tutorialLines(slug: string): string[] {
  const meta = getGameMeta(slug)
  const name = getHalloweenMeta(slug)?.name ?? EXTRA_NAMES[slug]
  return [...(name ? [`${name}. ${meta.pitch}`] : []), ...meta.howTo]
}

/** Jogos antigos da vitrine: o nome vem do backend (seed_games.py). */
const EXTRA_NAMES: Record<string, string> = { 'read-my-mind': 'Mente da Virada', 'a-cacada': 'A Caçada' }

export type SeasonLine = { key: string; text: string; from: string }

export function seasonLines(): SeasonLine[] {
  const out = new Map<string, SeasonLine>()
  const add = (raw: string, from: string) => {
    const text = cleanForSpeech(raw)
    if (!text) return
    const key = voiceKey(text)
    if (!out.has(key)) out.set(key, { key, text, from })
  }
  for (const line of COMMON) add(line, 'comum')
  for (const [path, module] of Object.entries(modules)) for (const line of module.VOICE_LINES) add(line, path.split('/').at(-2) ?? path)
  for (const slug of SEASON_SLUGS) for (const line of tutorialLines(slug)) add(line, `${slug}:tutorial`)
  return [...out.values()]
}
