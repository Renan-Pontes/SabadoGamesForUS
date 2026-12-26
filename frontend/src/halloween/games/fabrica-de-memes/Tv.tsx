import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { launchFireworks } from '../../../virada/fireworks'
import { hushMusic, playMeme, playSfx, speakFestive } from '../../audio'
import { GRACE_MS, nameOf } from '../../engine/helpers'
import type { HPlayer, HalloweenViewProps } from '../../engine/types'
import { useCountdown } from '../../framework/clockHooks'
import { triggerScare, useSuppressScares } from '../../scare'
import { PlayerBadge, VIRADA_COLORS, scatter } from '../../ui'
import { ChristmasAvatar, useAvatar } from '../../../natal/avatars'
import { IMAGES, imageUrl } from './content'
import { CROWN_POINTS, finalAwards, type FdmBest, type FdmMeme, type FdmResult, type FdmState } from './engine'
import Machine from './Machine'
import Meme from './Meme'
import { meta } from './meta'
import {
  REACTIONS,
  memeBox,
  phaseTotalMs,
  sceneLabel,
  scoreColumns,
  useCountUp,
  usePreload,
  verdict,
} from './view'
import { speechFor } from './voice'
import './memes.css'

/**
 * TV da Fábrica de Memes. Só desenha o estado: quem conta voto e ponto é o
 * motor. O meme manda na tela; o resto (tempo, contagem, autor) fica na
 * lateral ou embaixo, com letra de pelo menos ~28 px.
 *
 * Durante o voto a TV mostra só QUANTOS já reagiram, nunca quem: o único sem
 * ✓ seria o autor.
 */

const ACCENT = meta.accent
const GOLD = VIRADA_COLORS.gold
const TITLE = 'var(--font-display)'
const NUMBER = 'var(--font-numeric)'
const PANEL = 'rgba(8, 10, 36, 0.78)'
const SMALL = 'clamp(1.7rem, 1.9vw, 2.3rem)'

type BoardProps = { state: FdmState; players: HPlayer[]; now: () => number }

export default function Tv({ state, players, now }: HalloweenViewProps<FdmState>) {
  useSuppressScares(state.over || (state.phase !== 'write' && state.phase !== 'scores'))
  usePreload(state.pool)
  useMoments(state, now)
  const props = { state, players, now }

  if (state.over) return <FinalBoard {...props} />
  switch (state.phase) {
    case 'write':
      return <WriteBoard {...props} />
    case 'intro':
      return <IntroBoard {...props} />
    case 'vote':
    case 'result':
      return <SceneBoard key={`${state.round}-${state.scene}`} {...props} />
    case 'crown':
      return <CrownBoard {...props} />
    default:
      return <Scoreboard {...props} />
  }
}

// ---------------------------------------------------------------------------
// Som, fala e fogos: uma vez por momento, nunca a cada poll
// ---------------------------------------------------------------------------

