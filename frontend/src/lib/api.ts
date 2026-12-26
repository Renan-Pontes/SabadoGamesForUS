import { isHalloweenWip } from '../halloween/slugs'
import { splitSeason } from '../season'
import type { AvatarLook } from '../natal/avatars'
import type { AuthUser, Game, Player, Room } from './types'

const DEFAULT_API = 'https://sabadogames.pythonanywhere.com'
const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? DEFAULT_API
const BASE_URL = `${API_URL.replace(/\/$/, '')}/api`
const TOKEN_KEY = 'sabado_token'

export function getToken() {
  return window.localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY)
}

export function isAuthenticated() {
  return Boolean(getToken())
}

/**
 * Erro de uma resposta HTTP que não deu certo. Continua sendo um `Error` com a
 * mensagem crua do servidor (quem já mostrava `err.message` segue igual), mas
 * agora carrega o status — dá para separar "token inválido" (401) de "o
 * Wi-Fi da festa caiu", que não pode derrubar a sessão de ninguém.
 */
export class ApiError extends Error {
  status: number
  body: string

  constructor(status: number, body: string) {
    super(body || `Request failed (${status})`)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

/** O servidor recusou a identidade (token vencido, revogado ou ausente). */
export function isAuthError(err: unknown) {
  return err instanceof ApiError && (err.status === 401 || err.status === 403)
}

/**
 * Chamada crua à API, com o token da sessão. Exportada para os módulos que
 * vivem fora deste arquivo (a camada de Halloween) não duplicarem a URL —
 * já aconteceu de duas cópias divergirem e o login quebrar em produção.
 */
export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getToken()
  // `headers` vem depois do spread: antes, passar `options.headers` apagava o
  // Content-Type e o token. Content-Type só quando há corpo: um GET sem ele
  // (e sem token, como a TV) é "simples" e não paga o preflight OPTIONS a
  // cada `?v=` novo do sync.
  const hasBody = options?.body !== undefined && options?.body !== null
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Token ${token}` } : {}),
      ...((options?.headers as Record<string, string> | undefined) ?? {}),
    },
  })

  if (!response.ok) {
    const text = await response.text()
    throw new ApiError(response.status, text)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

/** Traduções das mensagens do backend que chegam até a pessoa. */
const MESSAGE_PT: Array<[RegExp, string]> = [
  [/invalid credentials/i, 'E-mail ou senha não conferem.'],
  [/email already in use/i, 'Esse e-mail já tem conta. Tente entrar.'],
  [/nickname already in use/i, 'Esse apelido já está em uso. Escolha outro.'],
  [/nickname is required/i, 'Digite um apelido.'],
  [/all players must be ready/i, 'Ainda tem gente que não marcou "Estou pronto".'],
  [/authentication (required|credentials were not provided)/i, 'Você precisa entrar primeiro.'],
  [/invalid token/i, 'Sua sessão expirou. Entre de novo.'],
  [/^not found\.?$/i, 'Não achamos essa sala. Confira o código.'],
  // O 404 do Django para sala inexistente: "No Room matches the given query."
  [/no room matches/i, 'Não achamos essa sala. Confira o código.'],
  [/valid email/i, 'Digite um e-mail válido.'],
  [/at least 6 characters/i, 'A senha precisa de pelo menos 6 caracteres.'],
  [/may not be blank|this field is required/i, 'Preencha todos os campos.'],
  [/throttled/i, 'Calma, muita gente ao mesmo tempo! Tente de novo em instantes.'],
]

function translate(message: string) {
  const found = MESSAGE_PT.find(([pattern]) => pattern.test(message))
  return found ? found[1] : message
}

/** Junta as mensagens de um corpo de erro do DRF (`detail`, campos, listas). */
function collectMessages(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(collectMessages)
  if (value && typeof value === 'object') return Object.values(value).flatMap(collectMessages)
  return []
}

/**
 * Mensagem de erro que dá para mostrar na tela: sem JSON cru, sem página HTML
 * de erro do servidor, em português e com uma saída para falta de internet.
 */
export function friendlyError(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    const body = err.body.trim()
    if (!body || body.startsWith('<')) {
      if (err.status === 404) return translate('Not found.')
      if (err.status === 429) return translate('throttled')
      return fallback
    }
    try {
      const messages = collectMessages(JSON.parse(body))
      if (messages.length) return Array.from(new Set(messages.map(translate))).join(' ')
    } catch {
      // Texto puro: segue para a tradução direta.
    }
    return body.length > 160 ? fallback : translate(body)
  }
  if (err instanceof TypeError) {
    // fetch sem rede: "Failed to fetch", "Load failed", "NetworkError..."
    return 'Sem conexão com o servidor. Confira a internet e tente de novo.'
  }
  if (err instanceof Error && err.message) return translate(err.message)
  return fallback
}

/** Resposta de login, cadastro e convidado: o token e a conta. */
export type AuthResponse = { token: string; user?: AuthUser }

export async function registerAccount(payload: {
  email: string
  password: string
  nickname: string
}): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/register/', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function loginAccount(payload: { email: string; password: string }): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/login/', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

/**
 * Entrada rápida da festa: cria uma conta sem e-mail nem senha só com o
 * apelido. Apelido repetido vira "Apelido 2", "Apelido 3"... no servidor.
 */
export async function guestLogin(nickname: string): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/guest/', {
    method: 'POST',
    body: JSON.stringify({ nickname }),
  })
}

/**
 * `UserSerializer` sempre devolve id, username e email; só o perfil pode
 * faltar, para uma conta criada fora do fluxo normal de cadastro.
 */
export async function getMe(): Promise<{ user: AuthUser }> {
  return request('/auth/me/')
}

/** Apelido, avatar ({} = voltar ao mascote) ou os dois: só muda o que for mandado. */
export async function updateProfile(payload: {
  nickname?: string
  avatar?: AvatarLook | Record<string, never>
}): Promise<{ profile: { nickname: string; avatar?: unknown } }> {
  return request('/auth/profile/', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function updatePassword(payload: {
  current_password: string
  new_password: string
  confirm_password: string
}): Promise<{ ok: boolean }> {
  return request('/auth/password/', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function listGames(): Promise<Game[]> {
  const games = await request<Game[]>('/games/')
  // Vitrine da temporada primeiro (season.ts), depois os "Old"; jogo ainda em
  // construção não aparece para escolher.
  const { season, old } = splitSeason(games.filter((game) => !isHalloweenWip(game.slug)))
  return [...season, ...old]
}

export async function createRoom(params: {
  game_id?: number
  game_slug?: string
  host_name?: string
}): Promise<Room> {
  return request<Room>('/rooms/', {
    method: 'POST',
    body: JSON.stringify(params),
  })
}

export async function getRoom(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/`)
}

