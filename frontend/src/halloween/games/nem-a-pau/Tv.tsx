import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { paceDelay } from '../../../lib/spokenLines'
import { launchFireworks } from '../../../virada/fireworks'
import { hushMusic, playMassacre, playMeme, playSfx, speakFestive, useMusic } from '../../audio'
import { GRACE_MS, listNames, nameOf } from '../../engine/helpers'
import type { HPlayer, HalloweenViewProps } from '../../engine/types'
import { useCountdown } from '../../framework/clockHooks'
import { useSuppressScares } from '../../scare'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, scatter, useReducedMotion, withAlpha } from '../../ui'
import { Bat, BellArt, Burst, Head, Helmet, Target } from './Art'
import { CATEGORIES } from './content'
import { CALL_MS, FREE_BIDS, READING_SECS, mustDouble, upcoming, type Result, type State } from './engine'
import { useStage } from './hooks'
import './pau.css'
import SwingNumber from './SwingNumber'
import {
  FACT_AT,
  HITS,
  MOVE_WORD,
  RISE_FROM,
  RISE_TO,
  STRIKE_AT,
  fmt,
  galoRanking,
  galosText,
  giantSize,
  moveOf,
  prizes,
  seatRing,
  verdictWord,
} from './view'
import { finalSpoken, questionSpoken, verdictSpoken } from './voice'

/**
 * TV do Nem a Pau!: a pergunta no alto, a roda de avatares com o número
 * gigante no meio e o taco cutucando quem está na vez. Na contestação, a cena
 * do suspense e da tacada toma o lugar da roda.
 */

type Props = HalloweenViewProps<State>

const C = VIRADA_COLORS
const WOOD = '#c98b4b'
const TITLE = { fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, lineHeight: 1.05 } as const
/** Unidade da tela: tudo cresce junto numa TV maior ou num notebook. */
const u = (n: number) => `calc(var(--u) * ${n})`
const ROOT = { '--u': 'calc(100vw / 1920)' } as CSSProperties

function isOurs(state: State): boolean {
  return Array.isArray(state.seats) && Array.isArray(state.bids) && Boolean(state.book)
}

export default function Tv(props: Props) {
  const { state } = props
  const ours = isOurs(state)
  const phase = !ours ? 'other' : state.over ? 'final' : state.phase
  useMusic(phase === 'final' ? 'festa' : phase === 'call' || phase === 'swing' ? 'contagem' : 'virada')
  useSuppressScares(phase === 'call' || phase === 'swing' || phase === 'final')
  useTvVoice(state, phase)

  if (phase === 'final') return <Final {...props} />
  if (phase === 'other' || !state.q.text) {
    return (
      <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
        <Typography sx={{ ...TITLE, fontSize: '4rem', color: C.gold }}>⚾ Aquecendo o taco…</Typography>
      </Box>
    )
  }
  return (
    <Box style={ROOT} sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: u(10) }}>
      <QuestionBar state={state} />
      {phase === 'swing' && state.result ? <Swing key={state.inputKey} {...props} result={state.result} /> : <Ring {...props} />}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Voz: a pergunta uma vez por rodada, o veredito quando o número para
// ---------------------------------------------------------------------------

function useTvVoice(state: State, phase: string) {
  const lastSpoke = useRef<number | null>(null)
  const line = phase === 'turn' ? questionSpoken(state) : phase === 'swing' ? verdictSpoken(state) : phase === 'final' ? finalSpoken(state) : ''
  const wait = phase === 'turn' ? 700 : phase === 'swing' ? RISE_TO + 300 : 1600
  // A pergunta é da rodada: a vez mudar não faz a TV repetir nem se calar.
  const moment = phase === 'turn' ? `q-${state.q?.id}` : `${phase}-${state.round}`
  useEffect(() => {
    if (!line) return
    let stop: (() => void) | null = null
    const timer = setTimeout(() => {
      lastSpoke.current = Date.now()
      stop = speakFestive(line)
    }, paceDelay(wait, lastSpoke.current, Date.now()))
    return () => {
      clearTimeout(timer)
      stop?.()
    }
  }, [moment, line, wait])
}

