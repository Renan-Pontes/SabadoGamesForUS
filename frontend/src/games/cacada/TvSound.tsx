import { useEffect, useRef } from 'react'
import { playSfx, speakFestive, useMusic } from '../../halloween/audio'
import { launchFireworks } from '../../virada/fireworks'
import { HUNT_FOUND, HUNT_START } from './voice'

/**
 * Som da TV da Caçada: a música da festa, a abertura, um toque por jogada e
 * os fogos quando alguém acha o caramelo. Não desenha nada. Quem abre a TV no
 * meio da partida não ouve a abertura de novo.
 */
export default function TvSound({ found, moves }: { found: boolean; moves: number }) {
  useMusic(found ? 'festa' : 'virada')
  const seen = useRef<{ found: boolean; moves: number } | null>(null)
  const stop = useRef<(() => void) | null>(null)

  useEffect(() => () => stop.current?.(), [])

  useEffect(() => {
    const before = seen.current
    seen.current = { found, moves }
    if (found && !before?.found) {
      playSfx('win')
      playSfx('cheer', { delay: 0.8 })
      launchFireworks({ size: 'finale' })
      stop.current?.()
      stop.current = speakFestive(HUNT_FOUND)
    } else if (!before && moves === 0) {
      playSfx('horn', { volume: 0.5 })
      stop.current = speakFestive(HUNT_START)
    } else if (before && moves > before.moves) {
      playSfx('pop', { volume: 0.6 })
    }
  }, [found, moves])

  return null
}