export async function listRoomPlayers(code: string): Promise<{ players: Player[] }> {
  return request<{ players: Player[] }>(`/rooms/${code}/players/`)
}

export async function joinRoom(code: string, payload: { name?: string; device_id?: string }): Promise<{ player: Player }> {
  return request<{ player: Player }>(`/rooms/${code}/join/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function sendHeartbeat(code: string, playerId: number): Promise<{ ok: boolean; player_id: number }> {
  return request<{ ok: boolean; player_id: number }>(`/rooms/${code}/heartbeat/`, {
    method: 'POST',
    body: JSON.stringify({ player_id: playerId }),
  })
}

export async function startRoom(
  code: string,
  payload?: { mode?: 'coop' | 'versus'; advanced?: boolean; themes?: string[]; rounds?: number },
): Promise<Room> {
  return request<Room>(`/rooms/${code}/start/`, {
    method: 'POST',
    body: payload ? JSON.stringify(payload) : undefined,
  })
}

export async function endRoom(code: string): Promise<{ status: Room['status'] }> {
  return request<{ status: Room['status'] }>(`/rooms/${code}/end/`, {
    method: 'POST',
  })
}

export async function restartRoom(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/restart/`, {
    method: 'POST',
  })
}

export async function changeRoomGame(code: string, payload: { game_id?: number; game_slug?: string }): Promise<Room> {
  return request<Room>(`/rooms/${code}/change_game/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function setReady(code: string, ready: boolean): Promise<{ player_id: number; ready: boolean }> {
  return request<{ player_id: number; ready: boolean }>(`/rooms/${code}/ready/`, {
    method: 'POST',
    body: JSON.stringify({ ready }),
  })
}

export async function updatePlayerState(
  code: string,
  state: Record<string, unknown>,
): Promise<{ player_id: number; state: Record<string, unknown> }> {
  return request<{ player_id: number; state: Record<string, unknown> }>(`/rooms/${code}/state/`, {
    method: 'POST',
    body: JSON.stringify({ state }),
  })
}

export async function tvPing(code: string, payload?: { device_id?: string }): Promise<{
  ok: boolean
  tv_connected: boolean
  tv_last_seen_at: string
}> {
  return request(`/rooms/${code}/tv_ping/`, {
    method: 'POST',
    body: JSON.stringify(payload ?? {}),
  })
}

export async function setReadMyMindMode(code: string, mode: 'coop' | 'versus'): Promise<Room> {
  return request<Room>(`/rooms/${code}/read_my_mind_mode/`, {
    method: 'POST',
    body: JSON.stringify({ mode }),
  })
}

export async function playReadMyMindCard(code: string, card: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/read_my_mind_play/`, {
    method: 'POST',
    body: JSON.stringify({ card }),
  })
}

