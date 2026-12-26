import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { ChristmasAvatar, useAvatar } from '../../../natal/avatars'
import { launchFireworks } from '../../../virada/fireworks'
import { playMeme, playSfx, speakFestive } from '../../audio'
import { GRACE_MS, listNames, nameOf } from '../../engine/helpers'
import type { HPlayer, HalloweenViewProps } from '../../engine/types'
import { useCountdown } from '../../framework/clockHooks'
import { triggerScare, useSuppressScares } from '../../scare'
import { PlayerBadge, VIRADA_COLORS, scatter } from '../../ui'
import { BlackCard, CardBack, WhiteCard } from './Card'
import { PACK_NAMES, blackText, fillText } from './cards'
import { champions, standings, type FsqBest, type FsqState } from './engine'
import { meta } from './meta'
import { comboTexts, extraPacks, fitFont, isAnswering, phaseTotalMs, plural, roundLabel, scoreColumns, voteColumns } from './view'
import { speechFor } from './voice'
import './fsq.css'

/**
 * TV do Foi Sem Querer. Só desenha o estado. A carta preta manda na tela; as
 * combinações entram anônimas, uma por vez, e o autor só aparece no resultado.
 */

const ACCENT = meta.accent
const GOLD = VIRADA_COLORS.gold
const TITLE = 'var(--font-display)'
const NUMBER = 'var(--font-numeric)'
const PANEL = 'rgba(8, 10, 36, 0.78)'
const SMALL = 'clamp(1.7rem, 1.9vw, 2.3rem)'

type BoardProps = { state: FsqState; players: HPlayer[]; now: () => number }

export default function Tv({ state, players, now }: HalloweenViewProps<FsqState>) {
  useSuppressScares(state.over || (state.phase !== 'play' && state.phase !== 'scores'))
  useMoments(state, now)
  const props = { state, players, now }
  if (state.over) return <FinalBoard {...props} />
  switch (state.phase) {
    case 'opening':
      return <OpeningBoard {...props} />
    case 'play':
      return <PlayBoard {...props} />
    case 'reveal':
    case 'read':
      return <RevealBoard {...props} />
    case 'vote':
    case 'pick':
      return <VoteBoard {...props} />
    case 'result':
      return <ResultBoard {...props} />
    default:
      return <Scoreboard {...props} />
  }
}

// ---------------------------------------------------------------------------
// Som, fala e fogos: uma vez por momento
// ---------------------------------------------------------------------------

function useMoments(state: FsqState, now: () => number) {
  const phase = state.over ? 'final' : state.phase
  const moment = `${phase}-${state.inputKey}`
  const speech = speechFor(state)
  const hasWinner = Boolean(state.result?.winners.length)

  useEffect(() => {
    const timers: number[] = []
    let stopVoice: (() => void) | undefined
    const later = (ms: number, run: () => void) => void timers.push(window.setTimeout(run, ms))
    const say = (ms: number) => {
      if (speech) later(ms, () => (stopVoice = speakFestive(speech)))
    }
    switch (phase) {
      case 'opening':
        playSfx('horn', { volume: 0.5 })
        say(900)
        break
      case 'play':
        playSfx('whoosh')
        say(700)
        later(24_000, () => triggerScare('cameo'))
        break
      case 'reveal':
      case 'read':
        playSfx('whoosh', { volume: 0.7 })
        playSfx('pop', { delay: 0.45 })
        say(300)
        break
      case 'vote':
      case 'pick':
        playSfx('ding')
        say(500)
        break
      case 'result':
        if (hasWinner || !playMeme('grilo')) playSfx(hasWinner ? 'drumroll' : 'fail', { volume: 0.8 })
        if (hasWinner) {
          later(900, () => {
            playSfx('cork')
            playSfx('cheer', { delay: 0.2 })
            playMeme('rizz', { delay: 0.5 })
            launchFireworks({ size: 'big', count: 5 })
          })
          later(4500, () => launchFireworks({ size: 'big', count: 3 }))
        }
        say(1400)
        break
      case 'scores':
        playSfx('ding')
        break
      case 'final':
        playSfx('cork')
        later(300, () => launchFireworks({ size: 'finale' }))
        for (const wave of [9000, 16_000, 24_000]) later(wave, () => launchFireworks({ size: 'big', count: 4 }))
        say(1600)
        break
    }
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
      stopVoice?.()
    }
  }, [moment, phase, speech, hasWinner])

  // Estalinho a cada carta jogada ou voto (só dentro da mesma fase).
  const answering = phase === 'play' || phase === 'vote'
  const count = state.acted.length
  const last = useRef<{ moment: string; count: number } | null>(null)
  useEffect(() => {
    const before = last.current
    last.current = { moment, count }
    if (answering && before?.moment === moment && count > before.count) playSfx('pop', { volume: 0.4 })
  }, [answering, moment, count])

  const { seconds } = useCountdown(phase === 'play' ? state.deadline : null, now, GRACE_MS)
  const lastTick = useRef('')
  useEffect(() => {
    if (seconds === null || seconds <= 0 || seconds > 8) return
    const tick = `${moment}-${seconds}`
    if (lastTick.current === tick) return
    lastTick.current = tick
    playSfx('tick')
  }, [seconds, moment])
}

