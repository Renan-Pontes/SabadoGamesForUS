import secrets

from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework import serializers
from rest_framework.authtoken.models import Token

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
from .avatar import clean_avatar
from .halloween import is_halloween
from .models import Game, Player, Profile, Room

# Cada jogo sabe o que precisa esconder do estado publico da sala.
ROOM_REDACTORS = {
    sintonia.SINTONIA_SLUG: sintonia.redact_state,
    caveira.CAVEIRA_SLUG: caveira.redact_state,
    resistencia.RESISTENCIA_SLUG: resistencia.redact_state,
    palavra_chave.PALAVRA_CHAVE_SLUG: palavra_chave.redact_state,
    infiltrado.INFILTRADO_SLUG: infiltrado.redact_state,
    perfil.PERFIL_SLUG: perfil.redact_state,
    camaleao.CAMALEAO_SLUG: camaleao.redact_state,
    lobisomem.LOBISOMEM_SLUG: lobisomem.redact_state,
    camelos.CAMELOS_SLUG: camelos.redact_state,
    naopara.NAOPARA_SLUG: naopara.redact_state,
    palpite.PALPITE_SLUG: palpite.redact_state,
    artista.ARTISTA_SLUG: artista.redact_state,
    bomba.BOMBA_SLUG: bomba.redact_state,
    muralhas.MURALHAS_SLUG: muralhas.redact_state,
    desenha.DESENHA_SLUG: desenha.redact_state,
    souma.SOUMA_SLUG: souma.redact_state,
    manada.MANADA_SLUG: manada.redact_state,
    quiz.QUIZ_SLUG: quiz.redact_state,
}

# Campos do estado de jogador que so o dono pode ver.
PRIVATE_PLAYER_FIELDS = {
    cacada.CACADA_SLUG: ["clue"],
    sintonia.SINTONIA_SLUG: ["guess", "psychic_target"],
    caveira.CAVEIRA_SLUG: ["hand", "stack"],
    resistencia.RESISTENCIA_SLUG: ["role", "mission_card"],
    palavra_chave.PALAVRA_CHAVE_SLUG: ["key", "words"],
    infiltrado.INFILTRADO_SLUG: ["location", "role", "is_spy"],
    camaleao.CAMALEAO_SLUG: ["secret_word", "is_chameleon", "vote"],
    lobisomem.LOBISOMEM_SLUG: ["role", "current_role", "night_info", "night_done", "vote"],
    camelos.CAMELOS_SLUG: ["final_bets"],
    palpite.PALPITE_SLUG: ["answer", "bets"],
    artista.ARTISTA_SLUG: ["word", "is_fake", "vote"],
    desenha.DESENHA_SLUG: ["word", "options"],
    souma.SOUMA_SLUG: ["word", "clue"],
    manada.MANADA_SLUG: ["answer"],
    quiz.QUIZ_SLUG: ["choice"],
}

User = get_user_model()

# Tamanho de Profile.nickname e Player.name.
NICKNAME_MAX = 80
GUEST_EMAIL_DOMAIN = "convidado.sabadogames"
GUEST_NICKNAME_ERROR = "Diga um apelido para entrar."


def redact_room_state(slug, status, state):
    """
    O estado da sala como qualquer tela (TV ou celular) pode ver. Usado pelo
    GET antigo e pelo sync. Os jogos de Halloween passam inteiros: lá a TV é o
    juiz e o estado é dela.
    """
    # Copia obrigatoria: o estado e o proprio dict do modelo.
    state = dict(state or {})
    if not state:
        # Sala no lobby: ainda não há partida, logo não há segredo nem quadro.
        return state
    if is_halloween(slug):
        return state
    if slug == "confinamento-solitario":
        state.pop("valete_player_id", None)
    if slug == "a-cacada":
        # O esconderijo nunca sai do servidor enquanto a caçada corre.
        # Depois que alguém encontra a criatura, revelar é o desfecho.
        if state.get("phase") != "ended":
            state.pop("solution", None)
    if slug == "future-sugoroku":
        # A saida e o segredo do labirinto: so se revela no fim.
        if status != Room.STATUS_ENDED:
            state.pop("exit", None)
    redactor = ROOM_REDACTORS.get(slug)
    if redactor:
        state = redactor(state)
    return state


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ["nickname", "avatar"]


class UserSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "email", "profile"]


class OwnProfileSerializer(ProfileSerializer):
    """O perfil para o próprio dono: só ele vê que exclusivos tem liberados."""

    class Meta(ProfileSerializer.Meta):
        fields = [*ProfileSerializer.Meta.fields, "avatar_grants"]


class AccountSerializer(UserSerializer):
    """A conta de quem está logado (nunca use para listar outras pessoas)."""

    profile = OwnProfileSerializer(read_only=True)


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    nickname = serializers.CharField(max_length=80)

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already in use.")
        return value

    def validate_nickname(self, value):
        nickname = value.strip()
        if not nickname:
            raise serializers.ValidationError("Nickname is required.")
        if Profile.objects.filter(nickname__iexact=nickname).exists():
            raise serializers.ValidationError("Nickname already in use.")
        return nickname

    def create(self, validated_data):
        email = validated_data["email"].strip().lower()
        nickname = validated_data["nickname"].strip()
        user = User.objects.create_user(username=email, email=email, password=validated_data["password"])
        Profile.objects.create(user=user, nickname=nickname)
        token, _ = Token.objects.get_or_create(user=user)
        return {"user": user, "token": token}


class GuestSerializer(serializers.Serializer):
    """
    Entrada rápida da festa: só o apelido. Cria uma conta sem e-mail nem
    senha (e-mail sintético, senha inutilizável) e devolve o token, como o
    cadastro. Apelido repetido vira "Apelido 2", "Apelido 3"...
    """

    nickname = serializers.CharField(
        allow_blank=True,
        error_messages={
            "required": GUEST_NICKNAME_ERROR,
            "null": GUEST_NICKNAME_ERROR,
            "invalid": GUEST_NICKNAME_ERROR,
        },
    )

    def validate_nickname(self, value):
        # Espaços repetidos viram um só, e o apelido é cortado para caber.
        nickname = " ".join(value.split())[:NICKNAME_MAX].strip()
        if not nickname:
            raise serializers.ValidationError(GUEST_NICKNAME_ERROR)
        return nickname

    def create(self, validated_data):
        with transaction.atomic():
            # O INSERT do usuário vem primeiro: no SQLite ele já pega a trava
            # de escrita, e a busca de apelido livre roda protegida por ela.
            handle = f"convidado-{secrets.token_hex(8)}@{GUEST_EMAIL_DOMAIN}"
            user = User.objects.create_user(username=handle, email=handle, password=None)
            _create_guest_profile(user, validated_data["nickname"])
            token = Token.objects.create(user=user)
        return {"user": user, "token": token}


def _free_nickname(base):
    """'Ana' se estiver livre; senão 'Ana 2', 'Ana 3'... (sem ligar para maiúsculas)."""
    for number in range(1, 200):
        if number == 1:
            candidate = base
        else:
            suffix = f" {number}"
            candidate = base[: NICKNAME_MAX - len(suffix)].rstrip() + suffix
        if not Profile.objects.filter(nickname__iexact=candidate).exists():
            return candidate
    return _random_nickname(base)


def _random_nickname(base):
    suffix = f" {secrets.token_hex(3)}"
    return base[: NICKNAME_MAX - len(suffix)].rstrip() + suffix


def _create_guest_profile(user, base):
    for _ in range(3):
        try:
            # Savepoint: se outro convidado levou o mesmo apelido entre a
            # busca e a gravação, tenta o próximo número.
            with transaction.atomic():
                return Profile.objects.create(user=user, nickname=_free_nickname(base))
        except IntegrityError:
            continue
    return Profile.objects.create(user=user, nickname=_random_nickname(base))


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get("email").strip().lower()
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError("Invalid credentials.")
        if not user.check_password(attrs.get("password")):
            raise serializers.ValidationError("Invalid credentials.")
        attrs["user"] = user
        return attrs

    def create(self, validated_data):
        user = validated_data["user"]
        token, _ = Token.objects.get_or_create(user=user)
        return {"user": user, "token": token}


class GameSerializer(serializers.ModelSerializer):
    class Meta:
        model = Game
        fields = ["id", "slug", "name", "description", "min_players", "max_players", "is_active"]


class PlayerSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    online = serializers.SerializerMethodField()
    has_guessed = serializers.SerializerMethodField()
    public_guess = serializers.SerializerMethodField()

    class Meta:
        model = Player
        fields = [
            "id",
            "name",
            "user",
            "device_id",
            "is_host",
            "ready",
            "online",
            "has_guessed",
            "public_guess",
            "joined_at",
            "last_seen_at",
            "state",
        ]
        read_only_fields = ["id", "joined_at", "last_seen_at"]

    def get_online(self, instance):
        return deposito.is_online(instance.last_seen_at, timezone.now())

    def get_has_guessed(self, instance):
        """Se a pessoa já jogou nesta rodada — sem revelar o que ela jogou."""
        slug = instance.room.game.slug
        if slug == "confinamento-solitario":
            return instance.state.get("guess") is not None
        if slug == "concurso-de-beleza":
            return instance.state.get("guess") is not None
        if slug == "blef-jack":
            return instance.state.get("guess_winner_id") is not None
        return None

    def get_public_guess(self, instance):
        if instance.room.game.slug != "confinamento-solitario":
            return None
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return None
        return instance.state.get("guess")

    def _viewer_is_spy(self, instance):
        """O leitor desta resposta é espião na mesma sala?"""
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        viewer = instance.room.players.filter(user=request.user).first()
        if not viewer:
            return False
        return (viewer.state or {}).get("role") == resistencia.ROLE_SPY

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get("request")
        # Copia obrigatoria: o DRF devolve o proprio dict do modelo, e
        # mutar aqui apagaria o estado do jogador em memoria.
        state = dict(data.get("state") or {})
        if isinstance(state, dict):
            if instance.room.game.slug == "confinamento-solitario":
                # Never expose guesses; reveal suit to other players only.
                has_guessed = instance.state.get("guess") is not None
                state.pop("guess", None)
                if not request or not request.user.is_authenticated:
                    # TV view: never show suits.
                    state.pop("suit", None)
                else:
                    if instance.user_id == request.user.id:
                        valete_id = (instance.room.state or {}).get("valete_player_id")
                        if valete_id == instance.id:
                            data["is_valete"] = True
                            if not (instance.room.state or {}).get("valete_knows_self"):
                                state.pop("suit", None)
                        else:
                            state.pop("suit", None)
            if instance.room.game.slug == "concurso-de-beleza":
                state.pop("guess", None)
            if instance.room.game.slug == "leilao-de-cem-votos":
                # O leilão é aberto: o maior lance é público (fica no estado da
                # sala). O que fica escondido é quanto cada um ainda tem e qual
                # foi o lance individual de cada oponente.
                if not request or not request.user.is_authenticated or instance.user_id != request.user.id:
                    state.pop("bid", None)
                    state.pop("submitted", None)
                    state.pop("points", None)
            if instance.room.game.slug == "blef-jack":
                if not request or not request.user.is_authenticated or instance.user_id != request.user.id:
                    state.pop("points", None)
                    state.pop("cards", None)
                    state.pop("guess_winner_id", None)
            slug = instance.room.game.slug
            private = PRIVATE_PLAYER_FIELDS.get(slug)
            if private:
                is_owner = bool(
                    request
                    and request.user.is_authenticated
                    and instance.user_id == request.user.id
                )
                if not is_owner:
                    for field in private:
                        state.pop(field, None)
                    # Espiões se reconhecem: é a única informação que a
                    # Resistência dá de graça, e o jogo depende dela.
                    if slug == resistencia.RESISTENCIA_SLUG and self._viewer_is_spy(instance):
                        state["role"] = instance.state.get("role")
            data["state"] = state
        return data


class RoomSerializer(serializers.ModelSerializer):
    game = GameSerializer(read_only=True)
    tv_connected = serializers.SerializerMethodField()

    class Meta:
        model = Room
        fields = [
            "id",
            "code",
            "game",
            "status",
            "created_at",
            "last_activity_at",
            "tv_last_seen_at",
            "tv_connected",
            "state",
            "version",
            "fx",
        ]
        read_only_fields = [
            "id",
            "code",
            "created_at",
            "last_activity_at",
            "tv_last_seen_at",
            "tv_connected",
            "state",
            "version",
            "fx",
        ]

    def get_tv_connected(self, instance):
        return deposito.is_tv_connected(instance.tv_last_seen_at, timezone.now())

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["state"] = redact_room_state(instance.game.slug, instance.status, data.get("state"))
        return data


