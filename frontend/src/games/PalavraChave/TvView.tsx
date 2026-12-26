import type { ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { useMusic } from '../../halloween/audio'
import { Confetti } from '../ui'
import Board from './Board'
import { useMoment, useServerNow, useTableSounds } from './hooks'
import { GOLD, OWNER_TONE, PACKS, PINK, TEAM_NAME, TITLE_FONT, WORD_FONT, timerLabel } from './look'
import { Face, OwnerSymbol, PersonChip, SecondsTo, TurnClock } from './pieces'
import type { Table, Team } from './types'
import {
  FREE_GUESSES,
  TEAMS,
  clueHistory,
  countLabel,
  funnyStats,
  membersOf,
  nameOf,
  otherTeam,
  type ClueRecord,
  type Moment,
} from './view'

/**
 * TV do Palavra-Chave (1920×1080, sem rolagem): a dica enorme em cima, o
 * quadro 5×5 no meio, um time de cada lado e as dicas passadas embaixo.
 * O gabarito só aparece aqui depois do fim.
 */
export default function TvView({ table, code }: { table: Table; code: string }) {
  const moment = useMoment(table)
  const now = useServerNow(table.nowTs, 500)
  useTableSounds(table)

  const playing = table.phase === 'clue' || table.phase === 'guess'
  const rush = playing && table.deadlineTs !== null && table.deadlineTs - now <= 15
  const drama = moment?.kind === 'dead'
  useMusic(table.phase === 'ended' ? (drama ? null : 'festa') : rush ? 'contagem' : 'virada')

  return (
    <Box
      sx={{
        height: '100vh',
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.6vh',
        px: '1.6vw',
        py: '2vh',
        background: playing
          ? `radial-gradient(ellipse 70% 60% at ${table.turnTeam === 'azul' ? '0%' : '100%'} 20%, ${OWNER_TONE[table.turnTeam].main}44, transparent 70%), var(--bg-veil)`
          : 'var(--bg-veil)',
        transition: 'background 600ms ease',
      }}
    >
      {table.phase === 'setup' && <TvSetup table={table} code={code} />}
      {playing && <TvPlay table={table} code={code} moment={moment} />}
      {table.phase === 'ended' && !drama && <TvEnd table={table} code={code} />}
      {drama && <DeadWord table={table} moment={moment} />}
    </Box>
  )
}

function RoomTag({ code }: { code: string }) {
  return (
    <Typography sx={{ fontWeight: 700, fontSize: '1.5vw', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
      Sala{' '}
      <Box component="span" sx={{ fontFamily: 'var(--font-numeric)', letterSpacing: '0.1em', color: 'var(--text-primary)', fontSize: '2vw' }}>
        {code}
      </Box>
    </Typography>
  )
}

// ---------------------------------------------------------------------------
// Arrumação da mesa
// ---------------------------------------------------------------------------

function TvSetup({ table, code }: { table: Table; code: string }) {
  const pack = PACKS.find((item) => item.key === table.options.pack) ?? PACKS[0]
  const played = table.wins.azul + table.wins.vermelho > 0
  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography component="h1" sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '4.4vw', lineHeight: 1, color: GOLD, textShadow: '0 4px 0 rgba(0,0,0,0.4)' }}>
          Palavra-Chave
        </Typography>
        <RoomTag code={code} />
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '1fr 24vw 1fr', gap: '1.6vw' }}>
        <SetupTeam table={table} team="azul" />
        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '2.4vh', textAlign: 'center' }}>
          {played ? (
            <Box sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '7vw', lineHeight: 1 }}>
              <Box component="span" sx={{ color: OWNER_TONE.azul.light }}>{table.wins.azul}</Box>
              <Box component="span" sx={{ color: 'var(--text-muted)', mx: '0.12em' }}>×</Box>
              <Box component="span" sx={{ color: OWNER_TONE.vermelho.main }}>{table.wins.vermelho}</Box>
            </Box>
          ) : (
            <Typography sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '7vw', lineHeight: 1, color: PINK, animation: 'float 4s ease-in-out infinite' }}>
              VS
            </Typography>
          )}
          <Box sx={{ display: 'grid', gap: '1.4vh', fontSize: '1.7vw', fontWeight: 700, color: '#fffaf0' }}>
            <span>{pack.label}</span>
            <span>⏱️ {timerLabel(table.options.seconds)}</span>
          </Box>
          <Typography sx={{ fontSize: '1.55vw', fontWeight: 600, lineHeight: 1.3, color: 'var(--text-secondary)' }}>
            Pelo celular dá para trocar de time e virar 👑 mestre.
          </Typography>
          <Typography sx={{ fontSize: '1.55vw', fontWeight: 700, color: GOLD, animation: 'twinkle 2.4s ease-in-out infinite' }}>
            O host aperta “Começar”
          </Typography>
        </Box>
        <SetupTeam table={table} team="vermelho" />
      </Box>
    </>
  )
}