// ---------------------------------------------------------------------------
// Peças
// ---------------------------------------------------------------------------

function Ring({ state, now, size = 170 }: { state: FsqState; now: () => number; size?: number }) {
  const { ms, seconds } = useCountdown(state.deadline, now, isAnswering(state) ? GRACE_MS : 0)
  const part = ms === null ? 1 : Math.min(1, ms / phaseTotalMs(state))
  const urgent = seconds !== null && seconds <= 8
  const color = urgent ? VIRADA_COLORS.coral : GOLD
  const around = 2 * Math.PI * 44
  return (
    <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <circle cx="50" cy="50" r="44" fill={PANEL} stroke="rgba(255,255,255,0.14)" strokeWidth="9" />
        <circle cx="50" cy="50" r="44" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeDasharray={around} strokeDashoffset={around * (1 - part)} transform="rotate(-90 50 50)" style={{ transition: 'stroke-dashoffset 260ms linear' }} />
      </svg>
      <Box className={urgent ? 'animate-pulse' : undefined} sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: NUMBER, fontSize: size * 0.42, lineHeight: 1, color: urgent ? color : 'var(--text-primary)' }}>
        {seconds ?? '–'}
      </Box>
    </Box>
  )
}

function RoundTag({ state }: { state: FsqState }) {
  return (
    <Typography sx={{ fontFamily: NUMBER, fontSize: 'clamp(1.8rem, 2.2vw, 2.5rem)', letterSpacing: '0.08em', lineHeight: 1, color: 'var(--text-secondary)' }}>
      {roundLabel(state)}
    </Typography>
  )
}

function Avatar({ id, name, size }: { id: number; name: string; size: number }) {
  return <ChristmasAvatar avatar={useAvatar({ id, name })} size={size} animated title="" />
}

/** Letra (em vw) para a frase `length` numa carta de `w` × `h` vw. */
const vw = (length: number, w: number, h: number, max: number) => `${fitFont(length, w, h, max)}vw`

const Center = ({ children }: { children: ReactNode }) => (
  <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, textAlign: 'center' }}>{children}</Box>
)

// ---------------------------------------------------------------------------
// Abertura
// ---------------------------------------------------------------------------

