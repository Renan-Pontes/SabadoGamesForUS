from datetime import timedelta
import secrets

from django.db import transaction
from django.db.models import F, Prefetch
from django.utils import timezone
from rest_framework import mixins, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .halloween import is_halloween
from .models import Game, Player, Room
from . import (
    artista,
    bomba,
    cacada,
    camaleao,
    camelos,
    caveira,
    deposito,
    desenha,
    infiltrado,
    lobisomem,
    manada,
    muralhas,
    naopara,
    palavra_chave,
    palpite,
    perfil,
    quiz,
    resistencia,
    sintonia,
    souma,
)
from .serializers import (
    CacadaAskSerializer,
    CacadaHexSerializer,
    CamaleaoClueSerializer,
    CamaleaoGuessSerializer,
    CamaleaoVoteSerializer,
    LobisomemNightSerializer,
    LobisomemVoteSerializer,
    CamelosBetFinalSerializer,
    CamelosBetLegSerializer,
    CamelosTileSerializer,
    NaoParaChooseSerializer,
    PalpiteAnswerSerializer,
    PalpiteBetSerializer,
    ArtistaStrokeSerializer,
    ArtistaVoteSerializer,
    ArtistaGuessSerializer,
    MuralhasMoveSerializer,
    MuralhasWallSerializer,
    DesenhaChooseSerializer,
    DesenhaStrokeSerializer,
    DesenhaGuessSerializer,
    SoUmaClueSerializer,
    SoUmaGuessSerializer,
    ManadaAnswerSerializer,
    QuizAnswerSerializer,
    CaveiraBidSerializer,
    CaveiraFlipSerializer,
    CaveiraPlaceSerializer,
    InfiltradoAccuseSerializer,
    InfiltradoSpyGuessSerializer,
    InfiltradoVoteSerializer,
    PalavraChaveClueSerializer,
    PalavraChaveGuessSerializer,
    PalavraChaveHostSerializer,
    PalavraChavePointSerializer,
    PalavraChaveSetupSerializer,
    PerfilGuessSerializer,
    ResistenciaMissionSerializer,
    ResistenciaProposeSerializer,
    ResistenciaVoteSerializer,
    SintoniaClueSerializer,
    SintoniaGuessSerializer,
    ChangeGameSerializer,
    GameSerializer,
    GuestSerializer,
    LoginSerializer,
    RegisterSerializer,
    HeartbeatSerializer,
    JoinRoomSerializer,
    PlayerSerializer,
    PlayerStateSerializer,
    PasswordChangeSerializer,
    ProfileUpdateSerializer,
    ReadMyMindModeSerializer,
    ReadMyMindPlaySerializer,
    ConfinamentoGuessSerializer,
    BelezaGuessSerializer,
    FutureSugorokuMoveSerializer,
    FutureSugorokuUnlockSerializer,
    FutureSugorokuPenaltyChoiceSerializer,
    LeilaoBidSerializer,
    BlefJackBetSerializer,
    BlefJackDeclareSerializer,
    BlefJackGuessSerializer,
    ReadySerializer,
    RoomCreateSerializer,
    RoomDetailSerializer,
    RoomSerializer,
    AccountSerializer,
)

READ_MY_MIND_SLUG = "read-my-mind"
READ_MY_MIND_MIN = 1
READ_MY_MIND_MAX = 100
READ_MY_MIND_ROUND_TARGET = 10
READ_MY_MIND_LIVES = 3
READ_MY_MIND_TURN_SECONDS = 60

CONFINAMENTO_SLUG = "confinamento-solitario"
CONFINAMENTO_TURN_SECONDS = 120
CONFINAMENTO_SUITS = ["hearts", "diamonds", "clubs", "spades"]

BELEZA_SLUG = "concurso-de-beleza"
BELEZA_THRESHOLD = -10
BELEZA_MULTIPLIER = 0.8
BELEZA_GUESS_SECONDS = 120
BELEZA_SHOWDOWN_SECONDS = 30

SUGOROKU_SLUG = "future-sugoroku"
SUGOROKU_SIZE = 5
SUGOROKU_TURNS = 15
SUGOROKU_START_POINTS = 15
SUGOROKU_UNLOCK_REQUIRED = 2
SUGOROKU_TURN_SECONDS = 60

LEILAO_SLUG = "leilao-de-cem-votos"
LEILAO_ROUNDS = 10
LEILAO_BASE_POT = 100
LEILAO_BID_SECONDS = 15

CACADA_SLUG = cacada.CACADA_SLUG
SINTONIA_SLUG = sintonia.SINTONIA_SLUG
CAVEIRA_SLUG = caveira.CAVEIRA_SLUG
RESISTENCIA_SLUG = resistencia.RESISTENCIA_SLUG
PALAVRA_CHAVE_SLUG = palavra_chave.PALAVRA_CHAVE_SLUG
INFILTRADO_SLUG = infiltrado.INFILTRADO_SLUG
PERFIL_SLUG = perfil.PERFIL_SLUG
CAMALEAO_SLUG = camaleao.CAMALEAO_SLUG
LOBISOMEM_SLUG = lobisomem.LOBISOMEM_SLUG
CAMELOS_SLUG = camelos.CAMELOS_SLUG
NAOPARA_SLUG = naopara.NAOPARA_SLUG
PALPITE_SLUG = palpite.PALPITE_SLUG
ARTISTA_SLUG = artista.ARTISTA_SLUG
BOMBA_SLUG = bomba.BOMBA_SLUG
MURALHAS_SLUG = muralhas.MURALHAS_SLUG
DESENHA_SLUG = desenha.DESENHA_SLUG
SOUMA_SLUG = souma.SOUMA_SLUG
MANADA_SLUG = manada.MANADA_SLUG
QUIZ_SLUG = quiz.QUIZ_SLUG

BLEF_JACK_SLUG = "blef-jack"
BLEF_JACK_START_POINTS = 0
BLEF_JACK_RANKS = list(range(1, 15))
BLEF_JACK_SUITS = ["hearts", "diamonds", "clubs", "spades"]
BLEF_JACK_DECK_SIZE = len(BLEF_JACK_RANKS) * len(BLEF_JACK_SUITS)


def _room_state(room: Room) -> dict:
    return room.state or {}


def _set_room_state(room: Room, state: dict) -> None:
    room.state = state
    room.last_activity_at = timezone.now()
    room.save(update_fields=["state", "last_activity_at"])


def _rooms_with_players():
    """
    Sala + jogo + jogadores já com usuário e perfil: tudo o que o
    RoomDetailSerializer lê, em duas consultas — antes eram mais duas por
    jogador, e com 15 pessoas cada resposta custava 32.
    """
    return Room.objects.select_related("game").prefetch_related(
        Prefetch("players", queryset=Player.objects.select_related("user__profile"))
    )


def _fresh_room(room: Room) -> Room:
    return _rooms_with_players().get(pk=room.pk)


def _all_players(room: Room):
    return list(Player.objects.filter(room=room))


def _active_players(room: Room):
    players = _all_players(room)
    return [player for player in players if not player.state.get("eliminated")]


def _deal_cards(players, round_number: int) -> None:
    if not players:
        return
    total_cards = round_number * len(players)
    deck = secrets.SystemRandom().sample(range(READ_MY_MIND_MIN, READ_MY_MIND_MAX + 1), total_cards)
    index = 0
    for player in players:
        hand = deck[index : index + round_number]
        index += round_number
        state = player.state or {}
        state["hand"] = hand
        state["eliminated"] = False
        player.state = state
        player.save(update_fields=["state"])


def _initialize_read_my_mind(room: Room, mode: str) -> None:
    players = _all_players(room)
    now = timezone.now()
    state = {
        "game": READ_MY_MIND_SLUG,
        "mode": mode,
        "round": 1,
        "lives": READ_MY_MIND_LIVES if mode == "coop" else None,
        "played": [],
        "last_cut_player_id": None,
        "last_cutter_player_id": None,
        "phase": "playing",
        "deadline_ts": (now + timedelta(seconds=READ_MY_MIND_TURN_SECONDS)).timestamp(),
        "last_play_ts": None,
    }
    for player in players:
        player_state = player.state or {}
        player_state["eliminated"] = False
        player.state = player_state
        player.save(update_fields=["state"])
    _deal_cards(players, 1)
    _set_room_state(room, state)


def _initialize_confinamento(room: Room) -> None:
    players = _all_players(room)
    if not players:
        return
    rng = secrets.SystemRandom()
    for player in players:
        player_state = player.state or {}
        player_state["eliminated"] = False
        player_state["guess"] = None
        player_state["suit"] = rng.choice(CONFINAMENTO_SUITS)
        player.state = player_state
        player.save(update_fields=["state"])

    previous_valete_id = (room.state or {}).get("valete_player_id")
    eligible = players
    if previous_valete_id and len(players) > 1:
        eligible = [player for player in players if player.id != previous_valete_id]
    valete = rng.choice(eligible) if eligible else rng.choice(players)
    now = timezone.now()
    state = {
        "game": CONFINAMENTO_SLUG,
        "round": 1,
        "deadline_ts": (now + timedelta(seconds=CONFINAMENTO_TURN_SECONDS)).timestamp(),
        "valete_player_id": valete.id,
        "valete_knows_self": rng.random() < 0.5,
        "winners": [],
        "last_round_eliminated_ids": [],
        "last_round_survivor_ids": [],
        "last_round_ts": None,
    }
    _set_room_state(room, state)


def _resolve_confinamento(room: Room, force: bool = False) -> dict:
    state = _room_state(room)
    if room.status != Room.STATUS_LIVE:
        return state

    active_players = _active_players(room)
    if not active_players:
        return state

    if not force:
        if any(player.state.get("guess") is None for player in active_players):
            return state

    eliminated_ids = []
    for player in active_players:
        player_state = player.state or {}
        guess = player_state.get("guess")
        if guess is None or guess != player_state.get("suit"):
            player_state["eliminated"] = True
            eliminated_ids.append(player.id)
        player_state["guess"] = None
        player.state = player_state
        player.save(update_fields=["state"])

    survivor_ids = [player.id for player in active_players if player.id not in eliminated_ids]
    state["last_round_eliminated_ids"] = eliminated_ids
    state["last_round_survivor_ids"] = survivor_ids
    state["last_round_ts"] = timezone.now().timestamp()

    active_players = _active_players(room)
    valete_id = state.get("valete_player_id")
    valete_eliminated = not any(player.id == valete_id for player in active_players)

    if valete_eliminated:
        state["winners"] = [player.id for player in active_players if player.id != valete_id]
        room.status = Room.STATUS_ENDED
        room.save(update_fields=["status"])
    else:
        if len(active_players) == 1 and active_players[0].id == valete_id:
            state["winners"] = [valete_id]
            room.status = Room.STATUS_ENDED
            room.save(update_fields=["status"])
        else:
            state["round"] = (state.get("round") or 1) + 1

    if room.status == Room.STATUS_LIVE:
        rng = secrets.SystemRandom()
        for player in _active_players(room):
            player_state = player.state or {}
            player_state["suit"] = rng.choice(CONFINAMENTO_SUITS)
            player_state["guess"] = None
            player.state = player_state
            player.save(update_fields=["state"])
        state["valete_knows_self"] = rng.random() < 0.5

    state["deadline_ts"] = (timezone.now() + timedelta(seconds=CONFINAMENTO_TURN_SECONDS)).timestamp()
    return state


def _apply_confinamento_timeout(room: Room) -> dict:
    state = _room_state(room)
    deadline_ts = state.get("deadline_ts")
    if not deadline_ts:
        return state
    if timezone.now().timestamp() <= deadline_ts:
        return state
    return _resolve_confinamento(room, force=True)


def _apply_beleza_timeout(room: Room) -> dict:
    return _tick_beleza(room)


def _tick_beleza(room: Room) -> dict:
    state = _room_state(room)
    phase = state.get("phase", "guess")
    now_ts = timezone.now().timestamp()

    if phase == "guess":
        active_players = _active_players(room)
        all_guessed = bool(active_players) and all(player.state.get("guess") is not None for player in active_players)
        deadline_ts = state.get("deadline_ts")
        if all_guessed or (deadline_ts and now_ts > deadline_ts):
            state = _resolve_beleza(room, force=True)
            if room.status == Room.STATUS_LIVE:
                state["phase"] = "showdown"
                state["deadline_ts"] = now_ts + BELEZA_SHOWDOWN_SECONDS
        return state

    if phase == "showdown":
        deadline_ts = state.get("deadline_ts")
        if deadline_ts and now_ts > deadline_ts and room.status == Room.STATUS_LIVE:
            state["phase"] = "guess"
            state["round"] = (state.get("round") or 1) + 1
            state["deadline_ts"] = now_ts + BELEZA_GUESS_SECONDS
        return state

    return state


def _active_sugoroku_players(room: Room):
    players = _all_players(room)
    return [player for player in players if not player.state.get("eliminated") and not player.state.get("cleared")]


def _active_generic_players(room: Room):
    players = _all_players(room)
    return [player for player in players if not player.state.get("eliminated")]


def _blef_card_rank(card_id: int, rank_count: int) -> int:
    return (card_id % rank_count) + 1


def _blef_hand_value(cards, rank_count: int, use_full_deck: bool):
    total = 0
    aces = 0
    for card in cards:
        rank = _blef_card_rank(card, rank_count) if use_full_deck else card
        if rank == 1:
            aces += 1
            total += 11
        elif rank >= 10:
            total += 10
        else:
            total += rank
    while total > 21 and aces:
        total -= 10
        aces -= 1
    return total


