import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { paceDelay } from '../../../lib/spokenLines'
import { launchFireworks } from '../../../virada/fireworks'
import { playSfx, speakFestive, useMusic, type SfxName } from '../../audio'
import { listNames, nameOf } from '../../engine/helpers'
import type { HPlayer, HalloweenViewProps } from '../../engine/types'
import { useCountdown, useServerNow } from '../../framework/clockHooks'
import { useSuppressScares } from '../../scare'
import { FESTIVE_ROUND_FONT, PlayerBadge, VIRADA_COLORS, scatter, withAlpha } from '../../ui'
import Bottle from './Bottle'
import { BUCKET_ICON, ROUNDS, bucketOf, reactionFor } from './content'
import { hiddenIndex, type Pop, type State } from './engine'
import './estoura.css'
import { useSampled } from './hooks'
import {
  activeAt,
  audibleBeat,
  awards,
  faceAt,
  finalRanking,
  hecklesOf,
  liesOf,
  offText,
  popMoment,
  popOrder,
  secondsText,
  targetWord,
  trackPosition,
  trackRange,
  verdictMoment,
  winnersOf,
} from './view'
import { finalSpoken, introSpoken, resultSpoken } from './voice'

/**
 * TV do Estoura no Zero: a regra da rodada, a contagem gigante que some no
 * meio e a linha do tempo com cada garrafa estourando na ordem de verdade.
 * Depois que o número some, nem som nem movimento marcam o tempo.
 */

type Props = HalloweenViewProps<State>

const C = VIRADA_COLORS
const TITLE = { fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, lineHeight: 1.05 } as const

function isOurs(state: State): boolean {
  return Array.isArray(state.plan) && Array.isArray(state.pops) && Boolean(ROUNDS[state.kind])
}

export default function Tv(props: Props) {
  const { state } = props
  const ours = isOurs(state)
  const phase = ours ? (state.over ? 'final' : state.phase) : 'other'
  // Música tem compasso, e compasso é relógio: na contagem, silêncio.
  useMusic(phase === 'final' ? 'festa' : phase === 'count' ? null : 'virada')
  useSuppressScares(phase === 'count' || phase === 'reveal')
  useTvVoice(state, phase)
  if (phase === 'final') return <FinalBoard {...props} />
  if (phase === 'intro') return <Intro {...props} />
  if (phase === 'count') return <Count key={state.inputKey} {...props} />
  if (phase === 'reveal') return <Reveal key={state.inputKey} {...props} />
  return (
    <Center>
      <Typography sx={{ ...TITLE, fontSize: '4rem', color: C.gold }}>🍾 Gelando a champanhe…</Typography>
    </Center>
  )
}

function Center({ children }: { children: ReactNode }) {
  return <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, position: 'relative' }}>{children}</Box>
}

// ---------------------------------------------------------------------------
// Voz: uma fala fixa por momento, nunca durante a contagem
// ---------------------------------------------------------------------------

