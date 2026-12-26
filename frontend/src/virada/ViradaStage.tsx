import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Box } from '@mui/material'
import { getSoundState, playSfx, speakFestive, useMusic } from '../halloween/audio'
import { isNarrating } from '../halloween/fx/autoScare'
import { isCameoShowing, isScareShowing, isScareSuppressed, useSuppressScares } from '../halloween/scare'
import { AMBIENT_CAMEOS } from '../season'
import { ambientFireworksDecision, startAmbientFireworks } from './ambientFireworks'
import type { FireworksPlace } from './ambientFireworks'
import { viradaNow, viradaTarget } from './clock'
import { PARTY_MS, countdownAt, countdownTestTarget, createCountdownDirector, nextCheckMs, onCountdownTest, stopCountdownTest } from './countdown'
import type { CountdownCue } from './countdown'
import { launchFireworks } from './fireworks'
import FireworksCanvas from './FireworksCanvas'
import './virada.css'

/** Acima de tudo na TV, até de diálogo aberto: é a meia-noite. */
const STAGE_Z = 3000

/** Quanto tempo a faixa "falta 1 minuto" fica no topo. */
const MINUTE_BANNER_MS = 9_000

type View =
  | { kind: 'idle' }
  | { kind: 'minute' }
  | { kind: 'count'; count: number }
  | { kind: 'party'; target: number }

const IDLE: View = { kind: 'idle' }

function sameView(a: View, b: View) {
  if (a.kind !== b.kind) return false
  if (a.kind === 'count' && b.kind === 'count') return a.count === b.count
  if (a.kind === 'party' && b.kind === 'party') return a.target === b.target
  return true
}

/** Toca, fala e solta o que o diretor da contagem mandou. */
function runCues(cues: readonly CountdownCue[], timers: Set<number>) {
  const midnight = cues.some((cue) => cue.type === 'midnight')
  const later = (ms: number, fn: () => void) => {
    const timer = window.setTimeout(() => {
      timers.delete(timer)
      fn()
    }, ms)
    timers.add(timer)
  }
  for (const cue of cues) {
    if (cue.type === 'speak') {
      // Na meia-noite, a voz espera a rolha e o primeiro grito.
      if (midnight) later(1100, () => speakFestive(cue.line))
      else speakFestive(cue.line)
    } else if (cue.type === 'count') {
      playSfx('boom', { volume: 0.35 })
      if (cue.count <= 3) launchFireworks({ size: 'small', count: 2, sound: true })
    } else if (cue.type === 'midnight') {
      playSfx('cork', { volume: 1 })
      playSfx('cheer', { volume: 0.9, delay: 0.15 })
      playSfx('horn', { volume: 0.6, delay: 0.5 })
      launchFireworks({ size: 'finale', count: 24 })
    } else {
      launchFireworks({ size: cue.size, count: cue.size === 'big' ? 5 : 20 })
      if (cue.size === 'finale') playSfx('cheer', { volume: 0.6, delay: 0.4 })
    }
  }
}

/** Lê o relógio e devolve o que a TV mostra. `active` = só na TV. */
function useCountdownView(active: boolean): { view: View; dismiss: () => void } {
  const [view, setView] = useState<View>(IDLE)
  /** Contagem que alguém dispensou no clique (volta ao jogo antes de 1 min). */
  const dismissed = useRef<number | null>(null)

  useEffect(() => {
    if (!active) return
    const director = createCountdownDirector()
    const timers = new Set<number>()
    let timer = 0
    let minuteUntil = 0

    const show = (next: View) => setView((current) => (sameView(current, next) ? current : next))

    const beat = () => {
      window.clearTimeout(timer)
      const now = viradaNow()
      const target = viradaTarget(now)
      // Aba escondida: nada de voz no vazio. Ao voltar, o diretor retoma de onde o relógio estiver.
      if (!document.hidden) {
        const cues = director.tick(now, target)
        const state = countdownAt(now, target)
        const off = dismissed.current === target
        if (!off) runCues(cues, timers)
        if (cues.some((cue) => cue.type === 'speak') && state.phase === 'minute') minuteUntil = now + MINUTE_BANNER_MS

        if (off) show(IDLE)
        else if (state.phase === 'final' && state.count !== null) show({ kind: 'count', count: state.count })
        else if (state.phase === 'party') show({ kind: 'party', target })
        else if (state.phase === 'minute' && now < minuteUntil) show({ kind: 'minute' })
        else show(IDLE)
      }
      timer = window.setTimeout(beat, nextCheckMs(now, target))
    }

    beat()
    const offTest = onCountdownTest(beat)
    document.addEventListener('visibilitychange', beat)
    return () => {
      window.clearTimeout(timer)
      for (const pending of timers) window.clearTimeout(pending)
      offTest()
      document.removeEventListener('visibilitychange', beat)
      setView(IDLE)
    }
  }, [active])

  const dismiss = () => {
    const target = viradaTarget()
    if (countdownTestTarget() === target) stopCountdownTest()
    else dismissed.current = target
    setView(IDLE)
  }

  return { view, dismiss }
}

const TOASTS = [
  'Abraça quem está do lado. Até quem te eliminou.',
  'Beijo, abraço, brinde. Nessa ordem ou em qualquer outra.',
  'Pula sete ondinhas. Sem mar, vale o tapete.',
  'Primeira meta de 2027: ganhar uma rodada.',
  'A academia abre dia 2. Ela sabe onde você mora.',
  'Liga pra sua mãe. Ela está esperando.',
  'Uva, lentilha, romã: vale tudo, menos passa no arroz.',
  'Quem disse "ano que vem eu mudo": chegou.',
]
const TOAST_MS = 7_500