export async function tickReadMyMind(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/read_my_mind_tick/`, {
    method: 'POST',
  })
}

export async function submitConfinamentoGuess(code: string, guess: 'hearts' | 'diamonds' | 'clubs' | 'spades'): Promise<Room> {
  return request<Room>(`/rooms/${code}/confinamento_guess/`, {
    method: 'POST',
    body: JSON.stringify({ guess }),
  })
}

export async function tickConfinamento(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/confinamento_tick/`, {
    method: 'POST',
  })
}

export async function submitBelezaGuess(code: string, value: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/beleza_guess/`, {
    method: 'POST',
    body: JSON.stringify({ value }),
  })
}

export async function tickBeleza(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/beleza_tick/`, {
    method: 'POST',
  })
}

export async function rollSugoroku(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/sugoroku_roll/`, {
    method: 'POST',
  })
}

export async function moveSugoroku(
  code: string,
  payload: { action: 'move' | 'stay' | 'back'; direction?: 'N' | 'S' | 'E' | 'W' },
): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>(`/rooms/${code}/sugoroku_move/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function unlockSugoroku(code: string): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>(`/rooms/${code}/sugoroku_unlock/`, {
    method: 'POST',
    body: JSON.stringify({ ready: true }),
  })
}

export async function tickSugoroku(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/sugoroku_tick/`, {
    method: 'POST',
  })
}

export async function chooseSugorokuPenalty(code: string, target_player_id: number): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>(`/rooms/${code}/sugoroku_penalty_choice/`, {
    method: 'POST',
    body: JSON.stringify({ target_player_id }),
  })
}

export async function bidLeilao(code: string, bid: number): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>(`/rooms/${code}/leilao_bid/`, {
    method: 'POST',
    body: JSON.stringify({ bid }),
  })
}

export async function tickLeilao(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/leilao_tick/`, {
    method: 'POST',
  })
}

export async function betBlefJack(code: string, bet: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/blef_jack_bet/`, {
    method: 'POST',
    body: JSON.stringify({ bet }),
  })
}

export async function declareBlefJack(code: string, declared_value: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/blef_jack_declare/`, {
    method: 'POST',
    body: JSON.stringify({ declared_value }),
  })
}

export async function guessBlefJack(code: string, winner_player_id: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/blef_jack_guess/`, {
    method: 'POST',
    body: JSON.stringify({ winner_player_id }),
  })
}

// --- A Caçada ---------------------------------------------------------------

export async function cacadaSetup(code: string, hex: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/cacada_setup/`, {
    method: 'POST',
    body: JSON.stringify({ hex }),
  })
}

export async function cacadaAsk(
  code: string,
  payload: { target_player_id: number; hex: string },
): Promise<Room> {
  return request<Room>(`/rooms/${code}/cacada_ask/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function cacadaSearch(code: string, hex: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/cacada_search/`, {
    method: 'POST',
    body: JSON.stringify({ hex }),
  })
}