function OpeningBoard({ state }: BoardProps) {
  const extras = extraPacks(state.packs)
  return (
    <Center>
      <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '6vw' }}>
        {[-14, 12].map((tilt, index) => (
          <Box key={tilt} sx={{ order: index ? 2 : 0 }}>
            <CardBack width="13vw" dark={!index} className="fsq-deal" style={{ '--fsq-tilt': `${tilt}deg`, animationDelay: `${index * 160}ms` } as CSSProperties} />
          </Box>
        ))}
        <Box className="fsq-stamp" sx={{ order: 1, fontFamily: NUMBER, fontSize: '17vw', lineHeight: 0.95, color: ACCENT.main, border: `1vw solid ${ACCENT.main}`, borderRadius: '2.4vw', px: '3vw', py: '1vw', textShadow: `0 0 60px ${ACCENT.glow}` }}>
          18+
        </Box>
      </Box>
      <Typography sx={{ fontFamily: TITLE, fontSize: 'clamp(3.4rem, 5vw, 6rem)', lineHeight: 1.05 }}>Tem palavrão, sexo e morte.</Typography>
      <Typography sx={{ fontSize: 'clamp(2rem, 2.5vw, 3rem)', color: 'var(--text-secondary)' }}>
        {extras.length ? `Expansões ligadas: ${listNames(extras.map((pack) => PACK_NAMES[pack]))}` : 'É tudo brincadeira. Se alguém se ofender, foi sem querer.'}
      </Typography>
    </Center>
  )
}

// ---------------------------------------------------------------------------
// Jogar
// ---------------------------------------------------------------------------

function PlayBoard({ state, players, now }: BoardProps) {
  const text = blackText(state.black)
  const done = new Set(state.acted)
  const online = new Set(players.filter((player) => player.online).map((player) => player.id))
  const people = state.roster.filter((id) => id !== state.reader)
  const double = text.split('_').length === 3
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Box sx={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 27vw', gap: '3vw', alignItems: 'center' }}>
        <Box className="fsq-deal" key={state.round}>
          <Box className="fsq-float">
            <BlackCard text={text} font={vw(text.length + 14, 56, 25, 4.3)} sx={{ minHeight: '56vh', width: '100%' }}>
              {double && (
                <Box sx={{ mt: 'auto', pt: '0.5em', fontSize: '0.6em', color: ACCENT.light }}>Joguem duas cartas, na ordem.</Box>
              )}
            </BlackCard>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2.5, textAlign: 'center' }}>
          <RoundTag state={state} />
          <Ring state={state} now={now} size={190} />
          {state.reader !== null && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2.5, py: 1, borderRadius: 999, background: PANEL, border: `4px solid ${GOLD}`, maxWidth: '100%' }}>
              <Avatar id={state.reader} name={nameOf(players, state.reader)} size={64} />
              <Typography noWrap sx={{ fontFamily: TITLE, fontSize: 'clamp(2rem, 2.4vw, 2.9rem)' }}>{nameOf(players, state.reader)} lê</Typography>
            </Box>
          )}
          <Box aria-hidden sx={{ position: 'relative', width: '100%', height: '17vh' }}>
            {state.acted.map((id, index) => (
              <Box key={id} sx={{ position: 'absolute', top: 0, left: `calc(50% - 4vh + ${(index - (state.acted.length - 1) / 2) * Math.min(4, 40 / state.acted.length)}vh)` }}>
                <CardBack width="10vh" className="fsq-deal" style={{ '--fsq-tilt': `${Math.round(scatter(index, 4) * 24 - 12)}deg` } as CSSProperties} />
              </Box>
            ))}
          </Box>
          <Typography sx={{ fontSize: 'clamp(2rem, 2.3vw, 2.8rem)', lineHeight: 1.2 }}>
            <b>{done.size} de {people.length}</b> já jogaram
          </Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, justifyContent: 'center' }}>
        {people.map((id) => (
          <PlayerBadge key={id} playerId={id} name={nameOf(players, id)} acted={done.has(id)} offline={!online.has(id) && !done.has(id)} size="lg" />
        ))}
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Desfile das combinações
// ---------------------------------------------------------------------------

