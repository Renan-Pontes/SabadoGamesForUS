import { useCallback, useState, type ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { listNames, nameOf } from '../../engine/helpers'
import type { HalloweenViewProps } from '../../engine/types'
import { useCountdown, useServerNow } from '../../framework/clockHooks'
import { useWakeLock } from '../../framework/wakeLock'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, withAlpha } from '../../ui'
import Bottle from './Bottle'
import { BUCKET_ICON, ROUNDS, bucketOf, reactionFor } from './content'
import { LATE_WINDOW_MS, type State } from './engine'
import './estoura.css'
import { useSampled } from './hooks'
import { awards, finalRanking, offText, secondsText, targetWord, verdictMoment } from './view'

/**
 * Celular do Estoura no Zero: uma garrafa enorme. Ela destrava quando o
 * número some da TV; o toque é medido aqui, no relógio do servidor, na hora
 * em que o dedo encosta — a internet lenta não atrasa ninguém.
 */

type Props = HalloweenViewProps<State>

const C = VIRADA_COLORS
const TITLE = { fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, lineHeight: 1.1 } as const

export default function Phone(props: Props) {
  const { state, me } = props
  useWakeLock(me !== null && !state.over)
  const ours = Array.isArray(state.pops) && Boolean(ROUNDS[state.kind])
  if (!me || !ours) return <Page><Typography sx={{ ...TITLE, fontSize: '1.6rem' }}>🍾 Olhe a TV</Typography></Page>
  if (state.over) return <FinalPanel {...props} />
  if (!state.roster.includes(me.id)) {
    return (
      <Page>
        <Typography sx={{ ...TITLE, fontSize: '1.7rem', color: C.gold }}>Você entra na próxima partida</Typography>
        <Typography>Enquanto isso, atrapalhe a contagem de alguém.</Typography>
      </Page>
    )
  }
  if (state.phase === 'intro') return <IntroPanel {...props} />
  if (state.phase === 'count') return <CountPanel key={state.inputKey} {...props} />
  return <RevealPanel {...props} />
}

function Page({ children }: { children: ReactNode }) {
  return <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, textAlign: 'center', py: 2 }}>{children}</Box>
}

function buzz(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern)
}

function IntroPanel({ state, players, me, now }: Props) {
  const info = ROUNDS[state.kind]
  const { seconds } = useCountdown(state.deadline, now)
  const mates = (state.groups.find((ids) => ids.includes(me?.id ?? -1)) ?? []).filter((id) => id !== me?.id)
  return (
    <Page>
      <Typography sx={{ fontWeight: 800, letterSpacing: '0.12em', color: C.champagne }}>
        RODADA {state.round} DE {state.totalRounds}
      </Typography>
      <Typography sx={{ ...TITLE, fontSize: '2.1rem', color: C.gold }}>
        {info.icon} {info.title}
      </Typography>
      <Typography sx={{ fontSize: '1.2rem', fontWeight: 600, lineHeight: 1.35 }}>{info.rule}</Typography>
      {mates.length > 0 && (
        <Box sx={{ px: 2, py: 1, borderRadius: '16px', border: `2px solid ${C.pink}`, background: withAlpha(C.pink, 0.15), fontWeight: 700 }}>
          👯 Você está com {listNames(mates.map((id) => nameOf(players, id)))}
        </Box>
      )}
      <Bottle size={190} className="enz-sway" />
      <Typography sx={{ fontWeight: 700, color: C.cyan }}>{seconds ? `Começa em ${seconds}` : 'Vai começar!'}</Typography>
    </Page>
  )
}

type Stage = 'locked' | 'open' | 'late'

