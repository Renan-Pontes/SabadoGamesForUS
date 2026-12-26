import { useEffect, useRef, type ReactNode } from 'react'
import { Box } from '@mui/material'
import { paceDelay } from '../../../lib/spokenLines'
import { launchFireworks } from '../../../virada/fireworks'
import { ChristmasAvatar, useAvatar } from '../../../natal/avatars'
import { fadeMeme, hushMusic, playMeme, playSfx, speakFestive, useMusic } from '../../audio'
import { nameOf } from '../../engine/helpers'
import type { HPlayer, HalloweenViewProps } from '../../engine/types'
import { useCountdown, useServerNow } from '../../framework/clockHooks'
import { triggerScare, useSuppressScares } from '../../scare'
import { VIRADA_COLORS, withAlpha } from '../../ui'
import type { Clue } from './clues'
import {
  AWARD_INFO,
  END_INFO,
  KICKED_CRASHER,
  KICKED_GUEST,
  NEWS_TEXT,
  NEWS_TITLE,
  ROLE_INFO,
  ROLE_ORDER,
  SCARE_HOW,
  SLEEP_HOW,
  SLEEP_PRANK,
  VERDICT_HOW,
} from './content'
import { caughtOf, clueOf, lineOf, roleCounts, votersOf, type Role, type RoundLog, type State, type VoteEntry } from './engine'
import { meta } from './meta'
import { SUSPENSE_MS, tvCue, type Stinger } from './narration'
import { Backdrop, GateBars, Guest, Sofa } from './Scene'
import { clockText, clueRule, clueStory, graceFor, hourOf, minutesToMidnight, musicFor, namesOf, phaseLabel, revealedRoles, votesText } from './screens'

/**
 * TV da "Cidade Dorme": a casa de praia está sempre na tela, com todo mundo
 * nela — dançando, capotado no sofá ou do lado de fora do portão. Em cima, o
 * recado da fase, em letra para três metros. Só desenha: quem decide é o motor.
 */

const TEXT = 'clamp(1.7rem, 2.1vw, 2.5rem)'
const BIG = 'clamp(2.4rem, 3.6vw, 4.4rem)'
const HUGE = 'clamp(3.6rem, 6.2vw, 7.4rem)'
const PANEL = 'rgba(8, 10, 36, 0.9)'

type Board = { state: State; players: HPlayer[] }

export default function Tv({ state, players, now, slots }: HalloweenViewProps<State>) {
  const clock = useServerNow(now, 500)
  useSuppressScares(state.over || ['morning', 'clue', 'vote', 'runoff', 'verdict'].includes(state.phase))
  useTvCue(state)
  useLastSecondsTick(state, now)

  const toMidnight = minutesToMidnight(state, clock)
  const dark = !state.over && state.phase === 'night'
  const revealed = state.phase !== 'verdict' || clock >= state.since + SUSPENSE_MS
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 0 }}>
      {!state.over && <PhaseMusic state={state} />}
      <TopBar state={state} toMidnight={toMidnight} revealed={revealed} />
      <Box
        sx={{
          flex: 1,
          minHeight: 760,
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 'var(--radius-xl)',
          border: `3px solid ${withAlpha(VIRADA_COLORS.gold, 0.45)}`,
          display: 'flex',
          flexDirection: 'column',
          textShadow: '0 2px 8px rgba(0, 0, 0, 0.7)',
        }}
      >
        <Backdrop progress={1 - Math.min(1, toMidnight / (state.totalRounds * 60))} dark={dark} />
        {!state.over && state.phase === 'morning' && <Box key={state.round} className="cd-relight" sx={{ position: 'absolute', inset: 0, background: 'rgba(3, 4, 20, 0.9)', zIndex: 5 }} />}
        <Box sx={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, p: 2.5 }}>
          {state.over ? (
            <EndBoard state={state} players={players} slots={slots} />
          ) : (
            <>
              <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {state.phase === 'roles' && <RolesPanel state={state} now={now} />}
                {state.phase === 'night' && <NightPanel state={state} now={now} />}
                {state.phase === 'morning' && <MorningPanel state={state} players={players} />}
                {state.phase === 'clue' && <CluePanel state={state} players={players} />}
                {state.phase === 'day' && <DayPanel state={state} players={players} now={now} />}
                {(state.phase === 'vote' || state.phase === 'runoff') && <VotePanel state={state} players={players} now={now} />}
                {state.phase === 'verdict' && <VerdictPanel key={state.round} state={state} players={players} revealed={revealed} />}
              </Box>
              <Party state={state} players={players} revealed={revealed} />
            </>
          )}
        </Box>
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Som, voz e fogos
// ---------------------------------------------------------------------------

