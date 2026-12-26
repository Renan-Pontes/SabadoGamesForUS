import { useEffect, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { playSfx } from '../audio'
import './phaseFlourish.css'

/**
 * Transição entre fases na TV: um rojão cruza a tela em diagonal, deixando um
 * rastro na cor do jogo, e estoura no canto de cima, com um "whoosh" e um
 * brilho. Dura ~0,9 s e nunca recebe clique — só marca "mudou o momento do
 * jogo" para quem está no sofá olhando para outro lado.
 *
 * Não toca na primeira montagem (abrir a TV no meio da partida não deve
 * fazer barulho), só quando `moment` muda.
 *
 * Vai por portal para o <body>: a tela do jogo fica dentro do encaixe da TV
 * (TvFit, com `transform: scale`), e lá dentro `position: fixed` ficaria
 * preso ao encaixe em vez da tela.
 */
export default function PhaseFlourish({ moment, color }: { moment: string; color: string }) {
  // Conta as trocas de momento durante o render (sem efeito): a primeira
  // montagem fica em 0 e não anima.
  const [seen, setSeen] = useState(moment)
  const [run, setRun] = useState(0)
  if (moment !== seen) {
    setSeen(moment)
    setRun(run + 1)
  }

  useEffect(() => {
    if (run === 0) return
    playSfx('whoosh', { volume: 0.55 })
    playSfx('chime', { delay: 0.45, volume: 0.35 })
  }, [run])

  if (run === 0 || typeof document === 'undefined') return null
  return createPortal(
    <div key={run} className="phase-flourish" aria-hidden style={{ '--pf-color': color } as CSSProperties}>
      <div className="phase-flourish__trail" />
      <div className="phase-flourish__burst">
        {Array.from({ length: 14 }, (_, index) => (
          <span
            key={index}
            className="phase-flourish__ray"
            style={{ '--pf-angle': `${(index * 360) / 14}deg` } as CSSProperties}
          >
            <i className={index % 2 ? 'phase-flourish__spark phase-flourish__spark--gold' : 'phase-flourish__spark'} />
          </span>
        ))}
      </div>
    </div>,
    document.body,
  )
}