class RoomDetailSerializer(RoomSerializer):
    players = PlayerSerializer(many=True, read_only=True)

    class Meta(RoomSerializer.Meta):
        fields = RoomSerializer.Meta.fields + ["players"]


class RoomCreateSerializer(serializers.Serializer):
    game_id = serializers.IntegerField(required=False)
    game_slug = serializers.SlugField(required=False)
    host_name = serializers.CharField(max_length=80, required=False, allow_blank=True)

    def validate(self, attrs):
        if not attrs.get("game_id") and not attrs.get("game_slug"):
            raise serializers.ValidationError("Provide game_id or game_slug.")
        game_id = attrs.get("game_id")
        game_slug = attrs.get("game_slug")
        try:
            if game_id:
                game = Game.objects.get(id=game_id)
            else:
                game = Game.objects.get(slug=game_slug)
        except Game.DoesNotExist as exc:
            raise serializers.ValidationError("Game not found.") from exc

        attrs["game"] = game
        return attrs

    def create(self, validated_data):
        request = self.context["request"]
        game = validated_data["game"]
        room = Room.objects.create(game=game)
        if request.user.is_authenticated:
            host_name = validated_data.get("host_name", "").strip()
            profile = getattr(request.user, "profile", None)
            profile_name = profile.nickname if profile else ""
            display_name = host_name or profile_name or request.user.username
            Player.objects.create(
                room=room,
                user=request.user,
                name=display_name,
                is_host=True,
            )
        return room


class JoinRoomSerializer(serializers.Serializer):
    device_id = serializers.CharField(max_length=120, required=False, allow_blank=True)

    def create(self, validated_data):
        room = self.context["room"]
        request = self.context["request"]
        if not request.user.is_authenticated:
            raise serializers.ValidationError("Authentication required.")
        profile = getattr(request.user, "profile", None)
        profile_name = profile.nickname if profile else ""
        display_name = profile_name or request.user.username
        player, created = Player.objects.get_or_create(
            room=room,
            user=request.user,
            defaults={
                "name": display_name,
                "device_id": validated_data.get("device_id", ""),
            },
        )
        if not created and player.name != display_name:
            player.name = display_name
            player.last_seen_at = timezone.now()
            player.save(update_fields=["name", "last_seen_at"])
        else:
            player.last_seen_at = timezone.now()
            player.save(update_fields=["last_seen_at"])
        # Gente nova (ou nome novo) na sala: todas as telas precisam ver.
        deposito.bump_version(room)
        return player


class HeartbeatSerializer(serializers.Serializer):
    player_id = serializers.IntegerField()

    def create(self, validated_data):
        room = self.context["room"]
        request = self.context["request"]
        if not request.user.is_authenticated:
            raise serializers.ValidationError("Authentication required.")
        player = Player.objects.get(id=validated_data["player_id"], room=room, user=request.user)
        # Grava no máximo a cada 15 s; online continua certo (vale por 30 s).
        now = timezone.now()
        wrote, _ = deposito.mark_player_seen(player.id, room.id, player.last_seen_at, now)
        if wrote:
            player.last_seen_at = now
        return player


class ChangeGameSerializer(serializers.Serializer):
    game_id = serializers.IntegerField(required=False)
    game_slug = serializers.SlugField(required=False)

    def validate(self, attrs):
        if not attrs.get("game_id") and not attrs.get("game_slug"):
            raise serializers.ValidationError("Provide game_id or game_slug.")
        game_id = attrs.get("game_id")
        game_slug = attrs.get("game_slug")
        try:
            if game_id:
                game = Game.objects.get(id=game_id)
            else:
                game = Game.objects.get(slug=game_slug)
        except Game.DoesNotExist as exc:
            raise serializers.ValidationError("Game not found.") from exc
        attrs["game"] = game
        return attrs


class ReadySerializer(serializers.Serializer):
    ready = serializers.BooleanField()

    def create(self, validated_data):
        room = self.context["room"]
        request = self.context["request"]
        player = Player.objects.get(room=room, user=request.user)
        player.ready = validated_data["ready"]
        player.last_seen_at = timezone.now()
        player.save(update_fields=["ready", "last_seen_at"])
        deposito.bump_version(room)
        return player


