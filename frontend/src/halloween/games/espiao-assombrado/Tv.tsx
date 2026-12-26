import { useEffect, useRef, type ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { hushMusic, playMeme, playSfx, speakFestive, useMusic } from '../../audio'
import { GRACE_MS, nameOf } from '../../engine/helpers'
import type { HPlayer, HalloweenViewProps } from '../../engine/types'
import { useCountdown, useServerNow } from '../../framework/clockHooks'
import { triggerScare, useSuppressScares } from '../../scare'
import { BigReveal, FESTIVE_ROUND_FONT, PlayerBadge, VIRADA_COLORS, withAlpha } from '../../ui'
import { launchFireworks } from '../../../virada/fireworks'
import { Bottle, ConfettiRain, FestiveTitle, Flute, MidnightClock, Sparkles, SpyMascot, Toast } from './Decor'
import { finalAwards, type EspiaoState, type Phase } from './engine'
import { meta } from './meta'
import { RESULT_SECONDS } from './rules'
import { paceDelay } from '../../../lib/spokenLines'
import { EVERYONE_PEEK_NAME, accuseJoke, clock, holdsScares, namesOf, questionIdea, revealCopy, revealMeme, spiesLabel, stagger, trackFor } from './view'
import { LAST_MINUTE_LINE, spokenLine } from './voice'

/**
 * TV do "Espião da Virada" — a mesa da festa. Só desenha o estado — quem
 * decide fase, votos e pontos é o motor — e nunca recebe segredo: o lugar, os
 * papéis e quem é espião só aparecem na revelação. Letras para 3 metros
 * (texto ≥ 28 px, títulos ≥ 64 px), a taça que seca como cronômetro da
 * conversa, a garrafa chacoalhando no rufar e fogos quando a rolha salta.
 */

const ACCENT = meta.accent
const RED = '#ff5c72'
const GREEN = VIRADA_COLORS.green
const GOLD = VIRADA_COLORS.gold
/** O rufar antes da revelação; depois, a manchete fica na tela um tempinho. */
const DRUM_MS = 1900
const BIG_MS = 4300

const TEXT = 'clamp(1.75rem, 2.2vw, 2.4rem)'
const TEXT_BIG = 'clamp(2rem, 3vw, 3.2rem)'
const TITLE = 'clamp(4rem, 6.5vw, 7rem)'
const PANEL_BG = 'rgba(8, 10, 36, 0.82)'

export default function Tv({ state, players, now }: HalloweenViewProps<EspiaoState>) {
  // Piada aleatória no meio da votação ou da revelação estraga o momento.
  useSuppressScares(holdsScares(state.phase, state.over))
  useMusic(trackFor(state.phase, state.over))
  usePhaseSounds(state, players, now)

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: { xs: 2, md: 3 }, minWidth: 0 }}>
      <TopBar state={state} now={now} />
      {/* "Encerrar" do host põe over = true em qualquer fase: o fim vence tudo. */}
      {state.over ? (
        <FinalBoard state={state} players={players} />
      ) : (
        <>
          {state.phase === 'reveal' && <RevealBoard state={state} />}
          {state.phase === 'talk' && <TalkBoard state={state} players={players} now={now} />}
          {state.phase === 'accuse' && <AccuseBoard state={state} players={players} />}
          {state.phase === 'final_vote' && <FinalVoteBoard state={state} players={players} />}
          {state.phase === 'last_chance' && <LastChanceBoard state={state} players={players} />}
          {state.phase === 'result' && <ResultBoard state={state} players={players} now={now} />}
          {state.phase === 'scores' && <Scoreboard state={state} players={players} />}
        </>
      )}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Som: uma vez por momento (rodada + fase + trecho), nunca a cada poll
// ---------------------------------------------------------------------------