/** Segundos que faltam para a TV devolver o jogo e a frase da vez. */
function PartyCard({ target }: { target: number }) {
  const [now, setNow] = useState(viradaNow)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(viradaNow()), 500)
    return () => window.clearInterval(timer)
  }, [])
  const elapsed = Math.max(0, now - target)
  const left = Math.max(0, Math.ceil((PARTY_MS - elapsed) / 1000))
  const toast = TOASTS[Math.floor(elapsed / TOAST_MS) % TOASTS.length]

  return (
    <Box sx={{ px: 3, maxWidth: '94vw' }}>
      <Box className="vd-happy" sx={{ fontSize: 'min(15vh, 13vw)' }}>
        FELIZ
      </Box>
      <Box className="vd-year" sx={{ fontSize: 'min(46vh, 34vw)' }}>
        {[...'2027!'].map((char, index) => (
          <span key={index} style={{ animationDelay: `${index * -0.3}s` }}>
            {char}
          </span>
        ))}
      </Box>
      <Box
        key={toast}
        className="animate-pop-in"
        sx={{ mt: '2vh', fontSize: 'min(5vh, 4.4vw)', fontWeight: 700, color: '#fffaf0', textShadow: '0 2px 12px rgba(0,0,0,0.8)' }}
      >
        {toast}
      </Box>
      <Box sx={{ mt: '2.5vh', fontSize: 'min(2.6vh, 3.4vw)', fontWeight: 600, color: '#c9bff0' }}>
        A TV volta de onde parou em {left} s. Clique para voltar agora.
      </Box>
    </Box>
  )
}

/** A tomada de tela em si (só existe enquanto conta ou comemora). */
function Takeover({ view, onDismiss }: { view: Extract<View, { kind: 'count' | 'party' }>; onDismiss: () => void }) {
  const party = view.kind === 'party'
  useMusic(party ? 'festa' : 'contagem')
  // Enquanto está na tela, nada de visita nem de outro efeito por cima.
  useSuppressScares(true)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDismiss])

  return (
    <>
      <div className={party ? 'vd-stage-bg vd-stage-bg--party' : 'vd-stage-bg'} style={{ zIndex: STAGE_Z }} aria-hidden />
      <div className="vd-stage" style={{ zIndex: STAGE_Z + 2 }} role="status" onClick={onDismiss}>
        {party ? (
          <PartyCard target={view.target} />
        ) : (
          <>
            <div key={`anel-${view.count}`} className="vd-ring" aria-hidden />
            <div key={view.count} className="vd-count">
              {view.count}
            </div>
            <Box
              sx={{
                position: 'absolute',
                bottom: '5vh',
                left: 0,
                right: 0,
                fontSize: 'min(4.6vh, 5vw)',
                fontWeight: 700,
                color: '#ffe9b0',
                textShadow: '0 2px 10px rgba(0,0,0,0.7)',
              }}
            >
              {view.count > 5 ? '🥂 Copo na mão, gente!' : 'Todo mundo gritando!'}
            </Box>
          </>
        )}
      </div>
    </>
  )
}

/**
 * Fogos, contagem e meia-noite — montado uma vez na camada global.
 *
 * - o canvas de fogos (TV e página inicial; celular jogando não desenha nada);
 * - os fogos ambientes, atrás do conteúdo;
 * - na TV, em qualquer tela: o aviso de 1 minuto, a tomada de 10 a 1 e o
 *   "FELIZ 2027!" de um minuto. É uma sobreposição: o jogo continua montado
 *   embaixo e reaparece do jeito que estava.
 */
export default function ViradaStage({ tv, place }: { tv: boolean; place: FireworksPlace | null }) {
  const { view, dismiss } = useCountdownView(tv)
  const busy = view.kind === 'count' || view.kind === 'party'
  const busyRef = useRef(busy)

  useEffect(() => {
    busyRef.current = busy
  }, [busy])

  useEffect(() => {
    if (!place) return
    return startAmbientFireworks(place, {
      check: () =>
        ambientFireworksDecision({
          enabled: AMBIENT_CAMEOS && (place === 'landing' || getSoundState().cameos),
          hidden: document.hidden,
          suppressed: isScareSuppressed(),
          effectShowing: isScareShowing() || isCameoShowing(),
          narrating: isNarrating(),
          countdown: busyRef.current,
        }),
      fire: () => {
        const count = place === 'game' ? 1 : 1 + Math.floor(Math.random() * 3)
        launchFireworks({ size: 'small', count, layer: 'back' })
      },
    })
  }, [place])

  return (
    <>
      {(tv || place) && <FireworksCanvas zIndex={busy ? STAGE_Z + 1 : undefined} />}
      {typeof document !== 'undefined' &&
        createPortal(
          <>
            {view.kind === 'minute' && (
              <div className="vd-minute" style={{ zIndex: STAGE_Z }} role="status">
                <Box
                  sx={{
                    px: '1.2em',
                    py: '0.4em',
                    borderRadius: 999,
                    fontSize: 'clamp(1.4rem, 4.4vh, 3.2rem)',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    color: '#14102e',
                    background: 'linear-gradient(100deg, #ffd23f, #ff7a59)',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                  }}
                >
                  🥂 Falta 1 minuto! Todo mundo de copo na mão
                </Box>
              </div>
            )}
            {busy && <Takeover view={view} onDismiss={dismiss} />}
          </>,
          document.body,
        )}
    </>
  )
}