class PlayerStateSerializer(serializers.Serializer):
    state = serializers.JSONField()

    def create(self, validated_data):
        room = self.context["room"]
        request = self.context["request"]
        player = Player.objects.get(room=room, user=request.user)
        player.state = validated_data["state"]
        player.last_seen_at = timezone.now()
        player.save(update_fields=["state", "last_seen_at"])
        # Nos jogos de Halloween é assim que a resposta chega ao juiz (a TV):
        # a versão sobe e o próximo sync dela traz o estado novo.
        deposito.bump_version(room)
        return player


class ProfileUpdateSerializer(serializers.Serializer):
    """Apelido, avatar ou os dois: cada tela manda só o que mudou."""

    nickname = serializers.CharField(max_length=80, required=False)
    avatar = serializers.JSONField(required=False)

    def validate(self, attrs):
        if not attrs:
            raise serializers.ValidationError({"nickname": ["This field is required."]})
        return attrs

    def validate_avatar(self, value):
        profile = getattr(self.context["request"].user, "profile", None)
        try:
            return clean_avatar(value, profile.avatar_grants if profile else ())
        except ValueError as error:
            raise serializers.ValidationError(str(error)) from error

    def validate_nickname(self, value):
        nickname = value.strip()
        request = self.context.get("request")
        qs = Profile.objects.filter(nickname__iexact=nickname)
        if request and request.user.is_authenticated:
            qs = qs.exclude(user=request.user)
        if qs.exists():
            raise serializers.ValidationError("Nickname already in use.")
        return nickname

    def create(self, validated_data):
        user = self.context["request"].user
        nickname = validated_data.get("nickname")
        with transaction.atomic():
            profile = getattr(user, "profile", None)
            if profile is None:
                # Conta sem perfil que só mandou o avatar: ganha um apelido livre.
                profile = (
                    Profile.objects.create(user=user, nickname=nickname)
                    if nickname
                    else _create_guest_profile(user, "Jogador")
                )
            for field, value in validated_data.items():
                setattr(profile, field, value)
            profile.save(update_fields=list(validated_data))
            if nickname:
                Player.objects.filter(user=user).update(name=nickname)
            # TV e celulares das salas em que a pessoa está veem a mudança.
            deposito.bump_user_rooms(user.pk)
        return profile


class PasswordChangeSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True, min_length=6)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError("New passwords do not match.")
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            raise serializers.ValidationError("Authentication required.")
        if not request.user.check_password(attrs["current_password"]):
            raise serializers.ValidationError("Invalid current password.")
        return attrs

    def create(self, validated_data):
        request = self.context["request"]
        request.user.set_password(validated_data["new_password"])
        request.user.save(update_fields=["password"])
        return request.user


class ReadMyMindModeSerializer(serializers.Serializer):
    mode = serializers.ChoiceField(choices=["coop", "versus"])


class ReadMyMindPlaySerializer(serializers.Serializer):
    card = serializers.IntegerField(min_value=1, max_value=100)


class ConfinamentoGuessSerializer(serializers.Serializer):
    guess = serializers.ChoiceField(choices=["hearts", "diamonds", "clubs", "spades"])


class BelezaGuessSerializer(serializers.Serializer):
    value = serializers.IntegerField(min_value=0, max_value=100)


class FutureSugorokuMoveSerializer(serializers.Serializer):
    action = serializers.ChoiceField(choices=["move", "stay", "back"])
    direction = serializers.ChoiceField(choices=["N", "S", "E", "W"], required=False)


class FutureSugorokuUnlockSerializer(serializers.Serializer):
    ready = serializers.BooleanField(default=True)


class FutureSugorokuPenaltyChoiceSerializer(serializers.Serializer):
    target_player_id = serializers.IntegerField()


class LeilaoBidSerializer(serializers.Serializer):
    bid = serializers.IntegerField(min_value=0)


class BlefJackBetSerializer(serializers.Serializer):
    bet = serializers.IntegerField(min_value=0)


class BlefJackDeclareSerializer(serializers.Serializer):
    declared_value = serializers.IntegerField(min_value=0, max_value=21)


