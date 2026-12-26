import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Box, Typography } from '@mui/material'
import { paceDelay } from '../../../lib/spokenLines'
import { ChristmasAvatar, useRosterAvatars, type AvatarInfo } from '../../../natal/avatars'
import { launchFireworks } from '../../../virada/fireworks'
import { playSfx, speakFestive, useMusic } from '../../audio'
import { GRACE_MS, listNames, nameOf } from '../../engine/helpers'
import type { HPlayer, HalloweenViewProps } from '../../engine/types'
import { useCountdown } from '../../framework/clockHooks'
import { useSuppressScares } from '../../scare'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, withAlpha } from '../../ui'
import Audience from './Audience'
import { KINDS } from './content'
import { Crown, Neide } from './Decor'
import { FLIGHT_MS, FLIGHT_START_MS, VOTE_SECONDS, flightGap, slamDelay, type State } from './engine'
import { useElapsed } from './hooks'
import { meta } from './meta'
import './provavel.css'
import { finalRanking, plural, portraits, winnersOf } from './view'
import { spokenFor } from './voice'

/**
 * TV do "Quem É Mais Provável?": a última assembleia do condomínio. Dona
 * Neide lê a pauta, a turma está nas cadeiras de plástico e cada voto é um
 * aviãozinho de papel que voa até o escolhido. O martelo é um chinelo.
 */

type Props = HalloweenViewProps<State>
type LookOf = (id: number) => AvatarInfo

const C = VIRADA_COLORS
const ACCENT = meta.accent
const TITLE = { color: 'inherit', fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, lineHeight: 1.08 } as const