function useTvVoice(state: State, phase: string) {
  const lastSpoke = useRef<number | null>(null)
  const line = phase === 'intro' ? introSpoken(state.kind) : phase === 'reveal' ? resultSpoken(state) : phase === 'final' ? finalSpoken(state) : ''
  const wait = phase === 'intro' ? 900 : phase === 'reveal' ? verdictMoment(state.pops.length) + 700 : 1800
  const moment = `${phase}-${state.round}`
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

function Bubbles({ count = 16 }: { count?: number }) {
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {Array.from({ length: count }, (_, i) => {
        const size = 8 + scatter(i, 2) * 20
        return (
          <span
            key={i}
            className="enz-bubble"
            style={{ left: `${scatter(i, 1) * 100}%`, width: size, height: size, animationDuration: `${7.3 + scatter(i, 3) * 9}s`, animationDelay: `${-scatter(i, 4) * 14}s` }}
          />
        )
      })}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// A regra da rodada
// ---------------------------------------------------------------------------

function Intro({ state, players, now }: Props) {
  const info = ROUNDS[state.kind]
  const { seconds } = useCountdown(state.deadline, now)
  useEffect(() => {
    playSfx(state.kind === 'virada' ? 'horn' : 'chime', { volume: 0.7 })
    playSfx('boing', { volume: 0.5, delay: 0.5 })
  }, [state.kind, state.round])
  return (
    <Center>
      <Bubbles />
      <Typography sx={{ fontWeight: 800, fontSize: '2rem', letterSpacing: '0.16em', color: C.champagne }}>
        RODADA {state.round} DE {state.totalRounds}
      </Typography>
      <Box className="enz-pop" sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <Bottle size={230} className="enz-sway" />
        <Box>
          <Typography sx={{ ...TITLE, fontSize: 'clamp(4rem, 6.4vw, 7.4rem)', color: C.gold, textShadow: `0 6px 0 rgba(0,0,0,0.35), 0 0 40px ${withAlpha(C.gold, 0.5)}` }}>
            {info.icon} {info.title}
          </Typography>
          <Typography sx={{ fontSize: 'clamp(2rem, 2.7vw, 3.1rem)', fontWeight: 600, lineHeight: 1.25, color: C.white, maxWidth: 1180, mt: 1.5 }}>{info.rule}</Typography>
        </Box>
      </Box>
      <Ruler kind={state.kind} />
      {state.groups.length > 0 && <Groups groups={state.groups} players={players} />}
      <Typography sx={{ fontSize: '2rem', fontWeight: 700, color: C.cyan }}>
        {seconds ? `Garrafa na mão! Começa em ${seconds}` : 'Garrafa na mão!'}
      </Typography>
    </Center>
  )
}

/** A régua da contagem: cada número com a largura do tempo que dura; os que somem viram "?". */
function Ruler({ kind }: { kind: State['kind'] }) {
  const { numbers, beats } = ROUNDS[kind]
  const cut = hiddenIndex(kind)
  const width = (index: number) => (index >= numbers.length - 1 ? 1000 : beats[index % beats.length])
  return (
    <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'stretch' }}>
      {numbers.map((value, index) => {
        const target = index === numbers.length - 1
        const hidden = index >= cut && !target
        return (
          <Box
            key={value}
            className="enz-pop"
            style={{ animationDelay: `${index * 60}ms`, width: 30 + width(index) * 0.075 }}
            sx={{
              height: 84,
              borderRadius: '16px',
              display: 'grid',
              placeItems: 'center',
              ...TITLE,
              fontSize: '2.6rem',
              color: target ? '#2a1e02' : hidden ? withAlpha(C.white, 0.55) : C.night,
              background: target ? `linear-gradient(180deg, ${C.gold}, ${C.coral})` : hidden ? 'transparent' : C.champagne,
              border: hidden ? `3px dashed ${withAlpha(C.white, 0.45)}` : '3px solid transparent',
              boxShadow: target ? `0 0 26px ${withAlpha(C.gold, 0.7)}` : 'none',
            }}
          >
            {target ? '🍾' : hidden ? '?' : value}
          </Box>
        )
      })}
    </Box>
  )
}

function Groups({ groups, players }: { groups: State['groups']; players: HPlayer[] }) {
  const colors = [C.pink, C.cyan, C.green, C.violet, C.coral, C.gold, C.champagne]
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'center', maxWidth: 1700 }}>
      {groups.map((ids, index) => (
        <Box key={ids.join('-')} sx={{ px: 2.5, py: 1, borderRadius: '999px', border: `3px solid ${colors[index % colors.length]}`, background: withAlpha(colors[index % colors.length], 0.16), fontSize: '1.9rem', fontWeight: 700 }}>
          {listNames(ids.map((id) => nameOf(players, id)))}
        </Box>
      ))}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// A contagem
// ---------------------------------------------------------------------------

const HECKLE_SFX: readonly SfxName[] = ['giggle', 'horn', 'boing', 'cheer', 'whoosh', 'pop']

