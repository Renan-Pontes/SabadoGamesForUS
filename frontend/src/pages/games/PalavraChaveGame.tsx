import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  friendlyError,
  palavraChaveClue,
  palavraChaveGuess,
  palavraChaveHost,
  palavraChavePass,
  palavraChavePoint,
  palavraChaveSetup,
} from '../../lib/api'
import type { Room } from '../../lib/types'
import { LoadingScreen } from '../../components/ui'
import { RoomAvatarsProvider } from '../../natal/avatars'
import { useGameRoom } from '../../games/useGameRoom'
import { PhoneView, TvView } from '../../games/PalavraChave'
import type { PhoneActions } from '../../games/PalavraChave/actions'
import { useTableTick } from '../../games/PalavraChave/hooks'
import { readKey, readTable, roleOf } from '../../games/PalavraChave/view'

/** Os dedos na TV precisam aparecer logo; o celular pode respirar mais. */
const TV_POLL_MS = 1000
const PHONE_POLL_MS = 1600

/** Palavra-Chave: liga a sala às telas. TV e celular são telas diferentes. */
export default function PalavraChaveGame() {
  const [params] = useSearchParams()
  const { code, isTv, room, setRoom, players, me, meState, isHost, loading, error, goBack } = useGameRoom({
    pollMs: params.get('view') === 'tv' ? TV_POLL_MS : PHONE_POLL_MS,
  })
  const [busy, setBusy] = useState(false)
  const [refusal, setRefusal] = useState('')
  const [finger, setFinger] = useState<{ index: number | null } | null>(null)
  const latest = useRef(0)
  const hideTimer = useRef(0)

  const myId = me?.id ?? null
  const table = useMemo(() => {
    const read = readTable(room)
    // O dedo aparece na hora, antes de o servidor responder.
    if (finger && myId !== null && read.phase === 'guess') {
      const pointers = { ...read.pointers }
      if (finger.index === null) delete pointers[myId]
      else pointers[myId] = finger.index
      return { ...read, pointers }
    }
    return read
  }, [room, finger, myId])

  useTableTick(table, code, isTv, setRoom)

  async function send(action: () => Promise<Room>, options: { lock: boolean }) {
    if (options.lock) {
      if (busy) return
      setBusy(true)
    }
    latest.current += 1
    const ticket = latest.current
    setRefusal('')
    try {
      const fresh = await action()
      // Resposta velha não atropela um toque mais novo.
      if (ticket === latest.current) setRoom(fresh)
    } catch (err) {
      setRefusal(friendlyError(err, 'Não deu certo. Tente de novo.'))
      window.clearTimeout(hideTimer.current)
      hideTimer.current = window.setTimeout(() => setRefusal(''), 5000)
    } finally {
      if (ticket === latest.current) setFinger(null)
      if (options.lock) setBusy(false)
    }
  }

  const actions: PhoneActions = {
    setup: (op) => void send(() => palavraChaveSetup(code, op), { lock: true }),
    clue: (word, count) => void send(() => palavraChaveClue(code, word, count), { lock: true }),
    point: (index) => {
      setFinger({ index })
      void send(() => palavraChavePoint(code, index), { lock: false })
    },
    confirm: (index) => void send(() => palavraChaveGuess(code, index), { lock: true }),
    pass: () => void send(() => palavraChavePass(code), { lock: true }),
    host: (op) => void send(() => palavraChaveHost(code, op), { lock: true }),
  }

  if (loading || !room) return <LoadingScreen label={error || 'EMBARALHANDO AS PALAVRAS'} accent="#ffd23f" />

  // Host com o celular apagado: qualquer um pode destravar a mesa.
  const hostAway = !players.some((player) => player.is_host && player.online !== false)

  return (
    <RoomAvatarsProvider players={players}>
      {isTv ? (
        <TvView table={table} code={code.toUpperCase()} />
      ) : (
        <PhoneView
          table={table}
          code={code.toUpperCase()}
          myId={myId}
          myKey={roleOf(table, myId) === 'master' ? readKey(meState.key) : null}
          isBoss={isHost || (hostAway && myId !== null)}
          busy={busy}
          error={refusal || error}
          actions={actions}
          onBack={goBack}
        />
      )}
    </RoomAvatarsProvider>
  )
}