class BlefJackGuessSerializer(serializers.Serializer):
    winner_player_id = serializers.IntegerField()


class CacadaHexSerializer(serializers.Serializer):
    """Hexágono no formato "coluna,linha"."""

    hex = serializers.RegexField(r"^\d{1,2},\d{1,2}$")


class CacadaAskSerializer(CacadaHexSerializer):
    target_player_id = serializers.IntegerField()


# --- Sintonia ---------------------------------------------------------------


class SintoniaClueSerializer(serializers.Serializer):
    clue = serializers.CharField(max_length=80)


class SintoniaGuessSerializer(serializers.Serializer):
    value = serializers.IntegerField(min_value=0, max_value=100)


# --- Caveira ----------------------------------------------------------------


class CaveiraPlaceSerializer(serializers.Serializer):
    card = serializers.ChoiceField(choices=["rosa", "caveira"])


class CaveiraBidSerializer(serializers.Serializer):
    amount = serializers.IntegerField(min_value=1)


class CaveiraFlipSerializer(serializers.Serializer):
    # Sem alvo, o jogador vira a propria pilha.
    target_player_id = serializers.IntegerField(required=False, allow_null=True)


# --- A Resistencia ----------------------------------------------------------


class ResistenciaProposeSerializer(serializers.Serializer):
    team = serializers.ListField(child=serializers.IntegerField(), min_length=1, max_length=5)


class ResistenciaVoteSerializer(serializers.Serializer):
    approve = serializers.BooleanField()


class ResistenciaMissionSerializer(serializers.Serializer):
    success = serializers.BooleanField()


# --- Palavra-Chave ----------------------------------------------------------


class PalavraChaveClueSerializer(serializers.Serializer):
    word = serializers.CharField(max_length=24)
    count = serializers.IntegerField(min_value=0, max_value=9)


class PalavraChaveGuessSerializer(serializers.Serializer):
    index = serializers.IntegerField(min_value=0, max_value=24)


class PalavraChavePointSerializer(serializers.Serializer):
    # None tira o dedo da mesa.
    index = serializers.IntegerField(min_value=0, max_value=24, allow_null=True)


class PalavraChaveSetupSerializer(serializers.Serializer):
    """Arrumação da mesa: times, mestres, opções e o "Começar"."""

    op = serializers.ChoiceField(choices=["team", "master", "shuffle", "options", "start"])
    team = serializers.ChoiceField(choices=list(palavra_chave.TEAMS), required=False)
    wants = serializers.BooleanField(required=False, default=True)
    pack = serializers.ChoiceField(choices=list(palavra_chave.PACK_CHOICES), required=False)
    seconds = serializers.ChoiceField(choices=list(palavra_chave.TIMER_CHOICES), required=False)
    # Sem default: num formulário sem o campo, BooleanField viraria False.
    double_check = serializers.BooleanField(required=False, allow_null=True, default=None)


class PalavraChaveHostSerializer(serializers.Serializer):
    op = serializers.ChoiceField(choices=["undo", "skip", "master", "rematch"])
    player_id = serializers.IntegerField(required=False)


# --- O Infiltrado -----------------------------------------------------------


class InfiltradoAccuseSerializer(serializers.Serializer):
    accused_player_id = serializers.IntegerField()


class InfiltradoVoteSerializer(serializers.Serializer):
    agree = serializers.BooleanField()


class InfiltradoSpyGuessSerializer(serializers.Serializer):
    location = serializers.CharField(max_length=80)


# --- Perfil -----------------------------------------------------------------


class PerfilGuessSerializer(serializers.Serializer):
    guess = serializers.CharField(max_length=120)


# --- Camaleao ---------------------------------------------------------------


class CamaleaoClueSerializer(serializers.Serializer):
    word = serializers.CharField(max_length=30)


class CamaleaoVoteSerializer(serializers.Serializer):
    target_player_id = serializers.IntegerField()


class CamaleaoGuessSerializer(serializers.Serializer):
    word = serializers.CharField(max_length=40)


# --- Lobisomem de Uma Noite -------------------------------------------------