// ---------------------------------------------------------------------------
// A pergunta
// ---------------------------------------------------------------------------

function QuestionBar({ state }: { state: State }) {
  const cat = CATEGORIES[state.q.cat]
  return (
    <Box
      key={state.q.id}
      className="nap-rise"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: u(28),
        px: u(36),
        py: u(16),
        minHeight: u(150),
        borderRadius: u(30),
        background: `linear-gradient(180deg, ${withAlpha('#3a2350', 0.94)}, ${withAlpha(C.night, 0.94)})`,
        border: `3px solid ${WOOD}`,
        boxShadow: `0 ${10}px 30px rgba(0,0,0,0.35)`,
      }}
    >
      <Box sx={{ fontSize: u(84), lineHeight: 1 }}>{cat?.icon}</Box>
      <Typography sx={{ ...TITLE, flex: 1, fontSize: u(state.q.text.length > 78 ? 48 : 56), lineHeight: 1.14, color: C.white, textWrap: 'balance' }}>
        {state.q.text}
      </Typography>
      <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
        <Typography sx={{ ...TITLE, fontSize: u(38), color: C.gold }}>
          {state.round}/{state.totalRounds}
        </Typography>
        <Typography sx={{ fontSize: u(26), fontWeight: 700, color: C.champagne }}>{cat?.label}</Typography>
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// A roda
// ---------------------------------------------------------------------------

const RX = 815
const RY = 290
/** A roda sobe um tico: o nome fica embaixo de cada avatar. */
const LIFT = 32