function useMoments(state: FdmState, now: () => number) {
  const phase = state.over ? 'final' : state.phase
  const moment = `${phase}-${state.round}-${phase === 'vote' || phase === 'result' ? state.scene : ''}`
  const speech = speechFor(state)
  const opening = state.round === 1
  const hasCrown = state.parade.some((meme) => meme.crown)
  const best = Math.max(0, ...state.results.map((meme) => (meme.votes[2] * 2 >= sum(meme.votes) && sum(meme.votes) > 0 ? 2 : meme.votes[1] + meme.votes[2] > meme.votes[0] ? 1 : 0)))

  useEffect(() => {
    const timers: number[] = []
    let stopVoice: (() => void) | undefined
    const later = (ms: number, run: () => void) => void timers.push(window.setTimeout(run, ms))
    const say = (ms: number) => {
      if (speech) later(ms, () => (stopVoice = speakFestive(speech)))
    }
    switch (phase) {
      case 'write':
        // A partida abre com a batidinha; nas outras rodadas, só a corneta.
        if (opening && playMeme('hub') > 0) {
          hushMusic(3)
          say(3300)
        } else {
          playSfx('horn', { volume: 0.5 })
          say(1200)
        }
        later(16_000, () => triggerScare('cameo'))
        break
      case 'intro':
        playSfx('whoosh')
        playSfx('drumroll', { delay: 0.3, volume: 0.7 })
        say(500)
        break
      case 'vote':
        playSfx('pop')
        break
      case 'result':
        playSfx(best === 2 ? 'cheer' : best === 1 ? 'ding' : 'boing', { volume: best === 2 ? 0.7 : 0.8 })
        if (best === 2) launchFireworks({ size: 'small', count: 3 })
        say(450)
        break
      case 'crown':
        if (hasCrown) {
          const song = playMeme('morty')
          if (song > 0) hushMusic(song)
          else playSfx('drumroll', { volume: 0.8 })
        } else playSfx('fail', { volume: 0.8 })
        if (hasCrown) {
          later(900, () => {
            playSfx('cork')
            playSfx('cheer', { delay: 0.2 })
            launchFireworks({ size: 'big', count: 5 })
          })
          later(4200, () => launchFireworks({ size: 'big', count: 3 }))
        }
        say(1300)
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
  }, [opening, moment, phase, speech, hasCrown, best])

  // Estalinho a cada pessoa que termina (só dentro da mesma fase).
  const answering = phase === 'write' || phase === 'vote'
  const count = state.acted.length
  const last = useRef<{ moment: string; count: number } | null>(null)
  useEffect(() => {
    const before = last.current
    last.current = { moment, count }
    if (answering && before?.moment === moment && count > before.count) playSfx('pop', { volume: 0.4 })
  }, [answering, moment, count])

  // Tique-taque no fim da escrita (no voto, curto, cansaria).
  const { seconds } = useCountdown(phase === 'write' ? state.deadline : null, now, GRACE_MS)
  const lastTick = useRef('')
  useEffect(() => {
    if (seconds === null || seconds <= 0 || seconds > 8) return
    const tick = `${moment}-${seconds}`
    if (lastTick.current === tick) return
    lastTick.current = tick
    playSfx('tick')
  }, [seconds, moment])
}

const sum = (votes: readonly number[]) => votes.reduce((total, value) => total + value, 0)

// ---------------------------------------------------------------------------
// Peças
// ---------------------------------------------------------------------------

/** Relógio redondo: o aro esvazia e fica coral no fim. */
function Ring({ state, now, size = 150 }: { state: FdmState; now: () => number; size?: number }) {
  const answering = state.phase === 'write' || state.phase === 'vote'
  const { ms, seconds } = useCountdown(state.deadline, now, answering ? GRACE_MS : 0)
  const part = ms === null ? 1 : Math.min(1, ms / phaseTotalMs(state))
  const urgent = seconds !== null && seconds <= (state.phase === 'write' ? 10 : 4)
  const color = urgent ? VIRADA_COLORS.coral : GOLD
  const around = 2 * Math.PI * 44
  return (
    <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <circle cx="50" cy="50" r="44" fill={PANEL} stroke="rgba(255,255,255,0.14)" strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={around}
          strokeDashoffset={around * (1 - part)}
          transform="rotate(-90 50 50)"
          style={{ transition: 'stroke-dashoffset 260ms linear' }}
        />
      </svg>
      <Box
        className={urgent ? 'animate-pulse' : undefined}
        sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: NUMBER, fontSize: size * 0.42, lineHeight: 1, color: urgent ? color : 'var(--text-primary)' }}
      >
        {seconds ?? '–'}
      </Box>
    </Box>
  )
}

/** Foto com borda branca, do maior tamanho que cabe. */
function Framed({ meme, w, h, tilt = 0, delay = 0, gold = false, children }: { meme: FdmMeme; w: string; h: string; tilt?: number; delay?: number; gold?: boolean; children?: ReactNode }) {
  return (
    <Box
      className="fdm-drop"
      style={{ '--fdm-tilt': `${tilt}deg`, animationDelay: `${delay}ms` } as CSSProperties}
      sx={{
        position: 'relative',
        flexShrink: 0,
        boxSizing: 'content-box',
        border: `10px solid ${gold ? GOLD : '#fffaf0'}`,
        borderRadius: '14px',
        background: '#fffaf0',
        boxShadow: gold ? `0 0 70px rgba(255, 210, 63, 0.55)` : '0 22px 60px rgba(0, 0, 0, 0.55)',
        ...memeBox(meme.img, w, h),
      }}
    >
      <Box sx={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '5px' }}>
        <Meme img={meme.img} text={meme.text} />
      </Box>
      {children}
    </Box>
  )
}

