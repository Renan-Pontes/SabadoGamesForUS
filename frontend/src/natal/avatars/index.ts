/**
 * Avatares da Virada por jogador: o mesmo personagem e a mesma cor na TV e no
 * celular, sem repetir na mesa (até 15).
 *
 *   <RoomAvatarsProvider players={players}>…</RoomAvatarsProvider>
 *   const avatar = useAvatar({ id: player.id, name: player.name })
 *   <ChristmasAvatar avatar={avatar} size={42} animated />
 */
export { default as ChristmasAvatar } from './ChristmasAvatar'
export { default as RoomAvatarsProvider } from './RoomAvatarsProvider'
export {
  AVATARS,
  assignAvatars,
  avatarFor,
  avatarForName,
  getAvatar,
  preferredAvatarIndex,
} from './avatars'
export { buildRoomAvatars, resolveAvatar, useAvatar, useRoomAvatars, useRosterAvatars } from './roomAvatars'
export { isSpecial, lookLabel, parseLook, randomLook, sameLook } from './look'
export type { AvatarId, AvatarInfo, AvatarSeat } from './avatars'
export type { AvatarLook, PersonLook, SpecialId } from './look'
export type { ChristmasAvatarProps } from './ChristmasAvatar'
export type { RoomAvatars, AvatarPlayer } from './roomAvatars'