export async function cacadaPenalty(code: string, hex: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/cacada_penalty/`, {
    method: 'POST',
    body: JSON.stringify({ hex }),
  })
}

// --- Sintonia ---------------------------------------------------------------

export async function sintoniaClue(code: string, clue: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/sintonia_clue/`, {
    method: 'POST',
    body: JSON.stringify({ clue }),
  })
}

export async function sintoniaGuess(code: string, value: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/sintonia_guess/`, {
    method: 'POST',
    body: JSON.stringify({ value }),
  })
}

export async function tickSintonia(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/sintonia_tick/`, { method: 'POST' })
}

// --- Caveira ----------------------------------------------------------------

export async function caveiraPlace(code: string, card: 'rosa' | 'caveira'): Promise<Room> {
  return request<Room>(`/rooms/${code}/caveira_place/`, {
    method: 'POST',
    body: JSON.stringify({ card }),
  })
}

export async function caveiraBid(code: string, amount: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/caveira_bid/`, {
    method: 'POST',
    body: JSON.stringify({ amount }),
  })
}

export async function caveiraPass(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/caveira_pass/`, { method: 'POST' })
}

export async function caveiraFlip(code: string, targetPlayerId?: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/caveira_flip/`, {
    method: 'POST',
    body: JSON.stringify(targetPlayerId ? { target_player_id: targetPlayerId } : {}),
  })
}

// --- A Resistência ----------------------------------------------------------

export async function resistenciaPropose(code: string, team: number[]): Promise<Room> {
  return request<Room>(`/rooms/${code}/resistencia_propose/`, {
    method: 'POST',
    body: JSON.stringify({ team }),
  })
}

export async function resistenciaVote(code: string, approve: boolean): Promise<Room> {
  return request<Room>(`/rooms/${code}/resistencia_vote/`, {
    method: 'POST',
    body: JSON.stringify({ approve }),
  })
}

export async function resistenciaMission(code: string, success: boolean): Promise<Room> {
  return request<Room>(`/rooms/${code}/resistencia_mission/`, {
    method: 'POST',
    body: JSON.stringify({ success }),
  })
}

// --- Palavra-Chave ----------------------------------------------------------

export async function palavraChaveClue(code: string, word: string, count: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/palavra_chave_clue/`, {
    method: 'POST',
    body: JSON.stringify({ word, count }),
  })
}

export async function palavraChaveGuess(code: string, index: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/palavra_chave_guess/`, {
    method: 'POST',
    body: JSON.stringify({ index }),
  })
}

export async function palavraChavePass(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/palavra_chave_pass/`, { method: 'POST' })
}

/** Aponta uma palavra (sem virar); null tira o dedo. */
export async function palavraChavePoint(code: string, index: number | null): Promise<Room> {
  return request<Room>(`/rooms/${code}/palavra_chave_point/`, {
    method: 'POST',
    body: JSON.stringify({ index }),
  })
}

export type PalavraChaveSetupOp =
  | { op: 'team'; team: 'azul' | 'vermelho' }
  | { op: 'master'; wants: boolean }
  | { op: 'shuffle' }
  | { op: 'options'; pack?: string; seconds?: number; double_check?: boolean }
  | { op: 'start' }

/** Arrumação da mesa: times, mestres, opções e o "Começar". */
export async function palavraChaveSetup(code: string, payload: PalavraChaveSetupOp): Promise<Room> {
  return request<Room>(`/rooms/${code}/palavra_chave_setup/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export type PalavraChaveHostOp =
  | { op: 'undo' }
  | { op: 'skip' }
  | { op: 'rematch' }
  | { op: 'master'; player_id: number }

/** Só o host: corrigir a última jogada, pular a vez, trocar mestre, revanche. */
export async function palavraChaveHost(code: string, payload: PalavraChaveHostOp): Promise<Room> {
  return request<Room>(`/rooms/${code}/palavra_chave_host/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

/** Relógio da mesa: chame quando um prazo vencer. */
export async function palavraChaveTick(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/palavra_chave_tick/`, { method: 'POST' })
}

// --- O Infiltrado -----------------------------------------------------------

export async function infiltradoAccuse(code: string, accusedPlayerId: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/infiltrado_accuse/`, {
    method: 'POST',
    body: JSON.stringify({ accused_player_id: accusedPlayerId }),
  })
}

export async function infiltradoVote(code: string, agree: boolean): Promise<Room> {
  return request<Room>(`/rooms/${code}/infiltrado_vote/`, {
    method: 'POST',
    body: JSON.stringify({ agree }),
  })
}

export async function infiltradoSpyGuess(code: string, location: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/infiltrado_spy_guess/`, {
    method: 'POST',
    body: JSON.stringify({ location }),
  })
}

export async function tickInfiltrado(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/infiltrado_tick/`, { method: 'POST' })
}