function CountPanel({ state, myInput, now, send }: Props) {
  const { hideAt, zeroAt } = state
  const closeAt = zeroAt + LATE_WINDOW_MS
  const stage = useSampled(
    useCallback((): Stage => {
      const t = now()
      return t < hideAt ? 'locked' : t > closeAt ? 'late' : 'open'
    }, [now, hideAt, closeAt]),
  )
  const [touched, setTouched] = useState(false)
  const popped = touched || myInput !== null

  // No encostar do dedo, não no soltar: o "click" chegaria uns 100 ms depois.
  const pop = () => {
    const at = Math.round(now())
    if (popped || at < hideAt || at > closeAt) return
    setTouched(true)
    send({ at })
    buzz([40, 30, 90])
  }

  const label = popped ? 'POC!' : stage === 'locked' ? 'Espere o número sumir' : stage === 'open' ? `Toque no ${targetWord(state.kind).toUpperCase()}!` : 'Passou da hora'
  const live = stage === 'open' && !popped
  return (
    <Box
      component="button"
      type="button"
      aria-label={label}
      onPointerDown={pop}
      onKeyDown={(event) => {
        if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) pop()
      }}
      className={live ? 'enz-press' : undefined}
      sx={{
        flex: 1,
        minHeight: 420,
        width: '100%',
        appearance: 'none',
        border: `4px solid ${live ? C.gold : withAlpha(C.white, 0.18)}`,
        borderRadius: '28px',
        background: live ? `radial-gradient(circle at 50% 42%, ${withAlpha(C.gold, 0.42)}, ${withAlpha(C.pink, 0.16)} 60%, ${C.night})` : withAlpha(C.night, 0.55),
        color: 'inherit',
        font: 'inherit',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2.5,
        px: 2,
        touchAction: 'none',
        userSelect: 'none',
        WebkitTapHighlightColor: 'transparent',
        cursor: live ? 'pointer' : 'default',
      }}
    >
      <Bottle popped={popped} size="min(42vh, 300px)" style={{ opacity: stage === 'locked' && !popped ? 0.45 : 1 }} />
      <Typography component="span" sx={{ ...TITLE, fontSize: '2.1rem', color: live || popped ? C.gold : C.white }}>{label}</Typography>
      <Typography component="span" sx={{ fontSize: '1.05rem', fontWeight: 600, color: C.champagne }}>
        {popped ? 'Faça cara de paisagem. O resultado sai na TV.' : stage === 'locked' ? '🔒 A garrafa está travada. Conte junto com a TV.' : stage === 'open' ? ROUNDS[state.kind].hint : 'Essa garrafa ficou de enfeite.'}
      </Typography>
    </Box>
  )
}

function RevealPanel({ state, me, now }: Props) {
  const t = useServerNow(now, 250)
  const pop = state.pops.find((entry) => entry.id === me?.id)
  // Sem estragar a TV: o celular só conta depois que a TV contou.
  if (!pop || t - state.revealAt < verdictMoment(state.pops.length)) {
    return (
      <Page>
        <Bottle popped size={210} />
        <Typography sx={{ ...TITLE, fontSize: '1.9rem', color: C.gold }}>Olhe a TV!</Typography>
        <Typography sx={{ fontWeight: 600 }}>As garrafas estão estourando na ordem de verdade.</Typography>
      </Page>
    )
  }
  const bucket = bucketOf(pop.off)
  return (
    <Page>
      <Typography sx={{ fontSize: '4rem', lineHeight: 1 }}>{BUCKET_ICON[bucket]}</Typography>
      <Typography className="enz-pop" sx={{ ...TITLE, fontSize: '2.6rem', color: pop.place === 1 ? C.gold : C.white }}>{offText(pop.off, targetWord(state.kind))}</Typography>
      <Typography sx={{ fontSize: '1.2rem', fontWeight: 600, color: C.champagne }}>{reactionFor(bucket, state.seed + pop.id)}</Typography>
      {state.groups.length > 0 && pop.dist !== null && (
        <Typography sx={{ fontWeight: 700, color: C.pink }}>👯 A média do grupo ficou a {secondsText(pop.dist)}</Typography>
      )}
      <Typography sx={{ ...TITLE, fontSize: '1.7rem', color: pop.pts > 0 ? C.green : pop.pts < 0 ? C.coral : withAlpha(C.white, 0.7) }}>
        {pop.pts > 0 ? `+${pop.pts} ${pop.pts === 1 ? 'ponto' : 'pontos'}` : pop.pts < 0 ? 'Molhou a festa: −1' : 'Sem pontos desta vez'}
      </Typography>
      <Typography sx={{ fontWeight: 700 }}>No total: {state.scores[String(pop.id)] ?? 0}</Typography>
    </Page>
  )
}

function FinalPanel({ state, me }: Props) {
  const list = finalRanking(state)
  const mine = list.find((entry) => entry.id === me?.id)
  const prizes = awards(state).filter((prize) => me && prize.ids.includes(me.id))
  return (
    <Page>
      <Bottle popped size={200} />
      <Typography sx={{ ...TITLE, fontSize: '2.2rem', color: C.gold }}>
        {!mine ? 'Fim da contagem!' : mine.place === 1 ? 'Você venceu! 🎆' : `Você ficou em ${mine.place}º`}
      </Typography>
      {mine && <Typography sx={{ fontSize: '1.2rem', fontWeight: 700 }}>{mine.score} {mine.score === 1 ? 'ponto' : 'pontos'}</Typography>}
      {prizes.map((prize) => (
        <Box key={prize.key} sx={{ width: '100%', p: 1.5, borderRadius: '18px', border: `2px solid ${withAlpha(C.gold, 0.6)}`, background: withAlpha(C.gold, 0.12) }}>
          <Typography sx={{ ...TITLE, fontSize: '1.3rem', color: C.gold }}>{prize.icon} {prize.title}</Typography>
          <Typography sx={{ fontWeight: 600 }}>{prize.detail}</Typography>
        </Box>
      ))}
      <Typography sx={{ color: C.champagne, fontWeight: 600 }}>Feliz ano novo!</Typography>
    </Page>
  )
}
