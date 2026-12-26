import { useEffect, useRef, type ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { paceDelay } from '../../../lib/spokenLines'
import { launchFireworks } from '../../../virada/fireworks'
import { playSfx, speakFestive, useMusic } from '../../audio'
import { GRACE_MS, nameOf } from '../../engine/helpers'
import type { HPlayer, HalloweenViewProps } from '../../engine/types'
import { useCountdown, useServerNow } from '../../framework/clockHooks'
import { triggerScare, useSuppressScares } from '../../scare'
import { withAlpha } from '../../ui'
import { HOLD_LINES, KIND_INFO, READ_TICKER } from './content'
import { ANSWER_PHASES, COUNT_MS, HOLD_SECONDS, MAX_GESTURES, REVEAL_SECONDS, finalAwards, phaseTotalMs, type Phase, type State } from './engine'
import { ACCENT, GOLD, GREEN, PINK } from './look'
import { Big, Chip, Curtain, Face, Marquee, Mascot } from './Stage'
import {
  GO_MS,
  VERDICT_TIMING,
  beatAt,
  countAt,
  elapsedOf,
  holdsScares,
  namesOf,
  pointsLabel,
  resultCopy,
  spotlightAt,
  stagger,
  trackFor,
  vary,
  verdictCopy,
} from './view'
import { COUNT, spokenFor } from './voice'

/**
 * TV do "Finge que Sabe": um programa de auditório apresentado pelo Seu
 * Dedinho. Ele cochicha, puxa a contagem gigante, abre o letreiro com a
 * ordem, põe um por um no holofote e carimba o veredito. Só desenha o estado
 * — a ordem só existe aqui a partir da revelação.
 */

type Props = HalloweenViewProps<State>
type ScreenProps = { state: State; players: HPlayer[]; now: () => number }
const TEXT = 'clamp(1.7rem, 2vw, 2.3rem)'

export default function Tv({ state, players, now }: Props) {
  const phase: Phase = state.over ? 'final' : state.phase
  useMusic(trackFor(phase, state.over))
  useSuppressScares(holdsScares(phase, state.over))
  usePhaseSounds(state, players, now)
  useCountVoice(state, now)
  const screen: ScreenProps = { state, players, now }

  return (
    <Box sx={{ position: 'relative', flex: 1, minHeight: 560, display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: '30px', border: `4px solid ${withAlpha(GOLD, 0.7)}` }}>
      <Curtain />
      {!state.over && phase !== 'gesture' && <TopBar {...screen} phase={phase} />}
      <Box key={`${state.round}-${state.gesture}-${phase}`} sx={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly', gap: 2, px: 4, pb: 2.5, pt: phase === 'gesture' || state.over ? 7 : 1 }}>
        {phase === 'order' && <OrderScreen {...screen} />}
        {phase === 'gesture' && <GestureScreen {...screen} />}
        {phase === 'talk' && <TalkScreen {...screen} />}
        {phase === 'vote' && <VoteScreen {...screen} />}
        {phase === 'verdict' && <VerdictScreen {...screen} />}
        {phase === 'result' && <ResultScreen {...screen} />}
        {phase === 'final' && <FinalScreen {...screen} />}
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Som, voz e fogos: uma vez por momento
// ---------------------------------------------------------------------------

function usePhaseSounds(state: State, players: HPlayer[], now: () => number) {
  const phase: Phase = state.over ? 'final' : state.phase
  const moment = `${state.round}-${state.gesture}-${phase}`
  const line = spokenFor(state)
  const verdict = phase === 'verdict' ? state.verdict : null
  const accusedName = verdict && verdict.accused !== null ? nameOf(players, verdict.accused) : null
  const guilty = verdict?.guilty ?? false
  const party = phase === 'result' && Boolean(state.result && (state.result.caught || state.result.mode !== 'normal'))
  const lastSpoke = useRef<number | null>(null)

  useEffect(() => {
    const timers: number[] = []
    let stopVoice: (() => void) | undefined
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms))
    const say = (ms: number) => {
      if (!line) return
      later(() => {
        lastSpoke.current = Date.now()
        stopVoice = speakFestive(line)
      }, paceDelay(ms, lastSpoke.current, Date.now()))
    }
    switch (phase) {
      case 'order':
        playSfx('whoosh')
        say(900)
        break
      case 'talk':
        playSfx('drumroll')
        later(() => playSfx('reveal'), 900)
        // A ordem é a estrela: sai na hora, sem esperar a pausa entre falas.
        later(() => {
          lastSpoke.current = Date.now()
          stopVoice = speakFestive(line)
        }, 1200)
        break
      case 'vote':
        playSfx('horn', { volume: 0.7 })
        say(900)
        break
      case 'verdict':
        playSfx('drumroll')
        if (accusedName) later(() => triggerScare('peek', { name: accusedName }), 700)
        later(() => playSfx(accusedName ? 'gong' : 'boing'), VERDICT_TIMING.accused)
        later(() => {
          playSfx(!accusedName ? 'fail' : guilty ? 'cheer' : 'buzzer')
          if (guilty) launchFireworks({ size: 'small', count: 2 })
        }, VERDICT_TIMING.stamp)
        say(VERDICT_TIMING.stamp + 600)
        break
      case 'result':
        playSfx('reveal')
        later(() => (party ? launchFireworks({ size: 'big' }) : playSfx('laugh', { volume: 0.7 })), 1000)
        say(1500)
        break
      case 'final':
        playSfx('cork')
        later(() => launchFireworks({ size: 'finale' }), 700)
        say(2200)
        break
    }
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
      stopVoice?.()
    }
  }, [moment, phase, line, accusedName, guilty, party])

  const { seconds } = useCountdown(ANSWER_PHASES.includes(phase) ? state.deadline : null, now, GRACE_MS)
  const lastTick = useRef('')
  useEffect(() => {
    if (seconds === null || seconds <= 0 || seconds > 5) return
    const key = `${moment}-${seconds}`
    if (lastTick.current === key) return
    lastTick.current = key
    playSfx('tick')
  }, [seconds, moment])
}

/** "Três, dois, um, já!" no relógio do servidor: quem chega atrasado entra na batida certa. */
function useCountVoice(state: State, now: () => number) {
  const deadline = state.phase === 'gesture' && !state.over ? state.deadline : null
  const total = COUNT_MS + HOLD_SECONDS * 1000
  useEffect(() => {
    if (deadline === null) return
    const elapsed = now() - (deadline - total)
    const timers: number[] = []
    const at = (ms: number, fn: () => void) => {
      if (ms - elapsed > -120) timers.push(window.setTimeout(fn, Math.max(0, ms - elapsed)))
    }
    COUNT.forEach((word, index) => {
      at(countAt(index), () => {
        playSfx(index === COUNT.length - 1 ? 'horn' : 'tick')
        speakFestive(word)
      })
    })
    at(COUNT_MS + HOLD_SECONDS * 1000 - 350, () => playSfx('ding'))
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
    }
  }, [deadline, total, now])
}

