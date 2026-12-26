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
import { Big, Bubble, Dots, Face, GroupPhoto, Pill, Wallpaper } from './Chat'
import { ANSWER_PHASES, chatPace, finalAwards, phaseTotalMs, type Message, type Phase, type State } from './engine'
import { ACCENT, APP_BG, BAR_BG, GOLD, PINK } from './look'
import { useFloatingReactions } from './reactions'
import {
  VERDICT_TIMING,
  chatElapsed,
  feedAt,
  groupOf,
  holdsScares,
  namesOf,
  pointsLabel,
  resultCopy,
  spotlightAt,
  stagger,
  trackFor,
  typingLine,
  verdictCopy,
  wallColumns,
  type FeedItem,
} from './view'
import { spokenFor } from './voice'

/**
 * TV do "Intruso no Grupo": a tela inteira é um aplicativo de conversa. As
 * mensagens pipocam com "digitando…", o admin puxa mensagens para o papo, a
 * enquete cresce e o removido sai voando da tela. Só desenha o estado — e
 * nunca recebe o assunto antes da revelação.
 */

type Props = HalloweenViewProps<State>
const TEXT = 'clamp(1.6rem, 1.9vw, 2.1rem)'

export default function Tv({ state, players, now, slots }: Props) {
  const phase: Phase = state.over ? 'final' : state.phase
  useMusic(trackFor(phase, state.over))
  useSuppressScares(holdsScares(phase, state.over))
  usePhaseSounds(state, players, now)
  const floats = useFloatingReactions(slots.react, state.round)
  const moment = `${state.round}-${phase}-${state.wave}`

  return (
    <Box sx={{ flex: 1, minHeight: 560, display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', borderRadius: '28px', overflow: 'hidden', background: APP_BG, border: `4px solid ${withAlpha(ACCENT.main, 0.55)}`, boxShadow: `0 0 60px ${withAlpha(ACCENT.main, 0.22)}` }}>
        <Wallpaper />
        <AppBar state={state} players={players} now={now} phase={phase} />
        <Box key={moment} sx={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex' }}>
          {phase === 'write' && <WriteScreen state={state} players={players} />}
          {phase === 'chat' && <ChatScreen state={state} players={players} now={now} />}
          {phase === 'talk' && <TalkScreen state={state} players={players} now={now} />}
          {phase === 'vote' && <VoteScreen state={state} players={players} />}
          {phase === 'verdict' && <VerdictScreen state={state} players={players} now={now} />}
          {phase === 'guess' && <GuessScreen state={state} players={players} />}
          {phase === 'result' && <ResultScreen state={state} players={players} />}
          {phase === 'scores' && <ScoresScreen state={state} players={players} />}
          {phase === 'final' && <FinalScreen state={state} players={players} />}
        </Box>
        <Box aria-hidden sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          {floats.map((float) => (
            <Box key={float.key} className="ig-float" sx={{ left: `${4 + float.x}%`, display: 'grid', justifyItems: 'center' }}>
              <Box sx={{ fontSize: '5.4rem', lineHeight: 1 }}>{float.emoji}</Box>
              <Face id={float.by} name={nameOf(players, float.by)} size={46} />
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Som e fogos: uma vez por momento
// ---------------------------------------------------------------------------

function usePhaseSounds(state: State, players: HPlayer[], now: () => number) {
  const phase: Phase = state.over ? 'final' : state.phase
  const moment = `${state.round}-${phase}-${state.wave}`
  const line = spokenFor(state)
  const verdict = phase === 'verdict' ? state.verdict : null
  const removedName = verdict && verdict.removed !== null ? nameOf(players, verdict.removed) : null
  const guilty = verdict?.guilty ?? false
  const good = phase === 'result' && Boolean(state.result?.caught && !state.result.stole)
  const mad = phase === 'result' && (state.result?.kind === 'everyone' || state.result?.kind === 'nobody')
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
      case 'write':
        playSfx('chime')
        say(900)
        break
      case 'chat':
        playSfx('whoosh')
        break
      case 'talk':
        playSfx('ding')
        say(700)
        break
      case 'vote':
        playSfx('horn', { volume: 0.7 })
        say(900)
        break
      case 'verdict':
        playSfx('drumroll')
        if (removedName) later(() => triggerScare('peek', { name: removedName }), 900)
        later(() => playSfx(removedName ? 'whoosh' : 'boing'), VERDICT_TIMING.bars)
        later(() => {
          playSfx(!removedName ? 'fail' : guilty ? 'cheer' : 'buzzer')
          if (guilty) launchFireworks({ size: 'small', count: 2 })
        }, VERDICT_TIMING.removal)
        say(VERDICT_TIMING.removal + 700)
        break
      case 'guess':
        playSfx('heartbeat')
        say(700)
        break
      case 'result':
        playSfx('reveal')
        if (good || mad) later(() => launchFireworks({ size: 'big' }), 1100)
        else later(() => playSfx('laugh', { volume: 0.7 }), 900)
        say(1500)
        break
      case 'scores':
        playSfx('ding')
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
  }, [moment, phase, line, removedName, guilty, good, mad])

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

// ---------------------------------------------------------------------------
// Barra do aplicativo
// ---------------------------------------------------------------------------

const STATUS: Partial<Record<Phase, string>> = {
  chat: 'mensagens chegando…',
  talk: 'podem falar por cima um do outro',
  vote: 'enquete em andamento',
  verdict: 'apurando os votos',
  guess: 'última mensagem antes do block',
  result: 'conversa exportada para a TV',
  scores: 'ranking dos mais ativos',
  final: 'grupo encerrado pelo admin',
}

function AppBar({ state, players, now, phase }: { state: State; players: HPlayer[]; now: () => number; phase: Phase }) {
  const group = groupOf(state)
  const waiting = state.roster.filter((id) => !state.acted.includes(id))
  const status = phase === 'write' ? typingLine(players, waiting) : STATUS[phase]
  const timed = phase === 'write' || phase === 'talk' || phase === 'vote' || phase === 'guess'
  return (
    <Box sx={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: 2.5, px: 3, py: 1.25, background: BAR_BG, borderBottom: `3px solid ${withAlpha(ACCENT.main, 0.4)}` }}>
      <GroupPhoto icon={phase === 'final' ? '🏆' : group.icon} size={84} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography noWrap sx={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'clamp(2rem, 2.5vw, 2.9rem)', lineHeight: 1.1 }}>
          {phase === 'final' ? 'Encerramento do grupo' : group.name}
        </Typography>
        <Typography noWrap sx={{ fontSize: TEXT, fontWeight: 700, lineHeight: 1.2, color: ACCENT.light }}>{status}</Typography>
      </Box>
      {!state.over && (
        <Typography sx={{ fontFamily: 'var(--font-numeric)', fontSize: '2.2rem', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.75)', whiteSpace: 'nowrap' }}>
          GRUPO {state.round} DE {state.totalRounds}
        </Typography>
      )}
      {timed && <Timer deadline={state.deadline} now={now} total={phaseTotalMs(state)} graceMs={ANSWER_PHASES.includes(phase) ? GRACE_MS : 0} />}
    </Box>
  )
}

function Timer({ deadline, now, total, graceMs }: { deadline: number | null; now: () => number; total: number; graceMs: number }) {
  const { ms, seconds } = useCountdown(deadline, now, graceMs)
  if (ms === null || seconds === null) return null
  const urgent = seconds <= 8
  const color = urgent ? PINK : ACCENT.main
  const part = Math.min(1, ms / Math.max(1, total))
  return (
    <Box className={urgent ? 'animate-urgent' : undefined} sx={{ position: 'relative', width: 104, height: 104, flexShrink: 0 }}>
      <svg viewBox="0 0 100 100" width="104" height="104" aria-hidden>
        <circle cx="50" cy="50" r="43" fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.15)" strokeWidth="9" />
        <circle cx="50" cy="50" r="43" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${270 * part} 400`} transform="rotate(-90 50 50)" />
      </svg>
      <Typography sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '2.9rem', lineHeight: 1 }}>{seconds}</Typography>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Conversa
// ---------------------------------------------------------------------------

function quoteOf(state: State, players: HPlayer[], message: Message) {
  if (message.to === null) return null
  const source = state.messages.find((m) => m.by === message.to && m.wave === 1)
  return source?.text ? { name: nameOf(players, message.to), text: source.text } : null
}

function Feed({ state, players, items, freshFrom }: { state: State; players: HPlayer[]; items: FeedItem[]; freshFrom: number }) {
  // Só o fim da conversa cabe na tela: o resto já "rolou para cima".
  const tail = items.slice(-9)
  const offset = items.length - tail.length
  return (
    <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 1.75, px: 4, py: 2.5, overflow: 'hidden' }}>
      {tail.map((item, position) => {
        const enter = position + offset >= freshFrom
        if (item.type === 'system') return <Pill key={item.key} enter={enter}>{item.text}</Pill>
        if (item.type === 'typing') {
          return <Bubble key="typing" by={item.by} name={nameOf(players, item.by)} text={<Dots />} enter size="2.3rem" avatar={76} sx={{ alignSelf: 'flex-start' }} />
        }
        const right = item.index % 2 === 1
        return (
          <Bubble
            key={item.key}
            by={item.message.by}
            name={nameOf(players, item.message.by)}
            text={item.message.text}
            quote={quoteOf(state, players, item.message)}
            right={right}
            enter={enter}
            size="2.3rem"
            avatar={76}
            sx={{ alignSelf: right ? 'flex-end' : 'flex-start', maxWidth: '88%', flexShrink: 0 }}
          />
        )
      })}
    </Box>
  )
}

function ChatScreen({ state, players, now }: { state: State; players: HPlayer[]; now: () => number }) {
  const t = useServerNow(now, 200)
  const { items, shown } = feedAt(state, chatElapsed(state, t))
  const previous = useRef(0)
  useEffect(() => {
    if (shown > previous.current) playSfx('pop')
    previous.current = shown
  }, [shown])
  const total = state.messages.filter((m) => m.wave === state.wave).length
  const old = state.messages.length - total
  return (
    <>
      <Box sx={{ position: 'relative', flex: 1, minWidth: 0 }}>
        <Feed state={state} players={players} items={items} freshFrom={old} />
      </Box>
      <SidePanel state={state} players={players} title={`${shown}/${total} mensagens`} note={state.wave === 1 ? 'Alguém aqui não faz ideia do assunto.' : 'Réplica, tréplica e indireta.'} done={state.messages.filter((m) => m.wave === state.wave).slice(0, shown).map((m) => m.by)} pace={chatPace(state.roster.length).step} />
    </>
  )
}

/** Dados do grupo: descrição e participantes com os tiques. */
function SidePanel({ state, players, title, note, done, pace }: { state: State; players: HPlayer[]; title: string; note: string; done: number[]; pace?: number }) {
  const group = groupOf(state)
  const two = state.roster.length > 8
  const online = new Set(players.filter((p) => p.online).map((p) => p.id))
  return (
    <Box sx={{ width: two ? 600 : 470, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 1.5, p: 2.5, background: 'rgba(6, 9, 30, 0.55)', borderLeft: `3px solid ${withAlpha(ACCENT.main, 0.25)}` }}>
      <Box sx={{ textAlign: 'center' }}>
        <Typography sx={{ fontSize: '1.7rem', fontStyle: 'italic', lineHeight: 1.2, color: 'rgba(255,255,255,0.8)' }}>“{group.about}”</Typography>
        <Big size="2.5rem" color={GOLD} sx={{ mt: 1 }}>{title}</Big>
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: two ? '1fr 1fr' : '1fr', gap: 1, alignContent: 'start' }}>
        {state.roster.map((id, index) => {
          const ok = done.includes(id)
          return (
            <Box key={id} className="stagger-in" style={stagger(index)} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0, px: 1.25, py: 0.75, borderRadius: '16px', background: ok ? withAlpha(ACCENT.main, 0.2) : 'rgba(255,255,255,0.06)', opacity: online.has(id) ? 1 : 0.45, transition: `background ${pace ? 300 : 400}ms ease` }}>
              <Face id={id} name={nameOf(players, id)} size={50} animated />
              <Typography noWrap sx={{ flex: 1, fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.1 }}>{nameOf(players, id)}</Typography>
              <Box sx={{ fontSize: '1.6rem', fontWeight: 900, color: ok ? '#4cc3ff' : 'rgba(255,255,255,0.6)', letterSpacing: ok ? '-0.35em' : 0, pr: ok ? '0.35em' : 0 }}>
                {ok ? '✓✓' : online.has(id) ? <Dots /> : '💤'}
              </Box>
            </Box>
          )
        })}
      </Box>
      <Typography sx={{ fontSize: '1.7rem', fontWeight: 700, lineHeight: 1.2, textAlign: 'center', color: ACCENT.light }}>{note}</Typography>
    </Box>
  )
}

function WriteScreen({ state, players }: { state: State; players: HPlayer[] }) {
  const group = groupOf(state)
  const acted = new Set(state.acted)
  if (state.wave === 2) {
    return (
      <>
        <Box sx={{ position: 'relative', flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 2.5, p: 3 }}>
          <Box className="animate-pop-in" sx={{ textAlign: 'center' }}>
            <Big color={ACCENT.main}>Segunda mensagem! 💬</Big>
            <Typography sx={{ fontSize: TEXT, fontWeight: 700 }}>Leiam de novo. Dá para responder alguém pelo celular.</Typography>
          </Box>
          <Wall state={state} players={players} waves={[1]} columns={state.roster.length > 8 ? 3 : 2} />
        </Box>
        <SidePanel state={state} players={players} title={`${acted.size}/${state.roster.length} mandaram`} note="Quem respondeu “verdade” sem saber do quê?" done={state.acted} />
      </>
    )
  }
  const count = state.roster.length
  const columns = count <= 4 ? 2 : count <= 6 ? 3 : count <= 8 ? 4 : count === 9 ? 3 : 5
  return (
    <Box sx={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-evenly', gap: 1.5, px: 4, py: 2.5 }}>
      <Pill enter>🔐 {group.admin} criou o grupo “{group.name}”</Pill>
      <Box className="animate-pop-in" sx={{ textAlign: 'center' }}>
        <Big size="clamp(3.6rem, 5.6vw, 6.6rem)">
          O assunto está no <span style={{ color: ACCENT.main }}>celular</span>
        </Big>
        <Typography sx={{ fontSize: 'clamp(1.9rem, 2.4vw, 2.7rem)', fontWeight: 700, color: 'rgba(255,255,255,0.88)', mt: 0.5 }}>
          Mandem uma mensagem sobre ele, sem entregar. <span style={{ color: GOLD }}>O intruso só sabe a categoria.</span>
        </Typography>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: count > 9 ? 2 : 3, width: '100%', maxWidth: columns * 460 }}>
        {state.roster.map((id, index) => {
          const ok = acted.has(id)
          return (
            <Box key={id} className="stagger-in" style={stagger(index)} sx={{ minWidth: 0 }}>
              <Bubble key={ok ? 'ok' : 'no'} by={id} name={nameOf(players, id)} enter={ok} avatar={count > 9 ? 70 : 92} size={count > 9 ? '1.75rem' : '2.1rem'} text={ok ? <span>🔒 prontinha</span> : <Dots />} />
            </Box>
          )
        })}
      </Box>
      <Pill>📎 {group.about}</Pill>
    </Box>
  )
}

/** Mural: cada pessoa com as suas mensagens (é o que a mesa discute). */
function Wall({
  state,
  players,
  waves = [1, 2],
  columns,
  highlight = null,
  voted,
}: {
  state: State
  players: HPlayer[]
  waves?: readonly number[]
  columns?: number
  highlight?: number | null
  voted?: ReadonlySet<number>
}) {
  const count = state.roster.length
  const cols = columns ?? wallColumns(count)
  const size = count > 12 ? '1.6rem' : count > 6 ? '1.75rem' : '2.05rem'
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: count > 9 ? 1.5 : 2.25, width: '100%', alignItems: 'start' }}>
      {state.roster.map((id, index) => {
        const name = nameOf(players, id)
        const mine = state.messages.filter((m) => m.by === id && waves.includes(m.wave))
        const on = highlight === id
        return (
          <Box
            key={id}
            className="stagger-in"
            style={stagger(index)}
            sx={{ minWidth: 0, p: count > 9 ? 1.25 : 1.75, borderRadius: '22px', background: on ? withAlpha(GOLD, 0.2) : 'rgba(6, 9, 30, 0.5)', outline: `4px solid ${on ? GOLD : 'transparent'}`, transition: 'background 400ms ease, outline-color 400ms ease' }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.75 }}>
              <Face id={id} name={name} size={count > 9 ? 46 : 58} animated />
              <Typography noWrap sx={{ flex: 1, fontSize: count > 9 ? '1.8rem' : '2.1rem', fontWeight: 800, lineHeight: 1.1 }}>{name}</Typography>
              {voted && (
                <Box className={voted.has(id) ? 'animate-pop-in' : undefined} key={voted.has(id) ? 'v' : 'n'} sx={{ fontSize: '1.5rem', fontWeight: 800, color: voted.has(id) ? ACCENT.main : 'rgba(255,255,255,0.5)' }}>
                  {voted.has(id) ? '🗳️ ✓' : <Dots />}
                </Box>
              )}
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, alignItems: 'flex-start' }}>
              {mine.map((message) => (
                <Bubble key={message.wave} by={id} name={name} text={message.text} showName={false} avatar={0} size={size} quote={message.wave === 2 && count <= 8 ? quoteOf(state, players, message) : null} />
              ))}
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

function Center({ children }: { children: ReactNode }) {
  return <Box sx={{ position: 'relative', flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly', gap: 2, px: 3, py: 2 }}>{children}</Box>
}

function TalkScreen({ state, players, now }: { state: State; players: HPlayer[]; now: () => number }) {
  const t = useServerNow(now, 500)
  const spot = spotlightAt(state, t - ((state.deadline ?? t) - state.talkMs))
  const group = groupOf(state)
  return (
    <Center>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        <Box key={spot ? `${spot.message.by}-${spot.message.wave}` : 'none'} className="ig-bubble" sx={{ flex: 1, minWidth: 0, px: 3, py: 1.25, borderRadius: '22px', background: withAlpha(GOLD, 0.16), border: `3px solid ${GOLD}` }}>
          <Typography sx={{ fontSize: '2.15rem', fontWeight: 800, lineHeight: 1.2 }}>
            📌 {group.admin}:{' '}
            {spot ? (
              <>
                <span style={{ color: GOLD }}>@{nameOf(players, spot.message.by)}</span>, {spot.prompt}
              </>
            ) : (
              'ninguém escreveu nada, gente. Que grupo é esse?'
            )}
          </Typography>
        </Box>
        <Pill size="1.9rem" color={ACCENT.main}>
          🗳️ {state.acted.length}/{state.roster.length} prontos
        </Pill>
      </Box>
      <Wall state={state} players={players} highlight={spot?.message.by ?? null} />
    </Center>
  )
}

function VoteScreen({ state, players }: { state: State; players: HPlayer[] }) {
  return (
    <Center>
      <Box className="animate-pop-in" sx={{ textAlign: 'center' }}>
        <Big>
          📊 Quem vai ser <span style={{ color: PINK }}>removido</span> do grupo?
        </Big>
        <Typography sx={{ fontSize: TEXT, fontWeight: 700 }}>
          Votem no celular · {state.acted.length}/{state.roster.length} votos · empate não remove ninguém
        </Typography>
      </Box>
      <Wall state={state} players={players} voted={new Set(state.acted)} />
    </Center>
  )
}

// ---------------------------------------------------------------------------
// Veredito, chute e resultado
// ---------------------------------------------------------------------------

function VerdictScreen({ state, players, now }: { state: State; players: HPlayer[]; now: () => number }) {
  const t = useServerNow(now, 150)
  const verdict = state.verdict
  if (!verdict) return null
  const elapsed = t - ((state.deadline ?? t) - phaseTotalMs(state))
  const best = verdict.tally[0]?.count ?? 1

  if (elapsed < VERDICT_TIMING.bars) {
    return (
      <Center>
        <Big sx={{ textAlign: 'center' }}>📊 Resultado da enquete…</Big>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, width: '100%', maxWidth: 1350, mx: 'auto' }}>
          {verdict.tally.slice(0, 6).map((entry) => (
            <Box key={entry.id} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Face id={entry.id} name={nameOf(players, entry.id)} size={78} animated />
              <Typography noWrap sx={{ width: 270, fontSize: '2.3rem', fontWeight: 800 }}>{nameOf(players, entry.id)}</Typography>
              <Box sx={{ position: 'relative', flex: 1, height: 70, borderRadius: 999, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                <Box className="ig-bar" sx={{ position: 'absolute', inset: 0, right: `${100 - (100 * entry.count) / best}%`, borderRadius: 999, background: `linear-gradient(90deg, ${withAlpha(PINK, 0.6)}, ${PINK})` }} />
                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 0.75, pl: 1.5 }}>
                  {entry.voters.map((voter) => (
                    <Face key={voter} id={voter} name={nameOf(players, voter)} size={46} />
                  ))}
                </Box>
              </Box>
              <Big size="3rem">{entry.count}</Big>
            </Box>
          ))}
          {!verdict.tally.length && <Big color={GOLD} sx={{ textAlign: 'center' }}>Ninguém votou. O grupo morreu. 🪦</Big>}
        </Box>
      </Center>
    )
  }

  const copy = verdictCopy(verdict, state.flavor)
  const revealed = elapsed >= VERDICT_TIMING.removal
  const color = copy.good ? ACCENT.main : PINK
  const removed = verdict.removed
  return (
    <Center>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, textAlign: 'center' }}>
        {removed !== null ? (
          <>
            <Box className="ig-kicked">
              <Face id={removed} name={nameOf(players, removed)} size={250} animated />
            </Box>
            <Pill enter size="clamp(2.4rem, 3.2vw, 3.6rem)" color="#ffffff">
              🚪 {nameOf(players, removed)} foi removido(a) do grupo
            </Pill>
          </>
        ) : (
          <>
            <Box className="ig-breathe" sx={{ fontSize: '11rem', lineHeight: 1 }}>⚖️</Box>
            {verdict.top.length > 1 && <Big size="3rem">{namesOf(players, verdict.top)} empataram</Big>}
          </>
        )}
        <Box sx={{ minHeight: 210 }}>
          {revealed && (
            <>
              <Big className="ig-stamp" size="clamp(5rem, 8vw, 9rem)" color={color} sx={{ textShadow: `0 0 40px ${withAlpha(color, 0.5)}` }}>{copy.stamp}</Big>
              <Typography className="animate-fade-in" sx={{ mt: 1.5, fontSize: '2.3rem', fontWeight: 700 }}>{copy.note}</Typography>
            </>
          )}
        </Box>
      </Box>
    </Center>
  )
}

function GuessScreen({ state, players }: { state: State; players: HPlayer[] }) {
  const removed = state.verdict?.removed ?? null
  const name = nameOf(players, removed)
  return (
    <Center>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1.7fr', gap: 5, alignItems: 'center', px: 4 }}>
        <Box sx={{ display: 'grid', justifyItems: 'center', gap: 2, textAlign: 'center' }}>
          <Box sx={{ position: 'relative' }}>
            {removed !== null && <Face id={removed} name={name} size={270} animated />}
            <Box className="ig-door" sx={{ position: 'absolute', right: -90, bottom: -10, fontSize: '8rem', lineHeight: 1 }}>🚪</Box>
          </Box>
          <Bubble by={removed ?? 0} name={name} text={<Dots />} avatar={0} size="2.6rem" />
        </Box>
        <Box>
          <Big>Qual era o assunto?</Big>
          <Typography sx={{ fontSize: '2.2rem', fontWeight: 700, mb: 3 }}>
            <span style={{ color: GOLD }}>{name}</span> escolhe no celular. Se acertar, rouba os pontos! Mesa: cara de pôquer. 😐
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            {state.options.map((option, index) => (
              <Box key={option} className="stagger-in" style={stagger(index)} sx={{ px: 2.5, py: 2, borderRadius: '20px', background: 'rgba(255,255,255,0.1)', border: `3px solid ${withAlpha(ACCENT.main, 0.6)}`, fontSize: '2.3rem', fontWeight: 800, lineHeight: 1.1, display: 'grid', alignItems: 'center' }}>
                {option}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Center>
  )
}

function ResultScreen({ state, players }: { state: State; players: HPlayer[] }) {
  const result = state.result
  if (!result) return null
  const copy = resultCopy(result, state.flavor)
  const color = copy.tone === 'good' ? ACCENT.main : copy.tone === 'bad' ? PINK : GOLD
  const gains = Object.entries(result.gains).map(([id, points]) => ({ id: Number(id), points })).sort((a, b) => b.points - a.points || a.id - b.id)
  const shown = result.kind === 'everyone' ? [] : result.intruders
  return (
    <Center>
      <Box sx={{ textAlign: 'center' }}>
        <Big className="ig-stamp" size="clamp(4rem, 6.2vw, 7.2rem)" color={color} sx={{ transform: 'rotate(-4deg)' }}>{copy.title}</Big>
        <Typography sx={{ mt: 2.5, fontSize: '2.2rem', fontWeight: 700 }}>{copy.note}</Typography>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
        <Box className="animate-deal-in" sx={{ px: 7, py: 3.5, borderRadius: '30px', textAlign: 'center', color: '#17142e', background: '#fffaf0', boxShadow: '0 12px 0 rgba(0,0,0,0.3)' }}>
          <Typography sx={{ color: 'inherit', fontSize: '2.2rem', fontWeight: 800, opacity: 0.75 }}>O assunto era</Typography>
          <Box className="ig-breathe" sx={{ fontSize: '9rem', lineHeight: 1.1 }}>{result.icon}</Box>
          <Big size="clamp(3rem, 4.6vw, 5.4rem)" color="#17142e">{result.topic}</Big>
        </Box>
        {result.kind === 'everyone' && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2, maxWidth: 1000 }}>
            {state.roster.map((id, index) => (
              <Box key={id} className="stagger-in" style={stagger(index)} sx={{ width: 150, textAlign: 'center' }}>
                <Box sx={{ display: 'grid', justifyItems: 'center' }}><Face id={id} name={nameOf(players, id)} size={104} animated /></Box>
                <Typography noWrap sx={{ fontSize: '1.7rem', fontWeight: 800 }}>{nameOf(players, id)}</Typography>
              </Box>
            ))}
          </Box>
        )}
        {shown.map((id) => {
          const texts = state.messages.filter((m) => m.by === id && m.text)
          return (
            <Box key={id} className="animate-pop-in" sx={{ display: 'flex', alignItems: 'center', gap: 2.5, maxWidth: shown.length > 1 ? 560 : 900 }}>
              <Box sx={{ display: 'grid', justifyItems: 'center', textAlign: 'center' }}>
                <Face id={id} name={nameOf(players, id)} size={shown.length > 1 ? 150 : 240} animated />
                <Typography sx={{ fontSize: '2.2rem', fontWeight: 800, lineHeight: 1.1, mt: 1 }}>{nameOf(players, id)}</Typography>
                <Typography sx={{ fontSize: '1.7rem', fontWeight: 800, color: PINK }}>🕵️ intruso(a)</Typography>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                {texts.length ? texts.map((m) => <Bubble key={m.wave} by={id} name="" showName={false} avatar={0} size={shown.length > 1 ? '2rem' : '2.6rem'} text={m.text} />) : <Bubble by={id} name="" showName={false} avatar={0} size="2rem" text={null} />}
              </Box>
            </Box>
          )
        })}
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, justifyContent: 'center' }}>
        {gains.map((gain, index) => (
          <Box key={gain.id} className="stagger-in" style={stagger(index + 4)} sx={{ display: 'flex', alignItems: 'center', gap: 1, pl: 0.75, pr: 2, py: 0.5, borderRadius: 999, background: withAlpha(ACCENT.main, 0.2), border: `2px solid ${ACCENT.main}`, fontSize: '1.8rem', fontWeight: 800 }}>
            <Face id={gain.id} name={nameOf(players, gain.id)} size={44} />
            {nameOf(players, gain.id)} +{gain.points}
          </Box>
        ))}
        {!gains.length && <Pill>Ninguém pontuou. O grupo segue empatado em zero dignidade.</Pill>}
      </Box>
    </Center>
  )
}

// ---------------------------------------------------------------------------
// Placar e fim
// ---------------------------------------------------------------------------

function Ranking({ state, players, gains = {} }: { state: State; players: HPlayer[]; gains?: Record<string, number> }) {
  const { ranking, topScore } = finalAwards(state)
  const columns = ranking.length > 10 ? 3 : ranking.length > 5 ? 2 : 1
  const rows = Math.ceil(ranking.length / columns)
  return (
    <Box sx={{ display: 'grid', width: '100%', maxWidth: columns > 1 ? 'none' : 1200, mx: 'auto', columnGap: 3, rowGap: 1.25, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, auto)`, gridAutoFlow: 'column' }}>
      {ranking.map((entry, index) => {
        const gained = gains[String(entry.id)] ?? 0
        const width = topScore > 0 ? Math.max(4, (100 * entry.score) / topScore) : 4
        return (
          <Box key={entry.id} className="stagger-in" style={stagger(index)} sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 2, px: 2, py: 0.75, borderRadius: '20px', overflow: 'hidden', background: 'rgba(6, 9, 30, 0.55)' }}>
            <Box className="ig-bar" sx={{ position: 'absolute', inset: 0, right: `${100 - width}%`, background: withAlpha(entry.place === 1 && entry.score > 0 ? GOLD : ACCENT.main, 0.28) }} />
            <Big size="2.2rem" sx={{ position: 'relative', minWidth: '1.6em' }}>{entry.place}º</Big>
            <Box sx={{ position: 'relative' }}>
              <Face id={entry.id} name={nameOf(players, entry.id)} size={60} animated />
            </Box>
            <Typography noWrap sx={{ position: 'relative', flex: 1, fontSize: '2.2rem', fontWeight: 800 }}>{nameOf(players, entry.id)}</Typography>
            {gained > 0 && <Typography sx={{ position: 'relative', fontSize: '1.9rem', fontWeight: 800, color: ACCENT.light }}>+{gained}</Typography>}
            <Big size="2.7rem" sx={{ position: 'relative' }}>{entry.score}</Big>
          </Box>
        )
      })}
    </Box>
  )
}

function ScoresScreen({ state, players }: { state: State; players: HPlayer[] }) {
  const last = state.round + 1 >= state.totalRounds
  return (
    <Center>
      <Box sx={{ textAlign: 'center' }}>
        <Big>🏅 Ranking do grupo</Big>
        <Typography sx={{ fontSize: TEXT, fontWeight: 700, color: ACCENT.light }}>{last ? 'Falta só um grupo. Olho no celular!' : 'Já estão criando outro grupo. Sempre tem outro grupo.'}</Typography>
      </Box>
      <Ranking state={state} players={players} gains={state.result?.gains} />
    </Center>
  )
}

function FinalScreen({ state, players }: { state: State; players: HPlayer[] }) {
  const awards = finalAwards(state)
  const big = awards.champions.slice(0, 3)
  return (
    <Center>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr 1fr', gap: 3, alignItems: 'stretch' }}>
        <Box className="animate-pop-in" sx={{ p: 2.5, borderRadius: '30px', textAlign: 'center', background: withAlpha(GOLD, 0.18), border: `4px solid ${GOLD}` }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
            {big.length ? big.map((id) => (
              <Box key={id} sx={{ position: 'relative' }}>
                <Face id={id} name={nameOf(players, id)} size={big.length > 1 ? 110 : 150} animated />
                <Box className="ig-breathe" sx={{ position: 'absolute', top: -46, left: 0, right: 0, fontSize: '3.6rem', lineHeight: 1 }}>👑</Box>
              </Box>
            )) : <Box sx={{ fontSize: '6rem', lineHeight: 1 }}>🦗</Box>}
          </Box>
          <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: GOLD, mt: 1 }}>Promovido(a) a admin</Typography>
          <Big size="clamp(2.8rem, 3.8vw, 4.4rem)">{awards.champions.length ? namesOf(players, awards.champions) : 'Ninguém pontuou'}</Big>
          <Typography sx={{ fontSize: '1.9rem', fontWeight: 700 }}>{pointsLabel(awards.topScore)}</Typography>
        </Box>
        <Award icon="🕵️" title="Infiltrado do ano" color={PINK} names={awards.infiltrated.length ? namesOf(players, awards.infiltrated) : 'Nenhum intruso se deu bem'} note={awards.infiltrated.length ? `enganou o grupo ${awards.escapes} ${awards.escapes === 1 ? 'vez' : 'vezes'}` : 'grupo blindado'} delay={350} />
        <Award icon="🔎" title="Fiscal do grupo" color="#38d6ff" names={awards.detectives.length ? namesOf(players, awards.detectives) : 'Ninguém farejou nada'} note={awards.detectives.length ? `${awards.hits} ${awards.hits === 1 ? 'voto certeiro' : 'votos certeiros'}` : 'intrusos agradecem'} delay={700} />
      </Box>
      <Ranking state={state} players={players} />
      <Pill size="1.8rem">{state.history.map((entry) => `${entry.icon} ${entry.topic}`).join('  ·  ') || 'O grupo acabou antes de começar'}</Pill>
    </Center>
  )
}

function Award({ icon, title, names, note, color, delay }: { icon: string; title: string; names: string; note: string; color: string; delay: number }) {
  return (
    <Box className="animate-pop-in" style={{ animationDelay: `${delay}ms` }} sx={{ p: 2.5, borderRadius: '30px', textAlign: 'center', background: withAlpha(color, 0.16), border: `4px solid ${withAlpha(color, 0.8)}`, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <Box className="ig-breathe" sx={{ fontSize: '5rem', lineHeight: 1 }}>{icon}</Box>
      <Typography sx={{ fontSize: '2rem', fontWeight: 800, color }}>{title}</Typography>
      <Big size="clamp(2.1rem, 2.6vw, 3rem)">{names}</Big>
      <Typography sx={{ fontSize: '1.8rem', fontWeight: 700 }}>{note}</Typography>
    </Box>
  )
}
