import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { HPlayer } from '../engine/types'
import { ChristmasAvatar, useAvatar } from '../../natal/avatars'
import { hushMusic, playMeme } from '../audio'
import './aura.css'

/** Quanto dura a cena (o áudio tem 8,5 s). */
export const AURA_MS = 8600

/** Labareda pontuda, desenhada de baixo para cima (caixa de 400 x 520). */
const FLAME =
  'M200 6 L226 96 L262 40 L268 138 L322 92 L306 196 L368 168 L334 270 L392 268 L346 352 L386 386 L326 430 L330 486 L200 514 L70 486 L74 430 L14 386 L54 352 L8 268 L66 270 L32 168 L94 196 L78 92 L132 138 L138 40 L174 96 Z'

/** Pedrinhas que sobem do chão: posição (%), tamanho (px) e atraso (s). */
const ROCKS = [
  [22, 34, 0.2], [29, 20, 1.1], [35, 26, 0.6], [41, 16, 1.7], [59, 18, 0.4], [64, 30, 1.4], [71, 22, 0.8], [78, 36, 1.9],
] as const

/** O campeão farmando aura: avatar flutuando, labareda verde, pedras subindo e o contador disparando. */
export default function AuraMoment({ player, onDone }: { player: HPlayer; onDone: () => void }) {
  const avatar = useAvatar({ id: player.id, name: player.name })
  const [aura, setAura] = useState(0)

  useEffect(() => {
    hushMusic(playMeme('aura'))
    const start = Date.now()
    const count = window.setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / (AURA_MS - 1800))
      setAura(Math.round(9999 * t * t * t))
    }, 90)
    const end = window.setTimeout(onDone, AURA_MS)
    return () => {
      window.clearInterval(count)
      window.clearTimeout(end)
    }
    // Uma cena por montagem.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return createPortal(
    <div className="aura" aria-hidden>
      <div className="aura-stage">
        <svg className="aura-flames" viewBox="0 0 400 520">
          <path className="aura-flame aura-flame--back" d={FLAME} fill="#1f9d4d" />
          <path className="aura-flame aura-flame--mid" d={FLAME} fill="#5cf07a" />
          <path className="aura-flame aura-flame--front" d={FLAME} fill="#e9ffd0" />
        </svg>
        <div className="aura-hero">
          <ChristmasAvatar avatar={avatar} size={260} title={player.name} />
        </div>
      </div>
      {ROCKS.map(([left, size, delay]) => (
        <span key={left} className="aura-rock" style={{ left: `${left}%`, width: size, height: size * 0.8, animationDelay: `${delay}s` }} />
      ))}
      <div className="aura-text">
        <strong>{player.name} está farmando aura</strong>
        <span>+{aura.toLocaleString('pt-BR')}</span>
      </div>
    </div>,
    document.body,
  )
}
