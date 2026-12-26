import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { GRACE_MS, nameOf } from '../../engine/helpers'
import type { HalloweenViewProps } from '../../engine/types'
import { useCountdown } from '../../framework/clockHooks'
import { useWakeLock } from '../../framework/wakeLock'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, withAlpha } from '../../ui'
import { Bat, Head } from './Art'
import { MAX_BID, earnsHelmet, isValidBid, minBid, mustDouble, upcoming, type State } from './engine'
import FixPanel from './FixPanel'
import { useStage } from './hooks'
import './pau.css'
import { fmt, galoRanking, galosText, giantSize, impactAt, prizes, quickSteps, shortNumber } from './view'

/**
 * Celular do Nem a Pau!: na sua vez, um teclado grande para subir o número; em
 * qualquer hora (se a sala deixou), o botão vermelho de contestar, sempre no
 * mesmo lugar.
 */

type Props = HalloweenViewProps<State>

const C = VIRADA_COLORS
const TITLE = { fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, lineHeight: 1.1 } as const

export default function Phone(props: Props) {
  const { state, me, isHost } = props
  useWakeLock(me !== null && !state.over)
  if (!me || !Array.isArray(state.bids) || !state.book) return <Page><Typography sx={{ ...TITLE, fontSize: '1.6rem' }}>⚾ Olhe a TV</Typography></Page>
  if (state.over) return <FinalPanel {...props} />
  if (!state.roster.includes(me.id)) {
    return (
      <Page>
        <Typography sx={{ ...TITLE, fontSize: '1.7rem', color: C.gold }}>Você entra na próxima partida</Typography>
        <Typography>Por enquanto, sua cabeça está a salvo.</Typography>
      </Page>
    )
  }
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {state.phase === 'swing' && state.result ? <SwingPanel key={state.inputKey} {...props} /> : state.phase === 'call' ? <CallPanel {...props} /> : <TurnPanel key={state.inputKey} {...props} />}
      {isHost && <FixPanel {...props} />}
    </Box>
  )
}

function Page({ children }: { children: ReactNode }) {
  return <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.75, textAlign: 'center', py: 2 }}>{children}</Box>
}

function buzz(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern)
}

/** Meus galos e o capacete, sempre à vista. */
function MyHead({ state, me }: Props) {
  if (!me) return null
  const galos = state.book.galos[me.id] ?? 0
  const helmet = state.book.helmets.includes(me.id)
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box sx={{ width: 38, mt: 1 }}><Head id={me.id} name={me.name} galos={galos} helmet={helmet} /></Box>
      <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: C.champagne }}>
        {galosText(galos)}{helmet ? ' · com capacete' : ''}
      </Typography>
    </Box>
  )
}

const keyStyle = {
  appearance: 'none', border: 'none', borderRadius: '14px', minHeight: 50, font: 'inherit', fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: '1.6rem',
  color: C.white, background: 'rgba(110, 90, 190, 0.5)', cursor: 'pointer', touchAction: 'manipulation', userSelect: 'none', WebkitTapHighlightColor: 'transparent',
} as const