function usePhaseSounds(state: EspiaoState, players: HPlayer[], now: () => number) {
  const phase: Phase = state.over ? 'final' : state.phase
  const moment = `${state.round}-${phase}-${state.seg}`
  const targetName = nameOf(players, state.accusation?.target)
  const narration = spokenLine(state, phase)
  const meme = state.result ? revealMeme(state.result.outcome) : null
  const tableWon = state.result?.winner === 'table'
  // Condenaram um inocente: a mesa entregou a rodada. Espião acertou o lugar: mentalista.
  const outcome = state.result?.outcome
  const song = outcome === 'innocent' ? 'loveme' : outcome === 'guess-right' || outcome === 'escaped' ? 'lista' : null
  const resumed = state.seg > 0
  const newMatch = state.round === 1 && phase === 'reveal'
  const firstAccusation = useRef(true)
  /** Piadas da revelação que já saíram nesta partida (cada uma uma vez só). */
  const memesUsed = useRef(new Set<string>())
  /** Quando a última fala começou: duas falas nunca saem coladas. */
  const lastSpoke = useRef<number | null>(null)

  useEffect(() => {
    const timers: number[] = []
    let stopVoice: (() => void) | undefined
    const say = (text: string, delayMs: number) => {
      if (!text) return
      const wait = paceDelay(delayMs, lastSpoke.current, Date.now())
      timers.push(
        window.setTimeout(() => {
          lastSpoke.current = Date.now()
          stopVoice = speakFestive(text)
        }, wait),
      )
    }
    switch (phase) {
      case 'reveal':
        // "Jogar de novo": partida nova, piadas novas.
        if (newMatch) {
          firstAccusation.current = true
          memesUsed.current.clear()
        }
        playSfx('cork')
        say(narration, 900)
        break
      case 'talk':
        // Começo da conversa: corneta de festa. Volta depois de acusação rejeitada: buzina.
        playSfx(resumed ? 'buzzer' : 'horn', { volume: 0.7 })
        say(narration, 600)
        break
      case 'accuse':
        // A primeira acusação da noite ganha o desconfiado 🤨 ("Hmm… Ana?") no canto da TV.
        if (firstAccusation.current) {
          firstAccusation.current = false
          triggerScare('peek', { name: targetName })
          say(narration, 1600)
        } else {
          playSfx('boing')
          playSfx('gong', { delay: 0.5, volume: 0.6 })
          say(narration, 900)
        }
        break
      case 'final_vote':
        playSfx('gong')
        say(narration, 700)
        break
      case 'last_chance': {
        const d = playSfx('boing')
        playSfx('drumroll', { delay: d, volume: 0.7 })
        say(narration, 1100)
        break
      }
      case 'result':
        playSfx('drumroll')
        say(narration, DRUM_MS + 900)
        // A rolha saltou: fogos junto com a manchete.
        timers.push(
          window.setTimeout(
            () => launchFireworks(tableWon ? { size: 'big' } : { size: 'big', count: 3, colors: [VIRADA_COLORS.pink, VIRADA_COLORS.violet] }),
            DRUM_MS + 150,
          ),
        )
        if (song) timers.push(window.setTimeout(() => hushMusic(playMeme(song)), DRUM_MS + 300))
        // Visita da revelação (cada uma só uma vez por partida): alguém passa para
        // rir do inocente condenado ou do chute torto; em "TODO MUNDO", o desconfiado.
        if (meme && !memesUsed.current.has(meme)) {
          timers.push(
            window.setTimeout(() => {
              memesUsed.current.add(meme)
              if (meme === 'peek') triggerScare('peek', { name: EVERYONE_PEEK_NAME })
              else triggerScare('cameo')
            }, DRUM_MS + 2600),
          )
        }
        break
      case 'scores':
        playSfx('ding')
        break
      case 'final':
        playSfx('cheer')
        playSfx('win', { delay: 1.2 })
        launchFireworks({ size: 'finale' })
        say(narration, 2600)
        break
    }
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
      stopVoice?.()
    }
  }, [moment, phase, narration, targetName, meme, tableWon, song, resumed, newMatch])

  // Último minuto da conversa e tique-taque no fim de cada prazo.
  const answering = phase === 'accuse' || phase === 'final_vote' || phase === 'last_chance'
  const { seconds } = useCountdown(phase === 'talk' || answering ? state.deadline : null, now, answering ? GRACE_MS : 0)
  const lastTick = useRef<string | null>(null)
  useEffect(() => {
    if (seconds === null || seconds <= 0) return
    const key = `${moment}-${seconds}`
    if (lastTick.current === key) return
    if (phase === 'talk' && seconds === 60) {
      lastTick.current = key
      playSfx('rocket')
      // Só fala se a última fala já foi há um tempo (na volta de uma acusação, fica no rojão).
      if (paceDelay(0, lastSpoke.current, Date.now()) === 0) {
        lastSpoke.current = Date.now()
        speakFestive(LAST_MINUTE_LINE)
      }
      return
    }
    // Última chance: um tique a cada 3 segundos, para o espião suar.
    if (phase === 'last_chance' && seconds > 5 && seconds % 3 === 0) {
      lastTick.current = key
      playSfx('tick', { volume: 0.8 })
      return
    }
    if (seconds > (phase === 'talk' ? 10 : 5)) return
    lastTick.current = key
    playSfx('tick')
  }, [seconds, moment, phase])
}

