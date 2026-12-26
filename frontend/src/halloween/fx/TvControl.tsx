import { useState } from 'react'
import { Box, Button, FormControlLabel, IconButton, Popover, Slider, Switch, Typography } from '@mui/material'
import {
  setCameosEnabled,
  setMuted,
  setMusicEnabled,
  setRandomScaresEnabled,
  setVoiceEnabled,
  setVolume,
  useSoundState,
} from '../audio'
import { AMBIENT_CAMEOS, AUTO_SCARES } from '../../season'
import { CAMEO_RANDOM, RARE_SCARE, SCARY_RANDOM, triggerScare } from '../scare'
import { testCountdown } from '../../virada/clock'
import { launchFireworks } from '../../virada/fireworks'
import { CREEPY_FONT } from '../ui/fonts'
import VoicePicker from '../ui/VoicePicker'

/**
 * Controle discreto no canto da TV: um fogo quase transparente que, clicado,
 * abre som, volume, música, as visitas e fogos automáticos, "soltar fogos",
 * "testar visita" e "testar contagem" (a tomada de 10 s da meia-noite, para
 * quem vai brindar em outra hora). Os sustos aleatórios ficam desligados na
 * temporada — AUTO_SCARES — e os botões deles somem.
 * Ninguém aperta botão na TV — mas quem está no notebook precisa poder.
 */
export default function TvControl() {
  const sound = useSoundState()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const open = Boolean(anchor)

  return (
    <>
      <IconButton
        aria-label="Som e efeitos da TV"
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{
          position: 'fixed',
          right: 12,
          bottom: 12,
          zIndex: 1250,
          width: 46,
          height: 46,
          fontSize: 22,
          opacity: open ? 1 : 0.3,
          background: 'rgba(8, 10, 36, 0.6)',
          border: '1px solid rgba(255, 210, 63, 0.4)',
          transition: 'opacity 200ms ease',
          '&:hover, &:focus-visible': { opacity: 1, background: 'rgba(8, 10, 36, 0.92)' },
        }}
      >
        <span aria-hidden>{sound.muted ? '🔇' : '🎆'}</span>
      </IconButton>

      <Popover
        open={open}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              mb: 1,
              p: 2.5,
              width: 300,
              borderRadius: 3,
              background: 'linear-gradient(165deg, rgba(44, 30, 98, 0.98), rgba(8, 10, 36, 0.98))',
              border: '1px solid rgba(255, 210, 63, 0.4)',
            },
          },
        }}
      >
        <Typography sx={{ fontFamily: CREEPY_FONT, fontSize: '1.6rem', color: '#ffd23f', lineHeight: 1.1, mb: 1 }}>
          Controle da TV
        </Typography>

        {!sound.supported && (
          <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.9rem', mb: 1 }}>
            Este navegador não tem som. Os efeitos aparecem mudos. 😢
          </Typography>
        )}
        {sound.supported && !sound.unlocked && !sound.muted && (
          <Typography sx={{ color: '#fbbf24', fontSize: '0.9rem', mb: 1 }}>
            O navegador segurou o som: clique em qualquer lugar para soltar.
          </Typography>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <FormControlLabel
            control={<Switch checked={!sound.muted} onChange={(_, checked) => setMuted(!checked)} />}
            label="Som"
          />
          <Box sx={{ px: 1, pb: 1 }}>
            <Typography sx={{ fontSize: '0.75rem', letterSpacing: '0.14em', color: 'var(--text-muted)' }}>
              VOLUME
            </Typography>
            <Slider
              aria-label="Volume"
              value={Math.round(sound.volume * 100)}
              onChange={(_, value) => setVolume((Array.isArray(value) ? value[0] : value) / 100)}
              disabled={sound.muted}
              min={0}
              max={100}
              size="small"
              sx={{ color: '#ffd23f' }}
            />
          </Box>
          <FormControlLabel
            control={<Switch checked={sound.music} onChange={(_, checked) => setMusicEnabled(checked)} />}
            label="Música"
          />
          <FormControlLabel
            control={<Switch checked={sound.voice} onChange={(_, checked) => setVoiceEnabled(checked)} />}
            label="Narração (voz)"
          />
          {sound.voice && <VoicePicker />}
          {AMBIENT_CAMEOS && (
            <FormControlLabel
              control={<Switch checked={sound.cameos} onChange={(_, checked) => setCameosEnabled(checked)} />}
              label="Visitas e fogos ao fundo"
            />
          )}
          {AUTO_SCARES && (
            <FormControlLabel
              control={
                <Switch checked={sound.randomScares} onChange={(_, checked) => setRandomScaresEnabled(checked)} />
              }
              label="Sustos aleatórios (4–9 min + o raro)"
            />
          )}
        </Box>

        <Button
          fullWidth
          variant="contained"
          sx={{ mt: 1.5 }}
          onClick={() => {
            setAnchor(null)
            testCountdown()
          }}
        >
          🥂 Testar contagem
        </Button>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mt: 1 }}>
          <Button
            variant="outlined"
            size="small"
            sx={{ px: 1 }}
            onClick={() => {
              setAnchor(null)
              launchFireworks({ size: 'finale' })
            }}
          >
            🎆 Soltar fogos
          </Button>
          <Button
            variant="outlined"
            size="small"
            sx={{ px: 1 }}
            onClick={() => {
              setAnchor(null)
              // Uma visita sorteada. Com os sustos ligados: um assustador de verdade.
              triggerScare(AUTO_SCARES ? SCARY_RANDOM : CAMEO_RANDOM)
            }}
          >
            {AUTO_SCARES ? '😱 Testar susto' : '🐶 Testar visita'}
          </Button>
        </Box>
        {AUTO_SCARES && (
          <Button
            fullWidth
            size="small"
            sx={{ mt: 1, color: 'var(--text-secondary)' }}
            onClick={() => {
              setAnchor(null)
              triggerScare(RARE_SCARE)
            }}
          >
            Testar o susto raro 👹 (1 em 5000/s)
          </Button>
        )}
      </Popover>
    </>
  )
}