function PhaseMusic({ state }: { state: State }) {
  useMusic(musicFor(state.phase))
  return null
}

/** Efeito e fala de cada momento — uma vez só por rodada + fase. */
function useTvCue(state: State) {
  const { moment, stinger, speech, speechDelayMs } = tvCue(state)
  /** Quando a última fala começou: duas falas nunca saem coladas. */
  const lastSpoke = useRef<number | null>(null)
  useEffect(() => {
    const timers: number[] = []
    const later = (ms: number, run: () => void) => {
      timers.push(window.setTimeout(run, ms))
    }
    let stop = () => {}
    playStinger(stinger, later)
    if (speech) {
      later(paceDelay(speechDelayMs, lastSpoke.current, Date.now()), () => {
        lastSpoke.current = Date.now()
        stop = speakFestive(speech)
      })
    }
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
      stop()
    }
  }, [moment, stinger, speech, speechDelayMs])
}

function playStinger(stinger: Stinger, later: (ms: number, run: () => void) => void) {
  if (stinger !== 'innocent') fadeMeme('continua')
  if (stinger !== 'slept') fadeMeme('toguro')
  switch (stinger) {
    case 'roles':
      playSfx('cork')
      launchFireworks({ size: 'small', count: 2 })
      break
    case 'dark':
      playSfx('buzzer', { volume: 0.35 })
      playSfx('whoosh', { delay: 0.3, volume: 0.5 })
      break
    case 'slept':
      playSfx('ding', { volume: 0.6 })
      playSfx('boing', { delay: 0.5 })
      playSfx('pop', { delay: 1 })
      hushMusic(playMeme('toguro', { delay: 1.2 }))
      break
    case 'awake':
      playSfx('ding', { volume: 0.6 })
      playSfx('cheer', { delay: 0.4, volume: 0.5 })
      break
    case 'clue':
      playSfx('reveal', { volume: 0.7 })
      break
    case 'day':
      playSfx('horn', { volume: 0.4 })
      break
    case 'vote':
    case 'runoff':
      playSfx('gong')
      break
    case 'caught':
      playSfx('drumroll')
      later(SUSPENSE_MS, () => {
        playSfx('cheer')
        launchFireworks({ size: 'big' })
      })
      break
    case 'innocent':
      playSfx('drumroll')
      later(SUSPENSE_MS, () => {
        const song = playMeme('continua')
        if (song > 0) hushMusic(song)
        else playSfx('fail')
      })
      break
    case 'nobody':
      playSfx('boing')
      later(1500, () => triggerScare('cameo'))
      break
    case 'party':
      playSfx('win')
      playSfx('cheer', { delay: 0.8 })
      launchFireworks({ size: 'finale' })
      later(7000, () => launchFireworks({ size: 'finale' }))
      break
    case 'handed':
    case 'crashers': {
      const song = stinger === 'handed' ? playMeme('loveme', { delay: 0.6 }) : 0
      if (song > 0) hushMusic(song + 0.6)
      playSfx('laugh', { volume: song > 0 ? 0.35 : 0.7 })
      playSfx('cork', { delay: 0.9 })
      later(1200, () => launchFireworks({ size: 'big', count: 6 }))
      break
    }
    case 'stopped':
      playSfx('chime')
      break
  }
}

/** Tique-taque nos últimos 5 segundos do apagão e das votações. */
function useLastSecondsTick(state: State, now: () => number) {
  const racing = !state.over && ['night', 'vote', 'runoff'].includes(state.phase)
  const { seconds } = useCountdown(racing ? state.deadline : null, now, graceFor(state))
  const key = `${state.inputKey}-${seconds}`
  const last = useRef('')
  useEffect(() => {
    if (seconds === null || seconds > 5 || seconds <= 0 || last.current === key) return
    last.current = key
    playSfx('tick')
  }, [seconds, key])
}

// ---------------------------------------------------------------------------
// Cabeçalho: o relógio da festa
// ---------------------------------------------------------------------------