// ---------------------------------------------------------------------------
// Peças
// ---------------------------------------------------------------------------

function TopBar({ state, now, phase }: ScreenProps & { phase: Phase }) {
  const timed = phase === 'order' || phase === 'talk' || phase === 'vote'
  return (
    <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 3, px: 4, pt: 7, minHeight: 156 }}>
      <Chip color={GOLD}>🎪 Rodada {state.round} de {state.totalRounds}</Chip>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        {Array.from({ length: MAX_GESTURES }, (_, index) => {
          const done = index + 1 < state.gesture
          const on = index + 1 === state.gesture
          const icon = done || (on && phase !== 'order') ? KIND_INFO[state.played[index]?.kind ?? state.kind].icon : on ? KIND_INFO[state.kind].icon : '?'
          return (
            <Box key={index} className={on ? 'animate-pop-in' : undefined} sx={{ width: on ? 84 : 66, height: on ? 84 : 66, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: on ? '2.9rem' : '2.1rem', fontWeight: 800, lineHeight: 1, background: on ? ACCENT.main : 'rgba(16, 6, 46, 0.75)', border: `4px solid ${on ? GOLD : withAlpha(ACCENT.main, 0.6)}`, opacity: done ? 0.7 : 1 }}>
              {icon}
            </Box>
          )
        })}
        <Typography sx={{ ml: 1, fontSize: '1.9rem', fontWeight: 800 }}>Gesto {state.gesture} de até {MAX_GESTURES}</Typography>
      </Box>
      <Box sx={{ minWidth: 230, display: 'flex', justifyContent: 'flex-end' }}>{timed && <Timer state={state} now={now} graceMs={ANSWER_PHASES.includes(phase) ? GRACE_MS : 0} />}</Box>
    </Box>
  )
}