function Count({ state, now }: Props) {
  const { kind, startAt, hideAt, zeroAt, seed } = state
  const clock = useMemo(() => ({ kind, startAt, hideAt, zeroAt, seed }), [kind, startAt, hideAt, zeroAt, seed])
  const lies = useMemo(() => liesOf(clock), [clock])
  const heckles = useMemo(() => hecklesOf(clock), [clock])

  const faceKey = useSampled(
    useCallback(() => {
      const face = faceAt(clock, now())
      return face.kind === 'shown' ? face.index : face.kind
    }, [clock, now]),
  )
  const beat = useSampled(useCallback(() => audibleBeat(clock, now()), [clock, now]))
  const lie = useSampled(useCallback(() => activeAt(lies, now())[0] ?? null, [lies, now]))
  const heckleKey = useSampled(useCallback(() => activeAt(heckles, now()).join(','), [heckles, now]))

  const hiddenFrom = hiddenIndex(kind)
  useEffect(() => {
    if (beat === null) return
    if (beat >= hiddenFrom) playSfx('boom', { volume: 0.7 })
    else playSfx(kind === 'pagode' || kind === 'bumbo' ? 'pop' : 'tick', { volume: 1 })
  }, [beat, hiddenFrom, kind])
  useEffect(() => {
    if (faceKey === 'hidden') playSfx('whoosh', { volume: 0.6 })
  }, [faceKey])
  useEffect(() => {
    if (lie !== null) playSfx('tick', { volume: 0.7 })
  }, [lie])
  const lastHeckle = heckleKey ? Number(heckleKey.split(',').at(-1)) : null
  useEffect(() => {
    if (lastHeckle !== null) playSfx(HECKLE_SFX[lastHeckle % HECKLE_SFX.length], { volume: 0.5 })
  }, [lastHeckle])

  const info = ROUNDS[kind]
  const hidden = faceKey === 'hidden'
  return (
    <Center>
      <Bubbles count={20} />
      <Typography sx={{ ...TITLE, fontSize: '2.6rem', color: C.champagne, position: 'absolute', top: 12 }}>
        {info.icon} {info.title}
      </Typography>
      {typeof faceKey === 'number' && (
        <Box key={faceKey} className="enz-number" sx={{ ...TITLE, fontSize: 'min(64vh, 40vw)', lineHeight: 0.95, color: C.gold, textShadow: `0 14px 0 rgba(0,0,0,0.35), 0 0 90px ${withAlpha(C.gold, 0.55)}` }}>
          {info.numbers[faceKey]}
        </Box>
      )}
      {faceKey === 'ready' && (
        <>
          <Bottle size="38vh" className="enz-sway" />
          <Typography className="enz-pop" sx={{ ...TITLE, fontSize: 'clamp(4rem, 7vw, 8rem)', color: C.gold }}>Preparem as garrafas!</Typography>
        </>
      )}
      {hidden && (
        <>
          <Box className="enz-hidden" sx={{ display: 'flex', alignItems: 'center', gap: '5vw', opacity: lie === null ? 1 : 0.4 }}>
            <Typography sx={{ ...TITLE, fontSize: 'min(46vh, 30vw)', color: C.pink, textShadow: `0 12px 0 rgba(0,0,0,0.35), 0 0 80px ${withAlpha(C.pink, 0.6)}` }}>?</Typography>
            <Bottle size="44vh" />
          </Box>
          <Typography sx={{ ...TITLE, fontSize: 'clamp(2.4rem, 3.6vw, 4.2rem)', color: C.white, textAlign: 'center', zIndex: 4 }}>{info.hint}</Typography>
        </>
      )}
      {lie !== null && lies[lie] && (
        <Box key={lie} className="enz-lie" sx={{ ...TITLE, left: `${lies[lie].x * 100}%`, top: `${lies[lie].y * 100}%`, fontSize: 'min(40vh, 26vw)', color: C.cyan, textShadow: '0 10px 0 rgba(0,0,0,0.4)', zIndex: 3 }}>
          {lies[lie].value}
        </Box>
      )}
      {hidden && kind === 'tumulto' && <Box aria-hidden className="enz-dog" sx={{ fontSize: '11rem', lineHeight: 1, zIndex: 3 }}>🐕</Box>}
      {(heckleKey ? heckleKey.split(',').map(Number) : []).map((index) => (
        <Box
          key={index}
          className="enz-heckle"
          sx={{ [heckles[index].right ? 'right' : 'left']: `${heckles[index].x * 100}%`, top: `${heckles[index].y * 100}%`, zIndex: 5, px: 3, py: 1.5, borderRadius: '28px 28px 28px 6px', background: C.white, color: C.night, fontSize: '2.3rem', fontWeight: 700, boxShadow: '0 10px 30px rgba(0,0,0,0.45)', whiteSpace: 'nowrap' }}
        >
          {heckles[index].text}
        </Box>
      ))}
    </Center>
  )
}