function TopBar({ state, toMidnight, revealed }: { state: State; toMidnight: number; revealed: boolean }) {
  const last = !state.over && state.round >= state.totalRounds
  const votesLeft = state.totalRounds - state.round + (state.phase === 'verdict' ? 0 : 1)
  // No rufar, o placar ainda não pode contar o resultado.
  const left = state.crashersLeft + (!revealed && state.verdict?.role === 'crasher' ? 1 : 0)
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
        <Box
          sx={{
            px: 2,
            borderRadius: 2,
            background: '#0a0c24',
            border: `3px solid ${last ? VIRADA_COLORS.coral : VIRADA_COLORS.gold}`,
            fontFamily: 'var(--font-numeric)',
            fontSize: 'clamp(3rem, 4.2vw, 5rem)',
            lineHeight: 1.05,
            letterSpacing: '0.05em',
            color: last ? VIRADA_COLORS.coral : VIRADA_COLORS.gold,
            textShadow: `0 0 20px ${withAlpha(last ? VIRADA_COLORS.coral : VIRADA_COLORS.gold, 0.7)}`,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {clockText(toMidnight)}
        </Box>
        <Box sx={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: BIG, lineHeight: 1 }}>{phaseLabel(state)}</Box>
      </Box>
      <Hours state={state} revealed={revealed} />
      {!state.over && (
        <Box sx={{ px: 2, py: 0.5, borderRadius: 3, background: PANEL, textAlign: 'right', fontSize: TEXT, fontWeight: 800, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
          <Box sx={{ color: ROLE_INFO.crasher.color }}>
            🕶️ {left} {left === 1 ? 'penetra' : 'penetras'}
          </Box>
          <Box sx={{ color: VIRADA_COLORS.champagne }}>
            {votesLeft === 0 ? '🗳️ acabou o tempo' : votesLeft === 1 ? '🗳️ última votação' : `🗳️ ${votesLeft} votações`}
          </Box>
        </Box>
      )}
    </Box>
  )
}

/** A trilha das horas: o que deu em cada uma, até os fogos da meia-noite. */
function Hours({ state, revealed }: { state: State; revealed: boolean }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {Array.from({ length: state.totalRounds }, (_, index) => {
        const round = index + 1
        const entry = state.log.find((item) => item.round === round)
        const voted = state.ballots.some((ballot) => ballot.round === round) && (round < state.round || revealed)
        const mark = voted && entry ? (entry.caught ? '🎯' : entry.out === null ? '🤷' : '🙈') : ''
        const current = round === state.round && !state.over
        return (
          <Box
            key={round}
            sx={{
              minWidth: 84,
              px: 1.25,
              py: 0.5,
              textAlign: 'center',
              borderRadius: 2,
              fontFamily: 'var(--font-numeric)',
              fontSize: 'clamp(1.7rem, 2.1vw, 2.4rem)',
              lineHeight: 1.15,
              background: current ? VIRADA_COLORS.gold : 'rgba(8, 10, 36, 0.7)',
              color: current ? '#1b1440' : 'var(--text-secondary)',
              border: `2px solid ${withAlpha(VIRADA_COLORS.gold, current ? 1 : 0.35)}`,
              opacity: round > state.round ? 0.65 : 1,
            }}
          >
            {hourOf(state, round)}h{mark && ` ${mark}`}
          </Box>
        )
      })}
      <Box className="cd-glow" sx={{ fontSize: 'clamp(2.2rem, 2.8vw, 3.2rem)', lineHeight: 1 }}>
        🎆
      </Box>
    </Box>
  )
}

/** Cronômetro redondo que esvazia. */
function Timer({ state, now, size = 170 }: { state: State; now: () => number; size?: number }) {
  const grace = graceFor(state)
  const { ms, seconds } = useCountdown(state.deadline, now, grace)
  if (ms === null || seconds === null) return null
  const total = (state.deadline ?? 0) - grace - state.since
  const hurry = seconds <= (state.phase === 'day' ? 10 : 5)
  const color = hurry ? VIRADA_COLORS.coral : VIRADA_COLORS.cyan
  const round = 2 * Math.PI * 44
  return (
    <Box className={hurry && seconds > 0 ? 'cd-urgent' : undefined} sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <circle cx="50" cy="50" r="47" fill={PANEL} />
        <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="6" />
        <circle cx="50" cy="50" r="44" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeDasharray={round} strokeDashoffset={round * (1 - Math.min(1, ms / Math.max(1, total)))} transform="rotate(-90 50 50)" />
      </svg>
      <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: 'var(--font-numeric)', fontSize: size * 0.5, lineHeight: 1, color, fontVariantNumeric: 'tabular-nums' }}>
        {seconds}
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// A festa: sofá, pista de dança e portão
// ---------------------------------------------------------------------------

function Party({ state, players, revealed }: Board & { revealed: boolean }) {
  const { phase } = state
  // Até o rufar acabar, quem foi votado continua na pista.
  const pending = phase === 'verdict' && !revealed ? (state.verdict?.out ?? null) : null
  const awake = state.roster.filter((id) => state.awake.includes(id) || id === pending)
  const asleep = state.out.filter((entry) => entry.how === 'sleep')
  const kicked = state.out.filter((entry) => entry.how === 'vote' && entry.id !== pending)
  const acted = new Set(state.acted)
  const voting = phase === 'vote' || phase === 'runoff'
  const clue = clueOf(state)
  const compact = awake.length > 7
  const size = awake.length > 14 ? 116 : awake.length > 10 ? 124 : awake.length > 6 ? 134 : 156
  const online = (id: number) => players.find((player) => player.id === id)?.online ?? false
  const bubble = (id: number) => (phase === 'day' && state.murmurs[String(id)] !== undefined ? `“${nameOf(players, state.murmurs[String(id)])}…”` : undefined)
  const glowFor = (id: number) => {
    if (phase === 'morning' && state.news?.id === id) return VIRADA_COLORS.gold
    if ((phase === 'clue' || phase === 'day') && clue?.ids.includes(id)) return clueColor(clue)
    if (phase === 'runoff' && state.tied.includes(id)) return VIRADA_COLORS.coral
    if (phase === 'verdict' && revealed && state.verdict?.out === id) return state.verdict.role === 'crasher' ? ROLE_INFO.crasher.color : VIRADA_COLORS.champagne
    return undefined
  }
  const sideSize = (count: number, width: number) => Math.min(118, Math.floor(width / Math.max(2, count)))
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '23% 1fr 19%', gap: 2, alignItems: 'end' }}>
      <Box sx={{ position: 'relative', height: 190 }}>
        <Sofa />
        <Box sx={{ position: 'absolute', left: '9%', right: '9%', bottom: 26, display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
          {asleep.map(({ id }) => (
            <Guest key={id} id={id} name={nameOf(players, id)} size={sideSize(asleep.length, 345)} mood="sleep" done={acted.has(id)} offline={!online(id)} glow={glowFor(id)} bubble={bubble(id)} />
          ))}
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end', columnGap: awake.length > 10 ? 0.5 : 1.5, rowGap: 1.5, maxWidth: Math.ceil(awake.length / (compact ? 2 : 1)) * (size + 14) + 10, mx: 'auto' }}>
        {awake.map((id) => (
          <Guest
            key={id}
            id={id}
            name={nameOf(players, id)}
            size={size}
            mood={phase === 'night' || voting || phase === 'verdict' ? 'still' : 'dance'}
            phone={phase === 'night'}
            done={acted.has(id)}
            offline={!online(id)}
            glow={glowFor(id)}
            faded={phase === 'runoff' && !state.tied.includes(id)}
          />
        ))}
      </Box>

      <Box sx={{ position: 'relative', height: 250, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
        <Box sx={{ position: 'relative', zIndex: 2, display: 'flex', flexWrap: 'wrap-reverse', justifyContent: 'center', alignItems: 'flex-end', gap: 0.5, pb: 1.5 }}>
          {kicked.map(({ id, role }) => (
            <Guest key={id} id={id} name={nameOf(players, id)} size={kicked.length > 2 ? 104 : 124} mood="still" done={acted.has(id)} offline={!online(id)} glow={glowFor(id) ?? (role === 'crasher' ? ROLE_INFO.crasher.color : undefined)} bubble={bubble(id)} />
          ))}
        </Box>
        <GateBars />
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Os recados de cada fase
// ---------------------------------------------------------------------------

function Panel({ color = VIRADA_COLORS.gold, children, wide = false }: { color?: string; children: ReactNode; wide?: boolean }) {
  return (
    <Box
      className="cd-drop"
      sx={{
        width: wide ? '100%' : 'auto',
        maxWidth: '100%',
        px: 4,
        py: 2.5,
        borderRadius: 5,
        background: PANEL,
        border: `4px solid ${withAlpha(color, 0.85)}`,
        boxShadow: `0 0 50px ${withAlpha(color, 0.3)}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
      }}
    >
      {children}
    </Box>
  )
}

function Title({ children, color = VIRADA_COLORS.white, size = HUGE }: { children: ReactNode; color?: string; size?: string }) {
  return <Box sx={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: size, lineHeight: 1.05, color, overflowWrap: 'anywhere' }}>{children}</Box>
}

function Line({ children, color = 'var(--text-primary)' }: { children: ReactNode; color?: string }) {
  return <Box sx={{ fontSize: TEXT, fontWeight: 700, lineHeight: 1.25, color }}>{children}</Box>
}

function RolesPanel({ state, now }: { state: State; now: () => number }) {
  const counts = roleCounts(state.roster.length)
  return (
    <Panel>
      <Box sx={{ textAlign: 'center' }}>
        <Title color={VIRADA_COLORS.gold}>Peguem o papel no celular!</Title>
        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', flexWrap: 'wrap', my: 2 }}>
          {ROLE_ORDER.filter((role) => counts[role] > 0).map((role, index) => (
            <Box key={role} className="cd-pop" style={{ animationDelay: `${300 + index * 180}ms` }}>
              <RoleChip role={role} count={counts[role]} />
            </Box>
          ))}
        </Box>
        <Line>Os penetras querem todo mundo dormindo. Achem eles antes da meia-noite!</Line>
        <Line color={meta.accent.light}>
          {state.acted.length} de {state.roster.length} já olharam
        </Line>
      </Box>
      <Timer state={state} now={now} />
    </Panel>
  )
}

function RoleChip({ role, count }: { role: Role; count?: number }) {
  const info = ROLE_INFO[role]
  return (
    <Box component="span" sx={{ display: 'inline-block', px: 2, py: 0.5, borderRadius: 99, fontSize: TEXT, fontWeight: 800, color: info.color, background: withAlpha(info.color, 0.14), border: `3px solid ${withAlpha(info.color, 0.7)}`, whiteSpace: 'nowrap' }}>
      {count !== undefined && `${count}× `}
      {info.icon} {info.name}
    </Box>
  )
}

function NightPanel({ state, now }: { state: State; now: () => number }) {
  return (
    <Panel color={meta.accent.main}>
      <Box sx={{ textAlign: 'center' }}>
        <Title color={meta.accent.light}>{state.round >= state.totalRounds ? 'Último apagão!' : 'Caiu a luz!'}</Title>
        <Line>Todo mundo toca em um nome no celular</Line>
        <Line color={VIRADA_COLORS.green}>
          {state.acted.length} de {state.roster.length} já tocaram
        </Line>
      </Box>
      <Timer state={state} now={now} size={200} />
    </Panel>
  )
}

function MorningPanel({ state, players }: Board) {
  const news = state.news
  if (!news) return null
  if (news.kind !== 'slept' && news.kind !== 'scare') {
    return (
      <Panel color={VIRADA_COLORS.green}>
        <Box sx={{ textAlign: 'center' }}>
          <Title color={VIRADA_COLORS.green}>
            {news.kind === 'saved' ? '☕ ' : ''}
            {NEWS_TITLE[news.kind]}
          </Title>
          <Line>{NEWS_TEXT[news.kind]}</Line>
        </Box>
      </Panel>
    )
  }
  const slept = news.kind === 'slept'
  const role = state.out.find((entry) => entry.id === news.id)?.role
  const color = slept ? VIRADA_COLORS.violet : VIRADA_COLORS.gold
  return (
    <Panel color={color}>
      <Guest id={news.id ?? 0} name={nameOf(players, news.id)} size={230} mood={slept ? 'sleep' : 'still'} glow={color} />
      <Box>
        <Title color={slept ? '#cdb8ff' : VIRADA_COLORS.gold}>{NEWS_TITLE[news.kind]}</Title>
        <Line>{lineOf(slept ? SLEEP_HOW : SCARE_HOW, news.flavor)}</Line>
        {slept ? (
          <>
            <Line>{lineOf(SLEEP_PRANK, Math.floor(news.flavor / SLEEP_HOW.length))}</Line>
            {role && <Box sx={{ mt: 1.5, fontSize: TEXT, fontWeight: 800, color: ROLE_INFO[role].color }}>{ROLE_INFO[role].icon} {ROLE_INFO[role].was}</Box>}
          </>
        ) : (
          <Box sx={{ mt: 1.5, fontSize: TEXT, fontWeight: 800, color: VIRADA_COLORS.green }}>✅ Penetra não derruba penetra: não é penetra!</Box>
        )}
      </Box>
    </Panel>
  )
}

function clueColor(clue: Clue): string {
  if (clue.kind === 'clean' || (clue.kind === 'votes' && clue.count === 0)) return VIRADA_COLORS.green
  return clue.kind === 'same' ? VIRADA_COLORS.cyan : VIRADA_COLORS.pink
}

/** A pista: historinha, os rostos e a regra. `big` = a tela só dela. */
function ClueCard({ clue, players, big = false }: { clue: Clue; players: HPlayer[]; big?: boolean }) {
  const color = clueColor(clue)
  const story = clueStory(clue)
  const size = big ? (clue.ids.length > 4 ? 170 : 200) : clue.ids.length > 4 ? 118 : 138
  return (
    <Box sx={{ textAlign: 'center', minWidth: 0 }}>
      <Box sx={{ fontSize: big ? BIG : TEXT, fontWeight: 800, lineHeight: 1.15, color: VIRADA_COLORS.champagne }}>
        {story.icon} {story.title}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: big ? 2 : 1, my: big ? 2 : 1 }}>
        {clue.ids.map((id, index) => (
          <Box key={id} className="cd-pop" style={{ animationDelay: `${200 + index * 160}ms` }}>
            <Face id={id} name={nameOf(players, id)} size={size} color={color} />
          </Box>
        ))}
      </Box>
      <Title color={color} size={big ? 'clamp(3rem, 4.6vw, 5.6rem)' : BIG}>
        {clueRule(clue, players)}
      </Title>
    </Box>
  )
}

/** Só o rosto e o nome (cartões de pista e de voto). */
function Face({ id, name, size, color }: { id: number; name: string; size: number; color: string }) {
  return (
    <Box sx={{ height: size * 0.66 + 44, overflow: 'visible' }}>
      <Guest id={id} name={name} size={size} mood="face" glow={color} />
    </Box>
  )
}

function CluePanel({ state, players }: Board) {
  const clue = clueOf(state)
  if (!clue) return null
  return (
    <Panel color={clueColor(clue)}>
      <Box>
        <ClueCard clue={clue} players={players} big />
        {clue.dream !== null && <Box sx={{ textAlign: 'center' }}><Line color="#cdb8ff">💤 Os sonâmbulos pediram uma pista sobre {nameOf(players, clue.dream)}</Line></Box>}
      </Box>
    </Panel>
  )
}

function DayPanel({ state, players, now }: Board & { now: () => number }) {
  const clue = clueOf(state)
  const older = state.clues.filter((entry) => entry !== clue).slice(-2).reverse()
  return (
    <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 31%', gap: 2, alignItems: 'stretch' }}>
      <Panel color={clue ? clueColor(clue) : VIRADA_COLORS.coral} wide>
        {clue ? (
          <ClueCard clue={clue} players={players} />
        ) : (
          <Box sx={{ textAlign: 'center' }}>
            <Title color={VIRADA_COLORS.coral}>Sem pista agora!</Title>
            <Line>É no olho no olho. Quem está rindo de nervoso?</Line>
          </Box>
        )}
      </Panel>
      <Panel color={VIRADA_COLORS.cyan} wide>
        <Box sx={{ minWidth: 0, width: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Timer state={state} now={now} size={140} />
            <Box>
              <Title size="clamp(2.2rem, 2.9vw, 3.4rem)">Conversem!</Title>
              <Line color={VIRADA_COLORS.green}>
                ✓ {state.acted.length} de {state.awake.length} prontos
              </Line>
            </Box>
          </Box>
          {state.buzz && (
            <Box sx={{ mt: 1 }}>
              <Line color={VIRADA_COLORS.champagne}>
                🤫 Mais cochichado no escuro: <b>{nameOf(players, state.buzz.id)}</b>
              </Line>
            </Box>
          )}
          {older.map((entry) => (
            <Box key={entry.round} sx={{ mt: 1, fontSize: 'clamp(1.4rem, 1.6vw, 1.9rem)', lineHeight: 1.2, fontWeight: 700, color: 'var(--text-secondary)' }}>
              {hourOf(state, entry.round)}h · {namesOf(players, entry.ids)}: <span style={{ color: clueColor(entry) }}>{clueRule(entry, players).toLocaleLowerCase('pt-BR')}</span>
            </Box>
          ))}
        </Box>
      </Panel>
    </Box>
  )
}

function VotePanel({ state, players, now }: Board & { now: () => number }) {
  const runoff = state.phase === 'runoff'
  return (
    <Panel color={runoff ? VIRADA_COLORS.coral : VIRADA_COLORS.gold}>
      <Box sx={{ textAlign: 'center' }}>
        <Title color={runoff ? VIRADA_COLORS.coral : VIRADA_COLORS.gold}>{runoff ? 'Deu empate!' : 'Quem sai da festa?'}</Title>
        <Line>{runoff ? `Votem de novo: ${namesOf(players, state.tied)}` : 'Votem no celular. O mais votado vai para o portão.'}</Line>
        <Line color={VIRADA_COLORS.green}>
          {state.acted.length} de {votersOf(state).length} já votaram
        </Line>
      </Box>
      <Timer state={state} now={now} size={200} />
    </Panel>
  )
}

function VerdictPanel({ state, players, revealed }: Board & { revealed: boolean }) {
  const verdict = state.verdict
  if (!verdict) return null
  if (!revealed) {
    return (
      <Panel>
        <Box sx={{ textAlign: 'center' }}>
          {verdict.how === 'bottle' ? (
            <Box className="cd-bottle" sx={{ fontSize: '9rem', lineHeight: 1 }}>🍾</Box>
          ) : (
            <Box className="cd-shake" sx={{ fontSize: '9rem', lineHeight: 1 }}>🗳️</Box>
          )}
          <Title size={BIG}>{verdict.how === 'bottle' ? 'A garrafa está girando…' : 'Contando os votos…'}</Title>
        </Box>
      </Panel>
    )
  }
  if (verdict.out === null || !verdict.role) {
    return (
      <Panel color={VIRADA_COLORS.champagne}>
        <Title>{VERDICT_HOW.none}</Title>
      </Panel>
    )
  }
  const caught = verdict.role === 'crasher'
  const color = caught ? VIRADA_COLORS.green : VIRADA_COLORS.coral
  return (
    <Panel color={color}>
      <Face id={verdict.out} name={nameOf(players, verdict.out)} size={230} color={color} />
      <Box sx={{ minWidth: 0 }}>
        <Title color={color}>
          {ROLE_INFO[verdict.role].icon} {ROLE_INFO[verdict.role].was}
        </Title>
        <Line>
          {VERDICT_HOW[verdict.how]} {lineOf(caught ? KICKED_CRASHER : KICKED_GUEST, verdict.flavor)}
        </Line>
        {caught && caughtOf(state).length > 0 && (
          <Line color={VIRADA_COLORS.champagne}>{state.crashersLeft === 0 ? 'Era o último!' : state.crashersLeft === 1 ? 'Falta 1 penetra.' : `Faltam ${state.crashersLeft} penetras.`}</Line>
        )}
      </Box>
      <Tally entries={verdict.tally} players={players} />
    </Panel>
  )
}

/** Quem votou em quem: é assunto para a próxima conversa. */
function Tally({ entries, players }: { entries: VoteEntry[]; players: HPlayer[] }) {
  if (!entries.length) return null
  return (
    <Box sx={{ borderLeft: '3px solid rgba(255,255,255,0.2)', pl: 3, maxWidth: 760, minWidth: 0 }}>
      {entries.slice(0, 4).map((entry) => (
        <Box key={entry.id} sx={{ mb: 1 }}>
          <Box sx={{ fontSize: TEXT, fontWeight: 800, lineHeight: 1.15 }}>
            {nameOf(players, entry.id)} <span style={{ color: VIRADA_COLORS.gold }}>{votesText(entry.halves)}</span>
          </Box>
          <Box sx={{ fontSize: 'clamp(1.35rem, 1.5vw, 1.8rem)', fontWeight: 600, lineHeight: 1.15, color: 'var(--text-secondary)' }}>{namesOf(players, entry.voters)}</Box>
        </Box>
      ))}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Fim
// ---------------------------------------------------------------------------

function EndBoard({ state, players, slots }: Board & { slots: HalloweenViewProps<State>['slots'] }) {
  const { final } = state
  const roles = revealedRoles(state, slots)
  const info = final ? END_INFO[final.reason] : { icon: '👋', title: 'A festa acabou mais cedo', text: 'Olha quem era quem:' }
  const color = final?.winner === 'party' ? VIRADA_COLORS.gold : final ? ROLE_INFO.crasher.color : VIRADA_COLORS.champagne
  const order = [...state.roster].sort((a, b) => ROLE_ORDER.indexOf(roles[String(a)] ?? 'guest') - ROLE_ORDER.indexOf(roles[String(b)] ?? 'guest'))
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, justifyContent: 'space-between' }}>
      <Box className="cd-drop" sx={{ textAlign: 'center' }}>
        <Title color={color}>
          {info.icon} {info.title}
        </Title>
        <Line>{info.text}</Line>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${order.length > 9 ? 5 : order.length > 6 ? 4 : 3}, minmax(0, 1fr))`, gap: 1.25 }}>
        {order.map((id, index) => (
          <Box key={id} className="cd-pop" style={{ animationDelay: `${600 + index * 130}ms` }}>
            <Unmasked id={id} name={nameOf(players, id)} role={roles[String(id)] ?? null} />
          </Box>
        ))}
      </Box>

      {final && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 6fr) minmax(0, 7fr)', gap: 2, alignItems: 'start' }}>
          <Box sx={{ p: 2, borderRadius: 4, background: PANEL }}>
            {state.log.map((entry) => (
              <Box key={entry.round} sx={{ display: 'flex', gap: 1.5, fontSize: 'clamp(1.45rem, 1.65vw, 2rem)', fontWeight: 700, lineHeight: 1.35 }}>
                <Box sx={{ color: VIRADA_COLORS.gold, fontFamily: 'var(--font-numeric)', flexShrink: 0 }}>{hourOf(state, entry.round)}h</Box>
                <Box sx={{ minWidth: 0 }}>
                  {darkText(entry, players)}
                  {entry.out !== null && (
                    <span style={{ color: entry.caught ? VIRADA_COLORS.green : VIRADA_COLORS.coral }}>
                      {entry.caught ? '🎯' : '🙈'} {nameOf(players, entry.out)} {entry.caught ? 'era penetra' : 'saiu à toa'}
                    </span>
                  )}
                </Box>
              </Box>
            ))}
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
            {final.awards.slice(0, 6).map((award, index) => (
              <Box key={award.key} className="cd-pop" style={{ animationDelay: `${1800 + index * 350}ms` }} sx={{ px: 2, py: 1, borderRadius: 3, background: PANEL, border: `2px solid ${withAlpha(VIRADA_COLORS.gold, 0.5)}`, display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                <Box sx={{ fontSize: '2.8rem', lineHeight: 1 }}>{AWARD_INFO[award.key].icon}</Box>
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={{ fontSize: 'clamp(1.35rem, 1.5vw, 1.8rem)', fontWeight: 700, lineHeight: 1.1, color: VIRADA_COLORS.champagne }}>{AWARD_INFO[award.key].title}</Box>
                  <Box sx={{ fontSize: TEXT, fontWeight: 800, lineHeight: 1.1 }}>{namesOf(players, award.ids)}</Box>
                  <Box sx={{ fontSize: 'clamp(1.25rem, 1.35vw, 1.6rem)', lineHeight: 1.1, color: 'var(--text-secondary)' }}>{AWARD_INFO[award.key].detail(award.value)}</Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  )
}

/** O que o apagão fez, na linha do tempo do fim. */
function darkText({ news, who }: RoundLog, players: HPlayer[]): string {
  if (news === 'slept') return `😴 ${nameOf(players, who)} dormiu · `
  if (news === 'scare') return `🥱 ${nameOf(players, who)} cochilou · `
  return news === 'saved' ? '☕ o café salvou · ' : ''
}

/** Fim: quem era quem. */
function Unmasked({ id, name, role }: { id: number; name: string; role: Role | null }) {
  const avatar = useAvatar({ id, name })
  const info = role && ROLE_INFO[role]
  const crasher = role === 'crasher'
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1.5, py: 1, borderRadius: 4, background: crasher ? `linear-gradient(90deg, ${withAlpha(ROLE_INFO.crasher.color, 0.45)}, ${PANEL})` : PANEL, border: `3px solid ${info ? withAlpha(info.color, crasher ? 1 : 0.45) : 'transparent'}` }}>
      <ChristmasAvatar avatar={avatar} size={76} animated title="" />
      <Box sx={{ minWidth: 0, '& > div': { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }}>
        <Box sx={{ fontSize: 'clamp(1.7rem, 2vw, 2.4rem)', fontWeight: 800, lineHeight: 1.1 }}>{name}</Box>
        {info && <Box sx={{ fontSize: 'clamp(1.4rem, 1.6vw, 1.9rem)', fontWeight: 800, lineHeight: 1.2, color: info.color }}>{info.icon} {info.name}</Box>}
      </Box>
    </Box>
  )
}
