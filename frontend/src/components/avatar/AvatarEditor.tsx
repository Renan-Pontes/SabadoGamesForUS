import { useEffect, useState, type ReactNode } from 'react'
import { Alert, Box, Button, Tab, Tabs, Typography } from '@mui/material'
import CasinoRoundedIcon from '@mui/icons-material/CasinoRounded'
import SaveRoundedIcon from '@mui/icons-material/SaveRounded'
import { friendlyError } from '../../lib/api'
import { haptic } from '../../games/utils'
import { ChristmasAvatar, isSpecial, randomLook, sameLook, type AvatarInfo, type AvatarLook, type PersonLook } from '../../natal/avatars'
import { ACCS, BEARDS, DYES, FACES, HAIRS, HUES, PIECES, SKINS, SPECIALS, TOPS, type SpecialId } from '../../natal/avatars/look'

type AvatarEditorProps = {
  /** O que está salvo na conta (null = mascote). */
  value: AvatarLook | null
  /** Mascote e cor da pessoa, usados na prévia. */
  mascot: AvatarInfo
  /** Avatares exclusivos liberados para a conta. */
  exclusives?: readonly string[]
  onSave: (look: AvatarLook | null) => Promise<void>
  /** Avisa a cada mudança ainda não salva (undefined = nada a salvar). */
  onDraft?: (look: AvatarLook | null | undefined) => void
}

type TabId = 'skin' | 'hair' | 'face' | 'top' | 'acc' | 'special'

const TABS: { id: TabId; label: string }[] = [
  { id: 'skin', label: 'Pele' },
  { id: 'hair', label: 'Cabelo' },
  { id: 'face', label: 'Rosto' },
  { id: 'top', label: 'Camisa' },
  { id: 'acc', label: 'Acessório' },
]

const HIDDEN_INPUT = { position: 'absolute', opacity: 0, width: 1, height: 1, m: 0, pointerEvents: 'none' } as const

/**
 * Monta o avatar da pessoa: prévia grande em cima, uma aba por peça e
 * miniaturas do próprio avatar com cada opção. Nada é gravado até "Salvar".
 */