def _deal_blef_cards(players):
    if not players:
        return
    rng = secrets.SystemRandom()
    total_cards = len(players) * 2
    deck = rng.sample(range(BLEF_JACK_DECK_SIZE), total_cards)
    index = 0
    for player in players:
        player_state = player.state or {}
        hand = deck[index : index + 2]
        index += 2
        player_state["cards"] = hand
        player_state["guess_winner_id"] = None
        # A declaração é o blefe da rodada — não pode vazar para a seguinte.
        player_state["declared_value"] = None
        player.state = player_state
        player.save(update_fields=["state"])


def _initialize_blef_jack(room: Room) -> None:
    players = _active_generic_players(room)
    for player in players:
        player_state = player.state or {}
        player_state["eliminated"] = False
        player_state["points"] = player_state.get("points", BLEF_JACK_START_POINTS)
        player.state = player_state
        player.save(update_fields=["state"])
    _deal_blef_cards(players)
    state = {
        "game": BLEF_JACK_SLUG,
        "round": 1,
        "phase": "declare",
        "winners": [],
        "deck_size": BLEF_JACK_DECK_SIZE,
        "rank_count": len(BLEF_JACK_RANKS),
        "last_round": None,
        "last_winner_ids": [],
        "last_best_value": None,
        "last_reveal": {},
    }
    _set_room_state(room, state)


def _blef_all_declared(players):
    return all(player.state.get("declared_value") is not None for player in players)


def _blef_all_guessed(players):
    return all(player.state.get("guess_winner_id") is not None for player in players)


def _blef_start_next_round(room: Room, state: dict) -> dict:
    active_players = _active_generic_players(room)
    state["round"] = (state.get("round") or 1) + 1
    # Toda rodada começa no blefe: só depois que todos declararam é que se
    # aposta em quem tem a melhor mão.
    state["phase"] = "declare"
    state["winners"] = []
    state["deck_size"] = BLEF_JACK_DECK_SIZE
    state["rank_count"] = len(BLEF_JACK_RANKS)
    _deal_blef_cards(active_players)
    return state


def _blef_resolve_round(room: Room, state: dict) -> dict:
    players = _active_generic_players(room)
    if not players:
        room.status = Room.STATUS_ENDED
        room.save(update_fields=["status"])
        return state
    values = {}
    max_value = None
    use_full_deck = state.get("deck_size") == BLEF_JACK_DECK_SIZE and state.get("rank_count") == len(BLEF_JACK_RANKS)
    rank_count = state.get("rank_count") or len(BLEF_JACK_RANKS)
    for player in players:
        cards = player.state.get("cards") or []
        value = _blef_hand_value(cards, rank_count, use_full_deck)
        values[player.id] = value
        if max_value is None or value > max_value:
            max_value = value
    winners = [pid for pid, val in values.items() if val == max_value]
    state["winners"] = winners

    # A rodada seguinte zera tudo, então o resultado precisa ser guardado
    # aqui — é o que a mesa vai discutir: quem blefou o quê.
    reveal = {}
    for player in players:
        player_state = player.state or {}
        guess_id = player_state.get("guess_winner_id")
        is_winner = player.id in winners
        guessed_right = guess_id in winners
        delta = 0
        if guessed_right:
            delta += 3
        if is_winner:
            if guessed_right:
                delta += 2
            else:
                delta -= 4
        player_state["points"] = player_state.get("points", 0) + delta
        reveal[str(player.id)] = {
            "cards": list(player_state.get("cards") or []),
            "value": values.get(player.id),
            "declared": player_state.get("declared_value"),
            "guess_winner_id": guess_id,
            "delta": delta,
            "won": is_winner,
        }
        player.state = player_state
        player.save(update_fields=["state"])

    state = _blef_start_next_round(room, state)
    state["last_round"] = state.get("round", 1) - 1
    state["last_winner_ids"] = winners
    state["last_best_value"] = max_value
    state["last_reveal"] = reveal
    return state


def _coord_key(coord):
    return f"{coord[0]},{coord[1]}"


def _parse_coord(value):
    if isinstance(value, str) and "," in value:
        x_str, y_str = value.split(",")
        return int(x_str), int(y_str)
    return 0, 0


def _neighbors(coord):
    x, y = coord
    return {
        "N": (x, y - 1),
        "S": (x, y + 1),
        "W": (x - 1, y),
        "E": (x + 1, y),
    }


def _in_bounds(coord):
    x, y = coord
    return 0 <= x < SUGOROKU_SIZE and 0 <= y < SUGOROKU_SIZE