// --- Perfil -----------------------------------------------------------------

export async function perfilGuess(code: string, guess: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/perfil_guess/`, {
    method: 'POST',
    body: JSON.stringify({ guess }),
  })
}

export async function perfilNext(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/perfil_next/`, { method: 'POST' })
}

export async function tickPerfil(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/perfil_tick/`, { method: 'POST' })
}

// --- Tutorial narrado (o host conduz; TV e celulares acompanham) ---------------

export async function setTutorial(
  code: string,
  payload: { active: boolean; step?: number },
): Promise<{ tutorial: { active: boolean; step: number } | null }> {
  return request(`/rooms/${code}/tutorial/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

// --- Camaleão ----------------------------------------------------------------

export async function camaleaoClue(code: string, word: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/camaleao_clue/`, {
    method: 'POST',
    body: JSON.stringify({ word }),
  })
}

export async function camaleaoVote(code: string, targetPlayerId: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/camaleao_vote/`, {
    method: 'POST',
    body: JSON.stringify({ target_player_id: targetPlayerId }),
  })
}

export async function camaleaoGuess(code: string, word: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/camaleao_guess/`, {
    method: 'POST',
    body: JSON.stringify({ word }),
  })
}

export async function tickCamaleao(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/camaleao_tick/`, { method: 'POST' })
}

// --- Lobisomem de Uma Noite -------------------------------------------------

export type LobisomemNightPayload = {
  target_player_id?: number | null
  first_player_id?: number | null
  second_player_id?: number | null
  center_index?: number | null
  center_indexes?: number[]
}

export async function lobisomemNight(code: string, payload: LobisomemNightPayload): Promise<Room> {
  return request<Room>(`/rooms/${code}/lobisomem_night/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function lobisomemVote(code: string, targetPlayerId: number | null): Promise<Room> {
  return request<Room>(`/rooms/${code}/lobisomem_vote/`, {
    method: 'POST',
    body: JSON.stringify({ target_player_id: targetPlayerId }),
  })
}

export async function lobisomemOpenVote(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/lobisomem_open_vote/`, { method: 'POST' })
}

export async function tickLobisomem(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/lobisomem_tick/`, { method: 'POST' })
}

// --- Corrida de Camelos ----------------------------------------------------

export type CamelosTileKind = 'oasis' | 'miragem'
export type CamelosFinalKind = 'winner' | 'loser'

export async function camelosRoll(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/camelos_roll/`, { method: 'POST' })
}

export async function camelosBetLeg(code: string, camel: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/camelos_bet_leg/`, {
    method: 'POST',
    body: JSON.stringify({ camel }),
  })
}

export async function camelosTile(code: string, space: number, kind: CamelosTileKind): Promise<Room> {
  return request<Room>(`/rooms/${code}/camelos_tile/`, {
    method: 'POST',
    body: JSON.stringify({ space, kind }),
  })
}

export async function camelosBetFinal(code: string, camel: string, kind: CamelosFinalKind): Promise<Room> {
  return request<Room>(`/rooms/${code}/camelos_bet_final/`, {
    method: 'POST',
    body: JSON.stringify({ camel, kind }),
  })
}

// --- Não Para ---------------------------------------------------------------

export async function naoParaRoll(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/naopara_roll/`, { method: 'POST' })
}

