import { useRef, useState, type ReactNode } from 'react'
import { Box, Button, Typography } from '@mui/material'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import { useHideFloatingSoundButton, useReducedMotion } from '../../halloween/ui'
import { haptic } from '../utils'
import type { PhoneActions } from './actions'
import Board from './Board'
import HostSheet from './HostSheet'
import { useMoment, usePhoneBuzz } from './hooks'
import { GOLD, OWNER_TONE, PINK, TEAM_NAME, TITLE_FONT, WORD_FONT } from './look'
import PhoneSetup from './PhoneSetup'
import { bigButton, softButton } from './phoneStyles'
import { Face, OwnerSymbol, SecondsTo, TurnClock } from './pieces'
import type { Owner, Table, Team } from './types'
import {
  TEAMS,
  clueHistory,
  clueProblem,
  countLabel,
  funnyStats,
  guessesLabel,
  membersOf,
  nameOf,
  otherTeam,
  roleOf,
  teamOf,
  undoLabel,
} from './view'

type PhoneViewProps = {
  table: Table
  code: string
  myId: number | null
  /** O gabarito, só no celular do mestre. */
  myKey: Owner[] | null
  isBoss: boolean
  busy: boolean
  error: string
  actions: PhoneActions
  onBack: () => void
}

/** Toque de novo confirma, mas não o toque duplo de quem só queria apontar. */
const RETAP_MS = 700

/**
 * Celular do Palavra-Chave. O agente aponta e confirma; o mestre vê o
 * gabarito e manda a dica; o host ganha a engrenagem para corrigir.
 */
export default function PhoneView({ table, code, myId, myKey, isBoss, busy, error, actions, onBack }: PhoneViewProps) {
  const [sheet, setSheet] = useState(false)
  usePhoneBuzz(table, myId)
  // O som sai na TV; no celular o botão flutuante cobriria as palavras.
  useHideFloatingSoundButton()
  const role = roleOf(table, myId)

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        maxWidth: 520,
        mx: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        px: 1,
        pt: 0.75,
        pb: 1.5,
        overflowX: 'hidden',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Button aria-label="Voltar para a sala" onClick={onBack} sx={{ minWidth: 40, width: 40, height: 40, p: 0, color: 'var(--text-secondary)' }}>
          <ArrowBackRoundedIcon />
        </Button>
        <Typography component="h1" noWrap sx={{ flex: 1, fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '1.2rem', lineHeight: 1, color: GOLD }}>
          Palavra-Chave
        </Typography>
        <Typography sx={{ fontFamily: 'var(--font-numeric)', fontSize: '1.15rem', letterSpacing: '0.08em', color: 'var(--text-secondary)' }}>{code}</Typography>
        {isBoss && table.phase !== 'setup' && (
          <Button onClick={() => setSheet(true)} sx={{ ...softButton, minWidth: 0, minHeight: 38, px: 1.25, py: 0, ml: 0.5, fontSize: '0.92rem' }}>
            🛠️ Host
          </Button>
        )}
      </Box>

      {error && (
        <Box role="alert" key={error} className="animate-shake" sx={{ px: 1.5, py: 1, borderRadius: 2, border: `1px solid ${PINK}`, background: 'rgba(90, 14, 60, 0.85)', fontWeight: 700, fontSize: '1rem', lineHeight: 1.25 }}>
          {error}
        </Box>
      )}

      {table.phase === 'setup' ? (
        <PhoneSetup table={table} myId={myId} isBoss={isBoss} busy={busy} actions={actions} />
      ) : table.phase === 'ended' ? (
        <PhoneEnd table={table} myId={myId} isBoss={isBoss} busy={busy} actions={actions} />
      ) : (
        <>
          <Score table={table} mine={teamOf(table, myId)} />
          {role === 'none' && <LateJoin table={table} busy={busy} actions={actions} />}
          {role === 'master' && <MasterPlay table={table} myId={myId} myKey={myKey} busy={busy} actions={actions} />}
          {(role === 'agent' || role === 'watcher' || role === 'none') && (
            <AgentPlay table={table} myId={myId} watching={role !== 'agent'} busy={busy} actions={actions} />
          )}
        </>
      )}
      {isBoss && <HostSheet open={sheet} table={table} busy={busy} actions={actions} onClose={() => setSheet(false)} />}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Pedaços comuns
// ---------------------------------------------------------------------------

function Score({ table, mine }: { table: Table; mine: Team | null }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.75 }}>
      {TEAMS.map((team) => {
        const tone = OWNER_TONE[team]
        const active = table.turnTeam === team
        return (
          <Box
            key={team}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              px: 1,
              height: 38,
              borderRadius: 2,
              border: `2px solid ${active ? tone.main : 'rgba(255,255,255,0.14)'}`,
              background: active ? `linear-gradient(100deg, ${tone.deep}, ${tone.main}66)` : 'rgba(8,10,36,0.65)',
            }}
          >
            <OwnerSymbol owner={team} size={20} color={tone.light} />
            <Typography noWrap sx={{ flex: 1, fontWeight: 700, fontSize: '0.98rem' }}>
              {TEAM_NAME[team]}
              {mine === team && ' (você)'}
            </Typography>
            <Typography aria-label={`faltam ${table.remaining[team]}`} sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '1.35rem', lineHeight: 1 }}>
              {table.remaining[team]}
            </Typography>
          </Box>
        )
      })}
    </Box>
  )
}

