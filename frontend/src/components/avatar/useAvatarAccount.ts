import { useCallback } from 'react'
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { updateProfile } from '../../lib/api'
import type { AvatarLook } from '../../natal/avatars'

/** Grava o avatar na conta (null = voltar ao mascote) e atualiza a sessão. */
export function useSaveAvatar() {
  const { refreshUser } = useAuth()
  return useCallback(
    async (look: AvatarLook | null) => {
      await updateProfile({ avatar: look ?? {} })
      await refreshUser()
    },
    [refreshUser],
  )
}

/**
 * Janela do avatar dentro da sala, aberta por `?avatar=1`: a sala continua
 * viva por baixo e o "voltar" do celular fecha a janela em vez de sair da mesa.
 */
export function useAvatarWindow() {
  const [params] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const show = () => navigate({ search: '?avatar=1' }, { state: { avatarWindow: true } })
  const hide = () => {
    // Quem abriu pelo botão volta um passo; quem caiu aqui por F5/link só limpa o endereço.
    const opened = (location.state as { avatarWindow?: boolean } | null)?.avatarWindow
    if (opened) navigate(-1)
    else navigate({ search: '' }, { replace: true })
  }
  return { open: params.get('avatar') === '1', show, hide }
}