function SetupTeam({ table, team }: { table: Table; team: Team }) {
  const tone = OWNER_TONE[team]
  const people = membersOf(table, team)
  const compact = people.length > 6
  return (
    <Box
      sx={{
        minHeight: 0,
        overflow: 'hidden',
        borderRadius: '1.6vw',
        border: `4px solid ${tone.main}`,
        background: `linear-gradient(170deg, ${tone.main}55, rgba(8, 10, 36, 0.78) 45%)`,
        p: '1.6vw',
        display: 'flex',
        flexDirection: 'column',
        gap: '2vh',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '1vw', fontSize: '3.6vw' }}>
        <OwnerSymbol owner={team} color={tone.light} />
        <Typography sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '3.4vw', lineHeight: 1, color: tone.light }}>
          Time {TEAM_NAME[team]}
        </Typography>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: compact ? '1fr 1fr' : '1fr', gap: compact ? '1.6vh 1vw' : '1.8vh', alignContent: 'start' }}>
        {people.map((seat) => (
          <Box key={seat.id} className="animate-pop-in">
            <PersonChip
              seat={seat}
              crown={table.masters[team] === seat.id}
              size={compact ? '3.4vw' : '4.8vw'}
              font={compact ? '1.7vw' : '2.5vw'}
              note={table.masters[team] === seat.id ? 'mestre' : undefined}
            />
          </Box>
        ))}
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Partida
// ---------------------------------------------------------------------------

function TvPlay({ table, code, moment }: { table: Table; code: string; moment: Moment | null }) {
  const history = clueHistory(table.log).slice(-8)
  return (
    <>
      <Box sx={{ height: '17.5vh', flexShrink: 0, position: 'relative' }}>
        <CluePanel table={table} />
        {moment && <Shout key={moment.id} moment={moment} />}
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '14.5vw minmax(0, 1fr) 14.5vw', gap: '1.4vw' }}>
        <TeamColumn table={table} team="azul" />
        <Board table={table} gap="1.1vh 0.6vw" fingerSize="2.9vw" maxWord={25} />
        <TeamColumn table={table} team="vermelho" />
      </Box>
      <Box sx={{ height: '5.4vh', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '0.8vw', overflow: 'hidden' }}>
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', gap: '0.7vw', overflow: 'hidden', justifyContent: 'center' }}>
          {history.length === 0 && (
            <Typography sx={{ fontSize: '1.4vw', fontWeight: 600, color: 'var(--text-secondary)' }}>
              As dicas passadas ficam aqui. ☠️ A palavra morta perde na hora!
            </Typography>
          )}
          {history.map((clue) => (
            <HistoryChip key={clue.id} clue={clue} />
          ))}
        </Box>
        <RoomTag code={code} />
      </Box>
    </>
  )
}