// ---------------------------------------------------------------------------
// Peças
// ---------------------------------------------------------------------------

function TopBar({ state, now }: { state: EspiaoState; now: () => number }) {
  const answering = state.phase === 'accuse' || state.phase === 'final_vote' || state.phase === 'last_chance'
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 3 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontFamily: 'var(--font-numeric)', fontSize: 'clamp(1.8rem, 2.4vw, 2.6rem)', color: 'var(--text-secondary)', letterSpacing: '0.12em', lineHeight: 1.1 }}>
          {state.over ? '🎆 FIM DA FESTA' : `🥂 RODADA ${state.round}/${state.totalRounds}`}
        </Typography>
        {!state.over && (
          <Typography sx={{ fontSize: TEXT, color: ACCENT.light, fontWeight: 700 }}>🕵️ {spiesLabel(state.spyCount)} infiltrado{state.spyCount > 1 ? 's' : ''} na festa</Typography>
        )}
      </Box>
      {!state.over && state.phase !== 'talk' && (
        <Countdown deadline={state.deadline} now={now} graceMs={answering ? GRACE_MS : 0} urgentCanPulse={answering} />
      )}
    </Box>
  )
}

/** O prazo da fase, no relógio da meia-noite. */
function Countdown({ deadline, now, graceMs, urgentCanPulse }: { deadline: number | null; now: () => number; graceMs: number; urgentCanPulse: boolean }) {
  const { seconds } = useCountdown(deadline, now, graceMs)
  if (seconds === null) return null
  const urgent = urgentCanPulse && seconds <= 5
  return <MidnightClock value={seconds} color={urgent ? RED : ACCENT.main} urgent={urgent} />
}

/** Os nomes da mesa em pílulas grandes (✓ = já agiu, sem dizer o quê). */
function Table({ players, ids, acted, trailing }: { players: HPlayer[]; ids: number[]; acted?: (id: number) => boolean; trailing?: (id: number) => ReactNode }) {
  const online = new Set(players.filter((player) => player.online).map((player) => player.id))
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
      {ids.map((id, index) => (
        <Box key={id} className="stagger-in" style={stagger(index)}>
          <PlayerBadge name={nameOf(players, id)} size="lg" acted={acted?.(id)} offline={!online.has(id)} trailing={trailing?.(id)} />
        </Box>
      ))}
    </Box>
  )
}

function Tip({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <Typography sx={{ fontSize: TEXT, color: 'var(--text-secondary)', lineHeight: 1.3 }}>
      <span aria-hidden style={{ display: 'inline-block', width: '1.5em' }}>
        {icon}
      </span>
      {children}
    </Typography>
  )
}

// ---------------------------------------------------------------------------
// Fases
// ---------------------------------------------------------------------------

function RevealBoard({ state }: { state: EspiaoState }) {
  return (
    <Box className="animate-pop-in" sx={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 2 }}>
      <Sparkles />
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 4 }}>
        <Toast size="clamp(8rem, 12vw, 12rem)" />
        <SpyMascot size="clamp(13rem, 20vw, 20rem)" />
        <Bottle size="clamp(9rem, 14vw, 14rem)" tilt={12} />
      </Box>
      <FestiveTitle size={TITLE}>Olhem a carta!</FestiveTitle>
      <Typography sx={{ fontSize: TEXT_BIG, fontWeight: 800 }}>Abra o celular escondidinho 🤫</Typography>
      <Typography sx={{ fontSize: TEXT, color: 'var(--text-secondary)', maxWidth: 1200 }}>
        {state.spyCount === 1
          ? 'Um de vocês é o espião: entrou de penetra e não faz ideia de onde está.'
          : 'Dois de vocês são espiões, e nem eles sabem um do outro.'}
      </Typography>
    </Box>
  )
}