function Ring({ state, players, now }: Props) {
  const seats = seatRing(state.seats.length, RX, RY)
  const last = state.bids[state.bids.length - 1] ?? null
  const calling = state.phase === 'call'
  const online = players.filter((player) => player.online).map((player) => player.id)
  const { ms, seconds } = useCountdown(state.deadline, now, GRACE_MS)
  const hurry = !calling && ms !== null && ms < 6000
  const turnSeat = state.turn === null ? null : seats[state.seats.indexOf(state.turn)]
  const next = calling ? null : upcoming(state, online.filter((id) => id !== last?.id), 1)[0] ?? null
  const avatar = state.seats.length > 11 ? 96 : state.seats.length > 7 ? 112 : 132

  const count = state.bids.length
  useEffect(() => {
    if (count > 0) playSfx('pop', { volume: 0.7 })
  }, [count, state.round])
  useEffect(() => {
    playSfx('chime', { volume: 0.5 })
  }, [state.q.id])
  useEffect(() => {
    if (hurry && seconds) playSfx('tick', { volume: 0.7 })
  }, [hurry, seconds])
  useEffect(() => {
    if (!calling) return
    playSfx('horn', { volume: 0.8 })
    playSfx('whoosh', { volume: 0.8, delay: 0.25 })
  }, [calling])

  return (
    <Box className={hurry ? 'nap-hurry' : undefined} sx={{ position: 'relative', flex: 1, minHeight: u(770) }}>
      {state.seats.map((id, index) => {
        const seat = seats[index]
        const active = id === state.turn && !calling
        const target = last?.id === id
        const offline = !online.includes(id)
        const bid = [...state.bids].reverse().find((entry) => entry.id === id)
        return (
          <Box key={id} sx={{ position: 'absolute', left: `calc(50% + var(--u) * ${seat.x})`, top: `calc(50% + var(--u) * ${seat.y - LIFT})`, width: 0, height: 0, zIndex: active ? 4 : 2 }}>
            <Box className="nap-seat" style={{ transformOrigin: `50% ${u(avatar / 2)}`, transform: active ? 'scale(1.15)' : 'none', opacity: offline ? 0.4 : calling && !target ? 0.55 : 1 }} sx={{ position: 'absolute', width: u(240), left: u(-120), top: u(-avatar / 2), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Box sx={{ position: 'relative', width: u(avatar) }}>
                {active && <Box className="nap-glow" sx={{ position: 'absolute', inset: '-7%', borderRadius: '50%', border: `6px solid ${hurry ? C.coral : C.gold}`, boxShadow: `0 0 30px ${hurry ? C.coral : C.gold}` }} />}
                <Box className={target && count > 0 ? 'nap-nervous' : undefined}>
                  <Head id={id} name={nameOf(players, id)} galos={state.book.galos[id] ?? 0} helmet={state.book.helmets.includes(id)} />
                </Box>
                {id === next && (
                  <Box sx={{ ...TITLE, position: 'absolute', left: '50%', bottom: u(-4), transform: 'translateX(-50%)', px: u(10), py: u(3), borderRadius: '99px', whiteSpace: 'nowrap', fontSize: u(22), color: '#04222c', background: C.cyan }}>a seguir</Box>
                )}
              </Box>
              <Typography noWrap sx={{ ...TITLE, mt: u(active ? 8 : 2), fontSize: u(30), lineHeight: 1.2, maxWidth: u(230), color: active ? C.gold : C.white, textShadow: '0 2px 6px rgba(0,0,0,0.8)' }}>
                {offline ? '💤 ' : ''}{nameOf(players, id)}
              </Typography>
              {bid && !active && (
                <Box key={bid.n} className="nap-pop" sx={{ ...TITLE, px: u(14), py: u(2), borderRadius: '99px', fontSize: u(28), color: target ? '#2a1402' : C.white, background: target ? C.gold : withAlpha('#5a4a90', 0.9) }}>
                  {fmt(bid.n)}
                </Box>
              )}
            </Box>
          </Box>
        )
      })}

      {turnSeat && !calling && <Poker seat={turnSeat} reach={avatar / 2} size={state.seats.length > 11 ? 24 : 32} />}

      <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', pt: u(24), zIndex: 3 }}>
        <Center state={state} players={players} seconds={seconds} ms={ms} hurry={hurry} calling={calling} />
      </Box>

      {calling && <Stamp state={state} players={players} now={now} />}
    </Box>
  )
}

/** O taco apontado para a pessoa da vez, dando cutucadas. No alto e embaixo ele vem de lado, para não tampar o número. */
function Poker({ seat, reach, size }: { seat: { x: number; y: number }; reach: number; size: number }) {
  const gap = reach * 1.15 + 16
  const sideways = Math.abs(seat.x) < 470
  const distance = Math.hypot(seat.x, seat.y) || 1
  // Para onde vai o cabo, a partir da pessoa.
  const handle = sideways ? { x: seat.x <= 0 ? -0.97 : 0.97, y: seat.y < 0 ? 0.2 : -0.2 } : { x: -seat.x / distance, y: -seat.y / distance }
  const tip = { x: seat.x + handle.x * gap, y: seat.y - LIFT + handle.y * gap }
  const angle = (Math.atan2(-handle.y, -handle.x) * 180) / Math.PI + 90
  return (
    <Box
      className="nap-poker"
      aria-hidden
      style={{ transform: `translate(calc(var(--u) * ${tip.x}), calc(var(--u) * ${tip.y})) rotate(${angle}deg)` }}
      sx={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, zIndex: 3 }}
    >
      <Box className="nap-poke" sx={{ position: 'absolute', width: u(size), left: u(-size / 2), top: 0 }}>
        <Bat />
      </Box>
    </Box>
  )
}

function Center({ state, players, seconds, ms, hurry, calling }: { state: State; players: HPlayer[]; seconds: number | null; ms: number | null; hurry: boolean; calling: boolean }) {
  const last = state.bids[state.bids.length - 1] ?? null
  const total = (state.secs + (last ? 0 : READING_SECS)) * 1000
  const text = last ? fmt(last.n) : '?'
  return (
    <>
      <Typography sx={{ fontSize: u(32), lineHeight: 1.15, fontWeight: 700, color: C.champagne }}>
        {last ? (last.clock ? `${nameOf(players, last.id)} travou. O relógio chutou:` : `${nameOf(players, last.id)} chutou`) : 'Quem abre o leilão?'}
      </Typography>
      <Box key={state.bids.length} className="nap-pop" sx={{ ...TITLE, lineHeight: 0.94, fontSize: u(giantSize(text, 212, 900)), color: C.gold, textShadow: `0 ${8}px 0 rgba(0,0,0,0.35), 0 0 60px ${withAlpha(C.gold, 0.45)}` }}>
        {text}
      </Box>
      <Typography sx={{ ...TITLE, fontSize: u(40), color: C.white }}>{state.q.unit}</Typography>
      {!calling && (
        <>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: u(18), mt: u(6), pl: u(88) }}>
            <Box sx={{ width: u(520), height: u(20), borderRadius: '99px', background: withAlpha(C.white, 0.16), overflow: 'hidden' }}>
              <Box style={{ transform: `scaleX(${Math.min(1, Math.max(0, (ms ?? 0) / total))})` }} sx={{ height: '100%', borderRadius: '99px', transformOrigin: 'left', transition: 'transform 260ms linear', background: hurry ? C.coral : C.green }} />
            </Box>
            <Typography sx={{ ...TITLE, fontSize: u(42), width: u(70), color: hurry ? C.coral : C.white }}>{seconds ?? ''}</Typography>
          </Box>
          <Typography sx={{ fontSize: u(29), lineHeight: 1.15, fontWeight: 700, color: mustDouble(state.bids) ? C.coral : withAlpha(C.white, 0.88), textAlign: 'center' }}>
            {mustDouble(state.bids)
              ? '😤 O taco perdeu a paciência: agora só dobrando!'
              : !last
                ? 'Acabou o tempo? O relógio chuta 1 por você.'
                : state.bids.length === FREE_BIDS - 1
                  ? 'Último palpite livre: depois, só dobrando.'
                  : state.mode === 'todos'
                  ? 'Exagerou? Qualquer um pode gritar NEM A PAU!'
                  : 'Sobe o número ou grita NEM A PAU!'}
          </Typography>
        </>
      )}
    </>
  )
}

