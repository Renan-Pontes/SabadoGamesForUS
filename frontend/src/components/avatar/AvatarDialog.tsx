import { Box, Dialog, IconButton, Typography, useMediaQuery } from '@mui/material'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import { useAuth } from '../../context/useAuth'
import type { AvatarInfo, AvatarLook } from '../../natal/avatars'
import AvatarEditor from './AvatarEditor'
import { useSaveAvatar } from './useAvatarAccount'

type AvatarDialogProps = {
  open: boolean
  onClose: () => void
  /** O avatar da pessoa nesta mesa (dá a cor e o mascote). */
  mascot: AvatarInfo
  onSaved?: () => void
  onDraft?: (look: AvatarLook | null | undefined) => void
}

/** O editor de avatar por cima da sala: fechar deixa a pessoa onde ela estava. */
export default function AvatarDialog({ open, onClose, mascot, onSaved, onDraft }: AvatarDialogProps) {
  const { user } = useAuth()
  const saveAvatar = useSaveAvatar()
  const small = useMediaQuery('(max-width: 600px)')

  async function save(look: AvatarLook | null) {
    await saveAvatar(look)
    onSaved?.()
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={small}
      fullWidth
      maxWidth="xs"
      aria-labelledby="avatar-titulo"
      slotProps={{ paper: { sx: { background: '#14123a', backgroundImage: 'none' } } }}
    >
      <Box sx={{ px: 2, pt: 1, pb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography id="avatar-titulo" component="h2" sx={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', letterSpacing: '0.04em', color: 'var(--accent-gold)' }}>
            MEU AVATAR
          </Typography>
          <IconButton onClick={onClose} aria-label="Voltar para a sala" sx={{ width: 48, height: 48, mr: -1, color: 'var(--text-secondary)' }}>
            <CloseRoundedIcon />
          </IconButton>
        </Box>
        <AvatarEditor value={user?.avatar ?? null} mascot={mascot} exclusives={user?.exclusives} onSave={save} onDraft={onDraft} />
      </Box>
    </Dialog>
  )
}