function CluePanel({ table, children }: { table: Table; children?: ReactNode }) {
  const tone = OWNER_TONE[table.turnTeam]
  const { clue } = table
  const master = table.masters[table.turnTeam]
  return (
    <Box
      sx={{
        minHeight: 66,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1.25,
        py: 0.75,
        borderRadius: 2.5,
        border: `2px solid ${tone.main}`,
        background: `linear-gradient(100deg, ${tone.deep}cc, rgba(12, 9, 40, 0.9) 70%)`,
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }} aria-live="polite">
        {children ??
          (clue ? (
            <>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography
                  sx={{
                    fontFamily: WORD_FONT,
                    fontSize: `${Math.min(2.3, 24 / Math.max(8, clue.word.length))}rem`,
                    lineHeight: 1,
                    color: tone.light,
                    whiteSpace: 'nowrap',
                    pt: '0.08em',
                  }}
                >
                  {clue.word}
                </Typography>
                <Box sx={{ minWidth: 34, height: 34, borderRadius: 1.5, display: 'grid', placeItems: 'center', background: tone.main, color: tone.ink, fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '1.3rem' }}>
                  {countLabel(clue.count)}
                </Box>
              </Box>
              <Typography noWrap sx={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-secondary)', lineHeight: 1.2 }}>
                de {nameOf(table, clue.playerId ?? master)} · {guessesLabel(table.guessesLeft)}
              </Typography>
            </>
          ) : (
            <Typography sx={{ fontWeight: 700, fontSize: '1.08rem', lineHeight: 1.25 }}>
              👑 {nameOf(table, master)} está pensando na dica do {TEAM_NAME[table.turnTeam]}…
            </Typography>
          ))}
      </Box>
      <TurnClock table={table} size="1.05rem" />
    </Box>
  )
}