// ---------------------------------------------------------------------------
// A revelação
// ---------------------------------------------------------------------------

function Reveal({ state, players, now }: Props) {
  const t = useServerNow(now, 100)
  const elapsed = t - state.revealAt
  const rows = useMemo(() => popOrder(state.pops), [state.pops])
  const range = trackRange(state.pops)
  const verdictAt = verdictMoment(rows.length)
  const wetKey = rows.filter((pop) => bucketOf(pop.off) === 'molhou').length

  useEffect(() => {
    const already = now() - state.revealAt
    const timers: ReturnType<typeof setTimeout>[] = []
    const at = (ms: number, run: () => void) => {
      if (ms >= already - 200) timers.push(setTimeout(run, Math.max(0, ms - already)))
    }
    at(0, () => playSfx('drumroll', { volume: 0.5 }))
    rows.forEach((pop, index) => {
      at(popMoment(index, rows.length), () => {
        const bucket = bucketOf(pop.off)
        if (bucket === 'guardou') return void playSfx('boing', { volume: 0.4 })
        playSfx('cork', { volume: 0.9 })
        if (bucket === 'molhou') playSfx('fail', { volume: 0.4, delay: 0.15 })
        if (bucket === 'mosca') launchFireworks({ size: 'small', x: 0.5, y: 0.35 })
      })
    })
    const won = winnersOf(state).length > 0
    at(verdictAt, () => {
      playSfx(won ? 'cheer' : 'fail', { volume: 0.8 })
      if (won) launchFireworks({ size: 'big' })
    })
    return () => timers.forEach(clearTimeout)
    // Uma vez por rodada: a revelação não muda depois de aberta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.revealAt])

  const word = targetWord(state.kind)
  const rowHeight = rows.length > 11 ? 47 : rows.length > 8 ? 58 : 72
  const shown = rows.filter((_, index) => elapsed >= popMoment(index, rows.length)).length
  const wetNow = rows.slice(0, shown).filter((pop) => bucketOf(pop.off) === 'molhou').length
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5, position: 'relative', justifyContent: 'center' }}>
      <Bubbles count={10} />
      <Typography sx={{ ...TITLE, fontSize: '3rem', textAlign: 'center', color: C.gold }}>
        {ROUNDS[state.kind].icon} Quem estourou no {word}?
      </Typography>
      <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {/* A linha do zero atravessa todas as linhas, na mesma coluna da trilha. */}
        <Box aria-hidden sx={{ position: 'absolute', inset: '-6px 0', display: 'grid', gridTemplateColumns: COLUMNS, columnGap: COLUMN_GAP, pointerEvents: 'none' }}>
          <Box sx={{ gridColumn: 2, position: 'relative' }}>
            <Box sx={{ position: 'absolute', left: 'calc(50% - 3px)', top: 0, bottom: 0, width: 6, borderRadius: 3, background: C.gold, boxShadow: `0 0 22px ${C.gold}` }} />
          </Box>
        </Box>
        {rows.map((pop, index) => (
          <Row key={pop.id} pop={pop} name={nameOf(players, pop.id)} popped={index < shown} verdict={elapsed >= verdictAt} height={rowHeight} range={range} word={word} seed={state.seed + index * 7} group={state.groups.findIndex((ids) => ids.includes(pop.id))} />
        ))}
      </Box>
      <Verdict state={state} players={players} open={elapsed >= verdictAt} />
      {wetKey > 0 && wetNow > 0 && elapsed < verdictAt && <Splash key={wetNow} />}
    </Box>
  )
}

const COLUMNS = '290px minmax(0, 1fr) 250px 430px 90px'
const COLUMN_GAP = '18px'
const GROUP_COLORS = [C.pink, C.cyan, C.green, C.violet, C.coral, C.gold, C.champagne]