function CluePanel({ table }: { table: Table }) {
  const team = table.turnTeam
  const tone = OWNER_TONE[team]
  const { clue, ask } = table
  const master = table.seats.find((seat) => seat.id === table.masters[team])
  return (
    <Box
      sx={{
        height: '100%',
        borderRadius: '1.4vw',
        border: `4px solid ${tone.main}`,
        background: `linear-gradient(100deg, ${tone.deep}dd, rgba(12, 9, 40, 0.92) 55%)`,
        display: 'flex',
        alignItems: 'center',
        gap: '1.8vw',
        px: '1.8vw',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '1vw', flexShrink: 0, maxWidth: '26vw' }}>
        {master && <Face seat={master} size="6vw" ring={GOLD} />}
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontSize: '1.45vw', fontWeight: 700, color: tone.light, lineHeight: 1.2 }}>
            👑 Mestre {TEAM_NAME[team]}
          </Typography>
          <Typography noWrap sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '2.5vw', lineHeight: 1.05, color: '#fffaf0' }}>
            {master?.name ?? 'Sem mestre'}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
        {clue ? (
          <ClueWord key={`${clue.word}-${table.log.length}`} word={clue.word} count={clue.count} light={tone.light} main={tone.main} ink={tone.ink} />
        ) : (
          <Typography sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '3.6vw', lineHeight: 1.1, color: '#fffaf0' }}>
            Pensando na dica…
            <Box component="span" sx={{ display: 'block', fontSize: '1.6vw', fontWeight: 600, color: 'var(--text-secondary)', mt: 0.5 }}>
              Cara de nada, hein, mestre. Sobrancelha também é dica!
            </Box>
          </Typography>
        )}
      </Box>
      <Box sx={{ flexShrink: 0, textAlign: 'center', display: 'flex', alignItems: 'center', gap: '1.2vw' }}>
        {ask ? (
          <Box sx={{ maxWidth: '20vw' }}>
            <Typography sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '1.9vw', lineHeight: 1.1, color: '#ff9cc8' }}>
              {nameOf(table, ask.playerId)} quer {table.board[ask.index]?.word}
            </Typography>
            <Typography sx={{ fontSize: '1.45vw', fontWeight: 700, color: '#fffaf0' }}>
              Alguém concorda? <SecondsTo table={table} at={ask.readyTs} />
            </Typography>
          </Box>
        ) : clue ? (
          <Box>
            <Typography sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '4.2vw', lineHeight: 0.95, color: '#fffaf0' }}>
              {table.guessesLeft >= FREE_GUESSES - 9 ? '∞' : table.guessesLeft}
            </Typography>
            <Typography sx={{ fontSize: '1.35vw', fontWeight: 700, color: 'var(--text-secondary)' }}>
              {table.guessesLeft === 1 ? 'palpite' : 'palpites'}
            </Typography>
          </Box>
        ) : null}
        <TurnClock table={table} size="1.9vw" />
      </Box>
    </Box>
  )
}

function ClueWord({ word, count, light, main, ink }: { word: string; count: number; light: string; main: string; ink: string }) {
  // Dica comprida encolhe para nunca quebrar linha.
  const size = Math.min(7.4, 74 / Math.max(6, word.length + 2))
  return (
    <Box className="animate-pop-in" sx={{ display: 'inline-flex', alignItems: 'center', gap: '0.28em', fontSize: `${size}vw`, lineHeight: 1 }}>
      <Box component="span" sx={{ fontFamily: WORD_FONT, color: light, textShadow: '0 0.05em 0 rgba(0,0,0,0.45)', whiteSpace: 'nowrap', pt: '0.08em' }}>
        {word}
      </Box>
      <Box
        component="span"
        sx={{
          fontFamily: TITLE_FONT,
          fontWeight: 700,
          fontSize: '0.78em',
          minWidth: '1.35em',
          height: '1.35em',
          borderRadius: '0.35em',
          display: 'grid',
          placeItems: 'center',
          background: main,
          color: ink,
        }}
      >
        {countLabel(count)}
      </Box>
    </Box>
  )
}