/** A última carta virada, por uns segundos, no lugar da dica. */
function MomentLine({ table }: { table: Table }) {
  const moment = useMoment(table)
  const reduced = useReducedMotion()
  if (!moment || moment.kind === 'clue') return null
  const owner: Owner =
    moment.kind === 'hit' ? moment.team : moment.kind === 'rival' ? otherTeam(moment.team) : moment.kind === 'dead' ? 'assassino' : 'neutro'
  const tone = OWNER_TONE[owner]
  return (
    <Box
      key={moment.id}
      role="status"
      sx={{
        position: 'fixed',
        left: 12,
        right: 12,
        top: 12,
        zIndex: 40,
        mx: 'auto',
        maxWidth: 480,
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        px: 1.5,
        py: 1,
        borderRadius: 3,
        color: tone.ink,
        border: `2px solid ${tone.light}`,
        background: `linear-gradient(100deg, ${tone.deep}, ${tone.main})`,
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
        pointerEvents: 'none',
        animation: reduced ? undefined : 'slideDown 280ms ease both',
      }}
    >
      <OwnerSymbol owner={owner} size={30} color={owner === 'assassino' ? '#ff7fb4' : undefined} />
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '1.2rem', lineHeight: 1.1, color: 'inherit' }}>{moment.title}</Typography>
        <Typography noWrap sx={{ fontWeight: 700, fontSize: '0.95rem', color: 'inherit', opacity: 0.92 }}>{moment.detail}</Typography>
      </Box>
    </Box>
  )
}

function Note({ children }: { children: ReactNode }) {
  return (
    <Typography sx={{ textAlign: 'center', fontWeight: 600, fontSize: '1.05rem', lineHeight: 1.3, color: 'var(--text-secondary)', px: 1, py: 0.75 }}>
      {children}
    </Typography>
  )
}

function LateJoin({ table, busy, actions }: { table: Table; busy: boolean; actions: PhoneActions }) {
  return (
    <Box sx={{ p: 1.25, borderRadius: 2.5, background: 'rgba(8,10,36,0.8)', border: '1px solid rgba(255,255,255,0.18)' }}>
      <Typography sx={{ fontWeight: 700, textAlign: 'center', mb: 1 }}>Chegou agora? Entre em um time!</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
        {TEAMS.map((team) => (
          <Button key={team} disabled={busy} onClick={() => actions.setup({ op: 'team', team })} sx={bigButton(OWNER_TONE[team].main, OWNER_TONE[team].ink)}>
            {TEAM_NAME[team]} ({table.teams[team].length})
          </Button>
        ))}
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Agente
// ---------------------------------------------------------------------------

function AgentPlay({
  table,
  myId,
  watching,
  busy,
  actions,
}: {
  table: Table
  myId: number | null
  watching: boolean
  busy: boolean
  actions: PhoneActions
}) {
  const myTeam = teamOf(table, myId)
  const myTurn = !watching && table.phase === 'guess' && myTeam === table.turnTeam
  const mine = myId !== null ? (table.pointers[myId] ?? null) : null
  const pointedAt = useRef({ index: -1, at: 0 })
  // "Parar" também pede dois toques; vale só para esta dica.
  const [passArmed, setPassArmed] = useState<number | null>(null)
  const clueId = clueHistory(table.log).at(-1)?.id ?? 0
  const { ask } = table

  function pick(index: number) {
    if (!myTurn) return
    const now = Date.now()
    if (mine === index) {
      if (now - pointedAt.current.at < RETAP_MS || busy) return
      haptic([15, 40, 25])
      actions.confirm(index)
      return
    }
    pointedAt.current = { index, at: now }
    haptic(15)
    setPassArmed(null)
    actions.point(index)
  }

  const word = mine !== null ? table.board[mine]?.word : null
  const waiting = ask !== null && ask.playerId === myId
  const asked = ask !== null && ask.playerId !== myId && myTurn

  return (
    <>
      <MomentLine table={table} />
      <CluePanel table={table} />
      <Board table={table} cellHeight="clamp(56px, 8.7dvh, 78px)" fingerSize={22} mine={myTurn ? mine : null} onPick={myTurn ? pick : undefined} />

      <Box sx={{ display: 'grid', gap: 1, mt: 0.5 }}>
        {watching && myTeam !== null && <Note>👀 Você já viu o gabarito. Agora é só torcer (sem careta!).</Note>}
        {!watching && !myTurn && (
          <Note>
            {table.phase === 'clue' && myTeam === table.turnTeam
              ? 'Olhe as palavras enquanto o mestre pensa.'
              : `Vez do time ${TEAM_NAME[table.turnTeam]}. Bico calado! 🤐`}
          </Note>
        )}
        {asked && ask && (
          <>
            <Note>
              {nameOf(table, ask.playerId)} quer virar <b style={{ color: '#fffaf0' }}>{table.board[ask.index]?.word}</b>. Vira em{' '}
              <SecondsTo table={table} at={ask.readyTs} />…
            </Note>
            <Button disabled={busy} onClick={() => actions.confirm(ask.index)} sx={bigButton(PINK, '#fffaf0')}>
              👍 Concordo, vira!
            </Button>
          </>
        )}
        {waiting && ask && (
          <>
            <Note>
              Esperando alguém concordar… vira sozinha em <SecondsTo table={table} at={ask.readyTs} />.
            </Note>
            <Button onClick={() => actions.point(null)} sx={{ ...softButton, minHeight: 52 }}>
              ✋ Espera, mudei de ideia
            </Button>
          </>
        )}
        {myTurn && !ask && (
          <>
            <Button disabled={busy || word === null} onClick={() => mine !== null && actions.confirm(mine)} sx={bigButton(PINK, '#fffaf0')}>
              {word ? `É essa: ${word}!` : 'Toque numa palavra para apontar'}
            </Button>
            <Button
              disabled={busy}
              onClick={() => {
                if (passArmed === clueId) {
                  setPassArmed(null)
                  actions.pass()
                } else setPassArmed(clueId)
              }}
              sx={{ ...softButton, minHeight: 48, ...(passArmed === clueId && { borderColor: GOLD, color: GOLD }) }}
            >
              {passArmed === clueId ? 'Toque de novo para passar a vez' : '✋ Parar por aqui'}
            </Button>
          </>
        )}
      </Box>
      <PastClues table={table} />
    </>
  )
}

function PastClues({ table }: { table: Table }) {
  const clues = clueHistory(table.log)
  const past = table.phase === 'guess' ? clues.slice(0, -1) : clues
  if (!past.length) return null
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, justifyContent: 'center', mt: 0.5 }}>
      {past
        .slice(-6)
        .reverse()
        .map((clue) => (
          <Box key={clue.id} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 1, height: 28, borderRadius: 99, border: `1px solid ${OWNER_TONE[clue.team].main}`, background: 'rgba(8,10,36,0.7)' }}>
            <OwnerSymbol owner={clue.team} size={13} color={OWNER_TONE[clue.team].light} />
            <Box component="span" sx={{ fontFamily: WORD_FONT, fontSize: '1rem', lineHeight: 1, pt: '2px' }}>
              {clue.word} {countLabel(clue.count)}
            </Box>
          </Box>
        ))}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Mestre