function TurnPanel(props: Props) {
  const { state, players, me, myInput, now, send } = props
  const myId = me?.id ?? -1
  const mine = state.turn === myId
  const last = state.bids[state.bids.length - 1] ?? null
  const { seconds } = useCountdown(state.deadline, now, GRACE_MS)
  const [draft, setDraft] = useState(0)
  const openedAt = useRef<number | null>(null)
  const min = minBid(state.bids)
  const canCall = !!last && last.id !== myId && (mine || state.mode === 'todos')
  const sent = myInput !== null
  const valid = isValidBid(state.bids, draft)
  const onlyCall = mine && min > MAX_BID

  useEffect(() => {
    openedAt.current = Date.now()
    if (mine) buzz([60, 40, 60])
  }, [mine])

  // Quem estava digitando não pode acertar o botão sem querer quando a tela troca.
  const settled = () => openedAt.current !== null && Date.now() - openedAt.current > 450
  const call = () => {
    if (!canCall || sent || !settled()) return
    send({ call: true, at: Math.round(now()) })
    buzz([90, 40, 140])
  }
  const bid = () => {
    if (!mine || sent || !valid) return
    send({ bid: draft, at: Math.round(now()) })
    buzz(50)
  }
  const type = (digit: number) => setDraft((value) => (value * 10 + digit > MAX_BID ? value : value * 10 + digit))
  const thousands = () => setDraft((value) => (value * 1000 > MAX_BID ? value : value * 1000))
  const add = (step: number) => setDraft((value) => Math.min(MAX_BID, Math.max(value, last?.n ?? 0) + step))
  const double = () => setDraft((value) => Math.min(MAX_BID, (value > (last?.n ?? 0) ? value : last?.n ?? 0) * 2))

  const board = (
    <Box sx={{ textAlign: 'center' }}>
      <Typography sx={{ ...TITLE, fontSize: '1.12rem', lineHeight: 1.25, textWrap: 'balance' }}>{state.q.text}</Typography>
    </Box>
  )

  if (sent) {
    return (
      <Page>
        {board}
        <Box className="nap-pop" sx={{ width: 54, height: 190, display: 'grid', placeItems: 'center' }}><Box className="nap-sway" sx={{ width: 42 }}><Bat /></Box></Box>
        <Typography sx={{ ...TITLE, fontSize: '1.9rem', color: C.gold }}>{myInput?.call === true ? 'Você gritou NEM A PAU!' : `Você chutou ${fmt(Number(myInput?.bid) || 0)}`}</Typography>
        <Typography sx={{ fontWeight: 600 }}>Agora olhe a TV.</Typography>
      </Page>
    )
  }

  const redButton = (
    <Box
      component="button"
      type="button"
      onClick={call}
      disabled={!canCall}
      className={canCall ? 'nap-press' : undefined}
      sx={{ ...keyStyle, width: '100%', minHeight: mine ? 62 : 150, fontSize: mine ? '1.7rem' : '2.5rem', border: '4px solid #fff', borderRadius: mine ? '18px' : '30px', background: '#e0264f', boxShadow: '0 6px 0 #8c1231', opacity: canCall ? 1 : 0.35 }}
    >
      NEM A PAU!
    </Box>
  )

  if (!mine) {
    const place = upcoming(state, state.queue, state.queue.length).indexOf(myId)
    return (
      <Page>
        {board}
        <Box>
          <Typography sx={{ fontWeight: 700, color: C.champagne }}>{last ? `${last.id === myId ? 'Você' : nameOf(players, last.id)} chutou` : 'Ninguém chutou ainda'}</Typography>
          {last && (
            <Box key={last.n} className="nap-pop" sx={{ ...TITLE, fontSize: giantSize(fmt(last.n), 76, 300), color: C.gold }}>
              {fmt(last.n)}
            </Box>
          )}
          {last && <Typography sx={{ fontWeight: 700 }}>{state.q.unit}</Typography>}
        </Box>
        {canCall ? (
          <>
            {redButton}
            <Typography sx={{ fontSize: '0.95rem', fontWeight: 600, color: C.champagne }}>Se o número couber na resposta, a paulada é sua.</Typography>
          </>
        ) : last?.id === myId ? (
          <Typography sx={{ ...TITLE, fontSize: '1.4rem', color: C.cyan }}>Faça cara de quem tem certeza.</Typography>
        ) : (
          <Typography sx={{ fontWeight: 600 }}>{state.mode === 'vez' ? 'Só quem está na vez pode contestar.' : 'O botão de contestar aparece no primeiro chute.'}</Typography>
        )}
        <Typography sx={{ fontWeight: 700, color: C.cyan }}>
          Vez de {nameOf(players, state.turn)}{seconds !== null ? ` · ${seconds}` : ''}{place === 0 ? ' · você é o próximo!' : ''}
        </Typography>
        <MyHead {...props} />
      </Page>
    )
  }

  const steps = quickSteps(last?.n ?? 0)
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, py: 0.5 }}>
      {board}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Typography sx={{ ...TITLE, fontSize: '1.15rem', color: C.gold }}>
          {last ? `Passe de ${fmt(min - 1)}` : 'Você abre!'}
        </Typography>
        <Typography sx={{ ...TITLE, fontSize: '1.5rem', color: seconds !== null && seconds <= 6 ? C.coral : C.white }}>⏱ {seconds ?? ''}</Typography>
      </Box>
      {!onlyCall && (
        <>
          <Box sx={{ position: 'relative', borderRadius: '18px', border: `3px solid ${valid ? C.green : withAlpha(C.white, 0.3)}`, background: withAlpha(C.night, 0.7), minHeight: 74, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Typography component="div" sx={{ ...TITLE, fontSize: giantSize(fmt(draft), 42, 240), color: draft ? C.white : withAlpha(C.white, 0.35) }}>{draft ? fmt(draft) : '0'}</Typography>
            {draft > 0 && <Box component="button" type="button" aria-label="limpar" onClick={() => setDraft(0)} sx={{ ...keyStyle, position: 'absolute', top: 0, right: 0, minHeight: 0, width: 44, height: 44, fontSize: '1.1rem', color: C.champagne, background: 'transparent' }}>✕</Box>}
            <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, color: draft && !valid ? C.coral : earnsHelmet(state, draft) ? C.green : C.champagne }}>
              {draft && !valid
                ? mustDouble(state.bids) ? `Agora só dobrando: no mínimo ${fmt(min)}` : `Precisa ser maior que ${fmt(min - 1)}`
                : earnsHelmet(state, draft) ? '🪖 Dobrou! Se sobreviver, ganha capacete' : state.q.unit}
            </Typography>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0.75 }}>
            {steps.map((step) => (
              <Box key={step} component="button" type="button" className="nap-press" onClick={() => add(step)} sx={{ ...keyStyle, minHeight: 44, fontSize: '1.05rem', color: C.night, background: C.cyan }}>+{shortNumber(step)}</Box>
            ))}
            <Box component="button" type="button" className="nap-press" onClick={double} disabled={!last && !draft} sx={{ ...keyStyle, minHeight: 44, fontSize: '1.05rem', color: C.night, background: C.gold, opacity: !last && !draft ? 0.4 : 1 }}>dobro</Box>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0.75 }}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
              <Box key={digit} component="button" type="button" className="nap-press" onClick={() => type(digit)} sx={keyStyle}>{digit}</Box>
            ))}
            <Box component="button" type="button" className="nap-press" onClick={() => type(0)} sx={keyStyle}>0</Box>
            <Box component="button" type="button" aria-label="vezes mil" className="nap-press" onClick={thousands} sx={{ ...keyStyle, opacity: draft ? 1 : 0.4 }}>000</Box>
            <Box component="button" type="button" aria-label="apagar" className="nap-press" onClick={() => setDraft((value) => Math.floor(value / 10))} sx={{ ...keyStyle, background: withAlpha(C.white, 0.12) }}>⌫</Box>
          </Box>
          <Box component="button" type="button" className="nap-press" onClick={bid} disabled={!valid} sx={{ ...keyStyle, minHeight: 58, borderRadius: '18px', fontSize: '1.5rem', color: '#06301c', background: C.green, opacity: valid ? 1 : 0.4 }}>
            {valid ? `CHUTAR ${fmt(draft)}` : 'CHUTAR'}
          </Box>
        </>
      )}
      {onlyCall && <Typography sx={{ ...TITLE, fontSize: '1.6rem', textAlign: 'center', py: 4 }}>Não dá para subir mais. Só resta gritar!</Typography>}
      {last ? redButton : <Typography sx={{ textAlign: 'center', fontSize: '0.92rem', fontWeight: 600, color: C.champagne }}>Quem abre não contesta. Se o tempo acabar, o relógio chuta 1.</Typography>}
    </Box>
  )
}