function Stamp({ state, players, now }: { state: State; players: HPlayer[]; now: () => number }) {
  const [late] = useState(() => (state.deadline === null ? 0 : Math.max(0, now() - (state.deadline - CALL_MS))))
  const first = state.calls[0]
  const others = state.calls.slice(1)
  return (
    <Box style={{ '--late': Math.min(1500, late) } as CSSProperties} sx={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: u(26) }}>
      <Box className="nap-enter" sx={{ position: 'absolute', left: `calc(50% - var(--u) * 85)`, top: u(-60), width: u(170) }}>
        <Bat />
      </Box>
      <Box
        className="nap-stamp"
        sx={{ ...TITLE, position: 'relative', px: u(50), py: u(14), borderRadius: u(30), fontSize: u(200), lineHeight: 1, whiteSpace: 'nowrap', color: '#fff', background: '#e0264f', border: `${u(12)} solid #fff`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)' }}
      >
        NEM A PAU!
      </Box>
      {first && (
        <Box className="nap-rise" sx={{ position: 'relative', px: u(34), py: u(10), borderRadius: '99px', background: withAlpha(C.night, 0.92), border: `3px solid ${C.gold}` }}>
          <Typography sx={{ ...TITLE, fontSize: u(48), color: C.gold }}>
            {first.clock ? `⏰ O tempo de ${nameOf(players, first.id)} acabou: o relógio gritou!` : `📣 ${nameOf(players, first.id)} gritou${others.length ? ' primeiro' : ''}!`}
          </Typography>
          {others.length > 0 && (
            <Typography sx={{ fontSize: u(30), fontWeight: 600, textAlign: 'center' }}>
              Chegou tarde: {listNames(others.slice(0, 4).map((call) => nameOf(players, call.id)))}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// A resposta e a tacada
// ---------------------------------------------------------------------------

const SIDE = 565

function Swing({ state, players, now, result }: Props & { result: Result }) {
  const move = moveOf(result)
  const hits = HITS[move]
  const swingAt = state.swingAt ?? now()
  const reduced = useReducedMotion()
  // 0 espera · 1 sobe · 2 veredito · 3 tacada · 4.. pancadas · depois, o comentário
  const { stage, late } = useStage(swingAt, now, [RISE_FROM, RISE_TO, STRIKE_AT, ...hits.map((hit) => STRIKE_AT + hit), FACT_AT])
  const striking = stage >= 3
  const landed = stage >= 4 + hits.length
  const hitCount = Math.max(0, Math.min(hits.length, stage - 3))
  const hurt = hitCount === hits.length
  const dir = result.loser === result.caller ? 1 : -1
  // Só passa de zero para quem abriu a TV com a tacada já andando.
  const [strikeLate] = useState(() => Math.max(0, now() - swingAt - STRIKE_AT))

  useEffect(() => {
    if (stage === 1) playSfx('drumroll', { volume: 0.7 })
    if (stage === 2) {
      const song = result.exact ? playMeme('giorno') : 0
      if (song > 0) hushMusic(song)
      else playSfx(result.exact ? 'win' : result.over ? 'buzzer' : 'ding', { volume: 0.8 })
      if (result.exact) launchFireworks({ size: 'big' })
    }
    if (stage === 3) playSfx('whoosh', { volume: 0.9, delay: (late > 100 ? 0 : hits[0] - 220) / 1000 })
    if (hitCount > 0 && !landed) {
      const last = hitCount === hits.length
      if (!playMeme(move === 'capacete' ? 'cano' : 'punch', { volume: last ? 1.2 : 0.9 })) playSfx(move === 'capacete' ? 'clang' : 'boom', { volume: last ? 1 : 0.7 })
      playSfx(move === 'pinhata' ? 'pop' : 'boing', { volume: 0.7, delay: 0.12 })
      if (last && move === 'sino') playSfx('bell', { volume: 0.9, delay: 0.72 })
      if (last && move === 'homerun') {
        playSfx('rocket', { volume: 0.6, delay: 0.2 })
        launchFireworks({ size: 'big' })
      }
      if (last) playSfx('cheer', { volume: 0.6, delay: 0.5 })
    }
    // Errou por dez vezes (para mais ou para menos) e apanhou: massacre.
    const massacre = !result.saved && Math.max(result.bid, result.answer) >= 10 * Math.max(1, Math.min(result.bid, result.answer))
    if (landed && !(massacre && playMassacre())) playSfx('boing', { volume: 0.5 })
    // Um som por pedaço da cena.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])

  const person = (id: number, side: -1 | 1) => {
    const victim = id === result.loser
    const name = nameOf(players, id)
    const galosNow = state.book.galos[id] ?? 0
    // Até a pancada, a cabeça continua como estava antes.
    const galos = victim && !result.saved ? (hurt ? galosNow : galosNow - 1) : id === result.bidder && result.healed && !landed ? galosNow + 1 : galosNow
    const helmet = victim && result.saved ? !hurt : state.book.helmets.includes(id) && !(id === result.helmetTo && !landed)
    const animated = victim && striking && !reduced
    return (
      <Box sx={{ position: 'absolute', left: `calc(50% + var(--u) * ${side * SIDE})`, bottom: u(24), width: 0, height: u(290), zIndex: victim ? 6 : 4 }}>
        <Box sx={{ position: 'absolute', left: u(-105), top: 0, width: u(210) }}>
          {victim && move === 'pinhata' && striking && (
            <Box className="nap-strike nap-rope" sx={{ position: 'absolute', left: `calc(50% - ${u(5)})`, bottom: `calc(100% + ${u(95)})`, width: u(10), height: u(420), borderRadius: '9px', background: `repeating-linear-gradient(160deg, ${C.champagne} 0 10px, ${WOOD} 10px 20px)` }} />
          )}
          {victim && move === 'sino' && striking && !reduced && (
            <BellArt className="nap-strike-ease nap-bell" style={{ position: 'absolute', left: u(15), bottom: `calc(100% + ${u(130)})`, width: u(180) }} />
          )}
          {victim && move === 'homerun' && striking && (
            <Box className="nap-strike nap-twinkle" sx={{ position: 'absolute', left: u(105 + dir * 290 - 50), top: u(-560), fontSize: u(100), lineHeight: 1 }}>✨</Box>
          )}
          <Box className={animated ? `nap-strike-ease nap-victim-${move}` : undefined}>
            <Box className={!striking ? 'nap-sweat' : undefined}>
              <Head id={id} name={name} galos={galos} helmet={helmet} fresh={victim && hurt} dizzy={victim && hurt} />
            </Box>
          </Box>
          {victim && result.saved && hurt && !landed && <Helmet className="nap-helmet-fly" style={{ position: 'absolute', left: 0, top: 0, width: '100%', zIndex: 8 }} />}
          {id === result.bidder && result.healed && landed && <Box className="nap-heal" sx={{ position: 'absolute', left: 0, right: 0, top: u(-60), textAlign: 'center', ...TITLE, fontSize: u(54), color: C.green, whiteSpace: 'nowrap' }}>−1 galo</Box>}
          {victim && Array.from({ length: hitCount }, (_, hit) => <Impact key={hit} last={hit === hits.length - 1} candy={move === 'pinhata'} up={move === 'pinhata' ? 130 : 0} />)}
        </Box>
        <Box sx={{ position: 'absolute', left: u(-280), width: u(560), top: u(214), textAlign: 'center' }}>
          <Typography noWrap sx={{ ...TITLE, fontSize: u(48), lineHeight: 1.1, color: C.white, textShadow: '0 3px 8px rgba(0,0,0,0.8)' }}>{name}</Typography>
          <Typography noWrap sx={{ fontSize: u(29), fontWeight: 700, color: C.champagne }}>
            {landed && victim
              ? result.saved ? 'o capacete salvou' : `agora com ${galosText(galosNow)}`
              : landed && id === result.helmetTo ? '🪖 ganhou um capacete'
                : id === result.bidder ? `chutou ${fmt(result.bid)}` : result.clock ? 'o relógio gritou no lugar' : 'gritou nem a pau'}
          </Typography>
        </Box>
      </Box>
    )
  }

  return (
    <Box style={{ '--dir': dir, '--late': 0, '--strike': strikeLate } as CSSProperties} className={hurt && !landed ? 'nap-shake' : undefined} sx={{ position: 'relative', flex: 1, minHeight: u(770) }}>
      <Box sx={{ position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <SwingNumber result={result} unit={state.q.unit} swingAt={swingAt} now={now} done={stage >= 2} rising={stage >= 1} />
        {stage >= 2 && (
          <Box className="nap-stamp" sx={{ ...TITLE, mt: u(30), px: u(30), py: u(4), borderRadius: u(20), fontSize: u(76), color: '#fff', background: result.exact ? '#17935a' : result.over ? '#e0264f' : '#4a5be0', border: `${u(6)} solid #fff` }}>
            {verdictWord(result)}
          </Box>
        )}
      </Box>
      {result.exact && stage >= 2 && <Target className="nap-target" style={{ position: 'absolute', left: u(330), top: u(40), width: u(190) }} />}

      <Audience state={state} players={players} skip={[result.bidder, result.caller]} mood={landed ? 'calm' : hurt ? 'party' : 'tense'} />

      {person(result.bidder, -1)}
      {person(result.caller, 1)}

      {!landed && (
        <Box sx={{ position: 'absolute', left: `calc(50% - var(--u) * 51)`, bottom: u(80), width: u(102), zIndex: 5 }}>
          <Box className={striking ? `nap-strike-ease nap-bat nap-bat-${move}` : 'nap-metronome'} style={striking && reduced ? { transform: `rotate(${dir * 66}deg)` } : undefined}>
            <Bat gold={result.exact} />
          </Box>
        </Box>
      )}

      {hurt && !landed && (
        <Typography className="nap-pop" sx={{ ...TITLE, position: 'absolute', left: 0, right: 0, bottom: u(8), textAlign: 'center', fontSize: u(84), color: C.gold, textShadow: '0 6px 0 rgba(0,0,0,0.4)', zIndex: 7 }}>
          {MOVE_WORD[move]}
        </Typography>
      )}
      {landed && (
        <Box className="nap-rise" sx={{ position: 'absolute', left: `calc(50% - var(--u) * 400)`, width: u(800), bottom: u(16), zIndex: 7, p: u(24), borderRadius: u(28), textAlign: 'center', background: withAlpha(C.night, 0.94), border: `3px solid ${C.gold}` }}>
          <Typography sx={{ fontSize: u(38), fontWeight: 600, lineHeight: 1.22, color: C.white, textWrap: 'balance' }}>{result.fact}</Typography>
          <Typography sx={{ mt: u(8), fontSize: u(22), fontWeight: 600, color: withAlpha(C.white, 0.6) }}>Fonte: {result.source}</Typography>
        </Box>
      )}
      {/* Clarão que some nas bordas, para não virar um retângulo na tela. */}
      {hurt && !landed && !reduced && <Box className="nap-flash" aria-hidden sx={{ position: 'absolute', inset: 0, background: `radial-gradient(closest-side, ${C.white}, ${withAlpha(C.white, 0.55)} 45%, transparent)`, pointerEvents: 'none', zIndex: 3 }} />}
    </Box>
  )
}

/** O resto da roda assiste das laterais: roendo unha no suspense, pulando na pancada. */
function Audience({ state, players, skip, mood }: { state: State; players: HPlayer[]; skip: number[]; mood: 'tense' | 'party' | 'calm' }) {
  const crowd = state.seats.filter((id) => !skip.includes(id))
  const row = (side: 0 | 1) => (
    <Box sx={{ position: 'absolute', top: u(16), [side ? 'right' : 'left']: u(8), width: u(306), display: 'flex', flexWrap: 'wrap', gap: u(18), justifyContent: side ? 'flex-end' : 'flex-start' }}>
      {crowd.filter((_, index) => index % 2 === side).map((id, index) => (
        <Box key={id} className={`nap-crowd-${mood}`} style={{ animationDelay: `${-index * 170}ms` }} sx={{ width: u(90) }}>
          <Head id={id} name={nameOf(players, id)} galos={state.book.galos[id] ?? 0} helmet={state.book.helmets.includes(id)} />
        </Box>
      ))}
    </Box>
  )
  return <>{row(0)}{row(1)}</>
}

/** Estouro de gibi com estrelas (ou docinhos, na pinhata). */
function Impact({ last, candy, up }: { last: boolean; candy: boolean; up: number }): ReactNode {
  const count = candy ? (last ? 26 : 9) : 12
  return (
    <Box aria-hidden sx={{ position: 'absolute', left: '50%', top: u(105 - up), width: 0, height: 0, zIndex: 9 }}>
      <Burst word={last ? 'POU!' : 'PÁ!'} className="nap-burst" style={{ position: 'absolute', width: u(last ? 420 : 260), left: u(last ? -210 : -130), top: u(last ? -168 : -104) }} />
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + scatter(i, 3)
        const reach = 170 + scatter(i, 7) * 190
        const style = { '--sx': u(Math.cos(angle) * reach), '--sy': u(Math.sin(angle) * reach), animationDelay: `${200 + scatter(i, 5) * 90}ms`, position: 'absolute', left: u(-20), top: u(-24), fontSize: u(28 + scatter(i, 9) * 26), lineHeight: 1 } as CSSProperties
        return <span key={i} className={candy ? 'nap-candy' : 'nap-star'} style={style}>{candy ? ['🍬', '🍭', '🍇', '🍫'][i % 4] : '⭐'}</span>
      })}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Fim
// ---------------------------------------------------------------------------

function Final({ state, players }: Props) {
  const list = galoRanking(state)
  const champions = list.filter((row) => row.place === 1)
  const awards = prizes(state)
  const everyone = champions.length === list.length
  // Alguém ficou para trás com os mesmos galos? Então a TV conta por quê.
  const tiebreak = list.some((row) => row.place > 1 && row.galos === champions[0]?.galos)
  useEffect(() => {
    playSfx('win')
    playSfx('cheer', { delay: 0.8 })
    launchFireworks({ size: 'finale' })
  }, [])
  const dense = list.length > 7
  const names = listNames(champions.map((row) => nameOf(players, row.id)))
  return (
    <Box style={ROOT} sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: u(30) }}>
      <Box className="nap-rise" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(40), maxWidth: u(1800) }}>
        <Box className="nap-sway" sx={{ width: u(62), flexShrink: 0 }}><Bat gold /></Box>
        {champions.length <= 4 && (
          <Box sx={{ display: 'flex', gap: u(16), pt: u(30) }}>
            {champions.map((row) => <Box key={row.id} sx={{ width: u(champions.length > 2 ? 130 : 190) }}><Head id={row.id} name={nameOf(players, row.id)} galos={row.galos} helmet={state.book.helmets.includes(row.id)} /></Box>)}
          </Box>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ ...TITLE, fontSize: u(everyone ? 96 : names.length > 26 ? 66 : names.length > 12 ? 80 : 104), color: C.gold, textShadow: `0 6px 0 rgba(0,0,0,0.35), 0 0 44px ${withAlpha(C.gold, 0.6)}`, textWrap: 'balance' }}>
            {everyone ? 'Empate geral!' : `${names} ${champions.length > 1 ? 'venceram!' : 'venceu!'}`}
          </Typography>
          <Typography sx={{ fontSize: u(40), fontWeight: 600, color: C.champagne }}>
            {champions[0]?.galos === 0 ? 'Cabeça lisinha: nenhum galo na virada.' : `Só ${galosText(champions[0]?.galos ?? 0)}. O gelo vai para a bebida.`}
          </Typography>
          {tiebreak && <Typography sx={{ fontSize: u(30), fontWeight: 600, color: C.cyan }}>No desempate, valeram os gritos certeiros e as respostas cravadas.</Typography>}
        </Box>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: awards.length ? `minmax(0, 1.5fr) minmax(0, 1fr)` : '1fr', gap: u(40), width: '100%', maxWidth: u(1780), alignItems: 'center' }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: dense ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)', columnGap: u(20), rowGap: u(12) }}>
          {list.map((row, index) => (
            <Box key={row.id} className="nap-pop" style={{ animationDelay: `${300 + index * 90}ms` }} sx={{ display: 'flex', alignItems: 'center', gap: u(18), px: u(20), py: u(6), minHeight: u(68), borderRadius: u(20), background: withAlpha(row.place === 1 ? C.gold : C.white, row.place === 1 ? 0.24 : 0.08) }}>
              <Typography sx={{ ...TITLE, fontSize: u(36), width: u(62), color: C.champagne }}>{row.place}º</Typography>
              <Box sx={{ width: u(52), flexShrink: 0 }}><Head id={row.id} name={nameOf(players, row.id)} galos={Math.min(3, row.galos)} /></Box>
              <Typography noWrap sx={{ ...TITLE, flex: 1, fontSize: u(38), lineHeight: 1.25 }}>{nameOf(players, row.id)}</Typography>
              <Typography noWrap sx={{ ...TITLE, flexShrink: 0, fontSize: u(dense ? 29 : 34), color: row.galos ? '#ff9db0' : C.green }}>{row.nerve > 0 && <Box component="span" sx={{ mr: u(12), color: C.cyan }}>📣{row.nerve}</Box>}{galosText(row.galos)}</Typography>
            </Box>
          ))}
        </Box>
        {awards.length > 0 && (
          <Box sx={{ display: 'grid', gap: u(20) }}>
            {awards.map((prize, index) => (
              <Box key={prize.key} className="nap-pop" style={{ animationDelay: `${900 + index * 250}ms` }} sx={{ display: 'flex', alignItems: 'center', gap: u(24), p: u(20), borderRadius: u(24), border: `3px solid ${WOOD}`, background: withAlpha(C.night, 0.75) }}>
                <Box sx={{ fontSize: u(74), lineHeight: 1 }}>{prize.icon}</Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ ...TITLE, fontSize: u(42), color: C.gold }}>{prize.title}</Typography>
                  <Typography sx={{ fontSize: u(32), fontWeight: 600, lineHeight: 1.2 }}>{listNames(prize.ids.map((id) => nameOf(players, id)))}: {prize.detail}</Typography>
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  )
}