/** Reações da mesa subindo por cima do meme. */
function Flying({ votes }: { votes: readonly number[] }) {
  const list = votes.flatMap((count, reaction) => Array.from({ length: count }, () => REACTIONS[reaction].emoji))
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {list.map((emoji, index) => (
        <Box
          key={index}
          className="fdm-fly"
          style={{ left: `${6 + scatter(index, 3) * 82}%`, animationDelay: `${Math.round(scatter(index, 7) * 700)}ms`, '--fdm-spin': `${Math.round(scatter(index, 11) * 50 - 25)}deg` } as CSSProperties}
          sx={{ position: 'absolute', bottom: 0, fontSize: 'clamp(3rem, 4.4vw, 5.2rem)', lineHeight: 1, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))' }}
        >
          {emoji}
        </Box>
      ))}
    </Box>
  )
}

function Avatar({ id, name, size }: { id: number; name: string; size: number }) {
  return <ChristmasAvatar avatar={useAvatar({ id, name })} size={size} animated title="" />
}

/** "😐 1  😂 4  💀 3" */
function Votes({ votes, size = SMALL }: { votes: readonly number[]; size?: string }) {
  return (
    <Box sx={{ display: 'flex', gap: '0.8em', fontSize: size, lineHeight: 1.1 }}>
      {REACTIONS.map((reaction, index) => (
        <Box key={reaction.label} component="span" sx={{ whiteSpace: 'nowrap', opacity: votes[index] ? 1 : 0.4 }}>
          {reaction.emoji} <b>{votes[index]}</b>
        </Box>
      ))}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Escrita
// ---------------------------------------------------------------------------

function RoundTag({ state }: { state: FdmState }) {
  return (
    <Typography sx={{ fontFamily: NUMBER, fontSize: 'clamp(1.8rem, 2.2vw, 2.5rem)', letterSpacing: '0.12em', lineHeight: 1, color: 'var(--text-secondary)' }}>
      RODADA {state.round}/{state.totalRounds}
    </Typography>
  )
}

function WriteBoard({ state, players, now }: BoardProps) {
  const done = new Set(state.acted)
  const online = new Set(players.filter((player) => player.online).map((player) => player.id))
  const same = state.mode === 'same'
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <RoundTag state={state} />
          <Typography className="animate-slide-up" sx={{ fontFamily: TITLE, fontSize: 'clamp(3.2rem, 5vw, 6rem)', lineHeight: 1.05, mt: 1 }}>
            {same ? 'Uma imagem só: ' : 'Pegue o celular: '}
            <Box component="span" sx={{ color: ACCENT.main, textShadow: `0 0 26px ${ACCENT.glow}` }}>
              escreva a legenda!
            </Box>
          </Typography>
        </Box>
        <Ring state={state} now={now} size={190} />
      </Box>

      {same ? (
        <Box sx={{ flex: 1, display: 'grid', placeItems: 'center', minHeight: '54vh' }}>
          <Framed meme={{ pos: 0, img: state.pool[0] ?? 0, text: [] }} w="70vw" h="50vh" tilt={-1.5} />
        </Box>
      ) : (
        <Conveyor pool={state.pool} />
      )}

      <Box>
        <Typography sx={{ fontSize: SMALL, lineHeight: 1.2, color: 'var(--text-secondary)', mb: 1.25 }}>
          {done.size === state.roster.length ? 'Todo mundo entregou!' : `${done.size} de ${state.roster.length} já entregaram`}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
          {state.roster.map((id) => (
            <PlayerBadge key={id} playerId={id} name={nameOf(players, id)} acted={done.has(id)} offline={!online.has(id) && !done.has(id)} size="lg" />
          ))}
        </Box>
      </Box>
    </Box>
  )
}

/** Quantas fotos diferentes passam na esteira (o dobro vai para a tela). */
const BELT_PHOTOS = 10

/** A esteira da fábrica: as fotos da rodada passam por dentro da máquina. */
function Conveyor({ pool }: { pool: readonly number[] }) {
  const photos = pool.slice(0, BELT_PHOTOS)
  // Pouca gente: repete até a fila ser mais larga que a tela.
  const row = photos.length ? Array.from({ length: Math.max(BELT_PHOTOS, photos.length) }, (_, index) => photos[index % photos.length]) : []
  return (
    <Box aria-hidden sx={{ flex: 1, minHeight: '48vh', position: 'relative', mx: -4, overflow: 'hidden' }}>
      <Box sx={{ position: 'absolute', left: 0, bottom: 74, height: '31vh', display: 'flex', width: 'max-content' }} className="fdm-belt">
        {[...row, ...row].map((img, index) => (
          <Box
            key={index}
            sx={{
              height: '31vh',
              width: '31vh',
              mr: '5vh',
              border: '10px solid #fffaf0',
              borderRadius: '10px',
              background: '#fffaf0',
              boxShadow: '0 14px 30px rgba(0,0,0,0.5)',
              transform: `rotate(${(scatter(index % row.length, 5) * 6 - 3).toFixed(1)}deg)`,
            }}
          >
            <Box component="img" src={imageUrl(IMAGES[img])} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: '4px' }} />
          </Box>
        ))}
      </Box>
      <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: 14, height: 52, borderRadius: '26px', background: '#1d1b45', border: '4px solid #38356f', overflow: 'hidden' }}>
        <Box
          className="fdm-belt-line"
          sx={{ position: 'absolute', inset: '0 -80px 0 0', opacity: 0.5, background: 'repeating-linear-gradient(115deg, transparent 0 52px, #6c67b8 52px 62px, transparent 62px 80px)' }}
        />
      </Box>
      <Box sx={{ position: 'absolute', left: '50%', bottom: 10, transform: 'translateX(-50%)', height: '100%' }}>
        <Machine />
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Desfile
// ---------------------------------------------------------------------------