// ---------------------------------------------------------------------------

const COUNTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]

function MasterPlay({
  table,
  myId,
  myKey,
  busy,
  actions,
}: {
  table: Table
  myId: number | null
  myKey: Owner[] | null
  busy: boolean
  actions: PhoneActions
}) {
  const myTeam = teamOf(table, myId) ?? 'azul'
  const myTurn = table.turnTeam === myTeam && table.phase === 'clue'
  const missing = myKey ? table.board.filter((cell, index) => !cell.revealed && myKey[index] === myTeam) : []
  const dead = myKey ? table.board.find((cell, index) => !cell.revealed && myKey[index] === 'assassino') : null
  const tone = OWNER_TONE[myTeam]

  return (
    <>
      <MomentLine table={table} />
      <CluePanel table={table}>
        {myTurn ? (
          <Typography sx={{ fontWeight: 700, fontSize: '1.08rem', lineHeight: 1.25 }}>
            👑 Sua vez! Una suas palavras <OwnerSymbolInline team={myTeam} /> com <b style={{ color: tone.light }}>uma dica só</b>.
          </Typography>
        ) : undefined}
      </CluePanel>
      <Board table={table} known={myKey} cellHeight="clamp(50px, 7.6dvh, 70px)" fingerSize={20} />
      {myTurn ? (
        // A chave zera o formulário a cada dica dada (ou corrigida).
        <ClueForm key={table.log.at(-1)?.id ?? 0} table={table} busy={busy} actions={actions} />
      ) : (
        <Note>{table.turnTeam === myTeam ? 'Seu time está escolhendo. Nem um pio, nem uma sobrancelha! 🤐' : 'Vez do rival. Vá pensando na próxima dica.'}</Note>
      )}
      <Box sx={{ borderRadius: 2.5, border: `1px solid ${tone.main}`, background: 'rgba(8,10,36,0.75)', px: 1.25, py: 1 }}>
        <Typography sx={{ fontWeight: 700, fontSize: '0.98rem', color: tone.light, mb: 0.5 }}>Faltam para o seu time: {missing.length}</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6 }}>
          {missing.map((cell) => (
            <Box key={cell.word} sx={{ fontFamily: WORD_FONT, fontSize: '1.08rem', lineHeight: 1, px: 0.9, pt: '6px', pb: '4px', borderRadius: 1.5, background: tone.main, color: tone.ink }}>
              {cell.word}
            </Box>
          ))}
        </Box>
        {dead && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.9 }}>
            <OwnerSymbol owner="assassino" size={18} color="#ff7fb4" />
            <Typography sx={{ fontWeight: 700, fontSize: '0.98rem' }}>
              Fuja de <span style={{ color: '#ff9cc8' }}>{dead.word}</span>: é a palavra morta.
            </Typography>
          </Box>
        )}
      </Box>
      <PastClues table={table} />
    </>
  )
}