function TeamColumn({ table, team }: { table: Table; team: Team }) {
  const tone = OWNER_TONE[team]
  const active = table.turnTeam === team
  const people = membersOf(table, team)
  const dense = people.length > 6
  return (
    <Box
      sx={{
        minHeight: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.2vh',
        borderRadius: '1.2vw',
        p: '0.9vw',
        border: '3px solid',
        borderColor: active ? tone.main : 'rgba(255,255,255,0.12)',
        background: active ? `linear-gradient(180deg, ${tone.main}4d, rgba(8,10,36,0.7) 60%)` : 'rgba(8,10,36,0.6)',
        transition: 'border-color 400ms ease, background 400ms ease',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.6vw', fontSize: '2.3vw' }}>
        <OwnerSymbol owner={team} color={tone.light} />
        <Typography sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '2.1vw', lineHeight: 1, color: tone.light }}>{TEAM_NAME[team]}</Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: '0.5vw' }}>
        <Typography key={table.remaining[team]} className="animate-pop-in" sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '6.4vw', lineHeight: 0.85, color: '#fffaf0' }}>
          {table.remaining[team]}
        </Typography>
        <Typography sx={{ fontSize: '1.4vw', fontWeight: 700, lineHeight: 1, color: 'var(--text-secondary)' }}>
          {table.remaining[team] === 1 ? 'falta' : 'faltam'}
        </Typography>
      </Box>
      <Box sx={{ display: 'grid', gap: dense ? '0.75vh' : '1.2vh', alignContent: 'start', mt: '0.6vh' }}>
        {people.map((seat) => (
          <PersonChip key={seat.id} seat={seat} crown={table.masters[team] === seat.id} size={dense ? 42 : 52} font={dense ? '1.25vw' : '1.5vw'} />
        ))}
      </Box>
      <Typography sx={{ mt: 'auto', fontSize: '1.35vw', fontWeight: 700, textAlign: 'center', color: active ? tone.light : 'var(--text-muted)' }}>
        {active ? (table.phase === 'clue' ? '👑 vez do mestre' : '👆 escolhendo') : '🤐 só olhando'}
      </Typography>
    </Box>
  )
}

function HistoryChip({ clue }: { clue: ClueRecord }) {
  const tone = OWNER_TONE[clue.team]
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5vw',
        flexShrink: 0,
        px: '0.9vw',
        height: '4.6vh',
        borderRadius: '999px',
        border: `2px solid ${tone.main}`,
        background: 'rgba(8,10,36,0.75)',
        fontSize: '1.4vw',
      }}
    >
      <OwnerSymbol owner={clue.team} color={tone.light} size="1.2vw" />
      <Box component="span" sx={{ fontFamily: WORD_FONT, fontSize: '1.7vw', color: '#fffaf0', lineHeight: 1, pt: '0.1em' }}>
        {clue.word} {countLabel(clue.count)}
      </Box>
      {clue.hits.map((owner, position) => (
        <Box
          key={position}
          component="span"
          sx={{ width: '1.5vw', height: '1.5vw', borderRadius: '50%', display: 'grid', placeItems: 'center', background: OWNER_TONE[owner].main, border: '1px solid rgba(255,255,255,0.5)' }}
        >
          <OwnerSymbol owner={owner} size="0.95vw" />
        </Box>
      ))}
    </Box>
  )
}