function IntroBoard({ state }: BoardProps) {
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, textAlign: 'center' }}>
      <RoundTag state={state} />
      <Typography className="fdm-stamp" sx={{ fontFamily: TITLE, fontSize: 'clamp(4.5rem, 9vw, 11rem)', lineHeight: 1, color: ACCENT.main, textShadow: `0 0 40px ${ACCENT.glow}` }}>
        {state.memeCount === 1 ? '1 meme' : `${state.memeCount} memes`} no forno!
      </Typography>
      <Box sx={{ display: 'flex', gap: 5 }}>
        {REACTIONS.map((reaction, index) => (
          <Box key={reaction.label} className="fdm-pop" style={{ animationDelay: `${500 + index * 200}ms` }}>
            <Box className="fdm-sway" style={{ animationDelay: `${index * -500}ms` }} sx={{ fontSize: 'clamp(5rem, 7vw, 8.5rem)', lineHeight: 1.1 }}>
              {reaction.emoji}
            </Box>
            <Typography sx={{ fontFamily: TITLE, fontSize: 'clamp(2rem, 2.6vw, 3rem)', color: reaction.color }}>{reaction.label}</Typography>
          </Box>
        ))}
      </Box>
      <Typography sx={{ fontSize: 'clamp(2rem, 2.4vw, 2.9rem)', color: 'var(--text-secondary)' }}>
        Reaja no celular a cada meme. No seu, faça cara de paisagem.
      </Typography>
    </Box>
  )
}