function CallPanel({ state, players, me }: Props) {
  const first = state.calls[0]
  const last = state.bids[state.bids.length - 1]
  const involved = me && (first?.id === me.id || last?.id === me.id)
  return (
    <Page>
      <Box className="nap-stamp" sx={{ ...TITLE, px: 2.5, py: 1, borderRadius: '18px', fontSize: '2.7rem', color: '#fff', background: '#e0264f', border: '5px solid #fff' }}>NEM A PAU!</Box>
      <Typography sx={{ ...TITLE, fontSize: '1.4rem', color: C.gold }}>
        {first?.clock ? `O tempo de ${nameOf(players, first.id)} acabou` : `${first?.id === me?.id ? 'Você' : nameOf(players, first?.id)} gritou primeiro`}
      </Typography>
      <Typography sx={{ fontWeight: 600 }}>{involved ? 'Segure a cabeça e olhe a TV!' : 'Olhe a TV: alguém vai levar.'}</Typography>
    </Page>
  )
}

function SwingPanel(props: Props) {
  const { state, players, me, now } = props
  const result = state.result
  const impact = result ? impactAt(result) : 0
  // O celular só conta (e vibra) quando o taco acerta na TV.
  const { stage, late } = useStage(state.swingAt ?? 0, now, [impact])
  const hit = result?.loser === me?.id
  useEffect(() => {
    if (stage === 1 && hit && late < 1500) buzz([350, 80, 120, 60, 80])
  }, [stage, hit, late])
  if (!result || !me) return null
  if (stage === 0) {
    const involved = result.bidder === me.id || result.caller === me.id
    return (
      <Page>
        <Box className="nap-sway" sx={{ width: 56, pb: 1 }}><Bat /></Box>
        <Typography sx={{ ...TITLE, fontSize: '2rem', color: C.gold }}>{involved ? 'É você ou o outro!' : 'Olhe a TV!'}</Typography>
        <Typography sx={{ fontWeight: 600 }}>O número da resposta está subindo.</Typography>
      </Page>
    )
  }
  return (
    <Page>
      <Box sx={{ width: 150, mt: 5 }}><Head id={me.id} name={me.name} galos={state.book.galos[me.id] ?? 0} helmet={state.book.helmets.includes(me.id)} fresh={hit} dizzy={hit} /></Box>
      <Typography className="nap-pop" sx={{ ...TITLE, fontSize: '2rem', color: hit ? '#ff9db0' : C.gold }}>
        {hit ? (result.saved ? 'CLANG! O capacete salvou' : 'PÁ! Você levou') : result.bidder === me.id && result.exact ? 'Na mosca! 🎯' : `${nameOf(players, result.loser)} levou`}
      </Typography>
      {result.bidder === me.id && result.healed && <Typography sx={{ fontWeight: 700, color: C.green }}>Cravou e perdeu um galo.</Typography>}
      {result.helmetTo === me.id && <Typography sx={{ fontWeight: 700, color: C.green }}>🪖 Dobrou e ganhou um capacete.</Typography>}
      <Typography sx={{ fontSize: '1.15rem', fontWeight: 600 }}>Resposta: <b>{fmt(result.answer)}</b> {state.q.unit}</Typography>
      <Typography sx={{ fontWeight: 600, color: C.champagne }}>
        Você está com {galosText(state.book.galos[me.id] ?? 0)}.{hit && state.round < state.totalRounds ? ' E abre a próxima.' : ''}
      </Typography>
    </Page>
  )
}