function TalkBoard({ state, players, now }: { state: EspiaoState; players: HPlayer[]; now: () => number }) {
  const { ms } = useCountdown(state.deadline, now)
  const lastMinute = ms !== null && ms <= 60_000
  const idea = questionIdea(state.round, ms)
  const rejected = state.rejected
  return (
    <Box sx={{ flex: 1, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'auto 1fr auto' }, gap: { xs: 3, md: 6 }, alignItems: 'center' }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Flute size="clamp(300px, 42vh, 430px)" level={ms === null ? 1 : ms / Math.max(1, state.talkMs)} urgent={lastMinute} />
        <Typography
          className={lastMinute ? 'animate-urgent' : undefined}
          sx={{
            fontFamily: FESTIVE_ROUND_FONT,
            fontWeight: 700,
            fontSize: 'clamp(4.5rem, 7vw, 7.5rem)',
            lineHeight: 1,
            mt: 1,
            color: lastMinute ? RED : GOLD,
            textShadow: `0 0 24px ${lastMinute ? withAlpha(RED, 0.6) : withAlpha(GOLD, 0.4)}`,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {clock(ms)}
        </Typography>
        {lastMinute && (
          <Typography className="animate-pop-in" sx={{ fontSize: TEXT, fontWeight: 800, color: RED }}>
            🔥 Último gole!
          </Typography>
        )}
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
        <Box>
          <Typography sx={{ fontSize: TEXT, color: 'var(--text-secondary)' }}>🎤 Quem começa perguntando</Typography>
          <Typography
              sx={{ fontFamily: 'var(--font-display)', fontSize: TITLE, lineHeight: 1, color: ACCENT.main, textShadow: `0 0 28px ${ACCENT.glow}`, wordBreak: 'break-word', minWidth: 0 }}
            >
              {nameOf(players, state.starter, 'Qualquer um')}
            </Typography>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
          <Tip icon="❓">Pergunte a alguém sobre o lugar, sem entregar.</Tip>
          <Tip icon="🫵">Desconfiou? Acuse pelo celular: a maioria decide.</Tip>
          <Tip icon="🎯">O espião pode chutar o lugar a qualquer hora.</Tip>
        </Box>
        <Box sx={{ alignSelf: 'flex-start', px: 3, py: 1.5, borderRadius: '26px 26px 26px 6px', background: withAlpha(VIRADA_COLORS.violet, 0.28), border: `3px solid ${VIRADA_COLORS.violet}` }}>
          <Typography key={idea} className="animate-pop-in" sx={{ fontSize: TEXT, fontWeight: 700, lineHeight: 1.25 }}>
            💡 Sem ideia? “{idea}”
          </Typography>
        </Box>
        {rejected && (
          <Typography className="animate-pop-in" sx={{ fontSize: TEXT, color: 'var(--text-muted)' }}>
            ❌ {nameOf(players, rejected.by)} acusou {nameOf(players, rejected.target)}: {rejected.yes} SIM × {rejected.no} NÃO, a mesa não comprou
          </Typography>
        )}
        <Table players={players} ids={state.roster} trailing={(id) => (state.accusers.includes(id) ? '🫵' : null)} />
      </Box>

      {/* O caramelo de olho em todo mundo */}
      <Box sx={{ display: { xs: 'none', md: 'block' }, alignSelf: 'end' }}>
        <SpyMascot size="clamp(14rem, 21vw, 22rem)" />
      </Box>
    </Box>
  )
}

function AccuseBoard({ state, players }: { state: EspiaoState; players: HPlayer[] }) {
  const accusation = state.accusation
  if (!accusation) return null
  const voters = state.roster.filter((id) => id !== accusation.target)
  const voted = new Set(state.acted)
  const target = nameOf(players, accusation.target)
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: { xs: 2, md: 3 } }}>
      <Box className="animate-pop-in" sx={{ textAlign: 'center' }}>
        <Typography sx={{ fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: 'clamp(2.4rem, 3.6vw, 3.8rem)', color: RED, letterSpacing: '0.08em', textShadow: `0 0 22px ${withAlpha(RED, 0.5)}` }}>
          🚨 ACUSAÇÃO! 🚨
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: { xs: 2, md: 4 }, flexWrap: 'wrap' }}>
          <Typography sx={{ fontSize: 'clamp(2.6rem, 4vw, 4.4rem)', fontWeight: 800 }}>{nameOf(players, accusation.by)}</Typography>
          <Typography aria-hidden sx={{ fontSize: 'clamp(3rem, 5vw, 5.2rem)', lineHeight: 1 }}>
            👉
          </Typography>
          <Box sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
            <Typography
              key={`${state.round}-${state.seg}-${accusation.target}`}
              className="ep-boing"
              sx={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(4.5rem, 8vw, 8.5rem)', lineHeight: 1, color: ACCENT.main, textShadow: `0 0 34px ${ACCENT.glow}` }}
            >
              {target}
            </Typography>
            <Typography aria-hidden className="ep-wiggle" sx={{ fontSize: 'clamp(3.4rem, 5.6vw, 6rem)', lineHeight: 1 }}>
              🤨
            </Typography>
          </Box>
        </Box>
        <Typography sx={{ fontSize: TEXT_BIG, fontWeight: 700, mt: 1 }}>{target} é o espião? Votem no celular!</Typography>
        <Typography sx={{ fontSize: TEXT, color: ACCENT.light, fontWeight: 700 }}>📎 {accuseJoke(state.round, state.seg)}</Typography>
      </Box>

      <VoteBars yes={accusation.yes} no={accusation.no} total={voters.length} />

      <Box>
        <Typography sx={{ fontSize: TEXT, color: 'var(--text-secondary)', mb: 1 }}>
          {voted.size}/{voters.length} votaram · quem acusou já conta SIM · passa com mais SIM que NÃO (mínimo 2 SIM)
        </Typography>
        <Table players={players} ids={voters} acted={(id) => voted.has(id)} />
      </Box>

      <Typography sx={{ fontSize: TEXT, color: 'var(--text-muted)' }}>⏸ Conversa pausada: faltam {clock(state.pausedLeft)}</Typography>
    </Box>
  )
}