SUGOROKU_CENTER = (SUGOROKU_SIZE // 2, SUGOROKU_SIZE // 2)
SUGOROKU_CORNERS = [
    (0, 0),
    (SUGOROKU_SIZE - 1, 0),
    (0, SUGOROKU_SIZE - 1),
    (SUGOROKU_SIZE - 1, SUGOROKU_SIZE - 1),
]


def _initialize_sugoroku(room: Room) -> None:
    """
    Todos nascem no centro do labirinto. A saida e UMA das quatro quinas, e
    ninguem sabe qual: pisar numa quina errada revela que ela nao e a saida.
    E o que transforma o jogo de corrida com mapa aberto em exploracao.
    """
    rng = secrets.SystemRandom()
    exit_coord = rng.choice(SUGOROKU_CORNERS)

    penalties = {}
    for _ in range(5):
        coord = (rng.randrange(SUGOROKU_SIZE), rng.randrange(SUGOROKU_SIZE))
        if coord == SUGOROKU_CENTER or coord in SUGOROKU_CORNERS:
            continue
        penalties[_coord_key(coord)] = rng.choice([1, 2, 3])

    for player in _all_players(room):
        player_state = player.state or {}
        player_state.update(
            {
                "position": list(SUGOROKU_CENTER),
                "prev_position": None,
                "points": SUGOROKU_START_POINTS,
                "locked": False,
                "choice": None,
                "eliminated": False,
                "cleared": False,
            }
        )
        player.state = player_state
        player.save(update_fields=["state"])

    state = {
        "game": SUGOROKU_SLUG,
        "turn": 1,
        "max_turns": SUGOROKU_TURNS,
        "exit": list(exit_coord),
        "start": list(SUGOROKU_CENTER),
        "corners": [list(c) for c in SUGOROKU_CORNERS],
        # Quinas ja visitadas que NAO eram a saida — informacao publica.
        "dead_ends": [],
        "penalties": penalties,
        "pending_penalties": {},
        "dice": {},
        "locked_rooms": {},
        "phase": "choice",
        "winners": [],
        "losers": [],
        "deadline_ts": None,
    }
    _set_room_state(room, state)


def _roll_sugoroku(room: Room) -> dict:
    state = _room_state(room)
    rng = secrets.SystemRandom()
    dice = {}
    players = _active_sugoroku_players(room)
    rooms_with_players = {}
    for player in players:
        pos = player.state.get("position") or [0, 0]
        key = _coord_key(tuple(pos))
        rooms_with_players.setdefault(key, []).append(player)

    for key in rooms_with_players.keys():
        coord = _parse_coord(key)
        exits = {dir_key: target for dir_key, target in _neighbors(coord).items() if _in_bounds(target)}
        dice[key] = {dir_key: rng.randint(1, 6) for dir_key in exits.keys()}

    state["dice"] = dice
    state["phase"] = "choice"
    state["deadline_ts"] = timezone.now().timestamp() + SUGOROKU_TURN_SECONDS
    return state


def _resolve_sugoroku(room: Room) -> dict:
    state = _room_state(room)
    dice = state.get("dice") or {}
    if not dice:
        state = _roll_sugoroku(room)
        dice = state.get("dice") or {}
    locked_rooms = state.get("locked_rooms") or {}
    penalty_entries = {}

    players = _active_sugoroku_players(room)
    rooms_with_players = {}
    for player in players:
        pos = player.state.get("position") or [0, 0]
        key = _coord_key(tuple(pos))
        rooms_with_players.setdefault(key, []).append(player)

    for key, occupants in rooms_with_players.items():
        room_dice = dice.get(key, {})
        locked_info = locked_rooms.get(key, {"unlockers": []})
        unlocked = len(locked_info.get("unlockers", [])) >= SUGOROKU_UNLOCK_REQUIRED

        moves_by_dir = {}
        stay_players = []
        back_players = []
        for player in occupants:
            player_state = player.state or {}
            if player_state.get("locked") and not unlocked:
                stay_players.append(player)
                continue
            choice = player_state.get("choice") or {}
            if choice.get("action") == "stay":
                stay_players.append(player)
            elif choice.get("action") == "back":
                back_players.append(player)
            else:
                direction = choice.get("direction")
                if direction in room_dice:
                    moves_by_dir.setdefault(direction, []).append(player)
                else:
                    stay_players.append(player)

        # Resolve moves with capacity
        for direction, movers in moves_by_dir.items():
            capacity = room_dice.get(direction, 0)
            allowed = sorted(movers, key=lambda p: p.id)[:capacity]
            locked = [p for p in movers if p not in allowed]
            for player in allowed:
                player_state = player.state or {}
                coord = _parse_coord(key)
                target = _neighbors(coord)[direction]
                player_state["prev_position"] = coord
                player_state["position"] = list(target)
                player_state["points"] = player_state.get("points", SUGOROKU_START_POINTS) - 1
                player_state["locked"] = False
                player_state["can_back"] = False
                player_state["choice"] = None
                player.state = player_state
                player.save(update_fields=["state"])
                target_key = _coord_key(target)
                if target_key in state.get("penalties", {}):
                    penalty_entries.setdefault(target_key, []).append(player.id)
            if locked:
                locked_rooms.setdefault(key, {"unlockers": []})
                for player in locked:
                    player_state = player.state or {}
                    player_state["points"] = player_state.get("points", SUGOROKU_START_POINTS) - 1
                    player_state["locked"] = True
                    player_state["choice"] = None
                    player.state = player_state
                    player.save(update_fields=["state"])

        # Stay players (by choice or locked)
        for player in stay_players:
            player_state = player.state or {}
            if player_state.get("locked"):
                player_state["points"] = player_state.get("points", SUGOROKU_START_POINTS) - 1
            else:
                player_state["points"] = player_state.get("points", SUGOROKU_START_POINTS) - 1
                player_state["can_back"] = True
            player_state["choice"] = None
            player.state = player_state
            player.save(update_fields=["state"])

        for player in back_players:
            player_state = player.state or {}
            if player_state.get("can_back"):
                prev = player_state.get("prev_position")
                if prev:
                    player_state["position"] = list(prev)
                    player_state["points"] = player_state.get("points", SUGOROKU_START_POINTS) - 1
                player_state["can_back"] = False
            else:
                player_state["points"] = player_state.get("points", SUGOROKU_START_POINTS) - 1
                player_state["can_back"] = True
            player_state["choice"] = None
            player.state = player_state
            player.save(update_fields=["state"])

        locked_rooms[key] = {"unlockers": []}

    # Apply penalties, check exit, elimination
    penalties = state.get("penalties", {})
    pending = state.get("pending_penalties") or {}
    winners = state.get("winners", [])
    losers = state.get("losers", [])
    exit_coord = state.get("exit")

    for player in _all_players(room):
        player_state = player.state or {}
        if player_state.get("eliminated") or player_state.get("cleared"):
            continue
        pos = player_state.get("position") or [0, 0]
        key = _coord_key(tuple(pos))
        if key in penalties:
            amount = penalties[key]
            pending_info = pending.get(key, {"amount": amount, "player_ids": [], "opener_id": None})
            pending_info["amount"] = amount
            if player.id not in pending_info["player_ids"]:
                pending_info["player_ids"].append(player.id)
            if pending_info.get("opener_id") is None and key in penalty_entries:
                pending_info["opener_id"] = penalty_entries[key][0]
            pending[key] = pending_info
        if exit_coord and list(exit_coord) == pos:
            player_state["cleared"] = True
            winners.append(player.id)
        elif list(pos) in [list(c) for c in SUGOROKU_CORNERS]:
            dead_ends = state.setdefault("dead_ends", [])
            if list(pos) not in dead_ends:
                dead_ends.append(list(pos))
        points = player_state.get("points", SUGOROKU_START_POINTS)
        if points <= 0:
            player_state["eliminated"] = True
            losers.append(player.id)
        player.state = player_state
        player.save(update_fields=["state"])

    state["winners"] = list(dict.fromkeys(winners))
    state["losers"] = list(dict.fromkeys(losers))
    # Auto-apply penalties if only one player is in that room.
    for key, info in list(pending.items()):
        player_ids = info.get("player_ids", [])
        if len(player_ids) == 1:
            try:
                target = room.players.get(id=player_ids[0])
                target_state = target.state or {}
                target_state["points"] = target_state.get("points", SUGOROKU_START_POINTS) - info.get("amount", 0)
                target.state = target_state
                target.save(update_fields=["state"])
                pending.pop(key, None)
            except Player.DoesNotExist:
                continue

    state["locked_rooms"] = locked_rooms
    state["pending_penalties"] = pending
    state["dice"] = {}
    state["phase"] = "choice"
    state["deadline_ts"] = None

    state["turn"] = state.get("turn", 1) + 1
    if state["turn"] > state.get("max_turns", SUGOROKU_TURNS):
        for player in _active_sugoroku_players(room):
            player_state = player.state or {}
            player_state["eliminated"] = True
            player.state = player_state
            player.save(update_fields=["state"])
            if player.id not in state["losers"]:
                state["losers"].append(player.id)
        room.status = Room.STATUS_ENDED
        room.save(update_fields=["status"])

    if not _active_sugoroku_players(room):
        room.status = Room.STATUS_ENDED
        room.save(update_fields=["status"])

    return state


def _tick_sugoroku(room: Room) -> dict:
    state = _room_state(room)
    deadline_ts = state.get("deadline_ts")
    now_ts = timezone.now().timestamp()
    active_players = _active_sugoroku_players(room)
    all_ready = True
    for player in active_players:
        player_state = player.state or {}
        if player_state.get("locked"):
            continue
        if not player_state.get("choice"):
            all_ready = False
            break
    if deadline_ts and now_ts < deadline_ts and not all_ready:
        return state
    return _resolve_sugoroku(room)


def _initialize_leilao(room: Room) -> None:
    rng = secrets.SystemRandom()
    for player in _all_players(room):
        player_state = player.state or {}
        player_state["eliminated"] = False
        player_state["points"] = rng.randint(100, 200)
        player_state["bid"] = 0
        player_state["submitted"] = False
        player_state["won"] = 0
        player.state = player_state
        player.save(update_fields=["state"])

    state = {
        "game": LEILAO_SLUG,
        "round": 1,
        "max_rounds": LEILAO_ROUNDS,
        "carry": 0,
        "pot": LEILAO_BASE_POT,
        "last_winner_id": None,
        "last_bid": None,
        "phase": "bidding",
        "winners": [],
        "losers": [],
        "deadline_ts": (timezone.now().timestamp() + LEILAO_BID_SECONDS),
        "sudden_death": False,
        "tie_players": [],
        "round_bid_total": 0,
        "highest_bid": 0,
        "highest_bidder_id": None,
    }
    _set_room_state(room, state)


def _resolve_leilao(room: Room, force: bool = False) -> dict:
    state = _room_state(room)
    if room.status != Room.STATUS_LIVE:
        return state

    active_players = _active_generic_players(room)
    if not active_players:
        return state

    if not force:
        if any(not player.state.get("submitted") for player in active_players):
            return state

    bids = {player.id: (player.state.get("bid") or 0) for player in active_players}
    total_bid = sum(bids.values())
    effective_pot = state.get("pot", LEILAO_BASE_POT)
    state["round_bid_total"] = state.get("round_bid_total", 0) + total_bid

    highest = None
    winner_id = None
    for player_id, bid in bids.items():
        if highest is None or bid > highest:
            highest = bid
            winner_id = player_id

    top_players = [player_id for player_id, bid in bids.items() if bid == highest]
    if len(top_players) > 1 and not state.get("sudden_death"):
        # Keep going; ties are only resolved after round 10.
        winner_id = top_players[0]

    losers = state.get("losers", [])
    for player in active_players:
        player_state = player.state or {}
        if player.id == winner_id:
            player_state["points"] = player_state.get("points", 0) + effective_pot
            player_state["won"] = player_state.get("won", 0) + effective_pot
        if player_state.get("points", 0) <= 0:
            player_state["eliminated"] = True
            losers.append(player.id)
        player_state["bid"] = 0
        player_state["submitted"] = False
        player.state = player_state
        player.save(update_fields=["state"])
    state["losers"] = list(dict.fromkeys(losers))

    new_carry = max(0, state.get("round_bid_total", 0) - LEILAO_BASE_POT)
    state["carry"] = new_carry
    state["pot"] = LEILAO_BASE_POT + new_carry
    state["last_winner_id"] = winner_id
    state["last_bid"] = highest
    state["round_bid_total"] = 0
    state["highest_bid"] = 0
    state["highest_bidder_id"] = None
    if winner_id is not None:
        winners = state.get("winners", [])
        winners.append(winner_id)
        state["winners"] = list(dict.fromkeys(winners))

    current_round = state.get("round", 1)
    if state.get("sudden_death"):
        remaining = _active_generic_players(room)
        if len(remaining) <= 1:
            state["winners"] = [player.id for player in remaining]
            room.status = Room.STATUS_ENDED
            room.save(update_fields=["status"])
            return state
        ranked = sorted(remaining, key=lambda p: p.state.get("points", 0), reverse=True)
        if ranked[0].state.get("points", 0) != ranked[1].state.get("points", 0):
            loser = ranked[1]
            loser_state = loser.state or {}
            loser_state["eliminated"] = True
            loser.state = loser_state
            loser.save(update_fields=["state"])
            state["losers"] = list(dict.fromkeys(state.get("losers", []) + [loser.id]))
            state["winners"] = [ranked[0].id]
            room.status = Room.STATUS_ENDED
            room.save(update_fields=["status"])
            return state
        state["tie_players"] = [ranked[0].id, ranked[1].id]
        state["deadline_ts"] = timezone.now().timestamp() + LEILAO_BID_SECONDS
        return state

    if current_round >= state.get("max_rounds", LEILAO_ROUNDS):
        remaining = _active_generic_players(room)
        if len(remaining) <= 1:
            state["winners"] = [player.id for player in remaining]
            room.status = Room.STATUS_ENDED
            room.save(update_fields=["status"])
            return state

        # Keep only the top 2 by points for sudden death.
        ranked = sorted(remaining, key=lambda p: p.state.get("points", 0), reverse=True)
        top_two = ranked[:2]
        top_ids = [player.id for player in top_two]
        for player in ranked[2:]:
            player_state = player.state or {}
            player_state["eliminated"] = True
            player.state = player_state
            player.save(update_fields=["state"])
        state["losers"] = list(dict.fromkeys([player.id for player in ranked[2:]] + state.get("losers", [])))
        state["round"] = state.get("max_rounds", LEILAO_ROUNDS)

        if top_two[0].state.get("points", 0) != top_two[1].state.get("points", 0):
            loser = top_two[1]
            loser_state = loser.state or {}
            loser_state["eliminated"] = True
            loser.state = loser_state
            loser.save(update_fields=["state"])
            state["losers"] = list(dict.fromkeys(state.get("losers", []) + [loser.id]))
            state["winners"] = [top_two[0].id]
            room.status = Room.STATUS_ENDED
            room.save(update_fields=["status"])
            return state

        state["sudden_death"] = True
        state["tie_players"] = top_ids
        for player in top_two:
            player_state = player.state or {}
            player_state["bid"] = 0
            player_state["submitted"] = False
            player.state = player_state
            player.save(update_fields=["state"])
        state["deadline_ts"] = timezone.now().timestamp() + LEILAO_BID_SECONDS
        return state
    else:
        state["round"] = current_round + 1
        state["deadline_ts"] = timezone.now().timestamp() + LEILAO_BID_SECONDS

    if not _active_generic_players(room):
        room.status = Room.STATUS_ENDED
        room.save(update_fields=["status"])

    return state


def _tick_leilao(room: Room) -> dict:
    state = _room_state(room)
    deadline_ts = state.get("deadline_ts")
    now_ts = timezone.now().timestamp()
    if deadline_ts and now_ts > deadline_ts:
        return _resolve_leilao(room, force=True)
    return _resolve_leilao(room, force=False)


def _initialize_beleza(room: Room) -> None:
    players = _all_players(room)
    for player in players:
        player_state = player.state or {}
        player_state["eliminated"] = False
        player_state["score"] = 0
        player_state["guess"] = None
        player.state = player_state
        player.save(update_fields=["state"])

    state = {
        "game": BELEZA_SLUG,
        "round": 1,
        "eliminations": 0,
        "no_loss_streak": 0,
        "multiplier": BELEZA_MULTIPLIER,
        "last_target": None,
        "last_mean": None,
        "last_guesses": {},
        "last_winner_id": None,
        "last_winner_ids": [],
        "phase": "guess",
        "deadline_ts": (timezone.now() + timedelta(seconds=BELEZA_GUESS_SECONDS)).timestamp(),
    }
    _set_room_state(room, state)


def _resolve_beleza(room: Room, force: bool = False) -> dict:
    state = _room_state(room)
    if room.status != Room.STATUS_LIVE:
        return state

    active_players = _active_players(room)
    if not active_players:
        return state

    if not force:
        if any(player.state.get("guess") is None for player in active_players):
            return state

    guesses = {player.id: player.state.get("guess") for player in active_players}
    values = [value for value in guesses.values() if value is not None]
    if not values:
        return state

    mean = sum(values) / len(values)
    target = mean * BELEZA_MULTIPLIER
    state["last_target"] = target
    state["last_mean"] = mean
    # Os palpites só ficam públicos depois de resolvidos: no showdown a
    # discussão sobre quem chutou o quê é metade do jogo.
    state["last_guesses"] = {
        str(player_id): value for player_id, value in guesses.items() if value is not None
    }

    duplicate_rule = state.get("eliminations", 0) >= 1
    exact_rule = state.get("eliminations", 0) >= 2
    zero_hundred_rule = state.get("eliminations", 0) >= 3

    invalid_numbers = set()
    if duplicate_rule:
        counts = {}
        for value in values:
            counts[value] = counts.get(value, 0) + 1
        invalid_numbers = {value for value, count in counts.items() if count > 1}

    candidates = []
    for player in active_players:
        value = guesses[player.id]
        if value is None:
            continue
        if duplicate_rule and value in invalid_numbers:
            continue
        candidates.append((player, value))

    winners = []
    zero_present = False
    if zero_hundred_rule:
        zero_present = any(value == 0 for _, value in candidates)
        if zero_present:
            hundred_players = [player for player, value in candidates if value == 100]
            if hundred_players:
                winners = hundred_players

    if not winners:
        closest_distance = None
        for player, value in candidates:
            distance = abs(value - target)
            if closest_distance is None or distance < closest_distance:
                closest_distance = distance
        if closest_distance is not None:
            winners = [player for player, value in candidates if abs(value - target) == closest_distance]

    state["last_winner_ids"] = [player.id for player in winners]
    state["last_winner_id"] = winners[0].id if winners else None

    exact_hit = any(guesses[player.id] == target for player in winners)
    penalty = 2 if exact_rule and winners and exact_hit else 1
    penalty = -abs(penalty)
    any_loss = len(winners) < len(active_players)
    for player in active_players:
        player_state = player.state or {}
        if player in winners:
            player_state["guess"] = None
            player.state = player_state
            player.save(update_fields=["state"])
            continue
        if zero_hundred_rule and zero_present and guesses[player.id] == 0:
            player_state["score"] = player_state.get("score", 0) + penalty
            if player_state["score"] <= BELEZA_THRESHOLD:
                player_state["eliminated"] = True
                state["eliminations"] = state.get("eliminations", 0) + 1
            player_state["guess"] = None
            player.state = player_state
            player.save(update_fields=["state"])
            continue
        player_state["score"] = player_state.get("score", 0) + penalty
        if player_state["score"] <= BELEZA_THRESHOLD:
            player_state["eliminated"] = True
            state["eliminations"] = state.get("eliminations", 0) + 1
        player_state["guess"] = None
        player.state = player_state
        player.save(update_fields=["state"])

    active_players = _active_players(room)
    if any_loss:
        state["no_loss_streak"] = 0
    else:
        state["no_loss_streak"] = state.get("no_loss_streak", 0) + 1

    if state.get("no_loss_streak", 0) >= 5 and room.status == Room.STATUS_LIVE:
        state["winners"] = [player.id for player in active_players]
        room.status = Room.STATUS_ENDED
        room.save(update_fields=["status"])
        return state

    if len(active_players) <= 1:
        state["winners"] = [player.id for player in active_players]
        room.status = Room.STATUS_ENDED
        room.save(update_fields=["status"])

    return state


def _initialize_cacada(room: Room, advanced: bool) -> bool:
    """Monta o tabuleiro e reparte as pistas. False se não deu para gerar."""
    players = _all_players(room)
    result = cacada.initialize(players, advanced=advanced)
    if result is None:
        return False

    state, assignments = result
    for player in players:
        player_state = player.state or {}
        clue = assignments.get(player.id)
        player_state["clue"] = clue
        player_state["eliminated"] = False
        player.state = player_state
        player.save(update_fields=["state"])

    _set_room_state(room, state)
    return True


def _cacada_clues(room: Room) -> dict:
    """Pistas de todos os jogadores — só circula dentro do servidor."""
    clues = {}
    for player in _all_players(room):
        clue = (player.state or {}).get("clue")
        if clue:
            clues[player.id] = clue
    return clues


def _now_ts():
    return timezone.now().timestamp()


def _initialize_new_games(room: Room, request):
    """
    Monta a partida dos jogos adicionados depois da primeira leva.
    Devolve uma mensagem de erro, ou None se deu tudo certo.
    """
    slug = room.game.slug
    players = _all_players(room)

    if slug == SINTONIA_SLUG:
        if len(players) < 3:
            return "Sintonia precisa de pelo menos 3 jogadores."
        _set_room_state(room, sintonia.initialize(players, _now_ts()))
        return None

    if slug == CAVEIRA_SLUG:
        if len(players) < 3:
            return "Caveira precisa de pelo menos 3 jogadores."
        _set_room_state(room, caveira.initialize(players))
        return None

    if slug == RESISTENCIA_SLUG:
        if not resistencia.supports(len(players)):
            return "A Resistência funciona com 5 a 10 jogadores."
        _set_room_state(room, resistencia.initialize(players))
        return None

    if slug == PALAVRA_CHAVE_SLUG:
        state = palavra_chave.initialize(players)
        if state is None:
            return "Palavra-Chave precisa de pelo menos 4 jogadores."
        _set_room_state(room, state)
        return None

    if slug == INFILTRADO_SLUG:
        state = infiltrado.initialize(players, _now_ts())
        if state is None:
            return "O Infiltrado precisa de pelo menos 3 jogadores."
        _set_room_state(room, state)
        return None

    if slug == CAMALEAO_SLUG:
        state = camaleao.initialize(players, _now_ts())
        if state is None:
            return "Camaleão precisa de pelo menos 3 jogadores."
        _set_room_state(room, state)
        return None

    if slug == LOBISOMEM_SLUG:
        state = lobisomem.initialize(players, _now_ts())
        if state is None:
            return "Lobisomem funciona com 3 a 10 jogadores."
        _set_room_state(room, state)
        return None

    if slug == CAMELOS_SLUG:
        state = camelos.initialize(players)
        if state is None:
            return "Corrida de Camelos precisa de pelo menos 2 jogadores."
        _set_room_state(room, state)
        return None

    if slug == NAOPARA_SLUG:
        state = naopara.initialize(players)
        if state is None:
            return "Não Para precisa de pelo menos 2 jogadores."
        _set_room_state(room, state)
        return None

    if slug == PALPITE_SLUG:
        rounds = request.data.get("rounds") or palpite.ROUNDS
        state = palpite.initialize(players, _now_ts(), rounds=rounds)
        if state is None:
            return "Palpite Certo precisa de pelo menos 2 jogadores."
        _set_room_state(room, state)
        return None

    if slug == ARTISTA_SLUG:
        state = artista.initialize(players, _now_ts())
        if state is None:
            return "Artista Falso precisa de pelo menos 3 jogadores."
        _set_room_state(room, state)
        return None

    if slug == BOMBA_SLUG:
        state = bomba.initialize(players, _now_ts())
        if state is None:
            return "Bomba-Relógio precisa de pelo menos 2 jogadores."
        _set_room_state(room, state)
        return None

    if slug == MURALHAS_SLUG:
        state = muralhas.initialize(players)
        if state is None:
            return "Muralhas é para 2 a 4 jogadores."
        _set_room_state(room, state)
        return None

    if slug == DESENHA_SLUG:
        state = desenha.initialize(players, _now_ts())
        if state is None:
            return "Desenha e Adivinha precisa de pelo menos 2 jogadores."
        _set_room_state(room, state)
        return None

    if slug == SOUMA_SLUG:
        rounds = request.data.get("rounds") or souma.ROUNDS
        state = souma.initialize(players, _now_ts(), rounds=rounds)
        if state is None:
            return "Só Uma precisa de pelo menos 3 jogadores."
        _set_room_state(room, state)
        return None

    if slug == MANADA_SLUG:
        rounds = request.data.get("rounds") or manada.ROUNDS
        state = manada.initialize(players, _now_ts(), rounds=rounds)
        if state is None:
            return "Manada precisa de pelo menos 2 jogadores."
        _set_room_state(room, state)
        return None

    if slug == QUIZ_SLUG:
        rounds = request.data.get("rounds") or quiz.ROUNDS
        state = quiz.initialize(players, _now_ts(), rounds=rounds)
        if state is None:
            return "Quiz da Mesa precisa de pelo menos 1 jogador."
        _set_room_state(room, state)
        return None

    if slug == PERFIL_SLUG:
        if len(players) < 2:
            return "Perfil precisa de pelo menos 2 jogadores."
        themes = request.data.get("themes") or perfil.available_themes()
        if not isinstance(themes, list) or not themes:
            themes = perfil.available_themes()
        rounds = request.data.get("rounds") or 8
        try:
            rounds = int(rounds)
        except (TypeError, ValueError):
            rounds = 8
        _set_room_state(room, perfil.initialize(players, themes, rounds, _now_ts()))
        return None

    return None


def _tick_new_games(room: Room):
    """Relógio dos jogos por tempo. Idempotente: pode ser chamado à vontade."""
    slug = room.game.slug
    state = _room_state(room)
    if is_halloween(slug):
        # Nos jogos de Halloween o relógio é da TV-juiz; aqui não há motor.
        return state
    players = _all_players(room)

    if slug == SINTONIA_SLUG:
        state = sintonia.tick(state, players, _now_ts())
    elif slug == INFILTRADO_SLUG:
        state = infiltrado.tick(state, _now_ts())
    elif slug == PERFIL_SLUG:
        state = perfil.tick(state, players, _now_ts())
    elif slug == CAMALEAO_SLUG:
        state = camaleao.tick(state, players, _now_ts())
    elif slug == LOBISOMEM_SLUG:
        state = lobisomem.tick(state, players, _now_ts())
    elif slug == PALPITE_SLUG:
        state = palpite.tick(state, players, _now_ts())
    elif slug == ARTISTA_SLUG:
        state = artista.tick(state, players, _now_ts())
    elif slug == BOMBA_SLUG:
        state = bomba.tick(state, players, _now_ts())
    elif slug == DESENHA_SLUG:
        state = desenha.tick(state, players, _now_ts())
    elif slug == SOUMA_SLUG:
        state = souma.tick(state, players, _now_ts())
    elif slug == MANADA_SLUG:
        state = manada.tick(state, players, _now_ts())
    elif slug == QUIZ_SLUG:
        state = quiz.tick(state, players, _now_ts())
    else:
        return state

    _set_room_state(room, state)
    if state.get("phase") == "ended" and room.status == Room.STATUS_LIVE:
        room.status = Room.STATUS_ENDED
        room.save(update_fields=["status"])
    return state


def _apply_timeout(room: Room) -> dict:
    state = _room_state(room)
    phase = state.get("phase", "playing")
    if phase == "round_break":
        next_round_ts = state.get("next_round_ts")
        if not next_round_ts or timezone.now().timestamp() <= next_round_ts:
            return state
        round_number = (state.get("round") or 1) + 1
        if round_number > READ_MY_MIND_ROUND_TARGET:
            room.status = Room.STATUS_ENDED
            room.save(update_fields=["status"])
            state["phase"] = "game_over"
            return state
        state["round"] = round_number
        state["phase"] = "playing"
        state["played"] = []
        state["last_cut_player_id"] = None
        state["last_cutter_player_id"] = None
        _deal_cards(_active_players(room), round_number)
        state["deadline_ts"] = (timezone.now() + timedelta(seconds=READ_MY_MIND_TURN_SECONDS)).timestamp()
        return state

    mode = state.get("mode")
    now = timezone.now()
    deadline_ts = state.get("deadline_ts")
    if not deadline_ts or now.timestamp() <= deadline_ts:
        return state

    players = _active_players(room)
    if not players:
        return state

    if mode == "coop":
        lives = state.get("lives", READ_MY_MIND_LIVES) - 1
        state["lives"] = max(lives, 0)
        if lives <= 0:
            room.status = Room.STATUS_ENDED
            room.save(update_fields=["status"])
    else:
        eliminated = secrets.choice(players)
        eliminated_state = eliminated.state or {}
        eliminated_state["eliminated"] = True
        eliminated_state["hand"] = []
        eliminated.state = eliminated_state
        eliminated.save(update_fields=["state"])

        players = _active_players(room)
        if len(players) <= 1:
            room.status = Room.STATUS_ENDED
            room.save(update_fields=["status"])

    state["deadline_ts"] = (now + timedelta(seconds=READ_MY_MIND_TURN_SECONDS)).timestamp()
    return state


def _apply_play(room: Room, player, card: int) -> dict:
    state = _room_state(room)
    mode = state.get("mode")
    if mode not in {"coop", "versus"}:
        raise ValueError("Mode not set.")
    if state.get("phase") == "round_break":
        raise ValueError("Round is starting.")

    player_state = player.state or {}
    if player_state.get("eliminated"):
        raise ValueError("Player eliminated.")

    hand = player_state.get("hand", [])
    if card not in hand:
        raise ValueError("Card not in hand.")

    players = _active_players(room)
    remaining_cards = []
    for entry in players:
        remaining_cards.extend(entry.state.get("hand", []))
    if not remaining_cards:
        raise ValueError("No cards available.")

    min_card = min(remaining_cards)
    is_cut = card != min_card

    hand.remove(card)

    state.setdefault("played", []).append({"player_id": player.id, "card": card, "ts": timezone.now().timestamp()})
    state["last_cutter_player_id"] = player.id if is_cut else None
    state["last_cut_player_id"] = None

    if is_cut:
        victim = None
        victim_min = None
        for candidate in players:
            if candidate.id == player.id:
                continue
            candidate_hand = candidate.state.get("hand", [])
            for value in candidate_hand:
                if value < card and (victim_min is None or value < victim_min):
                    victim_min = value
                    victim = candidate
        if mode == "coop":
            # Wrong card returns to the target's hand in co-op (fallback to own hand).
            if victim:
                victim_state = victim.state or {}
                victim_hand = victim_state.get("hand", [])
                victim_hand.append(card)
                victim_state["hand"] = victim_hand
                victim.state = victim_state
                victim.save(update_fields=["state"])
            else:
                hand.append(card)
            lives = state.get("lives", READ_MY_MIND_LIVES) - 1
            state["lives"] = max(lives, 0)
            if lives <= 0:
                room.status = Room.STATUS_ENDED
                room.save(update_fields=["status"])
            state["last_cut_player_id"] = victim.id if victim else None
        else:
            players_active = _active_players(room)
            state["last_cut_player_id"] = victim.id if victim else None
            players_left = len(players_active)
            to_eliminate = [player]
            if players_left > 2 and victim and victim.id != player.id:
                to_eliminate.append(victim)
            for eliminated in to_eliminate:
                eliminated_state = eliminated.state or {}
                eliminated_state["eliminated"] = True
                eliminated_state["hand"] = []
                eliminated.state = eliminated_state
                eliminated.save(update_fields=["state"])

            if len(_active_players(room)) <= 1:
                room.status = Room.STATUS_ENDED
                room.save(update_fields=["status"])

    player_state["hand"] = hand
    player.state = player_state
    player.save(update_fields=["state"])
    players_remaining_cards = []
    for entry in _active_players(room):
        players_remaining_cards.extend(entry.state.get("hand", []))

    if not players_remaining_cards and room.status == Room.STATUS_LIVE:
        state["phase"] = "round_break"
        state["next_round_ts"] = (timezone.now() + timedelta(seconds=15)).timestamp()
        state["played"] = []
        state["last_cut_player_id"] = None
        state["last_cutter_player_id"] = None

    state["deadline_ts"] = (timezone.now() + timedelta(seconds=READ_MY_MIND_TURN_SECONDS)).timestamp()
    state["last_play_ts"] = timezone.now().timestamp()
    return state


def _viewer_lookup(request):
    """
    Filtro para achar, entre os jogadores da sala, quem chamou o sync — sem a
    consulta extra da autenticação do DRF: o token vira um JOIN na própria
    busca do jogador. Token inválido simplesmente não acha ninguém.
    """
    # A ação roda sem autenticadores; request.user só vem preenchido quando
    # o teste usa force_authenticate.
    user = request.user
    if user.is_authenticated:
        return {"user_id": user.id}
    parts = request.META.get("HTTP_AUTHORIZATION", "").split()
    if len(parts) == 2 and parts[0].lower() == "token":
        return {"user__auth_token__key": parts[1], "user__is_active": True}
    return None


def _parse_version(value):
    try:
        number = int(value)
    except (TypeError, ValueError):
        return None
    return number if number >= 0 else None


def _flag(value) -> bool:
    return str(value or "").strip().lower() in {"1", "true", "yes", "on"}


def _no_store(response):
    # Poll: cada resposta vale só para aquele instante.
    response["Cache-Control"] = "no-store"
    return response


class GameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.filter(is_active=True)
    serializer_class = GameSerializer
    http_method_names = ["get", "post", "head", "options"]


class AuthViewSet(viewsets.ViewSet):
    permission_classes = [permissions.AllowAny]

    # Cadastro, login e convidado rodam sem autenticação do DRF: não usam o
    # usuário da requisição, e um token velho guardado no navegador (o banco
    # foi migrado em out/2026) daria 401 antes de a pessoa conseguir entrar.

    @action(detail=False, methods=["post"], authentication_classes=[])
    def register(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = serializer.save()
        return Response(
            {"token": result["token"].key, "user": AccountSerializer(result["user"]).data},
            status=status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=["post"], authentication_classes=[])
    def guest(self, request):
        """Entrada rápida só com apelido: POST /api/auth/guest/ {nickname}."""
        serializer = GuestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = serializer.save()
        return Response(
            {"token": result["token"].key, "user": AccountSerializer(result["user"]).data},
            status=status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=["post"], authentication_classes=[])
    def login(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = serializer.save()
        return Response({"token": result["token"].key, "user": AccountSerializer(result["user"]).data})

    @action(detail=False, methods=["get"], permission_classes=[permissions.IsAuthenticated])
    def me(self, request):
        return Response({"user": AccountSerializer(request.user).data})

    @action(detail=False, methods=["put"], permission_classes=[permissions.IsAuthenticated])
    def profile(self, request):
        serializer = ProfileUpdateSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        profile = serializer.save()
        return Response({"profile": {"nickname": profile.nickname, "avatar": profile.avatar}})

    @action(detail=False, methods=["put"], permission_classes=[permissions.IsAuthenticated])
    def password(self, request):
        serializer = PasswordChangeSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"ok": True})


class RoomViewSet(mixins.CreateModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset = Room.objects.select_related("game").prefetch_related("players")
    serializer_class = RoomSerializer
    lookup_field = "code"

    def get_permissions(self):
        open_actions = {
            "create",
            "start",
            "end",
            "change_game",
            "read_my_mind_mode",
            "read_my_mind_tick",
            "confinamento_tick",
            "beleza_tick",
            "sugoroku_roll",
            "sugoroku_tick",
            "leilao_tick",
            "tv_ping",
            "sintonia_tick",
            "palavra_chave_tick",
            "infiltrado_tick",
            "perfil_tick",
            "perfil_next",
            "camaleao_tick",
            "lobisomem_tick",
            "palpite_tick",
            "artista_tick",
            "bomba_tick",
            "desenha_tick",
            "souma_tick",
            "manada_tick",
            "quiz_tick",
            # Depósito dos jogos de Halloween: a TV é anônima.
            "sync",
            "sync_room",
            "fx",
        }
        if self.action in open_actions:
            return [permissions.AllowAny()]
        if self.action in {
            "join",
            "heartbeat",
            "ready",
            "state",
            "read_my_mind_play",
            "confinamento_guess",
            "beleza_guess",
            "sugoroku_move",
            "sugoroku_unlock",
            "sugoroku_penalty_choice",
            "leilao_bid",
            "blef_jack_bet",
            "blef_jack_declare",
            "blef_jack_guess",
            "cacada_setup",
            "cacada_ask",
            "cacada_search",
            "cacada_penalty",
            "sintonia_clue",
            "sintonia_guess",
            "caveira_place",
            "caveira_bid",
            "caveira_pass",
            "caveira_flip",
            "resistencia_propose",
            "resistencia_vote",
            "resistencia_mission",
            "palavra_chave_clue",
            "palavra_chave_guess",
            "palavra_chave_pass",
            "palavra_chave_point",
            "palavra_chave_setup",
            "palavra_chave_host",
            "infiltrado_accuse",
            "infiltrado_vote",
            "infiltrado_spy_guess",
            "perfil_guess",
            "camaleao_clue",
            "camaleao_vote",
            "camaleao_guess",
            "lobisomem_night",
            "lobisomem_vote",
            "lobisomem_open_vote",
            "camelos_roll",
            "camelos_bet_leg",
            "camelos_tile",
            "camelos_bet_final",
            "naopara_roll",
            "naopara_choose",
            "naopara_stop",
            "palpite_answer",
            "palpite_bet",
            "artista_stroke",
            "artista_vote",
            "artista_guess",
            "bomba_pass",
            "muralhas_move",
            "muralhas_wall",
            "desenha_choose",
            "desenha_stroke",
            "desenha_clear",
            "desenha_guess",
            "souma_clue",
            "souma_guess",
            "manada_answer",
            "quiz_answer",
        }:
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        if self.action in {"retrieve", "players"}:
            # O GET antigo mostra usuário e perfil de cada jogador (o lobby com
            # 15 celulares fazendo poll a cada 3 s sentia as consultas a mais).
            return _rooms_with_players()
        if self.action in {"join", "heartbeat", "ready", "state", "tv_ping", "end", "tutorial"}:
            # Ações que não devolvem a lista de jogadores: sem o prefetch.
            return Room.objects.select_related("game")
        return super().get_queryset()

    def get_serializer_class(self):
        if self.action == "create":
            return RoomCreateSerializer
        if self.action == "retrieve":
            return RoomDetailSerializer
        if self.action == "join":
            return JoinRoomSerializer
        if self.action == "heartbeat":
            return HeartbeatSerializer
        if self.action == "change_game":
            return ChangeGameSerializer
        if self.action == "ready":
            return ReadySerializer
        if self.action == "state":
            return PlayerStateSerializer
        if self.action == "read_my_mind_mode":
            return ReadMyMindModeSerializer
        if self.action == "read_my_mind_play":
            return ReadMyMindPlaySerializer
        if self.action == "confinamento_guess":
            return ConfinamentoGuessSerializer
        if self.action == "beleza_guess":
            return BelezaGuessSerializer
        if self.action == "sugoroku_move":
            return FutureSugorokuMoveSerializer
        if self.action == "sugoroku_unlock":
            return FutureSugorokuUnlockSerializer
        if self.action == "sugoroku_penalty_choice":
            return FutureSugorokuPenaltyChoiceSerializer
        if self.action == "leilao_bid":
            return LeilaoBidSerializer
        if self.action == "blef_jack_bet":
            return BlefJackBetSerializer
        if self.action == "blef_jack_declare":
            return BlefJackDeclareSerializer
        if self.action == "blef_jack_guess":
            return BlefJackGuessSerializer
        if self.action == "cacada_ask":
            return CacadaAskSerializer
        if self.action in {"cacada_setup", "cacada_search", "cacada_penalty"}:
            return CacadaHexSerializer
        if self.action == "sintonia_clue":
            return SintoniaClueSerializer
        if self.action == "sintonia_guess":
            return SintoniaGuessSerializer
        if self.action == "caveira_place":
            return CaveiraPlaceSerializer
        if self.action == "caveira_bid":
            return CaveiraBidSerializer
        if self.action == "caveira_flip":
            return CaveiraFlipSerializer
        if self.action == "resistencia_propose":
            return ResistenciaProposeSerializer
        if self.action == "resistencia_vote":
            return ResistenciaVoteSerializer
        if self.action == "resistencia_mission":
            return ResistenciaMissionSerializer
        if self.action == "palavra_chave_clue":
            return PalavraChaveClueSerializer
        if self.action == "palavra_chave_guess":
            return PalavraChaveGuessSerializer
        if self.action == "palavra_chave_point":
            return PalavraChavePointSerializer
        if self.action == "palavra_chave_setup":
            return PalavraChaveSetupSerializer
        if self.action == "palavra_chave_host":
            return PalavraChaveHostSerializer
        if self.action == "infiltrado_accuse":
            return InfiltradoAccuseSerializer
        if self.action == "infiltrado_vote":
            return InfiltradoVoteSerializer
        if self.action == "infiltrado_spy_guess":
            return InfiltradoSpyGuessSerializer
        if self.action == "perfil_guess":
            return PerfilGuessSerializer
        if self.action == "camaleao_clue":
            return CamaleaoClueSerializer
        if self.action == "camaleao_vote":
            return CamaleaoVoteSerializer
        if self.action == "camaleao_guess":
            return CamaleaoGuessSerializer
        if self.action == "lobisomem_night":
            return LobisomemNightSerializer
        if self.action == "lobisomem_vote":
            return LobisomemVoteSerializer
        if self.action == "camelos_bet_leg":
            return CamelosBetLegSerializer
        if self.action == "camelos_tile":
            return CamelosTileSerializer
        if self.action == "camelos_bet_final":
            return CamelosBetFinalSerializer
        if self.action == "naopara_choose":
            return NaoParaChooseSerializer
        if self.action == "palpite_answer":
            return PalpiteAnswerSerializer
        if self.action == "palpite_bet":
            return PalpiteBetSerializer
        if self.action == "artista_stroke":
            return ArtistaStrokeSerializer
        if self.action == "artista_vote":
            return ArtistaVoteSerializer
        if self.action == "artista_guess":
            return ArtistaGuessSerializer
        if self.action == "muralhas_move":
            return MuralhasMoveSerializer
        if self.action == "muralhas_wall":
            return MuralhasWallSerializer
        if self.action == "desenha_choose":
            return DesenhaChooseSerializer
        if self.action == "desenha_stroke":
            return DesenhaStrokeSerializer
        if self.action == "desenha_guess":
            return DesenhaGuessSerializer
        if self.action == "souma_clue":
            return SoUmaClueSerializer
        if self.action == "souma_guess":
            return SoUmaGuessSerializer
        if self.action == "manada_answer":
            return ManadaAnswerSerializer
        if self.action == "quiz_answer":
            return QuizAnswerSerializer
        return RoomSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        room = serializer.save()
        detail = RoomDetailSerializer(room, context=self.get_serializer_context())
        return Response(detail.data, status=status.HTTP_201_CREATED)

    def retrieve(self, request, *args, **kwargs):
        room = self.get_object()
        if request.user.is_authenticated:
            # O jogador sai da lista já carregada (sem consulta) e a presença
            # grava no máximo a cada 15 s; mexer na mesma instância deixa o
            # "online" desta resposta certo.
            player = next((p for p in room.players.all() if p.user_id == request.user.id), None)
            if player:
                now = timezone.now()
                wrote, _ = deposito.mark_player_seen(player.id, room.id, player.last_seen_at, now)
                if wrote:
                    player.last_seen_at = now
        serializer = RoomDetailSerializer(room, context=self.get_serializer_context())
        return Response(serializer.data)

    @action(detail=True, methods=["post"])
    def join(self, request, code=None):
        room = self.get_object()
        serializer = self.get_serializer(data=request.data, context={"room": room, "request": request})
        serializer.is_valid(raise_exception=True)
        player = serializer.save()
        return Response({"player": {
            "id": player.id,
            "name": player.name,
            "user_id": player.user_id,
            "device_id": player.device_id,
            "is_host": player.is_host,
            "ready": player.ready,
            "state": player.state,
            "joined_at": player.joined_at,
            "last_seen_at": player.last_seen_at,
        }})

    @action(detail=True, methods=["post"])
    def heartbeat(self, request, code=None):
        room = self.get_object()
        serializer = self.get_serializer(data=request.data, context={"room": room, "request": request})
        serializer.is_valid(raise_exception=True)
        player = serializer.save()
        return Response({"ok": True, "player_id": player.id})

    @action(detail=True, methods=["post"])
    def start(self, request, code=None):
        room = self.get_object()
        if is_halloween(room.game.slug):
            # A TV é o juiz: o backend só limpa a mesa e abre a partida. Os
            # jogadores são zerados antes de a versão subir (ver deposito.py).
            # Sem cobrar "pronto": quem joga sai de quem está online no
            # "Começar" da tela do próprio jogo — um celular dormindo não
            # pode travar a festa.
            room.players.update(state={})
            deposito.bump_version(room, state={}, status=Room.STATUS_LIVE)
            room = _fresh_room(room)
            return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)
        if room.players.exists() and room.players.filter(ready=False).exists():
            return Response(
                {"detail": "All players must be ready before starting."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if room.game.slug == READ_MY_MIND_SLUG:
            state = _room_state(room)
            mode = request.data.get("mode") or state.get("mode")
            if mode not in {"coop", "versus"}:
                return Response(
                    {"detail": "Mode required for Read My Mind."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            _initialize_read_my_mind(room, mode)
        if room.game.slug == CONFINAMENTO_SLUG:
            _initialize_confinamento(room)
        if room.game.slug == BELEZA_SLUG:
            _initialize_beleza(room)
        if room.game.slug == SUGOROKU_SLUG:
            _initialize_sugoroku(room)
        if room.game.slug == LEILAO_SLUG:
            _initialize_leilao(room)
        if room.game.slug == BLEF_JACK_SLUG:
            _initialize_blef_jack(room)
        if room.game.slug == CACADA_SLUG:
            if room.players.count() < 3:
                return Response(
                    {"detail": "A Caçada precisa de pelo menos 3 jogadores."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            advanced = bool(request.data.get("advanced"))
            if not _initialize_cacada(room, advanced):
                return Response(
                    {"detail": "Não foi possível gerar um mapa com solução única. Tente de novo."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
        setup_error = _initialize_new_games(room, request)
        if setup_error:
            return Response({"detail": setup_error}, status=status.HTTP_400_BAD_REQUEST)
        deposito.bump_version(room, status=Room.STATUS_LIVE)
        room = _fresh_room(room)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def end(self, request, code=None):
        room = self.get_object()
        deposito.bump_version(room, status=Room.STATUS_ENDED)
        return Response({"status": room.status})

    @action(detail=True, methods=["post"])
    def change_game(self, request, code=None):
        room = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        game = serializer.validated_data["game"]
        room.game = game
        room.status = Room.STATUS_LOBBY
        room.state = {}
        room.save(update_fields=["game", "status", "state"])
        # update() não passa pelo save(): a versão sobe à mão, depois dos dados.
        room.players.update(ready=True, state={})
        deposito.bump_version(room)
        # Relê a sala: a lista de jogadores carregada antes do update está velha.
        room = _fresh_room(room)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def restart(self, request, code=None):
        room = self.get_object()
        try:
            player = room.players.get(user=request.user)
        except Player.DoesNotExist:
            return Response({"detail": "Player not in room."}, status=status.HTTP_400_BAD_REQUEST)
        if not player.is_host:
            return Response({"detail": "Only host can restart."}, status=status.HTTP_403_FORBIDDEN)
        room.status = Room.STATUS_LOBBY
        room.state = {}
        room.save(update_fields=["status", "state"])
        # update() não passa pelo save(): a versão sobe à mão, depois dos dados.
        room.players.update(ready=True, state={})
        deposito.bump_version(room)
        room = _fresh_room(room)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def ready(self, request, code=None):
        room = self.get_object()
        serializer = self.get_serializer(data=request.data, context={"room": room, "request": request})
        serializer.is_valid(raise_exception=True)
        player = serializer.save()
        return Response({"player_id": player.id, "ready": player.ready})

    @action(detail=True, methods=["post"])
    def state(self, request, code=None):
        room = self.get_object()
        serializer = self.get_serializer(data=request.data, context={"room": room, "request": request})
        serializer.is_valid(raise_exception=True)
        player = serializer.save()
        return Response({"player_id": player.id, "state": player.state})

    @action(detail=True, methods=["get"])
    def players(self, request, code=None):
        room = self.get_object()
        players = room.players.all()
        data = PlayerSerializer(players, many=True, context=self.get_serializer_context()).data
        return Response({"players": data})

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def tutorial(self, request, code=None):
        """
        O host conduz o tutorial; a TV e os celulares acompanham pelo poll.
        Guarda so o passo atual — o texto vem do catalogo no frontend.
        """
        room = self.get_object()
        try:
            player = room.players.get(user=request.user)
        except Player.DoesNotExist:
            return Response({"detail": "Player not in room."}, status=status.HTTP_400_BAD_REQUEST)
        if not player.is_host:
            return Response({"detail": "Só o host conduz o tutorial."}, status=status.HTTP_403_FORBIDDEN)

        state = _room_state(room)
        active = bool(request.data.get("active"))
        step = request.data.get("step", 0)
        try:
            step = max(0, int(step))
        except (TypeError, ValueError):
            step = 0
        state["tutorial"] = {"active": active, "step": step} if active else None
        deposito.bump_version(room, state=state)
        return Response({"tutorial": state["tutorial"]})

    @action(detail=True, methods=["post"])
    def tv_ping(self, request, code=None):
        room = self.get_object()
        data = request.data if isinstance(request.data, dict) else {}
        device_id = str(data.get("device_id") or "").strip()[:120]
        # Grava no máximo a cada 10 s (ou na troca de aparelho); tv_connected
        # vale por 20 s, então continua certo.
        now = timezone.now()
        wrote, _ = deposito.mark_tv_seen(
            room.id, room.tv_last_seen_at, now, device_id=device_id, current_device=room.tv_device_id
        )
        if wrote:
            room.tv_last_seen_at = now
        return Response({"ok": True, "tv_connected": True, "tv_last_seen_at": room.tv_last_seen_at})

    # ------------------------------------------------------------------
    # Depósito dos jogos de Halloween: a TV é o juiz (ver deposito.py).
    # As três ações rodam sem autenticação do DRF: o token, quando vem, só
    # serve para achar o jogador (na mesma consulta), e um token velho no
    # navegador não derruba a TV com 401.
    # ------------------------------------------------------------------

    @action(detail=True, methods=["get"], authentication_classes=[])
    def sync(self, request, code=None):
        """
        GET /rooms/{code}/sync/?v=&mine=1&tv=1 — o poll de todas as telas.
        Com v igual à versão atual: {same: true, v, t}. Senão, tudo.
        """
        params = request.query_params
        payload = deposito.sync_payload(
            code,
            viewer=_viewer_lookup(request),
            known_version=_parse_version(params.get("v")),
            mine=_flag(params.get("mine")),
            tv=_flag(params.get("tv")),
        )
        if payload is None:
            return Response({"detail": "Sala não encontrada."}, status=status.HTTP_404_NOT_FOUND)
        return _no_store(Response(payload))

    @action(detail=True, methods=["post"], authentication_classes=[])
    def sync_room(self, request, code=None):
        """
        POST /rooms/{code}/sync_room/ {state, status?, slug?} — o juiz grava o
        estado inteiro da sala. Devolve {v, t}.
        """
        data = request.data if isinstance(request.data, dict) else {}
        state = data.get("state")
        if not isinstance(state, dict):
            return Response(
                {"detail": "Mande o estado da sala como objeto em \"state\"."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        new_status = data.get("status") or None
        if new_status is not None and (
            not isinstance(new_status, str) or new_status not in deposito.ROOM_STATUSES
        ):
            return Response(
                {"detail": "status precisa ser live, ended ou lobby."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        slug = data.get("slug")
        version, problem = deposito.write_room_state(
            code, state, status=new_status, slug=slug if isinstance(slug, str) else None
        )
        if problem == deposito.NOT_FOUND:
            return Response({"detail": "Sala não encontrada."}, status=status.HTTP_404_NOT_FOUND)
        if problem == deposito.WRONG_GAME:
            # Juiz atrasado: o host trocou de jogo (ou a sala nem é de Halloween).
            return Response(
                {"detail": "Esta sala não está mais neste jogo de Halloween."},
                status=status.HTTP_409_CONFLICT,
            )
        return Response({"v": version, "t": deposito.now_ms()})

    @action(detail=True, methods=["get", "post"], authentication_classes=[])
    def fx(self, request, code=None):
        """
        POST /rooms/{code}/fx/ {scare?, music?, name?} — pedido de efeito para
        a TV; devolve {fx, v, t}. GET devolve {fx, t} (consulta levíssima).
        """
        if request.method == "GET":
            fx = deposito.read_fx(code)
            if fx is None:
                return Response({"detail": "Sala não encontrada."}, status=status.HTTP_404_NOT_FOUND)
            return _no_store(Response({"fx": fx, "t": deposito.now_ms()}))
        data = request.data if isinstance(request.data, dict) else {}
        result = deposito.push_fx(code, data)
        if result is None:
            return Response({"detail": "Sala não encontrada."}, status=status.HTTP_404_NOT_FOUND)
        fx, version = result
        return Response({"fx": fx, "v": version, "t": fx["at"]})

    @action(detail=True, methods=["post"])
    def read_my_mind_mode(self, request, code=None):
        room = self.get_object()
        if room.game.slug != READ_MY_MIND_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        state["game"] = READ_MY_MIND_SLUG
        state["mode"] = serializer.validated_data["mode"]
        _set_room_state(room, state)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def read_my_mind_play(self, request, code=None):
        room = self.get_object()
        if room.game.slug != READ_MY_MIND_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            player = room.players.get(user=request.user)
        except Player.DoesNotExist:
            return Response({"detail": "Player not in room."}, status=status.HTTP_400_BAD_REQUEST)
        state = _apply_timeout(room)
        room.state = state
        if room.status == Room.STATUS_ENDED:
            _set_room_state(room, state)
            return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)
        try:
            state = _apply_play(room, player, serializer.validated_data["card"])
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        _set_room_state(room, state)
        room = _fresh_room(room)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def read_my_mind_tick(self, request, code=None):
        room = self.get_object()
        if room.game.slug != READ_MY_MIND_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        state = _apply_timeout(room)
        _set_room_state(room, state)
        room = _fresh_room(room)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def confinamento_guess(self, request, code=None):
        room = self.get_object()
        if room.game.slug != CONFINAMENTO_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _apply_confinamento_timeout(room)
        room.state = state
        if room.status == Room.STATUS_ENDED:
            _set_room_state(room, state)
            return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)
        try:
            player = room.players.get(user=request.user)
        except Player.DoesNotExist:
            return Response({"detail": "Player not in room."}, status=status.HTTP_400_BAD_REQUEST)
        player_state = player.state or {}
        if player_state.get("eliminated"):
            return Response({"detail": "Player eliminated."}, status=status.HTTP_400_BAD_REQUEST)
        player_state["guess"] = serializer.validated_data["guess"]
        player.state = player_state
        player.save(update_fields=["state"])
        state = _resolve_confinamento(room, force=False)
        _set_room_state(room, state)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def confinamento_tick(self, request, code=None):
        room = self.get_object()
        if room.game.slug != CONFINAMENTO_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        state = _apply_confinamento_timeout(room)
        _set_room_state(room, state)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def beleza_guess(self, request, code=None):
        room = self.get_object()
        if room.game.slug != BELEZA_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _apply_beleza_timeout(room)
        room.state = state
        if room.status == Room.STATUS_ENDED:
            _set_room_state(room, state)
            return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)
        try:
            player = room.players.get(user=request.user)
        except Player.DoesNotExist:
            return Response({"detail": "Player not in room."}, status=status.HTTP_400_BAD_REQUEST)
        player_state = player.state or {}
        if player_state.get("eliminated"):
            return Response({"detail": "Player eliminated."}, status=status.HTTP_400_BAD_REQUEST)
        if state.get("phase") == "showdown":
            return Response({"detail": "Showdown in progress."}, status=status.HTTP_400_BAD_REQUEST)
        player_state["guess"] = serializer.validated_data["value"]
        player.state = player_state
        player.save(update_fields=["state"])
        state = _tick_beleza(room)
        _set_room_state(room, state)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def beleza_tick(self, request, code=None):
        room = self.get_object()
        if room.game.slug != BELEZA_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        state = _tick_beleza(room)
        _set_room_state(room, state)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def sugoroku_roll(self, request, code=None):
        room = self.get_object()
        if room.game.slug != SUGOROKU_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        state = _roll_sugoroku(room)
        _set_room_state(room, state)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def sugoroku_move(self, request, code=None):
        room = self.get_object()
        if room.game.slug != SUGOROKU_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            player = room.players.get(user=request.user)
        except Player.DoesNotExist:
            return Response({"detail": "Player not in room."}, status=status.HTTP_400_BAD_REQUEST)
        player_state = player.state or {}
        if player_state.get("eliminated") or player_state.get("cleared"):
            return Response({"detail": "Player inactive."}, status=status.HTTP_400_BAD_REQUEST)
        action = serializer.validated_data["action"]
        direction = serializer.validated_data.get("direction")
        player_state["choice"] = {"action": action, "direction": direction}
        player.state = player_state
        player.save(update_fields=["state"])
        return Response({"ok": True})

    @action(detail=True, methods=["post"])
    def sugoroku_unlock(self, request, code=None):
        room = self.get_object()
        if room.game.slug != SUGOROKU_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            player = room.players.get(user=request.user)
        except Player.DoesNotExist:
            return Response({"detail": "Player not in room."}, status=status.HTTP_400_BAD_REQUEST)
        player_state = player.state or {}
        pos = player_state.get("position") or [0, 0]
        key = _coord_key(tuple(pos))
        state = _room_state(room)
        locked_rooms = state.get("locked_rooms") or {}
        locked_info = locked_rooms.get(key, {"unlockers": []})
        unlockers = set(locked_info.get("unlockers", []))
        unlockers.add(player.id)
        locked_info["unlockers"] = list(unlockers)
        locked_rooms[key] = locked_info
        state["locked_rooms"] = locked_rooms
        _set_room_state(room, state)
        return Response({"ok": True, "unlockers": locked_info["unlockers"]})

    @action(detail=True, methods=["post"])
    def sugoroku_tick(self, request, code=None):
        room = self.get_object()
        if room.game.slug != SUGOROKU_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        state = _room_state(room)
        if not state.get("dice"):
            state = _roll_sugoroku(room)
            _set_room_state(room, state)
        state = _tick_sugoroku(room)
        _set_room_state(room, state)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def sugoroku_penalty_choice(self, request, code=None):
        room = self.get_object()
        if room.game.slug != SUGOROKU_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        target_id = serializer.validated_data["target_player_id"]
        try:
            target = room.players.get(id=target_id)
        except Player.DoesNotExist:
            return Response({"detail": "Target not in room."}, status=status.HTTP_400_BAD_REQUEST)
        state = _room_state(room)
        penalties = state.get("pending_penalties") or {}
        try:
            chooser = room.players.get(user=request.user)
        except Player.DoesNotExist:
            return Response({"detail": "Player not in room."}, status=status.HTTP_400_BAD_REQUEST)
        for key, info in list(penalties.items()):
            opener_id = info.get("opener_id")
            if opener_id and opener_id != chooser.id:
                continue
            if target_id in info.get("player_ids", []):
                amount = info.get("amount", 0)
                target_state = target.state or {}
                target_state["points"] = target_state.get("points", SUGOROKU_START_POINTS) - amount
                target.state = target_state
                target.save(update_fields=["state"])
                penalties.pop(key, None)
                break
        state["pending_penalties"] = penalties
        _set_room_state(room, state)
        return Response({"ok": True})

    @action(detail=True, methods=["post"])
    def leilao_bid(self, request, code=None):
        room = self.get_object()
        if room.game.slug != LEILAO_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            player = room.players.get(user=request.user)
        except Player.DoesNotExist:
            return Response({"detail": "Player not in room."}, status=status.HTTP_400_BAD_REQUEST)
        player_state = player.state or {}
        if player_state.get("eliminated"):
            return Response({"detail": "Player eliminated."}, status=status.HTTP_400_BAD_REQUEST)
        state = _room_state(room)
        if state.get("sudden_death") and player.id not in (state.get("tie_players") or []):
            return Response({"detail": "Only tied players can bid."}, status=status.HTTP_400_BAD_REQUEST)
        new_bid = serializer.validated_data["bid"]
        current_bid = player_state.get("bid", 0)
        if new_bid < current_bid:
            return Response({"detail": "Bid can only increase."}, status=status.HTTP_400_BAD_REQUEST)
        active_players = _active_generic_players(room)
        if state.get("sudden_death"):
            active_players = [p for p in active_players if p.id in (state.get("tie_players") or [])]
        highest = max((p.state.get("bid") or 0) for p in active_players) if active_players else 0
        if new_bid != current_bid and new_bid <= highest:
            return Response({"detail": "Bid must be higher than current highest."}, status=status.HTTP_400_BAD_REQUEST)
        points = player_state.get("points", 0)
        diff = new_bid - current_bid
        if diff > 0 and points < diff:
            return Response({"detail": "Not enough points."}, status=status.HTTP_400_BAD_REQUEST)
        player_state["points"] = points - diff
        player_state["bid"] = new_bid
        player_state["submitted"] = True
        if new_bid >= state.get("highest_bid", 0):
            # Leilão aberto: todos precisam enxergar o lance a ser superado.
            state["highest_bid"] = new_bid
            state["highest_bidder_id"] = player.id
        if diff > 0:
            state["deadline_ts"] = timezone.now().timestamp() + LEILAO_BID_SECONDS
        player.state = player_state
        player.save(update_fields=["state"])
        # O tick rele o estado do banco. Sem salvar antes, ele enxergava o
        # prazo ANTIGO — e um lance nos ultimos segundos fechava a rodada na
        # hora, com o proprio lance como vencedor.
        _set_room_state(room, state)
        state = _tick_leilao(room)
        _set_room_state(room, state)
        return Response({"ok": True})

    @action(detail=True, methods=["post"])
    def leilao_tick(self, request, code=None):
        room = self.get_object()
        if room.game.slug != LEILAO_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        state = _tick_leilao(room)
        _set_room_state(room, state)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def blef_jack_bet(self, request, code=None):
        room = self.get_object()
        if room.game.slug != BLEF_JACK_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        return Response({"detail": "Betting not supported."}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=["post"])
    def blef_jack_declare(self, request, code=None):
        room = self.get_object()
        if room.game.slug != BLEF_JACK_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            player = room.players.get(user=request.user)
        except Player.DoesNotExist:
            return Response({"detail": "Player not in room."}, status=status.HTTP_400_BAD_REQUEST)
        state = _room_state(room)
        if state.get("phase") not in {"declare", "guess"}:
            return Response({"detail": "Not in declare phase."}, status=status.HTTP_400_BAD_REQUEST)
        player_state = player.state or {}
        if player_state.get("eliminated"):
            return Response({"detail": "Player eliminated."}, status=status.HTTP_400_BAD_REQUEST)
        player_state["declared_value"] = serializer.validated_data["declared_value"]
        player.state = player_state
        player.save(update_fields=["state"])
        if state.get("phase") == "declare":
            active_players = _active_generic_players(room)
            if _blef_all_declared(active_players):
                state["phase"] = "guess"
        _set_room_state(room, state)
        room = _fresh_room(room)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def blef_jack_guess(self, request, code=None):
        room = self.get_object()
        if room.game.slug != BLEF_JACK_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            player = room.players.get(user=request.user)
        except Player.DoesNotExist:
            return Response({"detail": "Player not in room."}, status=status.HTTP_400_BAD_REQUEST)
        state = _room_state(room)
        if state.get("phase") != "guess":
            return Response(
                {"detail": "Aguarde todos declararem antes de apostar."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        player_state = player.state or {}
        if player_state.get("eliminated"):
            return Response({"detail": "Player eliminated."}, status=status.HTTP_400_BAD_REQUEST)
        winner_id = serializer.validated_data["winner_player_id"]
        player_state["guess_winner_id"] = winner_id
        player.state = player_state
        player.save(update_fields=["state"])
        active_players = _active_generic_players(room)
        if _blef_all_guessed(active_players):
            state = _blef_resolve_round(room, state)
        _set_room_state(room, state)
        room = _fresh_room(room)
        return Response(RoomDetailSerializer(room, context=self.get_serializer_context()).data)

    # ------------------------------------------------------------------
    # A Caçada
    # ------------------------------------------------------------------

    def _cacada_context(self, request):
        """Sala, jogador e pista do requisitante — ou uma resposta de erro."""
        room = self.get_object()
        if room.game.slug != CACADA_SLUG:
            return None, None, Response(
                {"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST
            )
        try:
            player = room.players.get(user=request.user)
        except Player.DoesNotExist:
            return None, None, Response(
                {"detail": "Player not in room."}, status=status.HTTP_400_BAD_REQUEST
            )
        return room, player, None

    def _cacada_apply(self, room, error):
        """Devolve a sala atualizada, ou o erro de regra como 400."""
        if error:
            return Response({"detail": error}, status=status.HTTP_400_BAD_REQUEST)
        fresh = _fresh_room(room)
        return Response(RoomDetailSerializer(fresh, context=self.get_serializer_context()).data)

    @action(detail=True, methods=["post"])
    def cacada_setup(self, request, code=None):
        room, player, failure = self._cacada_context(request)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        clue = (player.state or {}).get("clue")
        error = cacada.place_setup_cube(state, player.id, clue, serializer.validated_data["hex"])
        if not error:
            _set_room_state(room, state)
        return self._cacada_apply(room, error)

    @action(detail=True, methods=["post"])
    def cacada_ask(self, request, code=None):
        room, player, failure = self._cacada_context(request)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        target_id = serializer.validated_data["target_player_id"]
        clues = _cacada_clues(room)
        if target_id not in clues:
            return Response({"detail": "Jogador inválido."}, status=status.HTTP_400_BAD_REQUEST)
        state = _room_state(room)
        error = cacada.ask(
            state, player.id, target_id, clues[target_id], serializer.validated_data["hex"]
        )
        if not error:
            _set_room_state(room, state)
        return self._cacada_apply(room, error)

    @action(detail=True, methods=["post"])
    def cacada_search(self, request, code=None):
        room, player, failure = self._cacada_context(request)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = cacada.search(
            state, player.id, _cacada_clues(room), serializer.validated_data["hex"]
        )
        if not error:
            _set_room_state(room, state)
            if state.get("phase") == "ended":
                room.status = Room.STATUS_ENDED
                room.save(update_fields=["status"])
        return self._cacada_apply(room, error)

    @action(detail=True, methods=["post"])
    def cacada_penalty(self, request, code=None):
        room, player, failure = self._cacada_context(request)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        clue = (player.state or {}).get("clue")
        error = cacada.place_penalty_cube(state, player.id, clue, serializer.validated_data["hex"])
        if not error:
            _set_room_state(room, state)
        return self._cacada_apply(room, error)

    # ------------------------------------------------------------------
    # Jogos da segunda leva: fiação comum
    # ------------------------------------------------------------------

    def _game_context(self, request, slug):
        """Sala e jogador do requisitante, ou uma resposta de erro pronta."""
        room = self.get_object()
        if room.game.slug != slug:
            return None, None, Response(
                {"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST
            )
        try:
            player = room.players.get(user=request.user)
        except Player.DoesNotExist:
            return None, None, Response(
                {"detail": "Player not in room."}, status=status.HTTP_400_BAD_REQUEST
            )
        return room, player, None

    def _respond(self, room, error=None):
        if error:
            return Response({"detail": error}, status=status.HTTP_400_BAD_REQUEST)
        fresh = _fresh_room(room)
        return Response(RoomDetailSerializer(fresh, context=self.get_serializer_context()).data)

    def _finish_if_ended(self, room, state):
        if state.get("phase") == "ended" and room.status == Room.STATUS_LIVE:
            room.status = Room.STATUS_ENDED
            room.save(update_fields=["status"])

    # ------------------------------------------------------------------
    # Sintonia
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def sintonia_clue(self, request, code=None):
        room, player, failure = self._game_context(request, SINTONIA_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = sintonia.submit_clue(state, player.id, serializer.validated_data["clue"], _now_ts())
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def sintonia_guess(self, request, code=None):
        room, player, failure = self._game_context(request, SINTONIA_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        value = serializer.validated_data["value"]
        error = sintonia.submit_guess(state, player.id, value)
        if error:
            return self._respond(room, error)

        player_state = player.state or {}
        player_state["guess"] = value
        player.state = player_state
        player.save(update_fields=["state"])

        state = sintonia.tick(state, _all_players(room), _now_ts())
        _set_room_state(room, state)
        return self._respond(room)

    @action(detail=True, methods=["post"])
    def sintonia_tick(self, request, code=None):
        room = self.get_object()
        if room.game.slug != SINTONIA_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        _tick_new_games(room)
        return self._respond(room)

    # ------------------------------------------------------------------
    # Caveira
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def caveira_place(self, request, code=None):
        room, player, failure = self._game_context(request, CAVEIRA_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = caveira.place_card(state, player, serializer.validated_data["card"])
        if not error:
            caveira.sync_public(state, _all_players(room))
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def caveira_bid(self, request, code=None):
        room, player, failure = self._game_context(request, CAVEIRA_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        amount = serializer.validated_data["amount"]
        if state.get("phase") == "placing":
            error = caveira.open_bidding(state, player, amount)
        else:
            error = caveira.raise_bid(state, player, amount)
        if not error:
            _set_room_state(room, state)
            self._finish_if_ended(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def caveira_pass(self, request, code=None):
        room, player, failure = self._game_context(request, CAVEIRA_SLUG)
        if failure:
            return failure
        state = _room_state(room)
        error = caveira.pass_bid(state, player)
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def caveira_flip(self, request, code=None):
        room, player, failure = self._game_context(request, CAVEIRA_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        players = _all_players(room)
        target_id = serializer.validated_data.get("target_player_id")

        if target_id:
            target = next((p for p in players if p.id == target_id), None)
            if target is None:
                return self._respond(room, "Jogador inválido.")
            error = caveira.flip_other(state, player, target, players)
        else:
            error = caveira.flip_own(state, player, players)

        if not error:
            caveira.sync_public(state, _all_players(room))
            _set_room_state(room, state)
            self._finish_if_ended(room, state)
        return self._respond(room, error)

    # ------------------------------------------------------------------
    # A Resistência
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def resistencia_propose(self, request, code=None):
        room, player, failure = self._game_context(request, RESISTENCIA_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = resistencia.propose_team(state, player.id, serializer.validated_data["team"])
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def resistencia_vote(self, request, code=None):
        room, player, failure = self._game_context(request, RESISTENCIA_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = resistencia.cast_vote(state, player.id, serializer.validated_data["approve"])
        if error:
            return self._respond(room, error)
        if resistencia.votes_complete(state):
            resistencia.resolve_vote(state)
        _set_room_state(room, state)
        self._finish_if_ended(room, state)
        return self._respond(room)

    @action(detail=True, methods=["post"])
    def resistencia_mission(self, request, code=None):
        room, player, failure = self._game_context(request, RESISTENCIA_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = resistencia.play_mission_card(state, player, serializer.validated_data["success"])
        if error:
            return self._respond(room, error)
        players = _all_players(room)
        if resistencia.mission_complete(state, players):
            resistencia.resolve_mission(state, players)
        _set_room_state(room, state)
        self._finish_if_ended(room, state)
        return self._respond(room)

    # ------------------------------------------------------------------
    # Palavra-Chave
    # ------------------------------------------------------------------

    def _palavra_chave_apply(self, request, run):
        """
        Uma jogada por vez: o UPDATE pega a trava da sala antes da leitura (como
        em deposito.write_room_state), então dois toques simultâneos entram em
        fila e o segundo já enxerga a mesa mudada pelo primeiro. O relógio
        anda antes da jogada; `run(state, player, data, players)` devolve o erro.
        """
        room = self.get_object()
        if room.game.slug != PALAVRA_CHAVE_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        data = {}
        if run is not None and self.get_serializer_class() is not RoomSerializer:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            data = serializer.validated_data

        with transaction.atomic():
            Room.objects.filter(pk=room.pk).update(version=F("version") + 1)
            room = Room.objects.select_related("game").get(pk=room.pk)
            state = _room_state(room)
            # Sala encerrada no meio, voltou ao lobby ou trocou de jogo: não reabre.
            closed = room.status != Room.STATUS_LIVE and state.get("phase") != "ended"
            if room.game.slug != PALAVRA_CHAVE_SLUG or not state.get("phase") or closed:
                transaction.set_rollback(True)
                return self._respond(room, "A partida não está aberta.")
            players = _all_players(room)
            changed = palavra_chave.tick(state)
            error = None
            if run is not None:
                player = next((p for p in players if p.user_id == request.user.id), None)
                if player is None:
                    error = "Player not in room."
                else:
                    error = run(state, player, data, players)
            if error and not changed:
                transaction.set_rollback(True)
                return self._respond(room, error)
            if changed or run is not None:
                _set_room_state(room, state)
                # Corrigir a última jogada pode reabrir a partida; revanche também.
                wanted = Room.STATUS_ENDED if state.get("phase") == "ended" else Room.STATUS_LIVE
                if room.status != wanted:
                    room.status = wanted
                    room.save(update_fields=["status"])
            else:
                transaction.set_rollback(True)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def palavra_chave_setup(self, request, code=None):
        def run(state, player, data, players):
            op = data["op"]
            if op == "team":
                return palavra_chave.choose_team(state, player, data.get("team"), players)
            if op == "master":
                return palavra_chave.volunteer(state, player, data["wants"], players)
            if not palavra_chave.is_boss(player, players):
                return "Só o host mexe nisso."
            if op == "shuffle":
                return palavra_chave.shuffle_teams(state, players)
            if op == "options":
                return palavra_chave.set_options(
                    state, data.get("pack"), data.get("seconds"), data.get("double_check")
                )
            return palavra_chave.begin(state, players)

        return self._palavra_chave_apply(request, run)

    @action(detail=True, methods=["post"])
    def palavra_chave_clue(self, request, code=None):
        return self._palavra_chave_apply(
            request,
            lambda state, player, data, players: palavra_chave.give_clue(
                state, player, data["word"], data["count"]
            ),
        )

    @action(detail=True, methods=["post"])
    def palavra_chave_point(self, request, code=None):
        return self._palavra_chave_apply(
            request,
            lambda state, player, data, players: palavra_chave.point(state, player, data["index"]),
        )

    @action(detail=True, methods=["post"])
    def palavra_chave_guess(self, request, code=None):
        return self._palavra_chave_apply(
            request,
            lambda state, player, data, players: palavra_chave.guess_word(
                state, player, data["index"], players=players
            ),
        )

    @action(detail=True, methods=["post"])
    def palavra_chave_pass(self, request, code=None):
        return self._palavra_chave_apply(
            request, lambda state, player, data, players: palavra_chave.end_turn(state, player)
        )

    @action(detail=True, methods=["post"])
    def palavra_chave_host(self, request, code=None):
        def run(state, player, data, players):
            if not palavra_chave.is_boss(player, players):
                return "Só o host mexe nisso."
            op = data["op"]
            if op == "undo":
                return palavra_chave.undo(state)
            if op == "skip":
                return palavra_chave.skip_turn(state)
            if op == "master":
                return palavra_chave.change_master(state, data.get("player_id"), players)
            return palavra_chave.rematch(state, players)

        return self._palavra_chave_apply(request, run)

    @action(detail=True, methods=["post"])
    def palavra_chave_tick(self, request, code=None):
        """Relógio: a TV e os celulares só chamam quando algum prazo venceu."""
        return self._palavra_chave_apply(request, None)

    # ------------------------------------------------------------------
    # O Infiltrado
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def infiltrado_accuse(self, request, code=None):
        room, player, failure = self._game_context(request, INFILTRADO_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = infiltrado.accuse(
            state, player.id, serializer.validated_data["accused_player_id"]
        )
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def infiltrado_vote(self, request, code=None):
        room, player, failure = self._game_context(request, INFILTRADO_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = infiltrado.vote_accusation(state, player.id, serializer.validated_data["agree"])
        if error:
            return self._respond(room, error)
        if infiltrado.accusation_complete(state):
            infiltrado.resolve_accusation(state)
        _set_room_state(room, state)
        self._finish_if_ended(room, state)
        return self._respond(room)

    @action(detail=True, methods=["post"])
    def infiltrado_spy_guess(self, request, code=None):
        room, player, failure = self._game_context(request, INFILTRADO_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = infiltrado.spy_guess(state, player.id, serializer.validated_data["location"])
        if not error:
            _set_room_state(room, state)
            self._finish_if_ended(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def infiltrado_tick(self, request, code=None):
        room = self.get_object()
        if room.game.slug != INFILTRADO_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        _tick_new_games(room)
        return self._respond(room)

    # ------------------------------------------------------------------
    # Perfil
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def perfil_guess(self, request, code=None):
        room, player, failure = self._game_context(request, PERFIL_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = perfil.submit_guess(
            state, player, serializer.validated_data["guess"], _all_players(room), _now_ts()
        )
        _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def perfil_next(self, request, code=None):
        """Adianta a próxima dica — para a mesa não esperar o cronômetro."""
        room = self.get_object()
        if room.game.slug != PERFIL_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        state = _room_state(room)
        error = perfil.reveal_next(state, _now_ts())
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def perfil_tick(self, request, code=None):
        room = self.get_object()
        if room.game.slug != PERFIL_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        _tick_new_games(room)
        return self._respond(room)

    # ------------------------------------------------------------------
    # Camaleão
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def camaleao_clue(self, request, code=None):
        room, player, failure = self._game_context(request, CAMALEAO_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = camaleao.submit_clue(state, player, serializer.validated_data["word"], _now_ts())
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def camaleao_vote(self, request, code=None):
        room, player, failure = self._game_context(request, CAMALEAO_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = camaleao.cast_vote(state, player, serializer.validated_data["target_player_id"])
        if error:
            return self._respond(room, error)
        players = _all_players(room)
        if camaleao.votes_complete(state):
            camaleao.resolve_vote(state, players, _now_ts())
        _set_room_state(room, state)
        return self._respond(room)

    @action(detail=True, methods=["post"])
    def camaleao_guess(self, request, code=None):
        room, player, failure = self._game_context(request, CAMALEAO_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = camaleao.chameleon_guess(
            state, player, serializer.validated_data["word"], _all_players(room), _now_ts()
        )
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def camaleao_tick(self, request, code=None):
        room = self.get_object()
        if room.game.slug != CAMALEAO_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        _tick_new_games(room)
        return self._respond(room)

    # ------------------------------------------------------------------
    # Lobisomem de Uma Noite
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def lobisomem_night(self, request, code=None):
        room, player, failure = self._game_context(request, LOBISOMEM_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        players = _all_players(room)
        # O jogador que age precisa ser o mesmo objeto da lista, senao as
        # trocas de carta (ladrao, encrenqueira) escrevem em copias.
        actor = next((p for p in players if p.id == player.id), player)
        error = lobisomem.night_action(state, actor, serializer.validated_data, players, _now_ts())
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def lobisomem_vote(self, request, code=None):
        room, player, failure = self._game_context(request, LOBISOMEM_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = lobisomem.cast_vote(state, player, serializer.validated_data.get("target_player_id"))
        if error:
            return self._respond(room, error)
        players = _all_players(room)
        if lobisomem.votes_complete(state):
            lobisomem.resolve(state, players, _now_ts())
        _set_room_state(room, state)
        self._finish_if_ended(room, state)
        return self._respond(room)

    @action(detail=True, methods=["post"])
    def lobisomem_open_vote(self, request, code=None):
        room, player, failure = self._game_context(request, LOBISOMEM_SLUG)
        if failure:
            return failure
        if not player.is_host:
            return self._respond(room, "Só o host encerra a discussão.")
        state = _room_state(room)
        error = lobisomem.open_vote(state, _now_ts())
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def lobisomem_tick(self, request, code=None):
        room = self.get_object()
        if room.game.slug != LOBISOMEM_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        _tick_new_games(room)
        return self._respond(room)

    # ------------------------------------------------------------------
    # Corrida de Camelos
    # ------------------------------------------------------------------

    def _players_and_actor(self, room, player):
        """O ator precisa ser o mesmo objeto da lista: as moedas sao salvas nos dois."""
        players = _all_players(room)
        actor = next((p for p in players if p.id == player.id), player)
        return players, actor

    @action(detail=True, methods=["post"])
    def camelos_roll(self, request, code=None):
        room, player, failure = self._game_context(request, CAMELOS_SLUG)
        if failure:
            return failure
        state = _room_state(room)
        players, actor = self._players_and_actor(room, player)
        error = camelos.roll(state, actor, players)
        if error:
            return self._respond(room, error)
        _set_room_state(room, state)
        self._finish_if_ended(room, state)
        return self._respond(room)

    @action(detail=True, methods=["post"])
    def camelos_bet_leg(self, request, code=None):
        room, player, failure = self._game_context(request, CAMELOS_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = camelos.bet_leg(state, player, serializer.validated_data["camel"])
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def camelos_tile(self, request, code=None):
        room, player, failure = self._game_context(request, CAMELOS_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        state = _room_state(room)
        error = camelos.place_tile(state, player, data["space"], data["kind"])
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def camelos_bet_final(self, request, code=None):
        room, player, failure = self._game_context(request, CAMELOS_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        state = _room_state(room)
        error = camelos.bet_final(state, player, data["camel"], data["kind"])
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    # ------------------------------------------------------------------
    # Não Para
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def naopara_roll(self, request, code=None):
        room, player, failure = self._game_context(request, NAOPARA_SLUG)
        if failure:
            return failure
        state = _room_state(room)
        error = naopara.roll(state, player)
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def naopara_choose(self, request, code=None):
        room, player, failure = self._game_context(request, NAOPARA_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = naopara.choose(state, player, serializer.validated_data["option_index"])
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def naopara_stop(self, request, code=None):
        room, player, failure = self._game_context(request, NAOPARA_SLUG)
        if failure:
            return failure
        state = _room_state(room)
        players, actor = self._players_and_actor(room, player)
        error = naopara.stop(state, actor, players)
        if error:
            return self._respond(room, error)
        _set_room_state(room, state)
        self._finish_if_ended(room, state)
        return self._respond(room)

    # ------------------------------------------------------------------
    # Palpite Certo
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def palpite_answer(self, request, code=None):
        room, player, failure = self._game_context(request, PALPITE_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        players, actor = self._players_and_actor(room, player)
        error = palpite.submit_answer(state, actor, serializer.validated_data["value"], players, _now_ts())
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def palpite_bet(self, request, code=None):
        room, player, failure = self._game_context(request, PALPITE_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        players, actor = self._players_and_actor(room, player)
        error = palpite.place_bets(state, actor, serializer.validated_data["slots"], players, _now_ts())
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def palpite_tick(self, request, code=None):
        room = self.get_object()
        if room.game.slug != PALPITE_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        _tick_new_games(room)
        return self._respond(room)

    # ------------------------------------------------------------------
    # Artista Falso
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def artista_stroke(self, request, code=None):
        room, player, failure = self._game_context(request, ARTISTA_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        error = artista.draw(state, player, serializer.validated_data["points"], _now_ts())
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def artista_vote(self, request, code=None):
        room, player, failure = self._game_context(request, ARTISTA_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        players, actor = self._players_and_actor(room, player)
        error = artista.vote(state, actor, serializer.validated_data["target_player_id"], players, _now_ts())
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def artista_guess(self, request, code=None):
        room, player, failure = self._game_context(request, ARTISTA_SLUG)
        if failure:
            return failure
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        state = _room_state(room)
        players, actor = self._players_and_actor(room, player)
        error = artista.guess(state, actor, serializer.validated_data["word"], players, _now_ts())
        if not error:
            _set_room_state(room, state)
        return self._respond(room, error)

    @action(detail=True, methods=["post"])
    def artista_tick(self, request, code=None):
        room = self.get_object()
        if room.game.slug != ARTISTA_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        _tick_new_games(room)
        return self._respond(room)

    # ------------------------------------------------------------------
    # Bomba-Relógio
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def bomba_pass(self, request, code=None):
        room, player, failure = self._game_context(request, BOMBA_SLUG)
        if failure:
            return failure
        state = _room_state(room)
        error = bomba.pass_bomb(state, player, _now_ts())
        if error:
            return self._respond(room, error)
        if state.get("phase") == "boom":
            bomba._sync_lives(state, _all_players(room))
        _set_room_state(room, state)
        return self._respond(room)

    @action(detail=True, methods=["post"])
    def bomba_tick(self, request, code=None):
        room = self.get_object()
        if room.game.slug != BOMBA_SLUG:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        _tick_new_games(room)
        return self._respond(room)

    def _tick_action(self, slug):
        room = self.get_object()
        if room.game.slug != slug:
            return Response({"detail": "Invalid game."}, status=status.HTTP_400_BAD_REQUEST)
        _tick_new_games(room)
        return self._respond(room)

    def _simple_action(self, request, slug, run, finish=False):
        """Acao padrao: contexto, payload validado, motor, salva, responde."""
        room, player, failure = self._game_context(request, slug)
        if failure:
            return failure
        data = {}
        if self.get_serializer_class() is not RoomSerializer:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            data = serializer.validated_data
        state = _room_state(room)
        players, actor = self._players_and_actor(room, player)
        error = run(state, actor, data, players)
        if error:
            return self._respond(room, error)
        _set_room_state(room, state)
        if finish:
            self._finish_if_ended(room, state)
        return self._respond(room)

    # ------------------------------------------------------------------
    # Muralhas
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def muralhas_move(self, request, code=None):
        return self._simple_action(
            request,
            MURALHAS_SLUG,
            lambda state, actor, data, players: muralhas.move(state, actor, data["row"], data["col"]),
            finish=True,
        )

    @action(detail=True, methods=["post"])
    def muralhas_wall(self, request, code=None):
        return self._simple_action(
            request,
            MURALHAS_SLUG,
            lambda state, actor, data, players: muralhas.place_wall(
                state, actor, data["row"], data["col"], data["orientation"]
            ),
        )

    # ------------------------------------------------------------------
    # Desenha e Adivinha
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def desenha_choose(self, request, code=None):
        return self._simple_action(
            request,
            DESENHA_SLUG,
            lambda state, actor, data, players: desenha.choose(state, actor, data["index"], players, _now_ts()),
        )

    @action(detail=True, methods=["post"])
    def desenha_stroke(self, request, code=None):
        return self._simple_action(
            request,
            DESENHA_SLUG,
            lambda state, actor, data, players: desenha.stroke(
                state, actor, data["id"], data["points"], data.get("color") or "#111111", data.get("width") or 6
            ),
        )

    @action(detail=True, methods=["post"])
    def desenha_clear(self, request, code=None):
        return self._simple_action(
            request,
            DESENHA_SLUG,
            lambda state, actor, data, players: desenha.clear(state, actor),
        )

    @action(detail=True, methods=["post"])
    def desenha_guess(self, request, code=None):
        return self._simple_action(
            request,
            DESENHA_SLUG,
            lambda state, actor, data, players: desenha.guess(state, actor, data["text"], players, _now_ts()),
        )

    @action(detail=True, methods=["post"])
    def desenha_tick(self, request, code=None):
        return self._tick_action(DESENHA_SLUG)

    # ------------------------------------------------------------------
    # Só Uma
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def souma_clue(self, request, code=None):
        return self._simple_action(
            request,
            SOUMA_SLUG,
            lambda state, actor, data, players: souma.submit_clue(state, actor, data["word"], players, _now_ts()),
        )

    @action(detail=True, methods=["post"])
    def souma_guess(self, request, code=None):
        return self._simple_action(
            request,
            SOUMA_SLUG,
            lambda state, actor, data, players: souma.submit_guess(
                state, actor, data.get("word"), data.get("passed", False), players, _now_ts()
            ),
        )

    @action(detail=True, methods=["post"])
    def souma_tick(self, request, code=None):
        return self._tick_action(SOUMA_SLUG)

    # ------------------------------------------------------------------
    # Manada
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def manada_answer(self, request, code=None):
        return self._simple_action(
            request,
            MANADA_SLUG,
            lambda state, actor, data, players: manada.submit_answer(state, actor, data["text"], players, _now_ts()),
        )

    @action(detail=True, methods=["post"])
    def manada_tick(self, request, code=None):
        return self._tick_action(MANADA_SLUG)

    # ------------------------------------------------------------------
    # Quiz da Mesa
    # ------------------------------------------------------------------

    @action(detail=True, methods=["post"])
    def quiz_answer(self, request, code=None):
        return self._simple_action(
            request,
            QUIZ_SLUG,
            lambda state, actor, data, players: quiz.submit_answer(state, actor, data["index"], players, _now_ts()),
        )

    @action(detail=True, methods=["post"])
    def quiz_tick(self, request, code=None):
        return self._tick_action(QUIZ_SLUG)
