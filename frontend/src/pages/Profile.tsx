import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Typography, Button, TextField, Alert, InputAdornment } from '@mui/material'
import SaveRoundedIcon from '@mui/icons-material/SaveRounded'
import PersonRoundedIcon from '@mui/icons-material/PersonRounded'
import LockRoundedIcon from '@mui/icons-material/LockRounded'
import { useAuth } from '../context/useAuth'
import { useRequireAuth } from '../context/useRequireAuth'
import { friendlyError, updatePassword, updateProfile } from '../lib/api'
import { AppShell, LoadingScreen, MIST, Panel, SnowCap } from '../components/ui'
import { AVATARS, ChristmasAvatar, preferredAvatarIndex, type AvatarInfo } from '../natal/avatars'
import AvatarEditor from '../components/avatar/AvatarEditor'
import { useSaveAvatar } from '../components/avatar/useAvatarAccount'

const NICKNAME_MAX = 20

export default function Profile() {
  const navigate = useNavigate()
  const saveAvatar = useSaveAvatar()
  const { isAuthenticated, isLoading, user, logout, refreshUser } = useAuth()
  useRequireAuth()

  const [nickname, setNickname] = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const [passwordCurrent, setPasswordCurrent] = useState('')
  const [passwordNext, setPasswordNext] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  // Só quando o apelido muda: salvar o avatar não apaga o que está sendo digitado.
  const savedNickname = user?.nickname
  useEffect(() => {
    if (savedNickname) setNickname(savedNickname)
  }, [savedNickname])

  async function handleSave() {
    const trimmed = nickname.trim()
    if (!trimmed) {
      setError('O apelido não pode ficar vazio.')
      return
    }
    setSaving(true)
    setError('')
    setSuccess(false)
    try {
      await updateProfile({ nickname: trimmed })
      await refreshUser()
      setSuccess(true)
      window.setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(friendlyError(err, 'Não foi possível salvar.'))
    } finally {
      setSaving(false)
    }
  }

  async function handlePasswordSave() {
    if (!passwordCurrent || !passwordNext || !passwordConfirm) {
      setPasswordError('Preencha os três campos de senha.')
      return
    }
    if (passwordNext !== passwordConfirm) {
      setPasswordError('A nova senha e a confirmação não conferem.')
      return
    }
    setPasswordSaving(true)
    setPasswordError('')
    setPasswordSuccess(false)
    try {
      await updatePassword({
        current_password: passwordCurrent,
        new_password: passwordNext,
        confirm_password: passwordConfirm,
      })
      setPasswordSuccess(true)
      setPasswordCurrent('')
      setPasswordNext('')
      setPasswordConfirm('')
      window.setTimeout(() => setPasswordSuccess(false), 3000)
    } catch (err) {
      setPasswordError(friendlyError(err, 'Não foi possível atualizar a senha.'))
    } finally {
      setPasswordSaving(false)
    }
  }

  function handleLogout() {
    // Convidado não tem senha: sair é perder a conta (e o lugar na mesa).
    if (
      user?.isGuest &&
      !window.confirm('Sair mesmo? Você entrou só com apelido — essa conta não tem como voltar.')
    ) {
      return
    }
    logout()
    navigate('/', { replace: true })
  }

  if (isLoading || !isAuthenticated) return <LoadingScreen label="CARREGANDO PERFIL" accent="var(--neon-purple)" />

  // Fora da sala não há mesa: um mascote de exemplo (cada mesa sorteia o seu).
  const mascot: AvatarInfo = AVATARS[preferredAvatarIndex(user?.id ?? 0)]
  const color = mascot.color
  const nicknameChanged = nickname.trim() !== (user?.nickname ?? '')

  return (
    <AppShell
      title="MEU PERFIL"
      subtitle="É assim que você aparece na mesa."
      accent="var(--neon-purple)"
      backdropTint={MIST.witch}
      onBack={() => navigate('/lobby')}
      maxWidth={640}
    >
      {/* Cartão de identidade */}
      <Panel accent="var(--neon-purple)" highlight sx={{ p: 0, overflow: 'hidden' }}>
        <Box
          sx={{
            height: 96,
            background: `linear-gradient(120deg, ${color}55, rgba(124, 77, 255, 0.45), rgba(255, 79, 154, 0.3))`,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <SnowCap height={18} />
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              inset: 0,
              fontSize: '2.6rem',
              opacity: 0.35,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              overflow: 'hidden',
              lineHeight: 1,
            }}
          >
            🎆 🥂 🎆
          </Box>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: -6, px: 3, pb: 3, position: 'relative' }}>
          <Box
            sx={{
              width: 100,
              height: 100,
              borderRadius: '50%',
              boxSizing: 'content-box',
              border: '4px solid var(--bg-card)',
              boxShadow: `0 12px 34px rgba(0,0,0,0.5), 0 0 30px ${color}44`,
            }}
          >
            <ChristmasAvatar avatar={{ ...mascot, look: user?.avatar ?? undefined }} size={100} animated title="" />
          </Box>

          <Typography
            sx={{
              mt: 1.5,
              fontFamily: 'var(--font-display)',
              fontSize: '2rem',
              letterSpacing: '0.04em',
              color: 'var(--text-primary)',
              textAlign: 'center',
              overflowWrap: 'break-word',
            }}
          >
            {user?.nickname || 'Jogador'}
          </Typography>
          <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.88rem', fontFamily: 'var(--font-mono)' }}>
            {user?.isGuest ? 'convidado da Virada 🥂' : user?.email}
          </Typography>
        </Box>
      </Panel>

      {/* Avatar */}
      <Panel title="MEU AVATAR" accent="var(--accent-gold)" sx={{ mt: 2.5 }} index={1}>
        <AvatarEditor value={user?.avatar ?? null} mascot={mascot} exclusives={user?.exclusives} onSave={saveAvatar} />
      </Panel>

      {/* Apelido */}
      <Panel title="APELIDO" accent="var(--pumpkin)" sx={{ mt: 2.5 }} index={2}>
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Apelido atualizado! A mesa já vai te chamar assim.
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TextField
          fullWidth
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
          placeholder="Como você quer ser chamado"
          helperText={`${nickname.length}/${NICKNAME_MAX} caracteres`}
          slotProps={{
            htmlInput: { maxLength: NICKNAME_MAX },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <PersonRoundedIcon sx={{ color: 'var(--text-muted)' }} />
                </InputAdornment>
              ),
            },
          }}
        />

        <Button
          fullWidth
          variant="contained"
          color="primary"
          startIcon={<SaveRoundedIcon />}
          onClick={handleSave}
          disabled={saving || !nicknameChanged}
          sx={{ mt: 2, py: 1.5 }}
        >
          {saving ? 'Salvando...' : 'Salvar apelido'}
        </Button>
      </Panel>

      {user?.isGuest ? (
        /* Convidado não tem senha: no lugar do formulário, o aviso que importa */
        <Panel title="CONTA DE CONVIDADO" icon="🎟️" accent="var(--neon-cyan)" sx={{ mt: 2.5 }} index={3}>
          <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Você entrou só com o apelido, sem e-mail nem senha. A conta vive neste aparelho: se sair ou
            limpar o navegador, ela some feito onda na areia — e na próxima vez é só digitar o apelido de novo.
          </Typography>
        </Panel>
      ) : (
        /* Senha */
        <Panel title="SENHA" accent="var(--neon-cyan)" sx={{ mt: 2.5 }} index={3}>
          {passwordSuccess && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Senha atualizada!
            </Alert>
          )}
          {passwordError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {passwordError}
            </Alert>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              type="password"
              label="Senha atual"
              autoComplete="current-password"
              value={passwordCurrent}
              onChange={(event) => setPasswordCurrent(event.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockRoundedIcon sx={{ color: 'var(--text-muted)', fontSize: '1.1rem' }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              type="password"
              label="Nova senha"
              autoComplete="new-password"
              value={passwordNext}
              onChange={(event) => setPasswordNext(event.target.value)}
            />
            <TextField
              type="password"
              label="Confirmar nova senha"
              autoComplete="new-password"
              value={passwordConfirm}
              onChange={(event) => setPasswordConfirm(event.target.value)}
              error={Boolean(passwordConfirm) && passwordConfirm !== passwordNext}
              helperText={
                passwordConfirm && passwordConfirm !== passwordNext ? 'As senhas não conferem.' : ' '
              }
            />
          </Box>

          <Button
            fullWidth
            variant="contained"
            color="secondary"
            onClick={handlePasswordSave}
            disabled={passwordSaving}
            sx={{ mt: 1, py: 1.5 }}
          >
            {passwordSaving ? 'Atualizando...' : 'Atualizar senha'}
          </Button>
        </Panel>
      )}

      {/* Conta */}
      <Panel title="CONTA" accent="var(--accent-red)" sx={{ mt: 2.5 }} index={4}>
        <Button
          fullWidth
          variant="outlined"
          color="error"
          onClick={handleLogout}
          sx={{ borderWidth: 2 }}
        >
          {user?.isGuest ? 'Sair da festa 👋' : 'Sair da conta'}
        </Button>
      </Panel>
    </AppShell>
  )
}