/** Barras de voto com luz correndo por dentro. */
function VoteBars({ yes, no, total }: { yes: number; no: number; total: number }) {
  const rows = [
    { label: '👍 SIM', count: yes, color: GREEN },
    { label: '👎 NÃO', count: no, color: RED },
  ]
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, maxWidth: 1400, width: '100%', mx: 'auto' }}>
      {rows.map((row) => (
        <Box key={row.label} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography sx={{ width: '6.5ch', fontSize: TEXT_BIG, fontWeight: 800, flexShrink: 0 }}>{row.label}</Typography>
          <Box sx={{ flex: 1, height: 'clamp(40px, 4.5vw, 64px)', borderRadius: 999, background: 'rgba(255, 255, 255, 0.08)', border: '2px solid rgba(255, 255, 255, 0.14)', overflow: 'hidden' }}>
            <Box
              className="ep-bar"
              sx={{
                height: '100%',
                width: `${(row.count / Math.max(1, total)) * 100}%`,
                minWidth: row.count > 0 ? 24 : 0,
                borderRadius: 999,
                backgroundColor: row.color,
                boxShadow: `0 0 24px ${withAlpha(row.color, 0.55)}`,
                transition: 'width 450ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </Box>
          <Typography sx={{ fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: 'clamp(2.6rem, 3.6vw, 3.8rem)', minWidth: '2ch', textAlign: 'right' }}>{row.count}</Typography>
        </Box>
      ))}
    </Box>
  )
}

function FinalVoteBoard({ state, players }: { state: EspiaoState; players: HPlayer[] }) {
  const voted = new Set(state.acted)
  return (
    <Box className="animate-pop-in" sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        <FestiveTitle size={TITLE} align="left" color={RED}>
          Acabou o tempo!
        </FestiveTitle>
        <SpyMascot size="clamp(8rem, 11vw, 12rem)" />
      </Box>
      <Typography sx={{ fontSize: TEXT_BIG, fontWeight: 800 }}>Votem no celular: quem é o penetra da festa? 🕵️</Typography>
      <Typography sx={{ fontSize: TEXT, color: 'var(--text-secondary)' }}>
        O mais votado é condenado. Empate? O espião escapa! · {voted.size}/{state.roster.length} votaram
      </Typography>
      <Box sx={{ mt: 'auto' }}>
        <Table players={players} ids={state.roster} acted={(id) => voted.has(id)} />
      </Box>
    </Box>
  )
}

function LastChanceBoard({ state, players }: { state: EspiaoState; players: HPlayer[] }) {
  const caught = nameOf(players, state.caught)
  const top = state.verdict?.via === 'final' ? state.finalTally.slice(0, 4) : []
  return (
    <Box sx={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 2 }}>
      <Sparkles color={RED} />
      <Typography
        className="ep-boing"
        sx={{ fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: 'clamp(5rem, 10vw, 10rem)', lineHeight: 1, color: RED, textShadow: `0 6px 0 rgba(0,0,0,0.5), 0 0 40px ${withAlpha(RED, 0.6)}` }}
      >
        PEGO! 📸
      </Typography>
      <Typography sx={{ fontFamily: 'var(--font-display)', fontSize: TITLE, lineHeight: 1.05, color: ACCENT.main, wordBreak: 'break-word' }}>
        {caught} é espião! 🕵️
      </Typography>
      <Typography sx={{ fontSize: TEXT_BIG, fontWeight: 700 }}>Pego com a mão na lentilha! Última chance: 30 segundos pra digitar o lugar…</Typography>
      <Typography sx={{ fontSize: TEXT, color: 'var(--text-secondary)' }}>Acertou, os espiões vencem. 🤐 Ninguém sopra!</Typography>
      {top.length > 0 && (
        <Typography sx={{ fontSize: TEXT, color: 'var(--text-muted)' }}>
          Votação: {top.map((entry) => `${nameOf(players, entry.id)} ${entry.count}`).join(' · ')}
        </Typography>
      )}
    </Box>
  )
}