function RevealBoard({ state, players }: BoardProps) {
  const text = blackText(state.black)
  const shown = state.table.length
  const fills = comboTexts(state.table[shown - 1])
  const length = text.length + fills.join('').length + (shown ? 4 : 14)
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
      {state.phase === 'read' && state.reader !== null && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar id={state.reader} name={nameOf(players, state.reader)} size={72} />
          <Typography sx={{ fontFamily: TITLE, fontSize: 'clamp(2.4rem, 3.2vw, 3.8rem)', lineHeight: 1, color: GOLD }}>
            {shown ? `${nameOf(players, state.reader)} está lendo` : `${nameOf(players, state.reader)}, vire a primeira no celular!`}
          </Typography>
        </Box>
      )}
      <Box key={shown} className="fsq-flip" sx={{ width: '80vw' }}>
        <BlackCard text={text} fills={fills} delay={520} font={vw(length, 74, 29, 5.4)} sx={{ minHeight: '62vh', width: '100%', justifyContent: 'center' }} />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
        <Box aria-hidden sx={{ display: 'flex', gap: '10px' }}>
          {Array.from({ length: state.count }, (_, index) => (
            <Box key={index} sx={{ width: 30, height: 42, borderRadius: '6px', background: index < shown ? '#fff' : 'transparent', border: `3px solid ${index === shown - 1 ? ACCENT.main : 'rgba(255,255,255,0.5)'}` }} />
          ))}
        </Box>
        <Typography sx={{ fontFamily: NUMBER, fontSize: 'clamp(2rem, 2.4vw, 2.9rem)', lineHeight: 1 }}>{shown} de {state.count}</Typography>
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Escolha
// ---------------------------------------------------------------------------

function VoteBoard({ state, players, now }: BoardProps) {
  const text = blackText(state.black)
  const columns = voteColumns(state.count)
  const rows = Math.ceil(state.count / columns)
  const picking = state.phase === 'pick'
  const cellW = 92 / columns - 1.4
  const cellH = 36 / rows - 1
  const online = players.filter((player) => player.online && state.roster.includes(player.id)).length
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '2vw' }}>
        <BlackCard text={text} font={vw(text.length + 14, 62, 6.4, 2.5)} pad="0.7em 1em" sx={{ flex: 1, minWidth: 0 }} />
        <Box sx={{ textAlign: 'center', maxWidth: '20vw' }}>
          <Typography sx={{ fontFamily: TITLE, fontSize: 'clamp(2.2rem, 2.9vw, 3.5rem)', lineHeight: 1.05, color: ACCENT.main }}>
            {picking ? `${nameOf(players, state.reader)} escolhe` : 'Vote na melhor!'}
          </Typography>
          <Typography sx={{ fontSize: SMALL, lineHeight: 1.2, color: 'var(--text-secondary)' }}>
            {picking ? 'Pode fazer lobby.' : state.rescue ? 'O leitor sumiu: a mesa decide.' : `${state.acted.length} de ${Math.max(online, state.acted.length)} votaram`}
          </Typography>
        </Box>
        <Ring state={state} now={now} size={130} />
      </Box>
      <Box sx={{ flex: 1, display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridAutoRows: '1fr', gap: '1.1vw' }}>
        {state.table.map((combo, pos) => {
          const texts = comboTexts(combo)
          const length = texts.join('').length + (texts.length - 1) * 16
          return (
            <WhiteCard
              key={pos}
              texts={texts}
              font={vw(length + 8, cellW - 3.4, cellH - 2, rows > 2 ? 2.1 : 3)}
              pad="0.7em 1.2vw 0.7em 3.6vw"
              className="fsq-flip"
              style={{ animationDelay: `${pos * 70}ms` }}
              sx={{ minHeight: `${(cellH * 0.9).toFixed(1)}vw`, justifyContent: 'center' }}
            >
              <Box sx={{ position: 'absolute', left: '0.55vw', top: '0.55vw', minWidth: '2.5vw', height: '2.5vw', borderRadius: '0.7vw', display: 'grid', placeItems: 'center', background: ACCENT.main, color: '#fff', fontSize: '1.7vw', lineHeight: 1 }}>{pos + 1}</Box>
            </WhiteCard>
          )
        })}
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Resultado e placar
// ---------------------------------------------------------------------------

