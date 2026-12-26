import { lookLabel, parseLook, type AvatarLook } from './look'

/**
 * Avatares da Virada: cada pessoa da mesa vira um personagem do réveillon com uma
 * cor própria, e é o MESMO na TV e no celular. Mascote e cor saem do id do
 * jogador (e da mesa, para não repetir). Quem montou um avatar na conta
 * aparece como ele (`look`), mantendo a cor da mesa.
 *
 *   const avatars = assignAvatars(room.players)   // Map id → avatar
 *   avatarFor(player, room.players)               // um só
 *
 * Funções puras (sem React) — os desenhos ficam em ChristmasAvatar.tsx.
 */

export type AvatarId =
  | 'caramelo'
  | 'capivara'
  | 'taca'
  | 'uva'
  | 'abacaxi'
  | 'chinelo'
  | 'caixa'
  | 'onda'
  | 'fogo'
  | 'pombo'
  | 'coco'
  | 'rolha'
  | 'milho'
  | 'isopor'
  | 'relogio'

export type AvatarInfo = {
  id: AvatarId
  /** Nome em português, para leitores de tela e legendas. */
  label: string
  /** Artigo do nome ("Você é a Capivara", "Você é o Milho"). */
  article: 'o' | 'a'
  /** Cor da pessoa (fundo do avatar, bordas, brilho). */
  color: string
  /** Posição em AVATARS. */
  index: number
  /** Avatar montado pela pessoa: desenhado no lugar do mascote. */
  look?: AvatarLook
}

/** Jogador como o sync (`avatar`) ou o GET da sala (`user.profile.avatar`) trazem. */
export type AvatarSeat = {
  id: number
  avatar?: unknown
  user?: { profile?: { avatar?: unknown } | null } | null
}

function dress(info: AvatarInfo, player: AvatarSeat): AvatarInfo {
  const look = parseLook(player.avatar ?? player.user?.profile?.avatar)
  return look ? { ...info, look, label: lookLabel(look), article: 'o' } : info
}

/**
 * 15 avatares (a mesa vai até 15), cada um com uma cor bem diferente das
 * outras. A cor anda junto com o personagem: "o caramelo laranja" é fácil de
 * achar na TV.
 */
export const AVATARS: readonly AvatarInfo[] = (
  [
    ['caramelo', 'Caramelo', '#ff9f43', 'o'],
    ['capivara', 'Capivara', '#b5e35a', 'a'],
    ['taca', 'Taça', '#ff8fd0', 'a'],
    ['uva', 'Uva', '#ffe9b0', 'a'],
    ['abacaxi', 'Abacaxi', '#4fd67e', 'o'],
    ['chinelo', 'Chinelo', '#5aa9ff', 'o'],
    ['caixa', 'Caixa de som', '#ff5a66', 'a'],
    ['onda', 'Onda', '#ffc9a3', 'a'],
    ['fogo', 'Fogo de artifício', '#7468ff', 'o'],
    ['pombo', 'Pombo', '#2ec4b6', 'o'],
    ['coco', 'Coco gelado', '#f5c242', 'o'],
    ['rolha', 'Rolha', '#e879f9', 'a'],
    ['milho', 'Milho', '#7fd8ff', 'o'],
    ['isopor', 'Isopor', '#d98c7a', 'o'],
    ['relogio', 'Relógio', '#9ff0d0', 'o'],
  ] as const
).map(([id, label, color, article], index) => ({ id, label, color, article, index }))

const COUNT = AVATARS.length

function mod(value: number, base: number) {
  return ((value % base) + base) % base
}

/** Avatar "preferido" do jogador, só pelo id (antes de olhar a mesa). */
export function preferredAvatarIndex(playerId: number): number {
  return mod(Math.trunc(playerId), COUNT)
}

/**
 * Distribui os avatares da mesa sem repetir (até 15 pessoas).
 *
 * Determinístico e independente da ordem da lista: os jogadores são
 * atendidos por id crescente, cada um pega o seu preferido e, se já foi,
 * o próximo livre. Como o id só cresce, quem chega depois nunca muda o
 * avatar de quem já estava sentado. Com mais de 15, volta a repetir,
 * sempre pelo menos usado.
 */
export function assignAvatars(players: ReadonlyArray<AvatarSeat>): Map<number, AvatarInfo> {
  const ids = [...new Set(players.map((player) => player.id))].sort((a, b) => a - b)
  const uses = new Array<number>(COUNT).fill(0)
  const result = new Map<number, AvatarInfo>()
  const seats = new Map(players.map((player) => [player.id, player]))

  for (const id of ids) {
    const start = preferredAvatarIndex(id)
    const least = Math.min(...uses)
    let slot = start
    for (let step = 0; step < COUNT; step += 1) {
      const candidate = (start + step) % COUNT
      if (uses[candidate] === least) {
        slot = candidate
        break
      }
    }
    uses[slot] += 1
    result.set(id, dress(AVATARS[slot], seats.get(id) ?? { id }))
  }
  return result
}

/**
 * O avatar de uma pessoa. Com a mesa (`roster`), evita repetir; sem ela,
 * fica no preferido pelo id — ainda o mesmo em todas as telas.
 */
export function avatarFor(player: AvatarSeat, roster?: ReadonlyArray<AvatarSeat>): AvatarInfo {
  if (roster && roster.some((item) => item.id === player.id)) {
    const assigned = assignAvatars(roster).get(player.id)
    if (assigned) return assigned
  }
  return dress(AVATARS[preferredAvatarIndex(player.id)], player)
}

/** Chave de nome para casar o mesmo jogador entre telas ("  Ana " = "ana"). */
export function nameKey(name: string): string {
  return name.trim().toLocaleLowerCase('pt-BR')
}

/**
 * Avatar só pelo nome — quando a tela não sabe o id (ex.: um crachá fora
 * da sala). Sempre o mesmo para o mesmo nome.
 */
export function avatarForName(name: string): AvatarInfo {
  const key = nameKey(name)
  let hash = 0
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) % 9973
  return AVATARS[hash % COUNT]
}

export function getAvatar(id: AvatarId): AvatarInfo {
  return AVATARS.find((avatar) => avatar.id === id) ?? AVATARS[0]
}