function ResultBoard({ state, players, now }: { state: EspiaoState; players: HPlayer[]; now: () => number }) {
  const t = useServerNow(now)
  const result = state.result
  if (!result) return null
  const elapsed = t - ((state.deadline ?? t) - RESULT_SECONDS * 1000)
  const copy = revealCopy(result, players)

  if (elapsed < DRUM_MS) {
    return (
      <Box sx={{ position: 'relative', flex: 1, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
        <Sparkles />
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 3 }}>
            <Typography aria-hidden className="ep-bounce" sx={{ fontSize: 'clamp(5rem, 8vw, 8rem)', lineHeight: 1 }}>
              🥁
            </Typography>
            <Bottle size="clamp(280px, 40vh, 420px)" shake />
            <Typography aria-hidden className="ep-bounce" sx={{ fontSize: 'clamp(5rem, 8vw, 8rem)', lineHeight: 1 }}>
              🥁
            </Typography>
          </Box>
          <FestiveTitle size={TITLE}>E o espião era…</FestiveTitle>
        </Box>
      </Box>
    )
  }

  const spiesText =
    result.kind === 'everyone' ? 'TODO MUNDO 🤡' : result.kind === 'nobody' ? 'NINGUÉM 😇' : namesOf(players, result.spies)
  const gains = Object.entries(result.gains)
    .map(([id, points]) => ({ id: Number(id), points }))
    .sort((a, b) => b.points - a.points || a.id - b.id)
  const winnerColor = result.winner === 'table' ? GREEN : result.winner === 'spies' ? RED : GOLD

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: { xs: 2, md: 3 } }}>
      <BigReveal open={elapsed < DRUM_MS + BIG_MS} icon={copy.icon} title={<span style={{ fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, letterSpacing: 0 }}>{copy.title}</span>} subtitle={copy.subtitle} tone={copy.tone} sound={copy.sound} />
      <Typography className="animate-pop-in" sx={{ fontFamily: 'var(--font-display)', fontSize: TITLE, lineHeight: 1, color: winnerColor, textShadow: `0 0 30px ${withAlpha(winnerColor, 0.45)}` }}>
        {copy.headline}
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'auto 1fr' }, gap: { xs: 2, md: 5 }, alignItems: 'center' }}>
        <PlaceTag icon={result.place.icon} name={result.place.name} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 0 }}>
          <Typography sx={{ fontSize: TEXT_BIG, fontWeight: 800 }}>
            🕵️ {result.kind === 'normal' && result.spies.length > 1 ? 'Espiões' : 'Espião'}: <span style={{ color: RED }}>{spiesText}</span>
          </Typography>
          <Typography sx={{ fontSize: TEXT_BIG, color: 'var(--text-secondary)' }}>{copy.subtitle}</Typography>
          {result.guess && (
            <Typography sx={{ fontSize: TEXT, color: 'var(--text-secondary)' }}>
              🎯 {nameOf(players, result.guess.by)} chutou “{result.guess.text}” {result.guess.right ? '✅' : '❌'}
            </Typography>
          )}
          {result.finalTally.length > 0 && (
            <Typography sx={{ fontSize: TEXT, color: 'var(--text-secondary)' }}>
              🗳️ Votação final: {result.finalTally.slice(0, 5).map((entry) => `${nameOf(players, entry.id)} ${entry.count}`).join(' · ')}
            </Typography>
          )}
          {gains.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, mt: 1 }}>
              {gains.map((gain, index) => (
                <Box
                  key={gain.id}
                  className="stagger-in"
                  style={stagger(index)}
                  sx={{ px: 2, py: 0.75, borderRadius: 'var(--radius-full)', background: withAlpha(ACCENT.main, 0.18), border: `2px solid ${ACCENT.main}`, fontSize: TEXT, fontWeight: 800 }}
                >
                  🥂 +{gain.points} {nameOf(players, gain.id)}
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Box>
      <RolesGrid state={state} players={players} />
    </Box>
  )
}

/** O cartão-postal do lugar da rodada (com selo de 2027 e carimbo de onda). */
function PlaceTag({ icon, name }: { icon: string; name: string }) {
  return (
    <Box className="animate-pop-in" sx={{ justifySelf: 'center', px: 2 }}>
      <Box
        sx={{
          position: 'relative',
          transform: 'rotate(-2deg)',
          textAlign: 'center',
          px: 5,
          pt: 3,
          pb: 3,
          minWidth: 380,
          maxWidth: 620,
          color: '#2a1840',
          background: `linear-gradient(165deg, #fffdf5 0%, ${VIRADA_COLORS.champagne} 130%)`,
          border: '10px solid #ffffff',
          borderRadius: '18px',
          boxShadow: `0 18px 40px rgba(0, 0, 0, 0.45), 0 0 44px ${ACCENT.glow}`,
        }}
      >
        <Box aria-hidden sx={{ position: 'absolute', top: 10, right: 10, width: 74, height: 86, border: `3px dashed ${VIRADA_COLORS.pink}`, display: 'grid', placeItems: 'center', transform: 'rotate(5deg)', fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: '1.45rem', lineHeight: 1.05, color: VIRADA_COLORS.pink }}>
          🎆
          <span>2027</span>
        </Box>
        <Typography sx={{ fontSize: TEXT, color: '#8a3d00', letterSpacing: '0.1em', fontWeight: 800 }}>O LUGAR ERA</Typography>
        <Typography sx={{ fontSize: 'clamp(5rem, 8vw, 8rem)', lineHeight: 1.1 }}>{icon}</Typography>
        <Typography sx={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'clamp(2.6rem, 4vw, 4.2rem)', lineHeight: 1.02, color: '#c2185b' }}>{name}</Typography>
      </Box>
    </Box>
  )
}