class LobisomemNightSerializer(serializers.Serializer):
    target_player_id = serializers.IntegerField(required=False, allow_null=True)
    first_player_id = serializers.IntegerField(required=False, allow_null=True)
    second_player_id = serializers.IntegerField(required=False, allow_null=True)
    center_index = serializers.IntegerField(required=False, allow_null=True, min_value=0, max_value=2)
    center_indexes = serializers.ListField(
        child=serializers.IntegerField(min_value=0, max_value=2), required=False
    )


class LobisomemVoteSerializer(serializers.Serializer):
    # null = "ninguem"
    target_player_id = serializers.IntegerField(required=False, allow_null=True)


# --- Corrida de Camelos ----------------------------------------------------


class CamelosBetLegSerializer(serializers.Serializer):
    camel = serializers.ChoiceField(choices=camelos.CAMELS)


class CamelosTileSerializer(serializers.Serializer):
    space = serializers.IntegerField(min_value=1, max_value=camelos.TRACK_LENGTH)
    kind = serializers.ChoiceField(choices=["oasis", "miragem"])


class CamelosBetFinalSerializer(serializers.Serializer):
    camel = serializers.ChoiceField(choices=camelos.CAMELS)
    kind = serializers.ChoiceField(choices=["winner", "loser"])


# --- Não Para ---------------------------------------------------------------


class NaoParaChooseSerializer(serializers.Serializer):
    option_index = serializers.IntegerField(min_value=0)


# --- Palpite Certo ----------------------------------------------------------


class PalpiteAnswerSerializer(serializers.Serializer):
    value = serializers.FloatField()


class PalpiteBetSerializer(serializers.Serializer):
    slots = serializers.ListField(
        child=serializers.IntegerField(min_value=0), min_length=1, max_length=palpite.CHIPS_PER_ROUND
    )


# --- Artista Falso ----------------------------------------------------------


class ArtistaStrokeSerializer(serializers.Serializer):
    points = serializers.ListField(
        child=serializers.ListField(child=serializers.FloatField(), min_length=2, max_length=2),
        min_length=2,
        max_length=artista.MAX_POINTS,
    )


class ArtistaVoteSerializer(serializers.Serializer):
    target_player_id = serializers.IntegerField()


class ArtistaGuessSerializer(serializers.Serializer):
    word = serializers.CharField(max_length=60)


# --- Muralhas ---------------------------------------------------------------


class MuralhasMoveSerializer(serializers.Serializer):
    row = serializers.IntegerField(min_value=0, max_value=muralhas.SIZE - 1)
    col = serializers.IntegerField(min_value=0, max_value=muralhas.SIZE - 1)


class MuralhasWallSerializer(serializers.Serializer):
    row = serializers.IntegerField(min_value=0, max_value=muralhas.SIZE - 2)
    col = serializers.IntegerField(min_value=0, max_value=muralhas.SIZE - 2)
    orientation = serializers.ChoiceField(choices=["h", "v"])


# --- Desenha e Adivinha -----------------------------------------------------


class DesenhaChooseSerializer(serializers.Serializer):
    index = serializers.IntegerField(min_value=0, max_value=desenha.OPTIONS - 1)


class DesenhaStrokeSerializer(serializers.Serializer):
    id = serializers.CharField(max_length=40)
    points = serializers.ListField(
        child=serializers.ListField(child=serializers.FloatField(), min_length=2, max_length=2),
        min_length=1,
        max_length=desenha.MAX_POINTS,
    )
    color = serializers.CharField(max_length=16, required=False, allow_blank=True)
    width = serializers.IntegerField(min_value=1, max_value=40, required=False)


class DesenhaGuessSerializer(serializers.Serializer):
    text = serializers.CharField(max_length=60)


# --- Só Uma -----------------------------------------------------------------


class SoUmaClueSerializer(serializers.Serializer):
    word = serializers.CharField(max_length=40)


class SoUmaGuessSerializer(serializers.Serializer):
    word = serializers.CharField(max_length=60, required=False, allow_blank=True)
    # true = "passo": nao custa nada, mas nao pontua
    passed = serializers.BooleanField(required=False, default=False)


# --- Manada -----------------------------------------------------------------


class ManadaAnswerSerializer(serializers.Serializer):
    text = serializers.CharField(max_length=60)


# --- Quiz da Mesa -----------------------------------------------------------


class QuizAnswerSerializer(serializers.Serializer):
    index = serializers.IntegerField(min_value=0, max_value=3)