export default function AvatarEditor({ value, mascot, exclusives = [], onSave, onDraft }: AvatarEditorProps) {
  const [draft, setDraft] = useState<AvatarLook | null>(value)
  // Última pessoa montada: base das miniaturas enquanto o rascunho é mascote ou exclusivo.
  const [person, setPerson] = useState<PersonLook>(() => (value && !isSpecial(value) ? value : randomLook()))
  const [picked, setTab] = useState<TabId>(value && isSpecial(value) ? 'special' : 'skin')
  // A conta mudou por fora (outro aparelho, cache velho): acompanha, a menos
  // que a pessoa já esteja mexendo.
  const [known, setKnown] = useState(value)
  if (!sameLook(value, known)) {
    setKnown(value)
    if (sameLook(draft, known)) {
      setDraft(value)
      if (value && !isSpecial(value)) setPerson(value)
    }
  }
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const specials = (Object.keys(SPECIALS) as SpecialId[]).filter((id) => exclusives.includes(id))
  const tabs = specials.length ? [{ id: 'special' as const, label: 'Exclusivo' }, ...TABS] : TABS
  const tab = tabs.some((item) => item.id === picked) ? picked : 'skin'
  const dirty = !sameLook(draft, value)

  useEffect(() => {
    onDraft?.(dirty ? draft : undefined)
    // Fechou a janela: o rascunho foi descartado.
    return () => onDraft?.(undefined)
  }, [draft, dirty, onDraft])

  function choose(next: AvatarLook | null) {
    haptic()
    setSaved(false)
    setError('')
    setDraft(next)
    if (next && !isSpecial(next)) setPerson(next)
  }

  const change = (piece: Partial<PersonLook>) => choose({ ...person, ...piece })

  async function save() {
    setSaving(true)
    setError('')
    try {
      await onSave(draft)
      setSaved(true)
    } catch (err) {
      setError(friendlyError(err, 'Não foi possível salvar o avatar.'))
    } finally {
      setSaving(false)
    }
  }

  /** Miniatura: a pessoa com esta peça, sem o que esconderia a novidade. */
  const thumb = (piece: Partial<PersonLook>, bare = false) => (
    <ChristmasAvatar avatar={{ ...mascot, look: { ...person, ...(bare ? { acc: undefined } : {}), ...piece } }} size="100%" title="" />
  )
  const current = draft && !isSpecial(draft) ? draft : null

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 1.5 }}>
        <Box
          key={JSON.stringify(draft)}
          className="animate-pop-in"
          sx={{ width: 148, height: 148, flexShrink: 0, borderRadius: '50%', boxShadow: `0 0 0 4px ${mascot.color}55, 0 14px 34px rgba(0,0,0,0.5)` }}
        >
          <ChristmasAvatar avatar={{ ...mascot, look: draft ?? undefined }} size={148} animated title={draft ? 'Prévia do seu avatar' : `Seu mascote: ${mascot.label}`} />
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0, flex: '0 1 200px' }}>
          <Button variant="contained" color="secondary" startIcon={<CasinoRoundedIcon />} onClick={() => choose(randomLook())} sx={{ minHeight: 48, px: 1, whiteSpace: 'nowrap', textTransform: 'none', letterSpacing: 0, fontSize: '0.9rem', '& .MuiButton-startIcon': { ml: 0, mr: 0.6 } }}>
            Surpreenda-me
          </Button>
          <Button variant="text" color="inherit" onClick={() => choose(null)} disabled={!draft} sx={{ minHeight: 44, px: 0.5, whiteSpace: 'nowrap', textTransform: 'none', letterSpacing: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Voltar pro mascote
          </Button>
        </Box>
      </Box>

      <Tabs
        value={tab}
        onChange={(_event, next: TabId) => setTab(next)}
        variant="scrollable"
        scrollButtons={false}
        aria-label="Peças do avatar"
        sx={{
          mb: 1.5,
          minHeight: 46,
          borderBottom: '1px solid rgba(255,255,255,0.12)',
          '& .MuiTab-root': { minHeight: 46, minWidth: 0, px: 1.4, fontWeight: 700, fontSize: '0.88rem', textTransform: 'none', color: 'var(--text-secondary)' },
          '& .MuiTab-root.Mui-selected': { color: 'var(--accent-gold)' },
          '& .MuiTabs-indicator': { height: 3, borderRadius: 3, background: 'var(--accent-gold)' },
        }}
      >
        {tabs.map((item) => (
          <Tab key={item.id} value={item.id} label={item.label} id={`avatar-aba-${item.id}`} aria-controls="avatar-pecas" />
        ))}
      </Tabs>

      <Box role="tabpanel" id="avatar-pecas" aria-labelledby={`avatar-aba-${tab}`} sx={{ minHeight: 236 }}>
        {tab === 'skin' && (
          <Swatches name="skin" label="Tom de pele" options={PIECES.skin.map((id) => ({ id, name: SKINS[id].name, color: SKINS[id].base }))} value={current?.skin} onPick={(skin) => change({ skin })} big />
        )}
        {tab === 'hair' && (
          <>
            <Swatches name="hue" label="Cor do cabelo" options={PIECES.hue.map((id) => ({ id, name: HUES[id].name, color: HUES[id].base }))} value={current?.hue} onPick={(hue) => change({ hue })} />
            <Choices name="hair" label="Corte" options={PIECES.hair.map((id) => ({ id, name: HAIRS[id], art: thumb({ hair: id }, true) }))} value={current?.hair} onPick={(hair) => change({ hair, ...(person.acc === 'hijab' ? { acc: undefined } : {}) })} />
          </>
        )}
        {tab === 'face' && (
          <>
            <Choices name="face" label="Expressão" options={PIECES.face.map((id) => ({ id, name: FACES[id], art: thumb({ face: id }, true) }))} value={current?.face} onPick={(face) => change({ face })} />
            <Choices
              name="beard"
              label="Barba"
              options={[{ id: 'none' as const, name: 'Sem barba', art: thumb({ beard: undefined }, true) }, ...PIECES.beard.map((id) => ({ id, name: BEARDS[id], art: thumb({ beard: id }, true) }))]}
              value={current ? (current.beard ?? 'none') : undefined}
              onPick={(beard) => change({ beard: beard === 'none' ? undefined : beard })}
            />
          </>
        )}
        {tab === 'top' && (
          <>
            <Swatches name="dye" label="Cor da camisa" options={PIECES.dye.map((id) => ({ id, name: DYES[id].name, color: DYES[id].base }))} value={current?.dye} onPick={(dye) => change({ dye })} />
            <Choices name="top" label="Modelo" options={PIECES.top.map((id) => ({ id, name: TOPS[id], art: thumb({ top: id }) }))} value={current?.top} onPick={(top) => change({ top })} />
          </>
        )}
        {tab === 'acc' && (
          <Choices
            name="acc"
            label="Acessório"
            options={[{ id: 'none' as const, name: 'Nenhum', art: thumb({ acc: undefined }) }, ...PIECES.acc.map((id) => ({ id, name: ACCS[id], art: thumb({ acc: id }) }))]}
            value={current ? (current.acc ?? 'none') : undefined}
            onPick={(acc) => change({ acc: acc === 'none' ? undefined : acc })}
          />
        )}
        {tab === 'special' &&
          specials.map((id) => {
            const on = Boolean(draft && isSpecial(draft) && draft.special === id)
            return (
              <Button
                key={id}
                fullWidth
                color="inherit"
                aria-pressed={on}
                onClick={() => choose({ special: id })}
                sx={{ display: 'flex', gap: 2, p: 1.5, justifyContent: 'flex-start', textAlign: 'left', textTransform: 'none', borderRadius: 'var(--radius-lg)', border: `2px solid ${on ? 'var(--accent-gold)' : 'rgba(255,255,255,0.16)'}`, background: 'linear-gradient(110deg, rgba(74,51,144,0.55), rgba(255,107,87,0.28))' }}
              >
                <Box sx={{ width: 96, flexShrink: 0 }}>
                  <ChristmasAvatar avatar={{ ...mascot, look: { special: id } }} size={96} animated title="" />
                </Box>
                <Box>
                  <Box component="span" sx={{ display: 'inline-block', px: 1, py: 0.25, borderRadius: 999, background: 'var(--accent-gold)', color: '#1b1440', fontWeight: 900, fontSize: '0.7rem', letterSpacing: '0.1em' }}>
                    EXCLUSIVO
                  </Box>
                  <Typography sx={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', lineHeight: 1.2, color: 'var(--text-primary)' }}>{SPECIALS[id]}</Typography>
                  <Typography sx={{ fontSize: '0.88rem', lineHeight: 1.3, color: 'var(--text-secondary)' }}>O guardião do céu da virada. Só você tem.</Typography>
                </Box>
              </Button>
            )
          })}
      </Box>

      {/* Salvar sempre ao alcance do polegar. */}
      <Box sx={{ position: 'sticky', bottom: 0, zIndex: 2, pt: 1.25, pb: 'max(4px, env(safe-area-inset-bottom))', background: 'linear-gradient(transparent, #14123a 26%)' }}>
        <Box aria-live="polite">
          {error && <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert>}
          {saved && !dirty && <Alert severity="success" sx={{ mb: 1 }}>Salvo! Já está valendo na TV e nos jogos.</Alert>}
        </Box>
        <Button fullWidth variant="contained" color="primary" startIcon={<SaveRoundedIcon />} onClick={save} disabled={saving || !dirty} sx={{ minHeight: 52 }}>
          {saving ? 'Salvando...' : dirty ? (draft ? 'Salvar avatar' : 'Ficar com o mascote') : draft ? 'Avatar salvo' : 'Toque numa peça'}
        </Button>
      </Box>
    </Box>
  )
}

function Group({ label, children, columns }: { label: string; children: ReactNode; columns: string }) {
  return (
    <Box role="radiogroup" aria-label={label} sx={{ mb: 1.75 }}>
      <Typography aria-hidden sx={{ mb: 0.75, fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
        {label}
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: columns, gap: 1 }}>{children}</Box>
    </Box>
  )
}

type PickerProps<T extends string, O> = {
  name: string
  label: string
  options: readonly (O & { id: T; name: string })[]
  value: T | undefined
  onPick: (id: T) => void
}

/** Bolinhas de cor (rádios de verdade por baixo: setas do teclado funcionam). */
function Swatches<T extends string>({ name, label, options, value, onPick, big = false }: PickerProps<T, { color: string }> & { big?: boolean }) {
  return (
    <Group label={label} columns={big ? 'repeat(4, 1fr)' : 'repeat(5, 1fr)'}>
      {options.map((option) => (
        <Box key={option.id} component="label" title={option.name} sx={{ position: 'relative', display: 'grid', placeItems: 'center', height: big ? 76 : 46, cursor: 'pointer' }}>
          <Box component="input" type="radio" name={`avatar-${name}`} aria-label={option.name} checked={value === option.id} onChange={() => onPick(option.id)} sx={HIDDEN_INPUT} />
          <Box
            component="span"
            sx={{
              width: big ? 62 : 38,
              height: big ? 62 : 38,
              borderRadius: '50%',
              background: option.color,
              border: '2px solid rgba(255,255,255,0.35)',
              boxShadow: value === option.id ? '0 0 0 3px #14123a, 0 0 0 6px var(--accent-gold)' : 'none',
              transition: 'box-shadow 160ms ease',
              'input:focus-visible + &': { outline: '3px solid #ffffff', outlineOffset: 6 },
            }}
          />
        </Box>
      ))}
    </Group>
  )
}

function Choices<T extends string>({ name, label, options, value, onPick }: PickerProps<T, { art: ReactNode }>) {
  return (
    <Group label={label} columns="repeat(auto-fill, minmax(68px, 1fr))">
      {options.map((option) => {
        const on = value === option.id
        return (
          <Box key={option.id} component="label" sx={{ position: 'relative', cursor: 'pointer', minWidth: 0 }}>
            <Box component="input" type="radio" name={`avatar-${name}`} checked={on} onChange={() => onPick(option.id)} sx={HIDDEN_INPUT} />
            <Box
              component="span"
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 0.5,
                height: '100%',
                p: 0.6,
                borderRadius: 'var(--radius-md)',
                border: `2px solid ${on ? 'var(--accent-gold)' : 'rgba(255,255,255,0.1)'}`,
                background: on ? 'rgba(255, 210, 63, 0.14)' : 'rgba(255,255,255,0.04)',
                transition: 'border-color 160ms ease, background 160ms ease',
                'input:focus-visible + &': { outline: '3px solid #ffffff', outlineOffset: 2 },
              }}
            >
              <Box component="span" sx={{ display: 'block', width: '100%', maxWidth: 72 }}>{option.art}</Box>
              <Box component="span" sx={{ fontSize: '0.7rem', fontWeight: 700, lineHeight: 1.1, textAlign: 'center', color: on ? 'var(--text-primary)' : 'var(--text-secondary)', overflowWrap: 'anywhere' }}>
                {option.name}
              </Box>
            </Box>
          </Box>
        )
      })}
    </Group>
  )
}