export default function Tv(props: Props) {
  const { state, players } = props
  const avatarOf = useRosterAvatars(players)
  const lookOf: LookOf = (id) => avatarOf({ id, name: nameOf(players, id) })

  const reveal = state.over ? null : state.reveal
  const revealing = state.phase === 'reveal' && reveal !== null
  // No voto aberto todo mundo já viu os votos: não há avião, só a chinelada.
  const flights = revealing && state.kind !== 'open' ? reveal.order : []
  const slamMs = revealing ? slamDelay(flights.length) : 0
  const elapsed = useElapsed(`${state.phase}-${state.round}`, revealing ? slamMs + 400 : 0)
  const slammed = revealing && elapsed >= slamMs
  const gap = flightGap(flights.length)
  const landedCount = flights.filter((_, index) => elapsed >= FLIGHT_START_MS + index * gap + FLIGHT_MS - 60).length

  useMusic(state.over ? 'festa' : revealing && !slammed ? 'contagem' : 'virada')
  useSuppressScares(revealing || state.over)
  useTvVoice(state, revealing ? slamMs + 1300 : state.over ? 1500 : 500)
  useTvSounds(state, landedCount, slammed)

  if (state.over) return <Final state={state} players={players} lookOf={lookOf} />
  if (state.phase === 'scores') return <Scores state={state} players={players} lookOf={lookOf} />

  const landed = revealing
    ? flights.length
      ? Object.fromEntries(flights.slice(0, landedCount).map((voter) => [String(voter), reveal.votes[String(voter)]]))
      : reveal.votes
    : (state.live ?? {})
  const suspense = revealing && !slammed && landedCount === flights.length && !reveal.shelved

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <Box sx={{ flex: 1, minHeight: 470, display: 'flex', alignItems: 'center', gap: 3, position: 'relative' }}>
        <Neide height={440} slam={slammed} talkKey={`${state.phase}-${state.round}-${slammed}`} />
        {state.phase === 'intro' && <Intro state={state} players={players} lookOf={lookOf} />}
        {state.phase === 'vote' && <Voting {...props} lookOf={lookOf} />}
        {revealing && !slammed && <Counting state={state} landed={landedCount} total={flights.length} />}
        {slammed && <Result state={state} players={players} lookOf={lookOf} />}
      </Box>
      <Audience state={state} players={players} landed={landed} flying={flights.length > 0} slammed={slammed} />
      {suspense && <Suspense />}
      {slammed && (
        <Box key={state.round} className="qep-burst" sx={{ position: 'absolute', left: 190, top: 150, zIndex: 20, pointerEvents: 'none', ...TITLE, fontSize: '7rem', color: C.gold, WebkitTextStroke: '3px #2a1402', textShadow: `8px 8px 0 ${C.pink}` }}>
          PÁ!
        </Box>
      )}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Voz e som: uma vez por momento
// ---------------------------------------------------------------------------

function useTvVoice(state: State, wait: number) {
  const lastSpoke = useRef<number | null>(null)
  const line = spokenFor(state)
  const moment = `${state.over ? 'final' : state.phase}-${state.round}`
  useEffect(() => {
    if (!line) return
    let stop: (() => void) | null = null
    const timer = setTimeout(() => {
      lastSpoke.current = Date.now()
      stop = speakFestive(line)
    }, paceDelay(wait, lastSpoke.current, Date.now(), 4500))
    return () => {
      clearTimeout(timer)
      stop?.()
    }
  }, [moment, line, wait])
}

function useTvSounds(state: State, landed: number, slammed: boolean) {
  const { phase, round, over, kind } = state
  const shelved = Boolean(state.reveal?.shelved)
  const unanimous = Boolean(state.reveal && state.reveal.top >= 3 && state.reveal.top === state.reveal.order.length)
  const voted = phase === 'vote' ? state.acted.length : 0

  useEffect(() => {
    if (over) return
    if (phase === 'intro') playSfx(kind === 'normal' ? 'gong' : 'horn', { volume: 0.6 })
    if (phase === 'vote') playSfx('ding', { volume: 0.6 })
    if (phase === 'reveal') playSfx('drumroll', { volume: 0.45 })
    if (phase === 'scores') playSfx('chime', { volume: 0.6 })
  }, [phase, round, over, kind])
  useEffect(() => {
    if (voted > 0) playSfx('pop', { volume: 0.35 })
  }, [voted])
  useEffect(() => {
    if (landed > 0) playSfx('pop', { volume: 0.7 })
  }, [landed])
  useEffect(() => {
    if (!slammed) return
    playSfx('clang', { volume: 0.7 })
    if (shelved) return void playSfx('fail', { delay: 0.25, volume: 0.6 })
    playSfx('cheer', { delay: 0.2, volume: 0.8 })
    playSfx('laugh', { delay: 1.1, volume: 0.45 })
    launchFireworks({ size: 'big', count: unanimous ? 8 : 4 })
  }, [slammed, shelved, unanimous])
}

// ---------------------------------------------------------------------------
// Pauta
// ---------------------------------------------------------------------------

/** O balão da síndica. */
function Balloon({ children, tone = C.white }: { children: ReactNode; tone?: string }) {
  return (
    <Box className="qep-pop" sx={{ position: 'relative', flex: 1, minWidth: 0, px: 5, py: 3.5, borderRadius: '44px', background: tone, color: '#23203a', boxShadow: `0 14px 0 rgba(0,0,0,0.28), 0 0 60px ${ACCENT.glow}`, transformOrigin: '0 60%' }}>
      <Box aria-hidden sx={{ position: 'absolute', left: -38, top: '52%', width: 0, height: 0, borderTop: '10px solid transparent', borderBottom: '34px solid transparent', borderRight: `46px solid ${tone}` }} />
      {children}
    </Box>
  )
}

/** "Quem é MENOS provável": a palavra que muda tudo ganha cor. */
function QuestionText({ text, size }: { text: string; size: string }) {
  const parts = text.split(/\b(menos)\b/)
  return (
    <Typography sx={{ ...TITLE, fontSize: size, textWrap: 'balance' }}>
      {parts.map((part, index) =>
        part === 'menos' ? (
          <Box key={index} component="span" sx={{ color: '#d1124f', textTransform: 'uppercase' }}>menos</Box>
        ) : (
          part
        ),
      )}
    </Typography>
  )
}

function Agenda({ state }: { state: State }) {
  const info = KINDS[state.kind]
  return (
    <Typography sx={{ fontWeight: 800, fontSize: '1.9rem', letterSpacing: '0.06em', color: '#b4520a', mb: 0.5 }}>
      PAUTA {state.round} DE {state.totalRounds}
      {state.kind !== 'normal' && ` · ${info.icon} ${info.title.toLocaleUpperCase('pt-BR')}`}
    </Typography>
  )
}

function Intro({ state, players, lookOf }: { state: State; players: HPlayer[]; lookOf: LookOf }) {
  const info = KINDS[state.kind]
  return (
    <Balloon tone={state.kind === 'normal' ? C.white : C.champagne}>
      <Typography sx={{ ...TITLE, fontSize: 'clamp(3.6rem, 5vw, 6rem)', color: '#b4520a' }}>
        {info.icon} {info.title}
      </Typography>
      <Typography sx={{ color: 'inherit', fontWeight: 700, fontSize: 'clamp(2.1rem, 2.6vw, 3.1rem)', lineHeight: 1.25, mt: 1 }}>{info.rule}</Typography>
      {state.duel.length === 2 && <Versus ids={state.duel} players={players} lookOf={lookOf} size={130} />}
    </Balloon>
  )
}

function Versus({ ids, players, lookOf, size }: { ids: number[]; players: HPlayer[]; lookOf: LookOf; size: number }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mt: 2 }}>
      {ids.map((id, index) => (
        <Box key={id} sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          {index > 0 && <Typography sx={{ ...TITLE, fontSize: '3.4rem', color: '#d1124f' }}>×</Typography>}
          <Box className="qep-dance"><ChristmasAvatar avatar={lookOf(id)} size={size} animated title="" /></Box>
          <Typography noWrap sx={{ ...TITLE, fontSize: '3rem', maxWidth: 340 }}>{nameOf(players, id)}</Typography>
        </Box>
      ))}
    </Box>
  )
}