/** Quem era quem: o papel de cada um (e o espião) — é a hora de rir das perguntas. */
function RolesGrid({ state, players }: { state: EspiaoState; players: HPlayer[] }) {
  const result = state.result
  if (!result) return null
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', lg: 'repeat(3, 1fr)' }, gap: 1, columnGap: 4, mt: 'auto', px: 2.5, py: 1.5, borderRadius: 'var(--radius-lg)', background: PANEL_BG }}>
      {state.roster.map((id) => {
        const spy = result.spies.includes(id)
        return (
          <Typography key={id} noWrap sx={{ fontSize: TEXT, color: spy ? RED : 'var(--text-secondary)' }}>
            <b style={{ color: spy ? RED : 'var(--text-primary)' }}>{nameOf(players, id)}</b> · {spy ? '🕵️ espião' : (result.roles[String(id)] ?? '—')}
          </Typography>
        )
      })}
    </Box>
  )
}

function Scoreboard({ state, players }: { state: EspiaoState; players: HPlayer[] }) {
  const { ranking } = finalAwards(state)
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        <FestiveTitle size={TITLE} align="left">
          Placar da mesa
        </FestiveTitle>
        <Toast size={120} />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <RankList entries={ranking} players={players} gains={state.result?.gains ?? {}} />
        </Box>
        {ranking.length <= 8 && (
          <Box sx={{ display: { xs: 'none', lg: 'block' }, pr: 6 }}>
            <SpyMascot size="clamp(16rem, 24vw, 25rem)" />
          </Box>
        )}
      </Box>
    </Box>
  )
}

const MEDALS = ['🥇', '🥈', '🥉']