function Row({ pop, name, popped, verdict, height, range, word, seed, group }: { pop: Pop; name: string; popped: boolean; verdict: boolean; height: number; range: number; word: string; seed: number; group: number }) {
  const bucket = bucketOf(pop.off)
  const color = bucket === 'molhou' ? C.coral : bucket === 'mosca' ? C.gold : pop.off !== null && pop.off < 0 ? C.pink : C.cyan
  const x = pop.off === null ? null : trackPosition(pop.off, range)
  const won = verdict && pop.place === 1
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: COLUMNS,
        columnGap: COLUMN_GAP,
        alignItems: 'center',
        height,
        px: 0,
        borderRadius: '14px',
        background: won ? withAlpha(C.gold, 0.24) : withAlpha(C.white, 0.05),
        outline: won ? `3px solid ${C.gold}` : 'none',
        opacity: verdict && pop.pts <= 0 ? 0.72 : 1,
        transition: 'opacity 400ms ease',
      }}
    >
      <Typography noWrap sx={{ ...TITLE, fontSize: '2rem', pl: 2, color: group >= 0 ? GROUP_COLORS[group % GROUP_COLORS.length] : C.white }}>{name}</Typography>
      <Box sx={{ position: 'relative', height: '100%' }}>
        <Box sx={{ position: 'absolute', left: 0, right: 0, top: 'calc(50% - 1px)', height: 2, background: withAlpha(C.white, 0.16) }} />
        {popped && x !== null && (
          <>
            <Box
              className="enz-trail"
              sx={{ position: 'absolute', top: 'calc(50% - 5px)', height: 10, borderRadius: 5, background: color, left: `${Math.min(x, 0.5) * 100}%`, width: `${Math.abs(x - 0.5) * 100}%`, transformOrigin: x < 0.5 ? 'right center' : 'left center' }}
            />
            <Box className="enz-pop" sx={{ position: 'absolute', left: `calc(${x * 100}% - ${height * 0.42}px)`, top: '50%', width: height * 0.84, height: height * 0.84, mt: `${-height * 0.42}px`, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: height * 0.48, background: C.night, border: `4px solid ${color}`, boxShadow: `0 0 18px ${withAlpha(color, 0.7)}` }}>
              🍾
            </Box>
          </>
        )}
      </Box>
      {popped ? (
        <Typography className="enz-pop" noWrap sx={{ ...TITLE, fontSize: '1.95rem', color: pop.off === null ? withAlpha(C.white, 0.6) : color, textAlign: 'right' }}>{offText(pop.off, word)}</Typography>
      ) : (
        <span />
      )}
      {popped ? (
        <Typography className="enz-pop" noWrap sx={{ fontSize: '1.75rem', fontWeight: 600, color: C.champagne }}>
          {BUCKET_ICON[bucket]} {reactionFor(bucket, seed)}
        </Typography>
      ) : (
        <span />
      )}
      {verdict && pop.pts !== 0 ? (
        <Typography className="enz-pop" sx={{ ...TITLE, fontSize: '2.2rem', color: pop.pts > 0 ? C.green : C.coral, textAlign: 'right', pr: 2 }}>{pop.pts > 0 ? `+${pop.pts}` : `−${-pop.pts}`}</Typography>
      ) : (
        <span />
      )}
    </Box>
  )
}

function Verdict({ state, players, open }: { state: State; players: HPlayer[]; open: boolean }) {
  const winners = winnersOf(state)
  const dist = winners[0]?.dist ?? null
  const wet = state.pops.filter((pop) => bucketOf(pop.off) === 'molhou')
  return (
    <Box sx={{ minHeight: 150, display: 'grid', placeItems: 'center' }}>
      {open && (
        <Box className="enz-verdict" sx={{ textAlign: 'center' }}>
          <Typography sx={{ ...TITLE, fontSize: 'clamp(3rem, 4.6vw, 5.2rem)', color: C.gold, textShadow: `0 5px 0 rgba(0,0,0,0.35), 0 0 30px ${withAlpha(C.gold, 0.5)}` }}>
            {dist === null ? '🏜️ Ninguém pontuou!' : `🏆 ${listNames(winners.map((pop) => nameOf(players, pop.id)))}: ${secondsText(dist)}!`}
          </Typography>
          <Typography sx={{ fontSize: '2rem', fontWeight: 600, color: C.white }}>
            {wet.length
              ? `💦 ${listNames(wet.map((pop) => nameOf(players, pop.id)))} ${wet.length === 1 ? 'molhou' : 'molharam'} a festa inteira (−1)`
              : state.kind === 'virada' && dist !== null
                ? 'Rodada da virada: pontos em dobro!'
                : state.groups.length && dist !== null
                  ? 'Valeu a média do grupo. Um conserta o outro!'
                  : 'Festa seca. Por enquanto.'}
          </Typography>
        </Box>
      )}
    </Box>
  )
}