function OwnerSymbolInline({ team }: { team: Team }) {
  return (
    <Box component="span" sx={{ display: 'inline-block', verticalAlign: '-0.2em' }}>
      <OwnerSymbol owner={team} size="1.1em" color={OWNER_TONE[team].light} />
    </Box>
  )
}

function ClueForm({ table, busy, actions }: { table: Table; busy: boolean; actions: PhoneActions }) {
  const [word, setWord] = useState('')
  const [count, setCount] = useState<number | null>(null)
  const problem = word.trim() ? clueProblem(table.board, word) : null
  const ready = Boolean(word.trim()) && !problem && count !== null
  return (
    <Box
      component="form"
      onSubmit={(event) => {
        event.preventDefault()
        if (ready && !busy && count !== null) actions.clue(word.trim(), count)
      }}
      sx={{ display: 'grid', gap: 0.9 }}
    >
      <Box
        component="input"
        value={word}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => setWord(event.target.value)}
        placeholder="Sua dica (uma palavra)"
        aria-label="Sua dica"
        maxLength={24}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        sx={{
          width: '100%',
          height: 50,
          px: 1.5,
          borderRadius: 2.5,
          border: `2px solid ${problem ? PINK : GOLD}`,
          background: '#fff4d9',
          color: '#1b1440',
          font: 'inherit',
          fontSize: '1.2rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          outline: 'none',
          '&::placeholder': { color: '#6d6690', textTransform: 'none', opacity: 1 },
          '&:focus': { boxShadow: `0 0 0 3px ${GOLD}66` },
        }}
      />
      {problem && (
        <Typography role="alert" sx={{ color: '#ff9cc8', fontWeight: 700, fontSize: '0.98rem', lineHeight: 1.2, px: 0.5 }}>
          {problem}
        </Typography>
      )}
      <Box role="radiogroup" aria-label="Quantas palavras" sx={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '4px' }}>
        {COUNTS.map((option) => {
          const on = count === option
          return (
            <Box
              key={option}
              component="button"
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={option === 0 ? 'sem limite' : `${option}`}
              onClick={() => {
                haptic(12)
                setCount(option)
              }}
              sx={{
                height: 44,
                p: 0,
                border: `2px solid ${on ? GOLD : 'rgba(255,255,255,0.2)'}`,
                borderRadius: 2,
                background: on ? GOLD : 'rgba(8,10,36,0.75)',
                color: on ? '#2b1b00' : '#fffaf0',
                fontFamily: TITLE_FONT,
                fontWeight: 700,
                fontSize: '1.15rem',
                cursor: 'pointer',
                touchAction: 'manipulation',
              }}
            >
              {countLabel(option)}
            </Box>
          )
        })}
      </Box>
      <Button type="submit" disabled={busy || !ready} sx={bigButton(PINK, '#fffaf0')}>
        {ready && count !== null ? `Mandar: ${word.trim().toUpperCase()} ${countLabel(count)}` : count === null && word.trim() && !problem ? 'Escolha o número' : 'Escreva a dica'}
      </Button>
      {count === 0 && <Note>∞ = seu time pode virar quantas quiser.</Note>}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Fim