function RankList({ entries, players, gains, wide = entries.length > 8 }: { entries: { id: number; score: number; place: number }[]; players: HPlayer[]; gains: Record<string, number>; wide?: boolean }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: wide ? { xs: '1fr', lg: '1fr 1fr' } : '1fr', gap: 1.25, columnGap: 5, maxWidth: wide ? 'none' : 1100 }}>
      {entries.map((entry, index) => {
        const gained = gains[String(entry.id)] ?? 0
        const first = entry.place === 1
        return (
          <Box
            key={entry.id}
            className="stagger-in"
            style={stagger(index)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              px: 2.5,
              py: 1,
              borderRadius: 'var(--radius-lg)',
              background: first ? withAlpha(ACCENT.main, 0.16) : 'rgba(255, 255, 255, 0.05)',
              border: `2px solid ${first ? ACCENT.main : 'transparent'}`,
            }}
          >
            <Typography sx={{ fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: 'clamp(1.8rem, 2.4vw, 2.6rem)', color: 'var(--text-muted)', minWidth: '2.2ch' }}>
              {MEDALS[entry.place - 1] ?? `${entry.place}º`}
            </Typography>
            <Typography noWrap sx={{ flex: 1, fontSize: 'clamp(1.8rem, 2.4vw, 2.6rem)', fontWeight: 700 }}>
              {nameOf(players, entry.id)} {first ? '😎' : ''}
            </Typography>
            {gained > 0 && <Typography sx={{ fontSize: TEXT, color: ACCENT.light, fontWeight: 800 }}>+{gained}</Typography>}
            <Typography sx={{ fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: 'clamp(2rem, 2.8vw, 3rem)', minWidth: '2ch', textAlign: 'right' }}>{entry.score}</Typography>
          </Box>
        )
      })}
    </Box>
  )
}

function FinalBoard({ state, players }: { state: EspiaoState; players: HPlayer[] }) {
  const awards = finalAwards(state)
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <ConfettiRain />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3 }}>
        <AwardCard
          icon="🏆"
          title="Campeão da virada"
          names={awards.champions.length ? namesOf(players, awards.champions) : 'Ninguém pontuou'}
          detail={awards.champions.length ? `${awards.topScore} ${awards.topScore === 1 ? 'ponto' : 'pontos'}` : 'a mesa ficou no zero'}
          delay={0}
          color={GOLD}
        />
        <AwardCard
          icon="🕵️"
          title="Mestre do disfarce"
          names={awards.masterSpies.length ? namesOf(players, awards.masterSpies) : 'Nenhum espião escapou'}
          detail={awards.masterSpies.length ? `${awards.maxSpyWins} ${awards.maxSpyWins === 1 ? 'vitória' : 'vitórias'} como espião` : 'mesa afiada!'}
          delay={500}
          color={RED}
        />
        <AwardCard
          icon="🐕"
          title="Faro de caramelo"
          names={awards.detectives.length ? namesOf(players, awards.detectives) : 'Ninguém farejou'}
          detail={awards.detectives.length ? `${awards.maxSharp} ${awards.maxSharp === 1 ? 'acusação certeira' : 'acusações certeiras'}` : 'os espiões agradecem'}
          delay={1000}
          color={GREEN}
        />
      </Box>
      <RankList entries={awards.ranking} players={players} gains={{}} wide={awards.ranking.length > 4} />
      {state.history.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 'auto' }}>
          {state.history.map((entry) => (
            <Typography key={entry.round} sx={{ fontSize: TEXT, color: 'var(--text-secondary)' }}>
              {entry.round}. {entry.icon} {entry.place} {entry.kind === 'everyone' ? '🤡' : entry.kind === 'nobody' ? '😇' : ''}
            </Typography>
          ))}
        </Box>
      )}
    </Box>
  )
}

function AwardCard({ icon, title, names, detail, delay, color }: { icon: string; title: string; names: string; detail: string; delay: number; color: string }) {
  return (
    <Box
      className="animate-pop-in"
      style={{ animationDelay: `${delay}ms` }}
      sx={{
        position: 'relative',
        p: 3,
        pt: 4,
        borderRadius: 'var(--radius-xl)',
        border: `3px solid ${color}`,
        background: `linear-gradient(180deg, ${withAlpha(color, 0.16)}, ${PANEL_BG} 60%)`,
        boxShadow: `0 0 40px ${withAlpha(color, 0.4)}`,
        textAlign: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Faixa no topo do cartão */}
      <Box aria-hidden sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 10, background: color, opacity: 0.85 }} />
      <Typography className="ep-bounce" sx={{ fontSize: 'clamp(3rem, 4vw, 4.4rem)', lineHeight: 1, display: 'inline-block' }}>
        {icon}
      </Typography>
      <Typography sx={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem, 3vw, 3.2rem)', color, mt: 1 }}>{title}</Typography>
      <Typography sx={{ fontWeight: 800, fontSize: 'clamp(2.2rem, 3vw, 3.4rem)', lineHeight: 1.1, mt: 1, wordBreak: 'break-word' }}>{names}</Typography>
      <Typography sx={{ fontSize: TEXT, color: 'var(--text-secondary)', mt: 0.5 }}>{detail}</Typography>
    </Box>
  )
}
