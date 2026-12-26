import { playSfx } from '../audio'
import { CAMEO_INFO } from './cameos'
import type { LiveCameo } from './cameos'

/** Toca o som baixinho da visita (o plano, com volume ≤ 0,5, está em CAMEO_INFO). */
export function playCameoSound(kind: LiveCameo) {
  for (const sound of CAMEO_INFO[kind].sounds) playSfx(sound.sfx, { delay: sound.delay, volume: sound.volume })
}