/** O grito da jogada, por cima da dica durante uns segundos. */
function Shout({ moment }: { moment: Moment }) {
  const rival = OWNER_TONE[otherTeam(moment.team)]
  const tone =
    moment.kind === 'hit' || moment.kind === 'clue'
      ? OWNER_TONE[moment.team]
      : moment.kind === 'rival'
        ? rival
        : moment.kind === 'dead'
          ? OWNER_TONE.assassino
          : OWNER_TONE.neutro
  // A dica nova já entra enorme no painel: não precisa de grito.
  if (moment.kind === 'clue') return null
  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        borderRadius: '1.4vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1.6vw',
        background: `linear-gradient(100deg, ${tone.deep}, ${tone.main})`,
        color: tone.ink,
        border: `4px solid ${tone.light}`,
        animation: moment.kind === 'rival' ? 'popIn 320ms ease both, shakeX 480ms ease 320ms' : 'popIn 320ms ease both',
        zIndex: 5,
      }}
    >
      {moment.kind === 'hit' && <OwnerSymbol owner={moment.team} size="6vw" />}
      {moment.kind === 'rival' && <OwnerSymbol owner={otherTeam(moment.team)} size="6vw" />}
      {moment.kind === 'neutral' && <OwnerSymbol owner="neutro" size="6vw" />}
      <Box>
        <Typography sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '4.8vw', lineHeight: 1, color: 'inherit' }}>{moment.title}</Typography>
        <Typography sx={{ fontSize: '1.9vw', fontWeight: 700, color: 'inherit', opacity: 0.92 }}>{moment.detail}</Typography>
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Fim
// ---------------------------------------------------------------------------

/** A palavra morta: a tela apaga, a caveira cresce devagar. Drama, sem susto. */
function DeadWord({ table, moment }: { table: Table; moment: Moment }) {
  const winner = table.winner ?? otherTeam(moment.team)
  const word = moment.index !== null ? table.board[moment.index]?.word : ''
  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '2vh',
        textAlign: 'center',
        background: 'radial-gradient(circle at 50% 42%, #3a1038 0%, #0d0717 55%, #050209 100%)',
        animation: 'fadeIn 900ms ease both',
      }}
    >
      <Box sx={{ animation: 'pcSkull 5s ease-out both', '@keyframes pcSkull': { from: { transform: 'scale(0.55)', opacity: 0 }, '35%': { opacity: 1 }, to: { transform: 'scale(1.06)', opacity: 1 } } }}>
        <OwnerSymbol owner="assassino" size="17vw" color="#ff7fb4" />
      </Box>
      <Typography sx={{ fontFamily: WORD_FONT, fontSize: '9vw', lineHeight: 0.95, color: '#fffaf0', animation: 'slideUp 700ms ease 900ms both' }}>{word}</Typography>
      <Typography sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '3.4vw', color: '#ff7fb4', animation: 'slideUp 700ms ease 1700ms both' }}>
        era a palavra morta
      </Typography>
      <Typography sx={{ fontSize: '2.3vw', fontWeight: 700, color: OWNER_TONE[winner].light, animation: 'slideUp 700ms ease 2900ms both' }}>
        {nameOf(table, table.log[table.log.length - 1]?.playerId)} deu a vitória ao time {TEAM_NAME[winner]}. Acontece!
      </Typography>
    </Box>
  )
}