function Voting({ state, players, now, lookOf }: Props & { lookOf: LookOf }) {
  const { ms, seconds } = useCountdown(state.deadline, now, state.closing ? 0 : GRACE_MS)
  const urgent = state.closing || (seconds !== null && seconds <= 5)
  const fraction = Math.min(1, (ms ?? 0) / (VOTE_SECONDS * 1000))
  useEffect(() => {
    if (urgent && seconds) playSfx('tick', { volume: 0.7 })
  }, [urgent, seconds])
  return (
    <>
      <Balloon>
        <Agenda state={state} />
        <QuestionText text={state.question.text} size={state.duel.length ? 'clamp(2.8rem, 3.6vw, 4.4rem)' : state.question.text.length > 66 ? 'clamp(3.2rem, 4.7vw, 5.8rem)' : 'clamp(3.6rem, 5.4vw, 6.6rem)'} />
        {state.duel.length === 2 && <Versus ids={state.duel} players={players} lookOf={lookOf} size={100} />}
      </Balloon>
      <Box sx={{ width: 230, flexShrink: 0, textAlign: 'center' }}>
        <Box sx={{ position: 'relative', width: 190, height: 190, mx: 'auto' }}>
          <svg viewBox="0 0 100 100" width={190} height={190} aria-hidden>
            <circle cx={50} cy={50} r={44} fill="rgba(8,10,36,0.88)" stroke={withAlpha(C.white, 0.2)} strokeWidth={9} />
            <circle cx={50} cy={50} r={44} fill="none" stroke={urgent ? C.pink : ACCENT.main} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${fraction} 1`} transform="rotate(-90 50 50)" />
          </svg>
          <Typography sx={{ ...TITLE, position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: '5rem', color: urgent ? C.pink : C.white }}>{seconds ?? ''}</Typography>
        </Box>
        <Typography sx={{ ...TITLE, fontSize: '2rem', mt: 1.5, color: state.closing ? C.pink : C.champagne }}>
          {state.closing ? 'Urna fechando!' : `${state.acted.length} de ${state.roster.length} votaram`}
        </Typography>
      </Box>
    </>
  )
}

// ---------------------------------------------------------------------------
// Revelação
// ---------------------------------------------------------------------------

function Counting({ state, landed, total }: { state: State; landed: number; total: number }) {
  const done = landed >= total
  return (
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Balloon tone={C.champagne}>
        <QuestionText text={state.question.text} size="clamp(2.4rem, 3.1vw, 3.7rem)" />
      </Balloon>
      <Typography className="qep-think" sx={{ ...TITLE, mt: 5, textAlign: 'center', fontSize: 'clamp(2.8rem, 3.8vw, 4.6rem)', color: C.gold, textShadow: '0 4px 0 rgba(0,0,0,0.4)' }}>
        {done ? '🥁 E o troféu vai para…' : `🗳️ Contando os votos: ${landed}`}
      </Typography>
    </Box>
  )
}

/** As luzes caem e dois holofotes procuram alguém (portal: cobre a tela toda, sem o corte do encaixe). */
function Suspense() {
  if (typeof document === 'undefined') return null
  return createPortal(
    <Box aria-hidden className="qep-dark" sx={{ position: 'fixed', inset: 0, zIndex: 1100, overflow: 'hidden', pointerEvents: 'none', background: 'rgba(4, 4, 20, 0.45)' }}>
      {[C.gold, C.pink].map((color, index) => (
        <Box
          key={color}
          className={index ? 'qep-beam qep-beam--back' : 'qep-beam'}
          sx={{ position: 'absolute', left: 'calc(50% - 230px)', bottom: -60, width: 460, height: 520, background: `radial-gradient(ellipse at 50% 60%, ${withAlpha(color, 0.5)} 0%, transparent 68%)` }}
        />
      ))}
    </Box>,
    document.body,
  )
}

function Result({ state, players, lookOf }: { state: State; players: HPlayer[]; lookOf: LookOf }) {
  const reveal = state.reveal
  if (!reveal) return null
  if (reveal.shelved) {
    return (
      <Balloon tone={C.champagne}>
        <Typography sx={{ ...TITLE, fontSize: 'clamp(3.6rem, 5vw, 6rem)', color: '#b4520a' }}>🗄️ Pauta arquivada!</Typography>
        <Typography sx={{ color: 'inherit', fontWeight: 700, fontSize: 'clamp(2.1rem, 2.6vw, 3rem)', mt: 1 }}>
          {reveal.shelved === 'vazia' ? 'Ninguém votou. A assembleia foi buscar gelo.' : 'Cada um apontou para um lado. Ninguém pontua.'}
        </Typography>
      </Balloon>
    )
  }
  const total = Object.keys(reveal.votes).length
  const size = reveal.chosen.length === 1 ? 236 : reveal.chosen.length === 2 ? 178 : 142
  const names = listNames(reveal.chosen.map((id) => nameOf(players, id)))
  const notes = [
    reveal.drawn ? 'Empate geral: a síndica sorteou' : reveal.chosen.length > 1 ? 'Empate: dividem o troféu' : null,
    total >= 3 && reveal.top === total ? 'Decisão unânime!' : null,
    reveal.bold.length ? `${listNames(reveal.bold.map((id) => nameOf(players, id)))} se entregou!` : null,
    state.kind === 'last' ? 'Pontos em dobro' : null,
  ].filter(Boolean)
  return (
    <Box sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 5, pl: 5 }}>
      <Box sx={{ position: 'relative', flexShrink: 0, width: Math.max(300, size * reveal.chosen.length * 1.12), height: 430, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end' }}>
        <Box aria-hidden className="qep-rays" sx={{ position: 'absolute', left: 'calc(50% - 260px)', top: -60, width: 520, height: 520, borderRadius: '50%', background: `repeating-conic-gradient(${withAlpha(C.gold, 0.3)} 0deg 12deg, transparent 12deg 30deg)`, maskImage: 'radial-gradient(circle, #000 20%, transparent 70%)' }} />
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5, zIndex: 2 }}>
          {reveal.chosen.map((id) => (
            <Box key={id} className="qep-rise" sx={{ position: 'relative' }}>
              <Box className="qep-crown" sx={{ position: 'absolute', left: size * 0.2, top: -size * 0.32, zIndex: 3 }}><Crown size={size * 0.6} /></Box>
              <Box sx={{ borderRadius: '50%', boxShadow: `0 0 0 8px ${C.gold}, 0 0 60px ${withAlpha(C.gold, 0.8)}` }}>
                <ChristmasAvatar avatar={lookOf(id)} size={size} animated title="" />
              </Box>
            </Box>
          ))}
        </Box>
        {/* Pódio de engradado de cerveja */}
        <Box sx={{ mt: '-6px', width: '96%', height: 108, borderRadius: '14px', background: `repeating-linear-gradient(90deg, #a5420c 0 14px, #d96313 14px 58px)`, border: '7px solid #7d2f05', display: 'grid', placeItems: 'center', zIndex: 1 }}>
          <Typography sx={{ ...TITLE, px: 2, borderRadius: '10px', background: '#7d2f05', fontSize: '2.4rem', color: C.champagne }}>
            {plural(reveal.top, 'voto', 'votos')}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography noWrap className="qep-pop" sx={{ ...TITLE, fontSize: names.length > 22 ? '3.4rem' : names.length > 11 ? '4.6rem' : 'clamp(5rem, 6.4vw, 7.4rem)', color: C.white, textShadow: `0 6px 0 rgba(0,0,0,0.4), 0 0 40px ${ACCENT.glow}` }}>
          {names}
        </Typography>
        <Box className="qep-pop" sx={{ mt: 1.5, px: 4, py: 2, borderRadius: '26px', background: `linear-gradient(180deg, ${C.gold}, #ffb01f)`, color: '#2a1402', border: '5px solid #fff3c4', animationDelay: '500ms' }}>
          <Typography sx={{ ...TITLE, fontSize: 'clamp(2.6rem, 3.5vw, 4.2rem)' }}>🏆 {state.question.trophy}</Typography>
          <Typography sx={{ color: 'inherit', fontWeight: 700, fontSize: 'clamp(1.8rem, 2.1vw, 2.5rem)', lineHeight: 1.2, mt: 0.5 }}>{state.question.quip}</Typography>
        </Box>
        <Typography sx={{ mt: 1.5, fontWeight: 700, fontSize: '1.9rem', lineHeight: 1.2, color: C.champagne }}>
          {notes.length ? notes.join(' · ') : state.question.text}
        </Typography>
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Placar e fim
// ---------------------------------------------------------------------------

function Scores({ state, players, lookOf }: { state: State; players: HPlayer[]; lookOf: LookOf }) {
  const order = finalRanking(state)
  const top = Math.max(1, order[0]?.score ?? 0)
  const columns = order.length > 8 ? 2 : 1
  const rows = Math.ceil(order.length / columns)
  return (
    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 5 }}>
      <Box sx={{ textAlign: 'center', width: 380, flexShrink: 0 }}>
        <Neide height={420} talkKey={`placar-${state.round}`} />
        <Typography sx={{ ...TITLE, fontSize: '3.2rem', color: C.gold }}>Ata parcial</Typography>
        <Typography sx={{ fontWeight: 700, fontSize: '2rem', color: C.champagne }}>
          {plural(state.totalRounds - state.round, 'pauta pela frente', 'pautas pela frente')}
        </Typography>
      </Box>
      <Box sx={{ flex: 1, minWidth: 0, display: 'grid', gridAutoFlow: 'column', gridTemplateRows: `repeat(${rows}, auto)`, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: '12px 28px' }}>
        {order.map((entry, index) => (
          <Box key={entry.id} className="qep-slide" style={{ animationDelay: `${index * 70}ms` }} sx={{ position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 2, height: 86, px: 2.5, borderRadius: '22px', background: 'rgba(8,10,36,0.82)', border: `3px solid ${entry.place === 1 && entry.score ? C.gold : withAlpha(C.white, 0.16)}` }}>
            <Box aria-hidden sx={{ position: 'absolute', inset: 0, transformOrigin: '0 50%', transform: `scaleX(${entry.score / top})`, background: withAlpha(lookOf(entry.id).color, 0.28) }} />
            <Typography sx={{ ...TITLE, fontSize: '2.2rem', width: 58, color: C.champagne, zIndex: 1 }}>{entry.place}º</Typography>
            <ChristmasAvatar avatar={lookOf(entry.id)} size={64} animated title="" style={{ zIndex: 1 }} />
            <Typography noWrap sx={{ ...TITLE, flex: 1, fontSize: '2.4rem', zIndex: 1 }}>{nameOf(players, entry.id)}</Typography>
            <Typography sx={{ ...TITLE, fontSize: '2.8rem', color: C.gold, zIndex: 1 }}>{entry.score}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

/** O fim alterna entre o retrato da turma e o pódio. */
function Final({ state, players, lookOf }: { state: State; players: HPlayer[]; lookOf: LookOf }) {
  const wallMs = 9000 + state.roster.length * 1100
  const [page, setPage] = useState<'retrato' | 'podio'>('retrato')
  useEffect(() => {
    const timer = setTimeout(() => setPage(page === 'retrato' ? 'podio' : 'retrato'), page === 'retrato' ? wallMs : 14_000)
    return () => clearTimeout(timer)
  }, [page, wallMs])
  return page === 'retrato' ? <Wall state={state} players={players} lookOf={lookOf} /> : <Podium state={state} players={players} lookOf={lookOf} />
}

const PHOTO_GAP_MS = 550

function Wall({ state, players, lookOf }: { state: State; players: HPlayer[]; lookOf: LookOf }) {
  const wall = portraits(state)
  const count = wall.length
  const columns = count <= 4 ? count : count <= 8 ? 4 : 5
  const rows = Math.ceil(count / columns)
  const avatar = rows === 1 ? 210 : rows === 2 ? 140 : 96
  useEffect(() => {
    const timers = Array.from({ length: count }, (_, index) => setTimeout(() => playSfx('pop', { volume: 0.6 }), 700 + index * PHOTO_GAP_MS))
    timers.push(
      setTimeout(() => {
        playSfx('cheer', { volume: 0.8 })
        launchFireworks({ size: 'big', count: 6 })
      }, 1000 + count * PHOTO_GAP_MS),
    )
    return () => timers.forEach(clearTimeout)
  }, [count])
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Typography sx={{ ...TITLE, fontSize: rows > 2 ? '3.2rem' : '4.2rem', textAlign: 'center', color: C.gold, textShadow: '0 5px 0 rgba(0,0,0,0.4)' }}>
        📸 Retrato oficial da turma
      </Typography>
      <Box sx={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: rows > 2 ? '14px 18px' : '26px', justifyContent: 'center', alignContent: 'center' }}>
        {wall.map((portrait, index) => (
          <Box
            key={portrait.id}
            className="qep-photo"
            style={{ '--tilt': `${((index * 37) % 5) - 2}deg`, animationDelay: `${600 + index * PHOTO_GAP_MS}ms` } as React.CSSProperties}
            sx={{ width: `calc(${100 / columns}% - 26px)`, maxWidth: 440, p: rows > 2 ? '10px 12px' : '16px 18px', borderRadius: '12px', background: C.white, color: '#23203a', textAlign: 'center', boxShadow: '0 14px 30px rgba(0,0,0,0.45)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          >
            <Box sx={{ display: 'flex', flexDirection: rows > 2 ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5, width: '100%', py: rows > 2 ? 0.75 : 1.5, borderRadius: '8px', background: `linear-gradient(180deg, ${withAlpha(lookOf(portrait.id).color, 0.65)}, ${withAlpha(lookOf(portrait.id).color, 0.25)})` }}>
              <ChristmasAvatar avatar={lookOf(portrait.id)} size={avatar} animated title="" style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))' }} />
              {rows > 2 && <Typography noWrap sx={{ ...TITLE, fontSize: '2rem', maxWidth: 220 }}>{nameOf(players, portrait.id)}</Typography>}
            </Box>
            {rows <= 2 && <Typography noWrap sx={{ ...TITLE, fontSize: '2.4rem', maxWidth: '100%', mt: 1 }}>{nameOf(players, portrait.id)}</Typography>}
            <Typography sx={{ ...TITLE, textWrap: 'balance', fontSize: rows > 2 ? '1.8rem' : '2.05rem', color: portrait.kind === 'trofeu' ? '#b4520a' : '#1b7a4c', mt: 0.5 }}>
              {portrait.kind === 'limpa' ? '😇' : portrait.kind === 'trave' ? '🥈' : '🏆'} {portrait.trophy}
            </Typography>
            <Typography sx={{ color: 'inherit', fontWeight: 600, textWrap: 'balance', fontSize: rows > 2 ? '1.5rem' : '1.7rem', lineHeight: 1.15, mt: 0.5 }}>{portrait.quip}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

function Podium({ state, players, lookOf }: { state: State; players: HPlayer[]; lookOf: LookOf }) {
  const winners = winnersOf(state)
  const order = finalRanking(state).filter((entry) => entry.score > 0)
  const steps = [order[1], order[0], order[2]].filter((entry) => entry !== undefined)
  const heights: Record<number, number> = { 1: 300, 2: 210, 3: 140 }
  const rest = order.slice(3)
  useEffect(() => {
    playSfx('win', { volume: 0.8 })
    launchFireworks({ size: 'finale' })
  }, [])
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
      <Box sx={{ textAlign: 'center' }}>
        <Typography className="qep-pop" sx={{ ...TITLE, fontSize: 'clamp(3.4rem, 4.8vw, 5.6rem)', color: C.gold, textShadow: '0 6px 0 rgba(0,0,0,0.4)' }}>
          {winners.length ? `${listNames(winners.map((id) => nameOf(players, id)))} ${winners.length > 1 ? 'dividem' : 'leva'} a prancheta!` : 'Assembleia sem vencedor!'}
        </Typography>
        <Typography sx={{ fontWeight: 700, fontSize: '2.2rem', color: C.champagne }}>
          {winners.length ? 'Quem mais conhece a turma manda no condomínio em 2027.' : 'Dona Neide continua no cargo.'}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2.5 }}>
        {steps.map((entry) => (
          <Box key={entry.id} className="qep-rise" sx={{ width: 330, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Box className="qep-dance" sx={{ position: 'relative' }}>
              {entry.place === 1 && <Box className="qep-crown" sx={{ position: 'absolute', left: 34, top: -52, zIndex: 2 }}><Crown size={100} /></Box>}
              <ChristmasAvatar avatar={lookOf(entry.id)} size={168} animated title="" />
            </Box>
            <Typography noWrap sx={{ ...TITLE, fontSize: '2.8rem', maxWidth: '100%', my: 0.5 }}>{nameOf(players, entry.id)}</Typography>
            <Box sx={{ width: '100%', height: heights[entry.place] ?? 140, borderRadius: '16px 16px 0 0', background: 'repeating-linear-gradient(90deg, #a5420c 0 14px, #d96313 14px 66px)', border: '7px solid #7d2f05', borderBottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <Box sx={{ px: 3, py: 1, borderRadius: '14px', background: '#7d2f05', textAlign: 'center' }}>
                <Typography sx={{ ...TITLE, fontSize: '3.4rem', color: C.gold }}>{entry.place}º</Typography>
                <Typography sx={{ ...TITLE, fontSize: '1.9rem', color: C.champagne, whiteSpace: 'nowrap' }}>{plural(entry.score, 'ponto', 'pontos')}</Typography>
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1.25 }}>
        {rest.map((entry) => (
          <Box key={entry.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, pr: 2, borderRadius: '999px', background: 'rgba(8,10,36,0.82)', fontWeight: 700, fontSize: '1.75rem' }}>
            <ChristmasAvatar avatar={lookOf(entry.id)} size={46} title="" />
            {entry.place}º {nameOf(players, entry.id)} · {entry.score}
          </Box>
        ))}
      </Box>
    </Box>
  )
}