function Timer({ state, now, graceMs }: { state: State; now: () => number; graceMs: number }) {
  const { ms, seconds } = useCountdown(state.deadline, now, graceMs)
  if (ms === null || seconds === null) return null
  const urgent = seconds <= 5
  const color = urgent ? PINK : GOLD
  const part = Math.min(1, ms / Math.max(1, phaseTotalMs(state)))
  return (
    <Box className={urgent ? 'animate-urgent' : undefined} sx={{ position: 'relative', width: 104, height: 104 }}>
      <svg viewBox="0 0 100 100" width="104" height="104" aria-hidden>
        <circle cx="50" cy="50" r="43" fill="rgba(16,6,46,0.8)" stroke="rgba(255,255,255,0.15)" strokeWidth="9" />
        <circle cx="50" cy="50" r="43" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${270 * part} 400`} transform="rotate(-90 50 50)" />
      </svg>
      <Typography sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '2.9rem', lineHeight: 1 }}>{seconds}</Typography>
    </Box>
  )
}

/** A fila de suspeitos: quem está no palco, quem já agiu e quem foi liberado. */
function Lineup({ state, players, highlight = null, badge }: { state: State; players: HPlayer[]; highlight?: number | null; badge?: (id: number) => ReactNode }) {
  const count = state.roster.length
  const columns = count <= 8 ? count : Math.ceil(count / 2)
  const size = count <= 5 ? 130 : count <= 8 ? 112 : 78
  const online = new Set(players.filter((player) => player.online).map((player) => player.id))
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' }}>
      {state.roster.map((id, index) => {
        const cleared = state.cleared.includes(id)
        const on = highlight === id
        return (
          <Box key={id} className="stagger-in" style={stagger(index)} sx={{ minWidth: 0, width: `calc((100% - ${16 * (columns - 1)}px) / ${columns})`, maxWidth: 230 }}>
            <Box sx={{ position: 'relative', textAlign: 'center', px: 1, py: 1, borderRadius: '24px', background: on ? withAlpha(GOLD, 0.3) : 'rgba(16, 6, 46, 0.66)', outline: `4px solid ${on ? GOLD : 'transparent'}`, transform: on ? 'translateY(-14px)' : 'none', transition: 'transform 400ms ease, background 400ms ease', opacity: online.has(id) ? 1 : 0.5 }}>
              <Box sx={{ opacity: cleared ? 0.45 : 1, display: 'grid', justifyItems: 'center' }}>
                <Face id={id} name={nameOf(players, id)} size={size} animated />
              </Box>
              <Typography noWrap sx={{ fontSize: count > 8 ? '1.7rem' : '1.95rem', fontWeight: 800, lineHeight: 1.2 }}>{nameOf(players, id)}</Typography>
              {cleared && (
                <Box sx={{ position: 'absolute', left: 0, right: 0, top: size * 0.36, display: 'grid', justifyItems: 'center' }}>
                  <Box sx={{ px: 1.25, borderRadius: '10px', fontSize: count > 8 ? '1.25rem' : '1.5rem', fontWeight: 900, letterSpacing: '0.04em', color: '#06301c', background: GREEN, transform: 'rotate(-9deg)' }}>LIBERADO</Box>
                </Box>
              )}
              {badge && <Box sx={{ position: 'absolute', top: -10, right: -4, fontSize: '2.2rem', lineHeight: 1 }}>{online.has(id) ? badge(id) : '💤'}</Box>}
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

const checked = (acted: readonly number[], mark: string) => (id: number) => (acted.includes(id) ? <span className="animate-pop-in" style={{ display: 'inline-block' }}>{mark}</span> : null)

// ---------------------------------------------------------------------------
// Ordem e gesto
// ---------------------------------------------------------------------------

function OrderScreen({ state, players }: ScreenProps) {
  const info = KIND_INFO[state.kind]
  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
        <Mascot mood="shh" size={330} className="fs-bob" />
        <Box sx={{ maxWidth: 1080 }}>
          <Big size="clamp(2.6rem, 3.4vw, 4rem)" color={ACCENT.light}>Leiam a ordem no celular</Big>
          <Big className="animate-pop-in" size="clamp(5rem, 8vw, 9.4rem)" color={GOLD}>{info.icon} {info.label}</Big>
          <Typography sx={{ fontSize: 'clamp(2rem, 2.5vw, 2.9rem)', fontWeight: 700, lineHeight: 1.2 }}>{info.how}</Typography>
          <Typography sx={{ mt: 1.5, fontSize: TEXT, fontWeight: 700, color: ACCENT.light }}>🤫 {vary(READ_TICKER, state.flavor)}</Typography>
        </Box>
      </Box>
      <Lineup state={state} players={players} badge={checked(state.acted, '✅')} />
    </>
  )
}

const RAYS = 'repeating-conic-gradient(rgba(255,255,255,0.09) 0 9deg, transparent 9deg 18deg)'

function GestureScreen({ state, now }: ScreenProps) {
  const t = useServerNow(now, 80)
  const elapsed = elapsedOf(state, t)
  const beat = beatAt(elapsed)
  const info = KIND_INFO[state.kind]
  const left = Math.max(0, 1 - (elapsed - COUNT_MS - GO_MS) / (HOLD_SECONDS * 1000 - GO_MS))
  const fingers = state.kind === 'dedos' && beat === 'hold' ? 1 + (Math.floor(elapsed / 700) % 5) : undefined
  return (
    <Box sx={{ position: 'relative', flex: 1, display: 'grid', placeItems: 'center' }}>
      <Box aria-hidden className="fs-rays" sx={{ position: 'absolute', left: '50%', top: '50%', width: 2400, height: 2400, ml: '-1200px', mt: '-1200px', borderRadius: '50%', background: RAYS }} />
      {beat === 'ready' && (
        <Box sx={{ position: 'relative', textAlign: 'center' }}>
          <Big className="animate-pop-in" size="clamp(4.6rem, 8vw, 9rem)">Larguem o celular!</Big>
          <Big size="clamp(2.6rem, 3.6vw, 4.2rem)" color={GOLD}>{info.icon} {info.how}</Big>
        </Box>
      )}
      {(beat === '3' || beat === '2' || beat === '1' || beat === 'go') && (
        <Box key={beat} sx={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
          <Box aria-hidden className="fs-ring" sx={{ width: 620, height: 620, border: `26px solid ${beat === 'go' ? GOLD : ACCENT.main}` }} />
          <Box className="fs-beat">
            <Big size={beat === 'go' ? '26rem' : '34rem'} color={beat === 'go' ? GOLD : '#ffffff'} sx={{ lineHeight: 0.95, textShadow: `0 18px 0 ${withAlpha('#1a1036', 0.8)}` }}>{beat === 'go' ? 'JÁ!' : beat}</Big>
          </Box>
        </Box>
      )}
      {beat === 'hold' && (
        <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          <Box className="fs-hold">
            <Mascot mood={state.kind} size={470} count={fingers} />
          </Box>
          <Big className="fs-stamp" size="clamp(4.6rem, 7.4vw, 8.4rem)" color={GOLD}>{vary(HOLD_LINES, state.flavor)}</Big>
          <Box sx={{ width: 1100, height: 34, borderRadius: 999, background: 'rgba(16,6,46,0.75)', overflow: 'hidden', border: `4px solid ${GOLD}` }}>
            <Box className="fs-bar" style={{ transform: `scaleX(${left})` }} sx={{ height: '100%', background: `linear-gradient(90deg, ${PINK}, ${GOLD})` }} />
          </Box>
        </Box>
      )}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Interrogatório e votação
// ---------------------------------------------------------------------------

function OrderBoard({ state, small = false }: { state: State; small?: boolean }) {
  return (
    <Marquee sx={{ mx: 'auto', width: 'fit-content', maxWidth: 1640 }}>
      <Typography sx={{ color: 'inherit', fontSize: small ? '1.7rem' : '2.1rem', fontWeight: 800, opacity: 0.75 }}>A ordem era</Typography>
      <Big size={small ? 'clamp(2.2rem, 2.9vw, 3.4rem)' : 'clamp(3rem, 4.3vw, 5.2rem)'} color="inherit">{state.order}</Big>
    </Marquee>
  )
}

function TalkScreen({ state, players, now }: ScreenProps) {
  const t = useServerNow(now, 300)
  const elapsed = elapsedOf(state, t)
  const spot = spotlightAt(state, elapsed)
  const big = elapsed < REVEAL_SECONDS * 1000
  return (
    <>
      <OrderBoard state={state} small={!big} />
      <Box sx={{ minHeight: big ? 110 : 240, display: 'grid', placeItems: 'center' }}>
        {spot ? (
          <Box key={`${spot.id}-${spot.question}`} className="animate-pop-in" sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Box sx={{ position: 'relative' }}>
              <Box aria-hidden sx={{ position: 'absolute', inset: -26, borderRadius: '50%', background: `radial-gradient(circle, ${withAlpha(GOLD, 0.75)} 40%, transparent 72%)` }} />
              <Box sx={{ position: 'relative' }}><Face id={spot.id} name={nameOf(players, spot.id)} size={210} animated /></Box>
            </Box>
            <Box sx={{ maxWidth: 1000 }}>
              <Big size="clamp(2.6rem, 3.4vw, 4rem)" color={GOLD}>{nameOf(players, spot.id)},</Big>
              <Big size="clamp(3rem, 4.2vw, 5rem)">{spot.question}{/[?.!]$/.test(spot.question) ? '' : '.'}</Big>
            </Box>
            <Mascot mood="doubt" size={190} className="fs-bob" />
          </Box>
        ) : (
          <Big className="animate-fade-in" color={ACCENT.light}>Olhem em volta. Quem fez algo estranho? 👀</Big>
        )}
      </Box>
      <Lineup state={state} players={players} highlight={spot?.id ?? null} badge={checked(state.acted, '🗳️')} />
    </>
  )
}

function VoteScreen({ state, players }: ScreenProps) {
  return (
    <>
      <OrderBoard state={state} small />
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
        <Mascot mood="apontar" size={210} className="fs-bob" />
        <Box>
          <Big size="clamp(4rem, 6vw, 7rem)">Quem estava <span style={{ color: PINK }}>fingindo</span>?</Big>
          <Typography sx={{ fontSize: TEXT, fontWeight: 700 }}>Votem no celular · {state.acted.length}/{state.roster.length} votos · empate não acusa ninguém</Typography>
        </Box>
      </Box>
      <Lineup state={state} players={players} badge={checked(state.acted, '🗳️')} />
    </>
  )
}

// ---------------------------------------------------------------------------
// Veredito e resultado
// ---------------------------------------------------------------------------

function VerdictScreen({ state, players, now }: ScreenProps) {
  const t = useServerNow(now, 150)
  const verdict = state.verdict
  if (!verdict) return null
  const elapsed = elapsedOf(state, t)

  if (elapsed < VERDICT_TIMING.accused) {
    const shown = verdict.tally.slice(0, 5)
    let order = 0
    return (
      <>
        <Big sx={{ textAlign: 'center' }} size="clamp(3.4rem, 5vw, 6rem)">A mesa aponta para…</Big>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 4 }}>
          {shown.map((entry) => (
            <Box key={entry.id} sx={{ width: 300, textAlign: 'center' }}>
              <Box sx={{ display: 'grid', justifyItems: 'center' }}><Face id={entry.id} name={nameOf(players, entry.id)} size={shown.length > 3 ? 170 : 210} animated /></Box>
              <Typography noWrap sx={{ fontSize: '2.4rem', fontWeight: 800 }}>{nameOf(players, entry.id)}</Typography>
              <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}>
                {entry.voters.map((voter) => (
                  <Box key={voter} className="fs-poke" style={{ animationDelay: `${300 + 140 * order++}ms` }} sx={{ textAlign: 'center' }}>
                    <Box sx={{ fontSize: '2.4rem', lineHeight: 1 }}>👆</Box>
                    <Face id={voter} name={nameOf(players, voter)} size={56} />
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
          {!shown.length && <Big color={GOLD}>ninguém! Que mesa educada. 🙃</Big>}
        </Box>
        <span />
      </>
    )
  }

  const copy = verdictCopy(verdict, state.flavor)
  const revealed = elapsed >= VERDICT_TIMING.stamp
  const color = copy.good ? GREEN : PINK
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2.5, textAlign: 'center' }}>
      {verdict.accused !== null ? (
        <>
          <Box sx={{ position: 'relative' }}>
            <Box aria-hidden className="fs-rays" sx={{ position: 'absolute', inset: -150, borderRadius: '50%', background: RAYS }} />
            <Box className={revealed ? 'fs-bob' : 'fs-hold'} sx={{ position: 'relative' }}><Face id={verdict.accused} name={nameOf(players, verdict.accused)} size={300} animated /></Box>
          </Box>
          <Big size="clamp(3rem, 4.4vw, 5.2rem)">{nameOf(players, verdict.accused)}{revealed ? '' : '…'}</Big>
        </>
      ) : (
        <>
          <Mascot mood="doubt" size={300} className="fs-bob" />
          {verdict.top.length > 1 && <Big size="2.8rem">Empate entre {namesOf(players, verdict.top)}</Big>}
        </>
      )}
      <Box sx={{ minHeight: 230 }}>
        {revealed && (
          <>
            <Big className="fs-stamp" size="clamp(5rem, 8vw, 9rem)" color={color}>{copy.stamp}</Big>
            <Typography className="animate-fade-in" sx={{ mt: 3, fontSize: '2.4rem', fontWeight: 700 }}>{copy.note}</Typography>
          </>
        )}
      </Box>
    </Box>
  )
}

function ResultScreen({ state, players }: ScreenProps) {
  const result = state.result
  if (!result) return null
  const copy = resultCopy(result, state.flavor)
  const color = copy.tone === 'good' ? GREEN : copy.tone === 'bad' ? PINK : GOLD
  const gains = Object.entries(result.gains).map(([id, points]) => ({ id: Number(id), points })).sort((a, b) => b.points - a.points || a.id - b.id)
  const faker = result.faker
  return (
    <>
      <Box sx={{ textAlign: 'center' }}>
        <Big className="fs-stamp" size="clamp(4.2rem, 6.4vw, 7.4rem)" color={color}>{copy.title}</Big>
        <Typography sx={{ mt: 2.5, fontSize: '2.3rem', fontWeight: 700 }}>{copy.note}</Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        {faker !== null ? (
          <Box className="animate-pop-in" sx={{ display: 'grid', justifyItems: 'center', textAlign: 'center' }}>
            <Face id={faker} name={nameOf(players, faker)} size={230} animated />
            <Big size="3rem">{nameOf(players, faker)}</Big>
            <Typography sx={{ fontSize: '1.9rem', fontWeight: 800, color: GOLD }}>🎭 fingiu a rodada toda</Typography>
          </Box>
        ) : (
          <Mascot mood={result.mode === 'everyone' ? 'careta' : 'cheer'} size={270} className="fs-bob" />
        )}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, maxWidth: 1150 }}>
          {state.played.map((played, index) => (
            <Box key={index} className="stagger-in" style={stagger(index * 2)} sx={{ display: 'flex', alignItems: 'center', gap: 2.5, px: 3, py: 1.5, borderRadius: '24px', background: 'rgba(16, 6, 46, 0.78)', border: `3px solid ${withAlpha(ACCENT.main, 0.6)}` }}>
              <Box sx={{ fontSize: '3.2rem', lineHeight: 1 }}>{KIND_INFO[played.kind].icon}</Box>
              <Box>
                <Typography sx={{ fontSize: '2.1rem', fontWeight: 800, lineHeight: 1.15 }}>{played.order}</Typography>
                <Typography sx={{ fontSize: '1.7rem', fontWeight: 700, color: played.guilty && result.mode === 'normal' ? GREEN : ACCENT.light }}>
                  {played.accused === null ? 'Deu empate' : result.mode !== 'normal' ? `Acusaram ${nameOf(players, played.accused)}: foi à toa` : played.guilty ? `Acusaram ${nameOf(players, played.accused)}: acertaram!` : `Acusaram ${nameOf(players, played.accused)}: era inocente`}
                </Typography>
              </Box>
            </Box>
          ))}
          {faker === null && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'center' }}>
              {state.roster.map((id, index) => (
                <Box key={id} className="stagger-in" style={stagger(index + 2)} sx={{ width: 128, textAlign: 'center' }}>
                  <Box sx={{ display: 'grid', justifyItems: 'center' }}><Face id={id} name={nameOf(players, id)} size={state.roster.length > 8 ? 74 : 100} animated /></Box>
                  <Typography noWrap sx={{ fontSize: '1.6rem', fontWeight: 800 }}>{nameOf(players, id)}</Typography>
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, justifyContent: 'center' }}>
        {gains.map((gain, index) => (
          <Box key={gain.id} className="stagger-in" style={stagger(index + 5)}>
            <Chip size="1.8rem" sx={{ pl: 0.75, py: 0.5 }}>
              <Face id={gain.id} name={nameOf(players, gain.id)} size={44} />
              {nameOf(players, gain.id)} <span style={{ color: GREEN }}>+{gain.points}</span>
              <span style={{ opacity: 0.75 }}>= {state.scores[String(gain.id)]}</span>
            </Chip>
          </Box>
        ))}
        {!gains.length && <Chip>Ninguém pontuou. Aplausos por pena. 👏</Chip>}
      </Box>
    </>
  )
}

// ---------------------------------------------------------------------------
// Fim
// ---------------------------------------------------------------------------

function FinalScreen({ state, players }: ScreenProps) {
  const awards = finalAwards(state)
  const big = awards.champions.slice(0, 3)
  const columns = awards.ranking.length > 10 ? 3 : awards.ranking.length > 5 ? 2 : 1
  return (
    <>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr 1fr', gap: 3, alignItems: 'end' }}>
        <Award icon="🎭" title="Ator do ano" color={PINK} names={awards.actors.length ? namesOf(players, awards.actors) : 'Ninguém fingiu bem'} note={awards.actors.length ? `${awards.survived} ${awards.survived === 1 ? 'gesto enganando' : 'gestos enganando'} a mesa` : 'nem um gestinho'} delay={400} />
        <Box className="animate-pop-in" sx={{ p: 3, borderRadius: '34px', textAlign: 'center', background: 'rgba(60, 38, 4, 0.82)', border: `5px solid ${GOLD}` }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
            {big.length ? big.map((id) => <Face key={id} id={id} name={nameOf(players, id)} size={big.length > 1 ? 130 : 190} animated />) : <Mascot mood="doubt" size={170} />}
          </Box>
          <Typography sx={{ mt: 1, fontSize: '2.1rem', fontWeight: 800, color: GOLD }}>🏆 Estrela da virada</Typography>
          <Big size="clamp(3rem, 4vw, 4.8rem)">{awards.champions.length ? namesOf(players, awards.champions) : 'Ninguém pontuou'}</Big>
          <Typography sx={{ fontSize: '2rem', fontWeight: 700 }}>{pointsLabel(awards.topScore)}</Typography>
        </Box>
        <Award icon="👃" title="Faro fino" color="#38d6ff" names={awards.sniffers.length ? namesOf(players, awards.sniffers) : 'Ninguém farejou nada'} note={awards.sniffers.length ? `${awards.hits} ${awards.hits === 1 ? 'voto certeiro' : 'votos certeiros'}` : 'nariz entupido geral'} delay={750} />
      </Box>
      <Box sx={{ display: 'grid', width: '100%', maxWidth: columns > 1 ? 'none' : 1200, mx: 'auto', columnGap: 3, rowGap: 1.25, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${Math.ceil(awards.ranking.length / columns)}, auto)`, gridAutoFlow: 'column' }}>
        {awards.ranking.map((entry, index) => (
          <Box key={entry.id} className="stagger-in" style={stagger(index)} sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2, py: 0.75, borderRadius: '20px', background: entry.place === 1 && entry.score > 0 ? withAlpha(GOLD, 0.35) : 'rgba(16, 6, 46, 0.75)' }}>
            <Big size="2.2rem" sx={{ minWidth: '1.6em' }}>{entry.place}º</Big>
            <Face id={entry.id} name={nameOf(players, entry.id)} size={60} animated />
            <Typography noWrap sx={{ flex: 1, fontSize: '2.2rem', fontWeight: 800 }}>{nameOf(players, entry.id)}</Typography>
            <Big size="2.7rem">{entry.score}</Big>
          </Box>
        ))}
      </Box>
    </>
  )
}

function Award({ icon, title, names, note, color, delay }: { icon: string; title: string; names: string; note: string; color: string; delay: number }) {
  return (
    <Box className="animate-pop-in" style={{ animationDelay: `${delay}ms` }} sx={{ p: 3, borderRadius: '30px', textAlign: 'center', background: 'rgba(16, 6, 46, 0.78)', border: `4px solid ${withAlpha(color, 0.85)}` }}>
      <Box className="fs-bob" sx={{ fontSize: '5rem', lineHeight: 1.1 }}>{icon}</Box>
      <Typography sx={{ fontSize: '2rem', fontWeight: 800, color }}>{title}</Typography>
      <Big size="clamp(2.1rem, 2.6vw, 3rem)">{names}</Big>
      <Typography sx={{ fontSize: '1.8rem', fontWeight: 700 }}>{note}</Typography>
    </Box>
  )
}