function TvEnd({ table, code }: { table: Table; code: string }) {
  const winner = table.winner ?? 'azul'
  const tone = OWNER_TONE[winner]
  const stats = funnyStats(table)
  const people = membersOf(table, winner)
  return (
    <>
      <Confetti />
      <Box sx={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 36vw', gap: '1.8vw' }}>
        <Box sx={{ minHeight: 0, display: 'flex', flexDirection: 'column', gap: '1.6vh' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '1.4vw', fontSize: '1.6vw', fontWeight: 700, minHeight: '4vh' }}>
            {table.fullKey ? (
              (['azul', 'vermelho', 'neutro', 'assassino'] as const).map((owner) => (
                <Box key={owner} sx={{ display: 'inline-flex', alignItems: 'center', gap: '0.5vw' }}>
                  <Box sx={{ width: '2.2vw', height: '2.2vw', borderRadius: '0.5vw', display: 'grid', placeItems: 'center', background: OWNER_TONE[owner].main, border: `2px solid ${OWNER_TONE[owner].light}` }}>
                    <OwnerSymbol owner={owner} size="1.5vw" color={owner === 'assassino' ? '#ff7fb4' : undefined} />
                  </Box>
                  {owner === 'neutro' ? 'De ninguém' : owner === 'assassino' ? 'Palavra morta' : TEAM_NAME[owner]}
                </Box>
              ))
            ) : (
              <span>
                🤫 O gabarito aparece em <SecondsTo table={table} at={table.revealTs ?? 0} />…
              </span>
            )}
          </Box>
          <Box sx={{ flex: 1, minHeight: 0 }}>
            <Board table={table} known={table.fullKey} gap="1vh 0.6vw" maxWord={25} />
          </Box>
        </Box>
        <Box
          sx={{
            minHeight: 0,
            overflow: 'hidden',
            borderRadius: '1.6vw',
            border: `4px solid ${tone.main}`,
            background: `linear-gradient(170deg, ${tone.main}66, rgba(8,10,36,0.85) 50%)`,
            p: '1.6vw',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.4vh',
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1vw' }}>
              <Box sx={{ animation: 'float 3.6s ease-in-out infinite' }}>
                <OwnerSymbol owner={winner} size="4.4vw" color={tone.light} />
              </Box>
              <Typography sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '3.4vw', lineHeight: 1.05, color: tone.light, whiteSpace: 'nowrap' }}>
                {TEAM_NAME[winner]} venceu!
              </Typography>
            </Box>
            <Typography sx={{ fontSize: '1.55vw', fontWeight: 600, color: 'var(--text-secondary)' }}>
              {table.lossReason === 'assassino' ? 'O rival achou a palavra morta.' : 'Achou todas as palavras primeiro.'}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1vh 0.6vw' }}>
            {people.map((seat, position) => (
              <Box key={seat.id} sx={{ width: '7.4vw', textAlign: 'center', animation: 'hop 1.8s ease-in-out infinite', animationDelay: `${position * 0.14}s` }}>
                <Face seat={seat} size={people.length > 4 ? '3.7vw' : '5.2vw'} ring={table.masters[winner] === seat.id ? GOLD : undefined} />
                <Typography noWrap sx={{ fontSize: '1.3vw', fontWeight: 700, lineHeight: 1.2, color: '#fffaf0' }}>{seat.name}</Typography>
              </Box>
            ))}
          </Box>
          <Box sx={{ display: 'grid', gap: '1vh', mt: 'auto' }}>
            {stats.map((stat) => (
              <StatLine key={stat.label} icon={stat.icon} label={stat.label} who={nameOf(table, stat.playerId)}>
                {stat.value}
              </StatLine>
            ))}
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '1.5vw', fontWeight: 700 }}>
            <span>
              Placar da noite:{' '}
              {TEAMS.map((team, position) => (
                <Box key={team} component="span" sx={{ color: OWNER_TONE[team].light }}>
                  {position > 0 && <Box component="span" sx={{ color: 'var(--text-muted)' }}> × </Box>}
                  {table.wins[team]}
                </Box>
              ))}
            </span>
            <RoomTag code={code} />
          </Box>
        </Box>
      </Box>
    </>
  )
}

function StatLine({ icon, label, who, children }: { icon: string; label: string; who: string; children: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '1vw', borderRadius: '1vw', background: 'rgba(8,10,36,0.6)', px: '1vw', py: '0.9vh' }}>
      <Box sx={{ fontSize: '2.4vw', lineHeight: 1 }}>{icon}</Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography noWrap sx={{ fontSize: '1.6vw', fontWeight: 700, lineHeight: 1.15, color: '#fffaf0' }}>
          {label}: <Box component="span" sx={{ color: GOLD }}>{who}</Box>
        </Typography>
        <Typography noWrap sx={{ fontSize: '1.35vw', fontWeight: 600, lineHeight: 1.15, color: 'var(--text-secondary)' }}>{children}</Typography>
      </Box>
    </Box>
  )
}