// ---------------------------------------------------------------------------

function PhoneEnd({ table, myId, isBoss, busy, actions }: { table: Table; myId: number | null; isBoss: boolean; busy: boolean; actions: PhoneActions }) {
  const winner = table.winner ?? 'azul'
  const tone = OWNER_TONE[winner]
  const mine = teamOf(table, myId)
  const won = mine === winner
  const stats = funnyStats(table)
  return (
    <>
      <Box sx={{ textAlign: 'center', borderRadius: 3, border: `2px solid ${tone.main}`, background: `linear-gradient(170deg, ${tone.main}77, rgba(8,10,36,0.85) 70%)`, px: 1.5, py: 1.25 }} className="animate-pop-in">
        <Typography sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '1.75rem', lineHeight: 1.05, color: tone.light }}>
          {mine === null ? `${TEAM_NAME[winner]} venceu!` : won ? '🎉 Vocês venceram!' : `${TEAM_NAME[winner]} venceu 🫠`}
        </Typography>
        <Typography sx={{ fontWeight: 600, color: 'var(--text-secondary)', lineHeight: 1.25 }}>
          {table.lossReason === 'assassino'
            ? `${nameOf(table, table.log.filter((entry) => entry.type === 'guess').at(-1)?.playerId)} achou a palavra morta.`
            : 'Todas as palavras achadas.'}{' '}
          Placar: {table.wins.azul} × {table.wins.vermelho}
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 0.75, mt: 1 }}>
          {membersOf(table, winner).map((seat) => (
            <Face key={seat.id} seat={seat} size={34} ring={table.masters[winner] === seat.id ? GOLD : undefined} />
          ))}
        </Box>
      </Box>
      {!table.fullKey && (
        <Note>
          🤫 O gabarito aparece em <SecondsTo table={table} at={table.revealTs ?? 0} />…
        </Note>
      )}
      {!table.fullKey && isBoss && table.undo && (
        <Button disabled={busy} onClick={() => actions.host({ op: 'undo' })} sx={{ ...softButton, borderColor: GOLD }}>
          ↩️ Foi sem querer? {undoLabel(table.undo)}
        </Button>
      )}
      <Board table={table} known={table.fullKey} cellHeight="clamp(48px, 7dvh, 64px)" />
      {isBoss ? (
        <Button disabled={busy || (!table.fullKey && table.lossReason === 'assassino')} onClick={() => actions.host({ op: 'rematch' })} sx={bigButton(PINK, '#fffaf0')}>
          🔁 Revanche com outros mestres
        </Button>
      ) : (
        <Note>O host pode chamar a revanche.</Note>
      )}
      <Box sx={{ display: 'grid', gap: 0.75 }}>
        {stats.map((stat) => (
          <Box key={stat.label} sx={{ display: 'flex', gap: 1, alignItems: 'center', px: 1.25, py: 0.75, borderRadius: 2, background: 'rgba(8,10,36,0.7)' }}>
            <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>{stat.icon}</span>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700, lineHeight: 1.15 }}>
                {stat.label}: <span style={{ color: GOLD }}>{nameOf(table, stat.playerId)}</span>
              </Typography>
              <Typography sx={{ fontWeight: 600, fontSize: '0.95rem', lineHeight: 1.15, color: 'var(--text-secondary)' }}>{stat.value}</Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </>
  )
}