function FinalPanel({ state, me }: Props) {
  const list = galoRanking(state)
  const mine = list.find((row) => row.id === me?.id)
  const awards = prizes(state).filter((prize) => me && prize.ids.includes(me.id))
  return (
    <Page>
      {me && mine && <Box sx={{ width: 150, mt: 4 }}><Head id={me.id} name={me.name} galos={mine.galos} helmet={state.book.helmets.includes(me.id)} /></Box>}
      <Typography sx={{ ...TITLE, fontSize: '2.1rem', color: C.gold }}>{!mine ? 'Fim de jogo!' : mine.place === 1 ? 'Você venceu! 🎆' : `Você ficou em ${mine.place}º`}</Typography>
      {mine && <Typography sx={{ fontSize: '1.2rem', fontWeight: 700 }}>{mine.galos === 0 ? 'Cabeça lisinha, nenhum galo.' : `Terminou com ${galosText(mine.galos)}.`}</Typography>}
      {awards.map((prize) => (
        <Box key={prize.key} sx={{ width: '100%', p: 1.5, borderRadius: '18px', border: `2px solid ${withAlpha(C.gold, 0.6)}`, background: withAlpha(C.gold, 0.12) }}>
          <Typography sx={{ ...TITLE, fontSize: '1.3rem', color: C.gold }}>{prize.icon} {prize.title}</Typography>
          <Typography sx={{ fontWeight: 600 }}>{prize.detail}</Typography>
        </Box>
      ))}
      <Typography sx={{ color: C.champagne, fontWeight: 600 }}>Feliz ano novo e gelo na testa!</Typography>
    </Page>
  )
}