/** Alguém estourou cedo demais: chuva de champanhe na TV inteira. */
function Splash() {
  return (
    <Box aria-hidden sx={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 20 }}>
      {Array.from({ length: 46 }, (_, i) => (
        <span key={i} className="enz-drop" style={{ left: `${scatter(i, 11) * 100}%`, width: 10 + scatter(i, 12) * 16, height: 26 + scatter(i, 13) * 40, animationDelay: `${Math.round(scatter(i, 14) * 420)}ms` }} />
      ))}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Fim
// ---------------------------------------------------------------------------

function FinalBoard({ state, players }: Props) {
  const list = finalRanking(state)
  const champions = list.filter((entry) => entry.place === 1)
  const prizes = awards(state)
  useEffect(() => {
    playSfx('win')
    playSfx('cheer', { delay: 0.8 })
    launchFireworks({ size: 'finale' })
  }, [])
  const dense = list.length > 8
  return (
    <Center>
      <Bubbles count={22} />
      <Box className="enz-verdict" sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <Bottle popped size={210} />
        <Box>
          <Typography sx={{ ...TITLE, fontSize: 'clamp(3.6rem, 6vw, 7rem)', color: C.gold, textShadow: `0 6px 0 rgba(0,0,0,0.35), 0 0 44px ${withAlpha(C.gold, 0.6)}` }}>
            {listNames(champions.map((entry) => nameOf(players, entry.id)))} {champions.length > 1 ? 'empataram!' : 'venceu!'}
          </Typography>
          <Typography sx={{ fontSize: '2.2rem', fontWeight: 600, color: C.champagne }}>O relógio da praia agora é {champions.length > 1 ? 'deles' : 'seu'}. Feliz ano novo!</Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: prizes.length ? '1.15fr 1fr' : '1fr', gap: 4, width: '100%', maxWidth: 1760, alignItems: 'start' }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: dense ? '1fr 1fr' : '1fr', gap: 1 }}>
          {list.map((entry, index) => (
            <Box key={entry.id} className="enz-pop" style={{ animationDelay: `${300 + index * 90}ms` }} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1.5, py: 0.5, borderRadius: '18px', background: withAlpha(entry.place === 1 ? C.gold : C.white, entry.place === 1 ? 0.22 : 0.07) }}>
              <Typography sx={{ ...TITLE, fontSize: '2rem', width: 60, color: C.champagne }}>{entry.place}º</Typography>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <PlayerBadge name={nameOf(players, entry.id)} playerId={entry.id} size="lg" />
              </Box>
              <Typography sx={{ ...TITLE, fontSize: '2.4rem', color: C.gold }}>{entry.score}</Typography>
            </Box>
          ))}
        </Box>
        {prizes.length > 0 && (
          <Box sx={{ display: 'grid', gap: 1.25 }}>
            {prizes.map((prize, index) => (
              <Box key={prize.key} className="enz-pop" style={{ animationDelay: `${900 + index * 250}ms` }} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1.5, borderRadius: '20px', border: `2px solid ${withAlpha(C.gold, 0.5)}`, background: withAlpha(C.night, 0.6) }}>
                <Typography sx={{ fontSize: '3.4rem', lineHeight: 1 }}>{prize.icon}</Typography>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ ...TITLE, fontSize: '2rem', color: C.gold }}>{prize.title}</Typography>
                  <Typography sx={{ fontSize: '1.75rem', fontWeight: 600, lineHeight: 1.2 }}>
                    {listNames(prize.ids.map((id) => nameOf(players, id)))}: {prize.detail}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Center>
  )
}