function SceneBoard({ state, players, now }: BoardProps) {
  const duo = state.memes.length > 1
  const revealed = state.phase === 'result'
  const side = (
    <Box sx={{ display: 'flex', flexDirection: duo ? 'row' : 'column', alignItems: 'center', justifyContent: duo ? 'space-between' : 'center', gap: duo ? 4 : 3.5, textAlign: 'center' }}>
      <Typography sx={{ fontFamily: TITLE, fontSize: 'clamp(2.1rem, 2.6vw, 3rem)', lineHeight: 1.1, color: 'var(--text-secondary)' }}>{sceneLabel(state)}</Typography>
      {!revealed && (
        <>
          {!duo && <Ring state={state} now={now} size={190} />}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
            {REACTIONS.map((reaction, index) => (
              <Box key={reaction.label} className="fdm-sway" style={{ animationDelay: `${index * -600}ms` }} sx={{ fontSize: duo ? '3.4rem' : 'clamp(3.6rem, 4.6vw, 5.4rem)', lineHeight: 1 }}>
                {reaction.emoji}
              </Box>
            ))}
          </Box>
          <Typography sx={{ fontSize: SMALL, lineHeight: 1.25 }}>
            <b>
              {state.acted.length} de {state.voters}
            </b>{' '}
            já reagiram
          </Typography>
          {duo && <Ring state={state} now={now} size={104} />}
        </>
      )}
      {revealed && !duo && state.results[0] && <AuthorCard result={state.results[0]} players={players} />}
      {revealed && duo && <Typography sx={{ fontFamily: TITLE, fontSize: 'clamp(2.1rem, 2.6vw, 3rem)', color: ACCENT.main }}>Quem fez?</Typography>}
    </Box>
  )

  if (!duo) {
    const meme = state.memes[0]
    if (!meme) return null
    return (
      <Box sx={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 27vw', alignItems: 'center', gap: 4 }}>
        <Box sx={{ display: 'grid', placeItems: 'center' }}>
          <Framed meme={meme} w="64vw" h="83vh">
            {revealed && state.results[0] && <Flying votes={state.results[0].votes} />}
          </Framed>
        </Box>
        {side}
      </Box>
    )
  }

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {side}
      <Box sx={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 4 }}>
        {state.memes.map((meme, index) => {
          const result = state.results.find((candidate) => candidate.pos === meme.pos)
          return (
            <Box key={meme.pos} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5, minHeight: '74vh' }}>
              <Framed meme={meme} w="45vw" h="60vh" delay={index * 220} tilt={index ? 0.8 : -0.8}>
                {result && <Flying votes={result.votes} />}
              </Framed>
              <Box sx={{ height: '11vh', display: 'grid', placeItems: 'center' }}>
                {result ? (
                  <AuthorStrip result={result} players={players} />
                ) : (
                  <Typography sx={{ fontFamily: TITLE, fontSize: 'clamp(2.1rem, 2.6vw, 3rem)', color: GOLD }}>{index ? 'Direita ➡' : '⬅ Esquerda'}</Typography>
                )}
              </Box>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}

/** Depois do voto (um meme na tela): quem fez, quantos pontos e o que a mesa achou. */
function AuthorCard({ result, players }: { result: FdmResult; players: HPlayer[] }) {
  const name = nameOf(players, result.author)
  const points = useCountUp(result.points)
  return (
    <Box className="fdm-pop" sx={{ width: '100%', p: 3, borderRadius: '24px', background: PANEL, border: `4px solid ${ACCENT.main}`, boxShadow: `0 0 44px ${ACCENT.glow}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
      <Typography sx={{ fontSize: SMALL, color: 'var(--text-secondary)', lineHeight: 1.1 }}>{result.auto ? 'A fábrica escreveu por' : 'Quem fez:'}</Typography>
      <Avatar id={result.author} name={name} size={130} />
      <Typography sx={{ fontFamily: TITLE, fontSize: 'clamp(2.8rem, 3.8vw, 4.6rem)', lineHeight: 1, maxWidth: '100%', overflowWrap: 'anywhere' }}>{name}</Typography>
      <Typography sx={{ fontFamily: NUMBER, fontSize: 'clamp(4rem, 5.6vw, 6.8rem)', lineHeight: 1, color: GOLD }}>+{points}</Typography>
      <Votes votes={result.votes} size="clamp(2rem, 2.3vw, 2.7rem)" />
      <Typography sx={{ fontSize: SMALL, lineHeight: 1.15, color: ACCENT.light }}>{verdict(result.votes, result.auto)}</Typography>
    </Box>
  )
}

/** O mesmo, numa linha só, embaixo de cada meme da dupla. */
function AuthorStrip({ result, players }: { result: FdmResult; players: HPlayer[] }) {
  const name = nameOf(players, result.author)
  const points = useCountUp(result.points)
  return (
    <Box className="fdm-pop" sx={{ display: 'flex', alignItems: 'center', gap: 2.5, px: 3, py: 1, borderRadius: 999, background: PANEL, border: `4px solid ${ACCENT.main}`, maxWidth: '45vw' }}>
      <Avatar id={result.author} name={name} size={70} />
      <Box sx={{ minWidth: 0 }}>
        <Typography noWrap sx={{ fontFamily: TITLE, fontSize: 'clamp(2rem, 2.5vw, 3rem)', lineHeight: 1.05 }}>
          {name}
          {result.auto && ' 🤖'}
        </Typography>
        <Votes votes={result.votes} />
      </Box>
      <Typography sx={{ fontFamily: NUMBER, fontSize: 'clamp(2.8rem, 3.6vw, 4.4rem)', lineHeight: 1, color: GOLD }}>+{points}</Typography>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Coroa e placar
// ---------------------------------------------------------------------------

function CrownBoard({ state, players }: BoardProps) {
  const winners = state.parade.filter((meme) => meme.crown).slice(0, 3)
  if (!winners.length) {
    return (
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 3 }}>
        <Box className="fdm-sway" sx={{ fontSize: '11rem', lineHeight: 1 }}>
          {state.memeCount ? '🫥' : '🦗'}
        </Box>
        <Typography sx={{ fontFamily: TITLE, fontSize: 'clamp(3.6rem, 6vw, 7rem)', lineHeight: 1.05 }}>
          {state.memeCount ? 'Rodada sem coroa' : 'Ninguém na fábrica'}
        </Typography>
        <Typography sx={{ fontSize: 'clamp(2rem, 2.6vw, 3rem)', color: 'var(--text-secondary)' }}>
          {state.memeCount ? 'Nenhuma legenda da mesa pontuou desta vez.' : 'Sem gente, sem meme. Vamos para a próxima.'}
        </Typography>
      </Box>
    )
  }
  const others = state.parade.filter((meme) => !meme.crown).slice(0, winners.length > 1 ? 0 : 2)
  const width = winners.length === 1 ? '56vw' : winners.length === 2 ? '42vw' : '28vw'
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Typography className="animate-slide-up" sx={{ textAlign: 'center', fontFamily: TITLE, fontSize: 'clamp(2.8rem, 4vw, 4.8rem)', lineHeight: 1.05, color: GOLD, textShadow: '0 0 30px rgba(255, 210, 63, 0.5)' }}>
        {winners.length > 1 ? 'Coroa dividida!' : 'Meme da rodada'}
      </Typography>
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, position: 'relative', minHeight: '76vh' }}>
        <Rays />
        {winners.map((meme, index) => (
          <Box key={meme.pos} sx={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, pt: '7vh' }}>
            <Framed meme={meme} w={width} h="54vh" gold delay={index * 200}>
              <Box className="fdm-crown" style={{ animationDelay: `${900 + index * 200}ms` }} sx={{ position: 'absolute', left: '50%', top: '-13.5vh', fontSize: '15vh', lineHeight: 1, filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.5))' }}>
                👑
              </Box>
            </Framed>
            <WinnerName meme={meme} players={players} />
          </Box>
        ))}
        {others.length > 0 && (
          <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 3, width: '22vw' }}>
            {others.map((meme, index) => (
              <Box key={meme.pos} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                <Framed meme={meme} w="20vw" h="24vh" delay={500 + index * 200} tilt={index ? -2 : 2} />
                <Typography noWrap sx={{ fontSize: SMALL, fontWeight: 700, lineHeight: 1.1, maxWidth: '100%' }}>
                  {index + 2}º {nameOf(players, meme.author)} <Box component="span" sx={{ color: GOLD }}>+{meme.points}</Box>
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  )
}

function WinnerName({ meme, players }: { meme: FdmBest; players: HPlayer[] }) {
  const name = nameOf(players, meme.author)
  return (
    <Box className="fdm-pop" style={{ animationDelay: '1100ms' }} sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 3, py: 1, borderRadius: 999, background: PANEL, border: `4px solid ${GOLD}` }}>
      <Avatar id={meme.author} name={name} size={74} />
      <Typography noWrap sx={{ fontFamily: TITLE, fontSize: 'clamp(2.4rem, 3.4vw, 4rem)', lineHeight: 1, maxWidth: '30vw' }}>
        {name}
      </Typography>
      <Typography sx={{ fontFamily: NUMBER, fontSize: 'clamp(2.2rem, 3vw, 3.6rem)', lineHeight: 1, color: GOLD, whiteSpace: 'nowrap' }}>
        +{meme.points} +{CROWN_POINTS}👑
      </Typography>
    </Box>
  )
}

/** Raios dourados girando atrás do vencedor. */
function Rays() {
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', overflow: 'visible', pointerEvents: 'none' }}>
      <Box
        className="fdm-rays"
        sx={{
          width: '110vh',
          height: '110vh',
          flexShrink: 0,
          borderRadius: '50%',
          opacity: 0.28,
          background: `repeating-conic-gradient(${GOLD} 0deg 9deg, transparent 9deg 24deg)`,
          maskImage: 'radial-gradient(circle, #000 20%, transparent 68%)',
        }}
      />
    </Box>
  )
}

function Scoreboard({ state, players }: BoardProps) {
  const table = finalAwards(state).ranking
  const columns = scoreColumns(table.length)
  const rows = Math.ceil(table.length / columns)
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, justifyContent: 'center' }}>
      <Box sx={{ textAlign: 'center' }}>
        <Typography sx={{ fontFamily: TITLE, fontSize: 'clamp(3.2rem, 5vw, 6rem)', lineHeight: 1, color: ACCENT.main }}>Placar</Typography>
        <Typography sx={{ fontSize: SMALL, color: 'var(--text-secondary)', mt: 1 }}>
          {state.totalRounds - state.round === 1 ? 'A próxima rodada é a última!' : `Faltam ${state.totalRounds - state.round} rodadas`}
        </Typography>
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridAutoFlow: 'column',
          gridTemplateRows: `repeat(${rows}, auto)`,
          gridTemplateColumns: `repeat(${columns}, minmax(0, ${columns === 1 ? '900px' : '1fr'}))`,
          justifyContent: 'center',
          gap: '14px 28px',
        }}
      >
        {table.map((entry, index) => {
          const name = nameOf(players, entry.id)
          const gained = state.gained[String(entry.id)] ?? 0
          const first = entry.place === 1 && entry.score > 0
          return (
            <Box key={entry.id} className="animate-slide-up" style={{ animationDelay: `${index * 70}ms` }} sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2.5, py: 1, minWidth: 0, borderRadius: '18px', background: PANEL, border: `3px solid ${first ? GOLD : 'rgba(255,255,255,0.12)'}` }}>
              <Typography sx={{ fontFamily: NUMBER, fontSize: '2.6rem', lineHeight: 1, minWidth: '1.6em', color: first ? GOLD : 'var(--text-secondary)' }}>{entry.place}º</Typography>
              <Avatar id={entry.id} name={name} size={62} />
              <Typography noWrap sx={{ flex: 1, minWidth: 0, fontSize: 'clamp(1.9rem, 2.2vw, 2.6rem)', fontWeight: 700 }}>{name}</Typography>
              {gained > 0 && <Typography sx={{ fontFamily: NUMBER, fontSize: '1.9rem', color: VIRADA_COLORS.green }}>+{gained}</Typography>}
              <Typography sx={{ fontFamily: NUMBER, fontSize: '3rem', lineHeight: 1, color: GOLD }}>{entry.score}</Typography>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Fim: pódio e galeria da noite
// ---------------------------------------------------------------------------

function FinalBoard({ state, players }: BoardProps) {
  const { ranking, champions } = finalAwards(state)
  const [star, ...rest] = state.gallery
  // O pódio desenha 2º, 1º, 3º; do quarto em diante, uma lista embaixo.
  const podium = [ranking[1], ranking[0], ranking[2]].filter(Boolean)
  const heights: Record<number, string> = { 1: '25vh', 2: '17vh', 3: '11vh' }
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography className="animate-slide-up" noWrap sx={{ textAlign: 'center', fontFamily: TITLE, fontSize: 'clamp(3rem, 4.6vw, 5.4rem)', lineHeight: 1.05, color: GOLD, textShadow: '0 0 34px rgba(255, 210, 63, 0.5)' }}>
        {champions.length === 1 ? `${nameOf(players, champions[0])} venceu a noite!` : champions.length > 1 ? 'Empate no topo da fábrica!' : 'A fábrica fechou!'}
      </Typography>
      <Box sx={{ flex: 1, display: 'grid', gridTemplateColumns: star ? 'minmax(0, 5fr) minmax(0, 7fr)' : 'minmax(0, 1fr)', gap: 5, alignItems: 'center' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 2 }}>
            {podium.map((entry) => {
              const name = nameOf(players, entry.id)
              const gold = entry.place === 1
              return (
                <Box key={entry.id} sx={{ width: '32%', maxWidth: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
                  <Box className={gold ? 'animate-hop' : undefined}>
                    <Avatar id={entry.id} name={name} size={gold ? 150 : 112} />
                  </Box>
                  <Typography noWrap sx={{ fontFamily: TITLE, fontSize: 'clamp(2rem, 2.5vw, 3rem)', lineHeight: 1.2, maxWidth: '100%' }}>{name}</Typography>
                  <Box
                    className="fdm-rise"
                    style={{ animationDelay: `${(3 - Math.min(3, entry.place)) * 350}ms` }}
                    sx={{ width: '100%', height: heights[entry.place] ?? '11vh', borderRadius: '16px 16px 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: gold ? '#3a2600' : '#fffaf0', background: gold ? `linear-gradient(180deg, #ffe9b0, ${GOLD})` : 'linear-gradient(180deg, #4d47a3, #2a2568)' }}
                  >
                    <Typography sx={{ color: 'inherit', fontFamily: NUMBER, fontSize: '3.4rem', lineHeight: 1 }}>{entry.place}º</Typography>
                    <Typography sx={{ color: 'inherit', fontFamily: NUMBER, fontSize: '2.3rem', lineHeight: 1 }}>{entry.score}</Typography>
                  </Box>
                </Box>
              )
            })}
          </Box>
          {ranking.length > 3 && (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '4px 26px' }}>
              {ranking.slice(3).map((entry) => (
                <Typography key={entry.id} component="div" sx={{ display: 'flex', gap: 1.2, fontSize: 'clamp(1.6rem, 1.8vw, 2.1rem)', lineHeight: 1.25, minWidth: 0 }}>
                  <Box component="span" sx={{ color: 'var(--text-secondary)' }}>{entry.place}º</Box>
                  <Box component="span" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 700 }}>
                    {nameOf(players, entry.id)}
                  </Box>
                  <Box component="span" sx={{ color: GOLD, fontWeight: 700 }}>{entry.score}</Box>
                </Typography>
              ))}
            </Box>
          )}
        </Box>
        {star && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, minWidth: 0 }}>
            <Typography noWrap sx={{ fontFamily: TITLE, fontSize: 'clamp(2.1rem, 2.6vw, 3.1rem)', lineHeight: 1, color: ACCENT.light, maxWidth: '100%' }}>
              👑 Meme da noite: {nameOf(players, star.author)}
            </Typography>
            <Framed meme={star} w="50vw" h={rest.length ? '46vh' : '66vh'} gold delay={700} />
            {rest.length > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2.5 }}>
                {rest.slice(0, 4).map((meme, index) => (
                  <Box key={`${meme.round}-${meme.pos}`} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75, width: '12vw' }}>
                    <Framed meme={meme} w="11vw" h="17vh" delay={1100 + index * 180} tilt={index % 2 ? 2 : -2} />
                    <Typography noWrap sx={{ fontSize: 'clamp(1.5rem, 1.6vw, 1.9rem)', fontWeight: 700, lineHeight: 1.1, maxWidth: '100%' }}>{nameOf(players, meme.author)}</Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Box>
  )
}