export async function naoParaChoose(code: string, optionIndex: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/naopara_choose/`, {
    method: 'POST',
    body: JSON.stringify({ option_index: optionIndex }),
  })
}

export async function naoParaStop(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/naopara_stop/`, { method: 'POST' })
}

// --- Palpite Certo ----------------------------------------------------------

export async function palpiteAnswer(code: string, value: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/palpite_answer/`, {
    method: 'POST',
    body: JSON.stringify({ value }),
  })
}

export async function palpiteBet(code: string, slots: number[]): Promise<Room> {
  return request<Room>(`/rooms/${code}/palpite_bet/`, {
    method: 'POST',
    body: JSON.stringify({ slots }),
  })
}

export async function tickPalpite(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/palpite_tick/`, { method: 'POST' })
}

// --- Artista Falso ----------------------------------------------------------

export async function artistaStroke(code: string, points: number[][]): Promise<Room> {
  return request<Room>(`/rooms/${code}/artista_stroke/`, {
    method: 'POST',
    body: JSON.stringify({ points }),
  })
}

export async function artistaVote(code: string, targetPlayerId: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/artista_vote/`, {
    method: 'POST',
    body: JSON.stringify({ target_player_id: targetPlayerId }),
  })
}

export async function artistaGuess(code: string, word: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/artista_guess/`, {
    method: 'POST',
    body: JSON.stringify({ word }),
  })
}

export async function tickArtista(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/artista_tick/`, { method: 'POST' })
}

// --- Bomba-Relógio ----------------------------------------------------------

export async function bombaPass(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/bomba_pass/`, { method: 'POST' })
}

export async function tickBomba(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/bomba_tick/`, { method: 'POST' })
}

// --- Muralhas ---------------------------------------------------------------

export type WallOrientation = 'h' | 'v'

export async function muralhasMove(code: string, row: number, col: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/muralhas_move/`, {
    method: 'POST',
    body: JSON.stringify({ row, col }),
  })
}

export async function muralhasWall(code: string, row: number, col: number, orientation: WallOrientation): Promise<Room> {
  return request<Room>(`/rooms/${code}/muralhas_wall/`, {
    method: 'POST',
    body: JSON.stringify({ row, col, orientation }),
  })
}

// --- Desenha e Adivinha -----------------------------------------------------

export type DrawStroke = { id: string; points: number[][]; color: string; width: number }

export async function desenhaChoose(code: string, index: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/desenha_choose/`, {
    method: 'POST',
    body: JSON.stringify({ index }),
  })
}

export async function desenhaStroke(code: string, stroke: DrawStroke): Promise<Room> {
  return request<Room>(`/rooms/${code}/desenha_stroke/`, {
    method: 'POST',
    body: JSON.stringify(stroke),
  })
}

export async function desenhaClear(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/desenha_clear/`, { method: 'POST' })
}

export async function desenhaGuess(code: string, text: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/desenha_guess/`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  })
}

export async function tickDesenha(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/desenha_tick/`, { method: 'POST' })
}

// --- Só Uma -----------------------------------------------------------------

export async function soUmaClue(code: string, word: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/souma_clue/`, {
    method: 'POST',
    body: JSON.stringify({ word }),
  })
}

export async function soUmaGuess(code: string, word: string | null, passed = false): Promise<Room> {
  return request<Room>(`/rooms/${code}/souma_guess/`, {
    method: 'POST',
    body: JSON.stringify({ word: word ?? '', passed }),
  })
}

export async function tickSoUma(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/souma_tick/`, { method: 'POST' })
}

// --- Manada -----------------------------------------------------------------

export async function manadaAnswer(code: string, text: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/manada_answer/`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  })
}

export async function tickManada(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/manada_tick/`, { method: 'POST' })
}

// --- Quiz da Mesa -----------------------------------------------------------

export async function quizAnswer(code: string, index: number): Promise<Room> {
  return request<Room>(`/rooms/${code}/quiz_answer/`, {
    method: 'POST',
    body: JSON.stringify({ index }),
  })
}

export async function tickQuiz(code: string): Promise<Room> {
  return request<Room>(`/rooms/${code}/quiz_tick/`, { method: 'POST' })
}