function Rays() {
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none' }}>
      <Box className="fsq-rays" sx={{ width: '120vh', height: '120vh', flexShrink: 0, borderRadius: '50%', opacity: 0.25, background: `repeating-conic-gradient(${GOLD} 0deg 9deg, transparent 9deg 24deg)`, maskImage: 'radial-gradient(circle, #000 20%, transparent 68%)' }} />
    </Box>
  )
}

function ResultBoard({ state, players }: BoardProps) {
  const result = state.result
  const text = blackText(state.black)
  const won = (result?.rows ?? []).filter((row) => result?.winners.includes(row.pos))
  if (!result || !won.length) {
    return (
      <Center>
        <Box className="fsq-float" sx={{ fontSize: '11rem', lineHeight: 1 }}>{result?.how === 'silent' ? '🗳️' : '🦗'}</Box>
        <Typography sx={{ fontFamily: TITLE, fontSize: 'clamp(3.6rem, 6vw, 7rem)', lineHeight: 1.05 }}>{result?.how === 'silent' ? 'Ninguém votou' : 'Ninguém jogou'}</Typography>
        <Typography sx={{ fontSize: 'clamp(2rem, 2.6vw, 3rem)', color: 'var(--text-secondary)' }}>Rodada sem ponto. Segue o baile.</Typography>
      </Center>
    )
  }
  const cards = won.slice(0, 3)
  const width = cards.length === 1 ? 76 : cards.length === 2 ? 44 : 29.5
  const height = cards.length === 1 ? 24 : 26
  return (
    <Box sx={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
      <Rays />
      <Typography className="fsq-pop" sx={{ position: 'relative', fontFamily: TITLE, fontSize: 'clamp(3.2rem, 4.8vw, 5.8rem)', lineHeight: 1, color: GOLD, textShadow: '0 0 34px rgba(255,210,63,0.5)' }}>
        {won.length > 1 ? 'Empate! Ponto para todos' : result.how === 'reader' ? 'O leitor escolheu!' : result.how === 'solo' ? 'Ganhou por W.O.' : 'Venceu a rodada!'}
      </Typography>
      <Box sx={{ position: 'relative', display: 'flex', gap: '2vw', justifyContent: 'center', alignItems: 'stretch' }}>
        {cards.map((row, index) => {
          const fills = comboTexts(state.table[row.pos])
          const name = nameOf(players, row.author)
          return (
            <Box key={row.pos} sx={{ width: `${width}vw`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2.5 }}>
              <BlackCard
                text={text}
                fills={fills}
                delay={300}
                font={vw(text.length + fills.join('').length + 6, width - 6, height, cards.length === 1 ? 4.6 : 3.2)}
                className="fsq-flip"
                style={{ animationDelay: `${index * 200}ms` }}
                sx={{ width: '100%', flex: 1, minHeight: '46vh', justifyContent: 'center', borderColor: GOLD, boxShadow: '0 0 80px rgba(255,210,63,0.45)' }}
              />
              <Box className="fsq-pop" style={{ animationDelay: '1100ms' }} sx={{ display: 'flex', alignItems: 'center', gap: 2.5, px: 3, py: 1, borderRadius: 999, background: PANEL, border: `4px solid ${GOLD}`, maxWidth: '100%' }}>
                <Avatar id={row.author} name={name} size={86} />
                <Typography noWrap sx={{ fontFamily: TITLE, fontSize: 'clamp(2.6rem, 3.6vw, 4.4rem)', lineHeight: 1.1, minWidth: 0 }}>{name}</Typography>
                <Typography sx={{ fontFamily: NUMBER, fontSize: 'clamp(2rem, 2.6vw, 3.2rem)', lineHeight: 1, color: GOLD, whiteSpace: 'nowrap' }}>
                  +1{row.votes > 0 && ` · ${plural(row.votes, 'voto', 'votos')}`}
                </Typography>
              </Box>
            </Box>
          )
        })}
      </Box>
      {won.length > 3 && (
        <Typography sx={{ position: 'relative', fontSize: SMALL }}>E também: {listNames(won.slice(3).map((row) => nameOf(players, row.author)))}</Typography>
      )}
    </Box>
  )
}

function Scoreboard({ state, players }: BoardProps) {
  const table = standings(state)
  const columns = scoreColumns(table.length)
  const rows = Math.ceil(table.length / columns)
  const left = state.totalRounds - state.round
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, justifyContent: 'center' }}>
      <Box sx={{ textAlign: 'center' }}>
        <Typography sx={{ fontFamily: TITLE, fontSize: 'clamp(3.2rem, 5vw, 6rem)', lineHeight: 1, color: ACCENT.main }}>Placar da vergonha</Typography>
        <Typography sx={{ fontSize: SMALL, color: 'var(--text-secondary)', mt: 1 }}>
          {state.goal !== null ? `Vence quem fizer ${plural(state.goal, 'ponto', 'pontos')}` : left === 1 ? 'A próxima rodada é a última!' : `Faltam ${left} rodadas`}
        </Typography>
      </Box>
      <Box sx={{ display: 'grid', gridAutoFlow: 'column', gridTemplateRows: `repeat(${rows}, auto)`, gridTemplateColumns: `repeat(${columns}, minmax(0, ${columns === 1 ? '900px' : '1fr'}))`, justifyContent: 'center', gap: '14px 28px' }}>
        {table.map((entry, index) => {
          const name = nameOf(players, entry.id)
          const first = entry.place === 1 && entry.score > 0
          return (
            <Box key={entry.id} className="animate-slide-up" style={{ animationDelay: `${index * 60}ms` }} sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2.5, py: 1, minWidth: 0, borderRadius: '18px', background: PANEL, border: `3px solid ${first ? GOLD : 'rgba(255,255,255,0.12)'}` }}>
              <Avatar id={entry.id} name={name} size={62} />
              <Typography noWrap sx={{ flex: 1, minWidth: 0, fontSize: 'clamp(1.9rem, 2.2vw, 2.6rem)', fontWeight: 700 }}>{name}</Typography>
              {entry.votes > 0 && <Typography noWrap sx={{ fontSize: '1.6rem', color: 'var(--text-secondary)' }}>{plural(entry.votes, 'voto', 'votos')}</Typography>}
              <Typography sx={{ fontFamily: NUMBER, fontSize: '3.2rem', lineHeight: 1, color: GOLD, minWidth: '1.2em', textAlign: 'right' }}>{entry.score}</Typography>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Fim
// ---------------------------------------------------------------------------

function BestLine({ entry, players, index }: { entry: FsqBest; players: HPlayer[]; index: number }) {
  const text = blackText(entry.b)
  const fills = comboTexts(entry)
  const full = fillText(text, fills)
  return (
    <BlackCard
      text={text}
      fills={fills}
      delay={600 + index * 250}
      font={vw(full.length + 6, index ? 48 : 48, index ? 5 : 8, index ? 1.65 : 2.4)}
      pad="0.6em 0.9em"
      className="fsq-flip"
      style={{ animationDelay: `${400 + index * 250}ms` }}
      sx={{ width: '100%', borderColor: index ? undefined : GOLD }}
    >
      <Box sx={{ mt: '0.3em', fontSize: 'max(1.35vw, 1.5rem)', color: GOLD, lineHeight: 1.15 }}>
        {nameOf(players, entry.author)}{entry.votes > 0 && ` · ${plural(entry.votes, 'voto', 'votos')}`}
      </Box>
    </BlackCard>
  )
}

function FinalBoard({ state, players }: BoardProps) {
  const table = standings(state)
  const top = champions(state)
  const podium = [table[1], table[0], table[2]].filter(Boolean)
  const heights: Record<number, string> = { 1: '24vh', 2: '17vh', 3: '11vh' }
  const best = state.best.slice(0, 5)
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography className="animate-slide-up" noWrap sx={{ textAlign: 'center', fontFamily: TITLE, fontSize: 'clamp(3rem, 4.6vw, 5.4rem)', lineHeight: 1.1, color: GOLD, textShadow: '0 0 34px rgba(255,210,63,0.5)' }}>
        {top.length === 1 ? `${nameOf(players, top[0])} é a pior pessoa da noite!` : top.length > 1 ? 'Empate entre as piores pessoas!' : 'Fim! Ninguém se sujou.'}
      </Typography>
      <Box sx={{ flex: 1, display: 'grid', gridTemplateColumns: best.length ? 'minmax(0, 5fr) minmax(0, 7fr)' : 'minmax(0, 1fr)', gap: 5, alignItems: 'center' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 2 }}>
            {podium.map((entry) => {
              const name = nameOf(players, entry.id)
              const gold = entry.place === 1
              return (
                <Box key={entry.id} sx={{ width: '32%', maxWidth: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
                  <Box className={gold ? 'animate-hop' : undefined}><Avatar id={entry.id} name={name} size={gold ? 150 : 112} /></Box>
                  <Typography noWrap sx={{ fontFamily: TITLE, fontSize: 'clamp(2rem, 2.5vw, 3rem)', lineHeight: 1.2, maxWidth: '100%' }}>{name}</Typography>
                  <Box className="fsq-rise" style={{ animationDelay: `${(3 - Math.min(3, entry.place)) * 350}ms` }} sx={{ width: '100%', height: heights[entry.place] ?? '11vh', borderRadius: '16px 16px 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: gold ? '#3a2600' : '#fff', background: gold ? `linear-gradient(180deg, #ffe9b0, ${GOLD})` : 'linear-gradient(180deg, #34343f, #0c0c11)' }}>
                    <Typography sx={{ fontFamily: NUMBER, fontSize: '3.2rem', lineHeight: 1, color: 'inherit' }}>{entry.place}º</Typography>
                    <Typography sx={{ fontFamily: NUMBER, fontSize: '1.9rem', lineHeight: 1.1, color: 'inherit' }}>{plural(entry.score, 'ponto', 'pontos')}</Typography>
                  </Box>
                </Box>
              )
            })}
          </Box>
          {table.length > 3 && (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '4px 26px' }}>
              {table.slice(3).map((entry) => (
                <Box key={entry.id} sx={{ display: 'flex', gap: 1.2, fontSize: 'clamp(1.6rem, 1.8vw, 2.1rem)', lineHeight: 1.25, minWidth: 0 }}>
                  <Box component="span" sx={{ color: 'var(--text-secondary)' }}>{entry.place}º</Box>
                  <Box component="span" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 700 }}>{nameOf(players, entry.id)}</Box>
                  <Box component="span" sx={{ color: GOLD, fontWeight: 700 }}>{entry.score}</Box>
                </Box>
              ))}
            </Box>
          )}
        </Box>
        {best.length > 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 0 }}>
            <Typography sx={{ fontFamily: TITLE, fontSize: 'clamp(2.4rem, 3vw, 3.6rem)', lineHeight: 1, color: ACCENT.light }}>As piores frases da noite</Typography>
            {best.map((entry, index) => <BestLine key={`${entry.round}-${entry.author}`} entry={entry} players={players} index={index} />)}
          </Box>
        )}
      </Box>
    </Box>
  )
}
