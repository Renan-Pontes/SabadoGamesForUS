"""
Palavra-Chave — adaptação de Codenames.

Vinte e cinco palavras na mesa. Cada time tem um mestre que enxerga o gabarito
e só pode falar uma palavra e um número. O time aponta, combina e confirma.
Virar a palavra morta perde a partida na hora.

Fases: setup (times, mestres e opções) → clue (o mestre pensa) → guess (o time
escolhe) → ended. O gabarito (`key`) mora no estado da sala, mas nunca sai do
servidor por lá: cada mestre recebe uma cópia no próprio estado de jogador, e a
mesa inteira só o vê alguns segundos depois do fim.

As chaves dos times continuam "azul" e "vermelho" (as partidas antigas usam);
na tela o segundo time se chama Dourado.
"""

import re
import secrets
import time
import unicodedata

from django.utils import timezone

from . import deposito

PALAVRA_CHAVE_SLUG = "palavra-chave"

GRID = 25
TEAM_BLUE = "azul"
TEAM_RED = "vermelho"
TEAMS = (TEAM_BLUE, TEAM_RED)
NEUTRAL = "neutro"
ASSASSIN = "assassino"

# O time que começa tem uma palavra a mais — e por isso joga primeiro.
FIRST_TEAM_WORDS = 9
SECOND_TEAM_WORDS = 8
ASSASSIN_WORDS = 1

MIN_PLAYERS = 4
MIN_TEAM = 2
MAX_COUNT = 9

TIMER_CHOICES = (0, 60, 90, 120)
# Quem mandou no último segundo não perde a vez por causa da internet.
GRACE_SECONDS = 1.5
# Com 3+ agentes, o "É essa!" espera alguém concordar; se ninguém se mexer
# nesse tempo, um só basta.
CONFIRM_SECONDS = 6
DOUBLE_CHECK_FROM = 3
# Depois do fim, o host ainda tem este tempo para corrigir um dedo torto
# antes de o gabarito aparecer para todo mundo.
REVEAL_SECONDS = 12

LOG_LIMIT = 150
UNDO_LIMIT = 12
USED_LIMIT = 100

TEAM_LABELS = {TEAM_BLUE: "Azul", TEAM_RED: "Dourado"}

CLASSIC_WORDS = [
    "ÂNCORA", "ANEL", "ANJO", "ANTENA", "ARANHA", "ARCO", "AREIA", "ARMADURA",
    "ASA", "AZEITE", "BALA", "BALÃO", "BANCO", "BANDA", "BARCO", "BATERIA",
    "BICO", "BOLSA", "BOMBA", "BOTA", "BRAÇO", "BRUXA", "BÚSSOLA", "CABEÇA",
    "CABO", "CACHORRO", "CADEIA", "CAIXA", "CAMPO", "CANAL", "CANETA", "CAPA",
    "CARTA", "CASTELO", "CAVALO", "CHAVE", "CHUVA", "CINEMA", "CIRCO", "COBRA",
    "COLA", "COMETA", "CONCHA", "COROA", "CORDA", "CORTE", "CRISTAL", "CURVA",
    "DADO", "DEDO", "DENTE", "DESERTO", "DIAMANTE", "DISCO", "DRAGÃO",
    "ELEFANTE", "ESCADA", "ESCOLA", "ESCUDO", "ESPELHO", "ESPINHO", "ESTÁTUA",
    "ESTRELA", "FÁBRICA", "FACA", "FADA", "FANTASMA", "FAROL", "FERRO", "FILME",
    "FLECHA", "FLOR", "FOGO", "FOLHA", "FONTE", "FORNO", "FÓSSIL", "GALO",
    "GARFO", "GARRAFA", "GATO", "GELO", "GIGANTE", "GLOBO", "GOTA", "GRAMA",
    "GRUTA", "GUITARRA", "HOSPITAL", "ILHA", "IMÃ", "JANELA", "JARDIM",
    "JOELHO", "JORNAL", "LABIRINTO", "LÁGRIMA", "LAGO", "LÂMPADA", "LARANJA",
    "LEÃO", "LEITE", "LENÇOL", "LÍNGUA", "LIVRO", "LOBO", "LUA", "LUVA",
    "MÁQUINA", "MARTELO", "MÁSCARA", "MASSA", "MEDALHA", "MEL", "MESA", "METRÔ",
    "MINA", "MOEDA", "MOLA", "MONSTRO", "MONTANHA", "MORCEGO", "MOTOR", "MURO",
    "MÚSICA", "NAVE", "NEVE", "NINHO", "NOTA", "NUVEM", "OCEANO", "OLHO",
    "ORELHA", "OSSO", "OURO", "OVELHA", "OVO", "PALCO", "PANELA", "PAPEL",
    "PAREDE", "PARQUE", "PATO", "PEDRA", "PEIXE", "PENA", "PIANO", "PILHA",
    "PINCEL", "PIRATA", "PISTA", "PLANETA", "PLANTA", "POLVO", "PONTE", "PORTA",
    "PRATA", "PRATO", "PRÉDIO", "PRINCESA", "QUADRO", "QUEIJO", "RABO", "RÁDIO",
    "RAINHA", "RAIO", "RAIZ", "RATO", "REDE", "RELÓGIO", "REMO", "RIO", "ROBÔ",
    "RODA", "ROSA", "SAL", "SANGUE", "SAPATO", "SAPO", "SELO", "SERRA", "SINO",
    "SOLDADO", "SOMBRA", "SONHO", "SOPA", "TAMBOR", "TANQUE", "TAPETE",
    "TEATRO", "TECLADO", "TEIA", "TELHADO", "TERRA", "TESOURO", "TIGRE",
    "TINTA", "TORRE", "TOURO", "TREM", "TROMBETA", "TÚNEL", "URSO", "VACA",
    "VAPOR", "VARA", "VASO", "VELA", "VENTO", "VIDRO", "VIOLINO", "VULCÃO",
    "ZEBRA", "ABELHA", "ÁGUIA", "AGULHA", "ALARME", "ALVO", "AVIÃO", "BAMBU",
    "BANHO", "BARBA", "BERÇO", "BILHETE", "BOCA", "BONECA", "BOTÃO", "BRINCO",
    "CACTO", "CAMELO", "CAMISA", "CANOA", "CARTÃO", "CASACO", "CHAPÉU",
    "CHIFRE", "CHOQUE", "COELHO", "COLHER", "COLUNA", "CREME", "DANÇA",
    "DOMINÓ", "ESCOVA", "ESQUINA", "FALCÃO", "FILA", "FOCA", "FÓSFORO",
    "FUMAÇA", "GAIOLA", "GAVETA", "GIRAFA", "GOLPE", "GRAVATA", "GRILO",
    "HERÓI", "JAULA", "JUIZ", "LAÇO", "LADRÃO", "LAMA", "LANTERNA", "LEQUE",
    "LIMÃO", "LINHA", "MACACO", "MADEIRA", "MALA", "MAPA", "MEIA", "MERGULHO",
    "MILHO", "MOINHO", "MOSCA", "NÓ", "ONÇA", "ÓRGÃO", "PALHAÇO", "PARAFUSO",
    "PASTOR", "PÉROLA", "PIMENTA", "PINGUIM", "PIPA", "PLACA", "POÇO", "PORÃO",
    "PRÊMIO", "PULSO", "QUARTO", "RETRATO", "ROLO", "SACO", "SEGREDO",
    "SEMENTE", "SORRISO", "TAMPA", "TELA", "TESOURA", "TIJOLO", "TOALHA",
    "TUBO", "VASSOURA", "VENENO", "VESTIDO", "VIZINHO", "VOZ", "XADREZ",
    "PLUMA", "BANDEIRA", "TOMADA", "GANCHO", "RÉGUA", "MANGA", "BATATA",
    "CHICLETE", "FOGUETE", "DETETIVE", "ALIENÍGENA", "NINJA", "VAMPIRO",
]

BRAZIL_WORDS = [
    # Virada
    "CHAMPANHE", "ROLHA", "BRINDE", "TAÇA", "ROJÃO", "FOGOS", "CONTAGEM",
    "MEIA-NOITE", "RÉVEILLON", "SETE ONDAS", "ROUPA BRANCA", "LENTILHA", "UVA",
    "ROMÃ", "PROMESSA", "RESSACA", "MEGA-SENA", "ABRAÇO",
    "SIMPATIA", "CALENDÁRIO", "JANEIRO", "FÉRIAS", "PRAIA", "COPACABANA",
    "GUARDA-SOL", "CANGA", "CHINELO", "SUNGA", "BIQUÍNI", "PROTETOR", "BOIA",
    "MARESIA", "JANGADA", "SURFISTA", "CADEIRA", "ISOPOR", "MILHO COZIDO",
    "CAIPIRINHA", "ÁGUA DE COCO", "CERVEJA", "PICOLÉ", "MOSQUITO", "PEDÁGIO",
    "RODOVIÁRIA", "FAROFA",
    # Comida
    "CHURRASCO", "PICANHA", "LINGUIÇA", "FEIJOADA", "COXINHA", "PASTEL",
    "BRIGADEIRO", "PAÇOCA", "PUDIM", "PAVÊ", "RABANADA", "PANETONE", "PERU",
    "MAIONESE", "MANDIOCA", "TAPIOCA", "AÇAÍ", "GUARANÁ", "CAFEZINHO",
    "PÃO DE QUEIJO", "ACARAJÉ", "VATAPÁ", "MOQUECA", "CUSCUZ", "RAPADURA",
    "GOIABADA", "JABUTICABA", "CAJU", "CHIMARRÃO", "MARMITA", "PIPOCA",
    "MISTO-QUENTE", "BRIOCHE", "MORTADELA", "ESTROGONOFE", "LASANHA", "CANJICA",
    # Trabalho
    "CLT", "CRACHÁ", "REUNIÃO", "PLANILHA", "HORA EXTRA", "CHEFE", "BOLETO",
    "SALÁRIO", "FERIADO", "HOLERITE", "CARIMBO", "CARTEIRA", "ESTAGIÁRIO",
    "FIRMA", "IMPRESSORA", "ELEVADOR", "AMIGO SECRETO", "DEMISSÃO", "GRAMPO",
    # Futebol
    "GOLEIRO", "PÊNALTI", "ESCANTEIO", "IMPEDIMENTO", "GANDULA", "CHUTEIRA",
    "TORCIDA", "MARACANÃ", "PELADA", "BICICLETA", "CARRINHO", "TÉCNICO",
    "CRAQUE", "LANTERNINHA", "TRAVE", "HEXA", "ÁLBUM",
    "CARTOLA", "DRIBLE", "VUVUZELA", "PELÉ", "MARTA",
    # Novela e TV
    "NOVELA", "VILÃ", "MOCINHA", "GÊMEA", "CASAMENTO", "TESTAMENTO", "MANSÃO",
    "AMNÉSIA", "HERANÇA", "AUDITÓRIO", "CONTROLE", "PLANTÃO", "COMERCIAL",
    "XUXA", "FAUSTÃO", "HEBE", "SÍTIO", "DUBLAGEM", "FOFOCA",
    # Festa, rua e família
    "CARNAVAL", "PANDEIRO", "CONFETE", "SERPENTINA", "BATUCADA", "ABADÁ",
    "TRIO ELÉTRICO", "BLOCO", "FANTASIA", "QUADRILHA", "FOGUEIRA", "BERIMBAU",
    "CAPOEIRA", "FORRÓ", "SANFONA", "PAGODE", "SERTANEJO", "KARAOKÊ",
    "SOBREMESA", "TIO DO PAVÊ", "SOGRA", "CUNHADO", "PRIMO", "VOVÓ", "PORTARIA",
    "SÍNDICO", "CAMELÔ", "FEIRA", "PADARIA", "BOTECO", "SINUCA", "TRUCO",
    "BARALHO", "MOTOBOY", "LOTÉRICA", "FUSCA", "KOMBI", "CATRACA", "PONTO",
    # Bichos e lugares
    "CAPIVARA", "TUCANO", "ARARA", "JACARÉ", "TAMANDUÁ", "MICO", "PIRANHA",
    "PREGUIÇA", "AMAZÔNIA", "PANTANAL", "SERTÃO", "BRASÍLIA", "SACI", "CURUPIRA",
    "IARA", "BOITATÁ", "COQUEIRO", "ORELHÃO", "HAVAIANAS",
    "TRÂNSITO", "SIMONE", "PLACAR", "GARI", "CARRO DE SOM", "VIOLA", "REDE GLOBO",
    "CRISTO", "BANANA", "ABACAXI", "CAIÇARA", "COBRADOR",
]

MEME_WORDS = [
    # Coisas de internet
    "MEME", "FIGURINHA", "TEXTÃO", "STORIES", "SELFIE", "HASHTAG", "INFLUENCER",
    "SEGUIDOR", "CURTIDA", "BLOQUEIO", "SPOILER", "HATER", "TROLL", "VIRAL",
    "PODCAST", "LIVE", "UNBOXING", "TUTORIAL", "RECEBIDOS", "PUBLI", "CANCELADO",
    "TRETA", "EXPOSED", "PRINT", "LINK", "SENHA", "WI-FI", "EMOJI",
    "BOOMERANG", "FILTRO", "ALGORITMO", "GOLPE DO PIX",
    "CAPTCHA", "CARREGADOR", "MODO AVIÃO", "ÁUDIO LONGO", "ADMIN",
    "VISTO AZUL", "ONLINE", "OFFLINE", "NOTIFICAÇÃO", "BATERIA FRACA", "BUG",
    "GAMBIARRA", "CORRENTE", "BOM DIA", "FAKE NEWS", "LEITOR", "DANCINHA",
    "TRETEIRO", "DEEPFAKE", "DOWNLOAD",
    # Apps e lugares
    "ZAP", "TIKTOK", "INSTA", "ORKUT", "MSN", "YOUTUBE", "TWITTER", "FACEBOOK",
    "TINDER", "IFOOD", "UBER", "NETFLIX", "SPOTIFY", "DISCORD", "TWITCH",
    "SHOPEE", "GOOGLE", "WAZE", "PIX", "LAN HOUSE", "FOTOLOG", "ENQUETE",
    # Games
    "MINECRAFT", "ROBLOX", "FREE FIRE", "FORTNITE", "TETRIS", "PAC-MAN",
    "MARIO", "LUIGI", "SONIC", "POKÉMON", "ZELDA", "GTA", "FIFA",
    "CANDY CRUSH", "AMONG US", "THE SIMS", "JOYSTICK", "CHECKPOINT",
    "CHEFÃO", "NOOB", "LAG", "RESPAWN", "GAME OVER", "CARTUCHO",
    "FLIPERAMA", "PLAYSTATION", "CREEPER", "IMPOSTOR", "LOOT", "SPEEDRUN",
    "TAMAGOTCHI", "BOMBERMAN", "DONKEY KONG", "GOD OF WAR", "SKATE",
    # Memes famosos
    "CARAMELO", "NAZARÉ", "GRETCHEN", "INÊS BRASIL", "NEYMAR", "CASIMIRO",
    "RONALDINHO", "GALVÃO", "SILVIO SANTOS", "SEU MADRUGA", "CHAPOLIN",
    "KIKO", "JULIUS", "DOLLYNHO", "FOFÃO", "HOMEM-ARANHA", "SHREK", "BOB ESPONJA",
    "PATRICK", "LULA MOLUSCO", "MINION", "BIRL", "MARROMBA",
    "7 A 1", "TAÇA DO MUNDO", "CAVALINHO", "PEDREIRO", "SEXTOU",
    "SEGUNDOU", "BERRO", "CHORO", "DEBOCHE",
    "GATO DE BOTAS", "PINTINHO", "JOELMA", "CALYPSO", "ANITTA",
    "PABLLO", "GIL DO VIGOR", "BIG BROTHER", "PAREDÃO",
    "ANJO DO BBB", "HARRY POTTER", "BATMAN", "CORINGA", "BARBIE", "TITANIC",
    "MATRIX", "THANOS", "DARTH VADER", "BABY YODA", "NARUTO", "GOKU", "SAIYAJIN",
    "DINOSSAURO", "UNICÓRNIO", "ZUMBI", "ET BILU", "GRINGO",
    "CRINGE", "SIGMA", "FARMAR AURA", "LABUBU", "TRALALERO",
    "BEBÊ REBORN", "CRUSH", "CONTATINHO",
    "BOY LIXO", "FICANTE", "CARENTE", "BALADA", "ROLÊ",
    "PIKACHU", "VIRA-LATA", "CHAVES", "DOGE", "CLÁUDIA", "PLOT TWIST", "NPC",
    "HEADSET", "PIXEL", "AVATAR", "HACKER", "MOUSE", "WEBCAM", "LEGO", "KART",
    "COMBO", "PIPOCO", "VAR", "STREAMER", "CHATGPT", "FANFIC", "COSPLAY", "ANIME",
    "K-POP", "DELIVERY", "SOFRÊNCIA", "SOCORRO", "VACILO",
    "GAMBITO",
]

PACKS = {
    "classico": CLASSIC_WORDS,
    "virada": BRAZIL_WORDS,
    "memes": MEME_WORDS,
}
PACK_MIX = "mistura"
PACK_CHOICES = (PACK_MIX, *PACKS)
# Na mistura, os três pacotes sempre aparecem.
MIX_QUOTAS = {"classico": 10, "virada": 8, "memes": 7}

WORDS = [word for pack in PACKS.values() for word in pack]

DEFAULT_OPTIONS = {"pack": PACK_MIX, "seconds": 0, "double_check": True}


def _rng(rng=None):
    return rng or secrets.SystemRandom()


def _now(now_ts=None):
    return time.time() if now_ts is None else now_ts


def other_team(team):
    return TEAM_RED if team == TEAM_BLUE else TEAM_BLUE


# --- Palavras ---------------------------------------------------------------


def normalize(word):
    """Só letras e números, sem acento e em maiúsculas."""
    text = unicodedata.normalize("NFD", str(word or "").upper())
    return "".join(ch for ch in text if ch.isalnum() and ord(ch) < 128)


def _parts(word):
    """A palavra inteira colada e cada pedaço com 3+ letras (PÃO DE QUEIJO → PAO, QUEIJO)."""
    pieces = {normalize(piece) for piece in re.split(r"[\s-]+", str(word))}
    return {normalize(word)} | {piece for piece in pieces if len(piece) >= 3}


def _contains(one, other):
    return any(a in b or b in a for a in _parts(one) for b in _parts(other))


def too_similar(one, other):
    """Palavras que confundiriam a mesa no mesmo quadro (GATO/PATO, CHEFE/CHEFÃO)."""
    if _contains(one, other):
        return True
    a, b = normalize(one), normalize(other)
    if len(a) == len(b) and sum(x != y for x, y in zip(a, b)) <= 1:
        return True
    stem = max(4, min(len(a), len(b)) - 1)
    return a[:stem] == b[:stem]


def pick_words(pack, used, rng):
    """25 palavras sem repetir, sem quase iguais e evitando as das últimas partidas."""
    used = set(used or [])
    if pack in PACKS:
        quotas = [(PACKS[pack], GRID)]
    else:
        quotas = [(PACKS[name], amount) for name, amount in MIX_QUOTAS.items()]

    chosen = []

    def take(pool, amount):
        for word in rng.sample(pool, len(pool)):
            if amount <= 0:
                return
            if word not in chosen and not any(too_similar(word, other) for other in chosen):
                chosen.append(word)
                amount -= 1

    for pool, amount in quotas:
        take([word for word in pool if word not in used], amount)
    # Sobrou vaga (pacote quase todo usado): completa com o que houver.
    if len(chosen) < GRID:
        take([word for pool, _ in quotas for word in pool], GRID - len(chosen))
    rng.shuffle(chosen)
    return chosen


# --- Times e mestres --------------------------------------------------------


def _teams(state, players=None):
    """{time: [ids]}. Partida antiga não tem a lista: sai do estado dos jogadores."""
    teams = state.get("teams")
    if isinstance(teams, dict):
        return {team: list(teams.get(team) or []) for team in TEAMS}
    found = {team: [] for team in TEAMS}
    for player in players or []:
        team = (player.state or {}).get("team")
        if team in found:
            found[team].append(player.id)
    return found


def _masters(state):
    masters = state.get("spymasters") or {}
    return {team: masters.get(team) for team in TEAMS}


def _team_of(state, player):
    if isinstance(state.get("teams"), dict):
        for team, members in _teams(state).items():
            if player.id in members:
                return team
        return None
    return (player.state or {}).get("team")


def _is_master(state, player):
    return player.id in _masters(state).values()


def _is_online(player):
    seen = getattr(player, "last_seen_at", None)
    return seen is None or deposito.is_online(seen, timezone.now())


def is_boss(player, players):
    """O host manda; se o celular dele sumiu, qualquer um destrava a mesa."""
    if player.is_host:
        return True
    return not any(other.is_host and _is_online(other) for other in players)


def _name(players, player_id):
    found = next((p for p in players if p.id == player_id), None)
    return (getattr(found, "name", "") or "Alguém") if found else "Alguém"


def _draw_master(state, team, players, rng, avoid=()):
    """Mestre sorteado: quem está online e quem foi mestre há mais tempo (ou nunca)."""
    by_id = {player.id: player for player in players}
    members = [pid for pid in _teams(state)[team] if pid in by_id]
    members = [pid for pid in members if pid not in avoid] or members
    members = [pid for pid in members if _is_online(by_id[pid])] or members
    if not members:
        return None
    past = state.get("past_masters") or []

    def last_time(pid):
        return len(past) - 1 - past[::-1].index(pid) if pid in past else -1

    oldest = min(last_time(pid) for pid in members)
    return rng.choice([pid for pid in members if last_time(pid) == oldest])


def _sync_teams(state, players, rng):
    """Antes de começar: tira quem saiu, encaixa quem chegou e garante um mestre por time."""
    present = {player.id for player in players}
    teams = {team: [pid for pid in members if pid in present] for team, members in _teams(state).items()}
    placed = set(teams[TEAM_BLUE]) | set(teams[TEAM_RED])
    for player in players:
        if player.id not in placed:
            smaller = min(TEAMS, key=lambda team: len(teams[team]))
            teams[smaller].append(player.id)
    state["teams"] = teams

    masters = _masters(state)
    volunteers = dict(state.get("volunteers") or {})
    for team in TEAMS:
        if masters[team] not in teams[team]:
            masters[team] = _draw_master(state, team, players, rng)
            volunteers[team] = False
    state["spymasters"] = masters
    state["volunteers"] = volunteers


def _write_player_states(state, players):
    """
    Copia time e papel para o estado de cada um. O gabarito só vai para os dois
    mestres e some de quem deixou de ser.
    """
    playing = state.get("phase") in {"clue", "guess", "ended"}
    for player in players:
        mine = dict(player.state or {})
        master = _is_master(state, player)
        mine["team"] = _team_of(state, player)
        mine["is_spymaster"] = master
        mine["key"] = list(state.get("key") or []) if master and playing else None
        mine.pop("words", None)
        if mine != (player.state or {}):
            player.state = mine
            player.save(update_fields=["state"])


def shuffle_teams(state, players, rng=None):
    rng = _rng(rng)
    if state.get("phase") != "setup":
        return "A partida já começou."
    # Quem está com o celular dormindo é repartido por último, meio a meio.
    awake = [player for player in players if _is_online(player)]
    asleep = [player for player in players if not _is_online(player)]
    rng.shuffle(awake)
    rng.shuffle(asleep)
    first = rng.choice(TEAMS)
    teams = {team: [] for team in TEAMS}
    for index, player in enumerate(awake + asleep):
        teams[first if index % 2 == 0 else other_team(first)].append(player.id)
    state["teams"] = teams
    state["spymasters"] = {}
    state["volunteers"] = {}
    _sync_teams(state, players, rng)
    _write_player_states(state, players)
    return None


def initialize(players, rng=None):
    """
    Abre a mesa: times e mestres já sorteados, esperando o "Começar". Precisa
    de pelo menos 4 pessoas: dois times de dois.
    """
    if len(players) < MIN_PLAYERS:
        return None
    state = {
        "game": PALAVRA_CHAVE_SLUG,
        "phase": "setup",
        "options": dict(DEFAULT_OPTIONS),
        "match": 0,
        "wins": {team: 0 for team in TEAMS},
        "past_masters": [],
        "used": [],
        "seq": 0,
        "log": [],
    }
    shuffle_teams(state, players, rng)
    return state


def choose_team(state, player, team, players, rng=None):
    """Trocar de time vale até começar; depois, só para quem chegou atrasado."""
    if team not in TEAMS:
        return "Escolha um dos dois times."
    phase = state.get("phase")
    current = _team_of(state, player)
    if phase == "setup":
        if current == team:
            return None
        teams = _teams(state, players)
        for members in teams.values():
            if player.id in members:
                members.remove(player.id)
        teams[team].append(player.id)
        state["teams"] = teams
        _sync_teams(state, players, _rng(rng))
    elif phase in {"clue", "guess"}:
        if current:
            return "Agora não dá: a partida já começou."
        teams = _teams(state, players)
        teams[team].append(player.id)
        state["teams"] = teams
    else:
        return "Espere a próxima partida."
    _write_player_states(state, players)
    return None


def volunteer(state, player, wants, players, rng=None):
    """"Quero ser mestre": passa na frente do sorteado, mas não de outro voluntário."""
    if state.get("phase") != "setup":
        return "A partida já começou."
    team = _team_of(state, player)
    if team is None:
        return "Escolha um time primeiro."
    masters = _masters(state)
    volunteers = dict(state.get("volunteers") or {})
    if wants:
        if masters[team] != player.id and volunteers.get(team):
            return f"{_name(players, masters[team])} já se ofereceu para mestre."
        masters[team] = player.id
        volunteers[team] = True
    elif masters[team] == player.id:
        masters[team] = _draw_master(state, team, players, _rng(rng), avoid=(player.id,))
        volunteers[team] = False
    state["spymasters"] = masters
    state["volunteers"] = volunteers
    _write_player_states(state, players)
    return None


def set_options(state, pack=None, seconds=None, double_check=None):
    if state.get("phase") != "setup":
        return "As opções mudam antes de começar."
    options = {**DEFAULT_OPTIONS, **(state.get("options") or {})}
    if pack is not None:
        if pack not in PACK_CHOICES:
            return "Esse pacote de palavras não existe."
        options["pack"] = pack
    if seconds is not None:
        if seconds not in TIMER_CHOICES:
            return "Escolha sem tempo, 60, 90 ou 120 segundos."
        options["seconds"] = seconds
    if double_check is not None:
        options["double_check"] = bool(double_check)
    state["options"] = options
    return None


def begin(state, players, now_ts=None, rng=None):
    """Sorteia as palavras e o gabarito e entrega uma cópia a cada mestre."""
    rng = _rng(rng)
    if state.get("phase") != "setup":
        return "A partida já começou."
    if len(players) < MIN_PLAYERS:
        return "Precisa de pelo menos 4 pessoas."
    _sync_teams(state, players, rng)
    for team in TEAMS:
        if len(state["teams"][team]) < MIN_TEAM:
            return f"O time {TEAM_LABELS[team]} precisa de pelo menos {MIN_TEAM} pessoas."

    options = {**DEFAULT_OPTIONS, **(state.get("options") or {})}
    words = pick_words(options["pack"], state.get("used"), rng)
    first = rng.choice(TEAMS)
    key = (
        [first] * FIRST_TEAM_WORDS
        + [other_team(first)] * SECOND_TEAM_WORDS
        + [ASSASSIN] * ASSASSIN_WORDS
    )
    key += [NEUTRAL] * (GRID - len(key))
    rng.shuffle(key)

    masters = [state["spymasters"][team] for team in TEAMS]
    state.update(
        {
            "phase": "clue",
            "options": options,
            "match": int(state.get("match") or 0) + 1,
            "words": words,
            "key": key,
            "revealed": [False] * GRID,
            "turn_team": first,
            "first_team": first,
            "clue": None,
            "guesses_left": 0,
            "winner": None,
            "loss_reason": None,
            "reveal_ts": None,
            "pointers": {},
            "ask": None,
            "saw_key": list(masters),
            "past_masters": ((state.get("past_masters") or []) + masters)[-60:],
            "used": ((state.get("used") or []) + words)[-USED_LIMIT:],
            "undo": [],
            "log": [],
        }
    )
    _arm(state, _now(now_ts))
    _write_player_states(state, players)
    return None


def rematch(state, players, rng=None):
    """Nova partida com os mesmos times e outros mestres, de volta à arrumação."""
    if state.get("phase") != "ended":
        return "A partida ainda não acabou."
    rng = _rng(rng)
    if not isinstance(state.get("teams"), dict):
        state["teams"] = _teams(state, players)
    if not state.get("past_masters"):
        state["past_masters"] = [pid for pid in _masters(state).values() if pid]
    for field in ("words", "key", "revealed", "clue", "winner", "loss_reason", "reveal_ts", "deadline_ts"):
        state.pop(field, None)
    state.update(
        {
            "phase": "setup",
            "spymasters": {},
            "volunteers": {},
            "guesses_left": 0,
            "pointers": {},
            "ask": None,
            "undo": [],
            "log": [],
        }
    )
    _sync_teams(state, players, rng)
    _write_player_states(state, players)
    return None


# --- Andamento --------------------------------------------------------------


def remaining(state, team):
    revealed = state.get("revealed") or []
    return sum(
        1
        for index, owner in enumerate(state.get("key") or [])
        if owner == team and not (index < len(revealed) and revealed[index])
    )


def _arm(state, now):
    seconds = (state.get("options") or {}).get("seconds") or 0
    state["deadline_ts"] = now + seconds if seconds else None


def _log(state, entry):
    # O número nunca volta atrás: é por ele que a TV sabe que algo aconteceu.
    state["seq"] = int(state.get("seq") or 0) + 1
    log = state.get("log") or []
    log.append({"id": state["seq"], **entry})
    state["log"] = log[-LOG_LIMIT:]


def _remember(state, kind, **details):
    """Fotografa a mesa antes da jogada, para o host poder corrigir."""
    shot = {
        "kind": kind,
        "phase": state.get("phase"),
        "turn_team": state.get("turn_team"),
        "clue": state.get("clue"),
        "guesses_left": state.get("guesses_left", 0),
        "log_id": int(state.get("seq") or 0),
        "wins": dict(state.get("wins") or {}),
        **details,
    }
    state["undo"] = ((state.get("undo") or []) + [shot])[-UNDO_LIMIT:]


def _clear_table(state):
    state["pointers"] = {}
    state["ask"] = None


def _end(state, winner, reason, now):
    state["phase"] = "ended"
    state["winner"] = winner
    state["loss_reason"] = reason
    state["clue"] = None
    state["guesses_left"] = 0
    state["deadline_ts"] = None
    state["reveal_ts"] = now + REVEAL_SECONDS
    wins = {team: int((state.get("wins") or {}).get(team) or 0) for team in TEAMS}
    wins[winner] += 1
    state["wins"] = wins


def _switch_turn(state, now):
    state["turn_team"] = other_team(state.get("turn_team"))
    state["phase"] = "clue"
    state["clue"] = None
    state["guesses_left"] = 0
    _clear_table(state)
    _arm(state, now)


def clue_problem(state, word):
    """Por que esta dica não vale, ou None. A tela do mestre faz a mesma conta."""
    clue = unicodedata.normalize("NFC", word or "").strip()
    if not clue:
        return "Escreva uma dica."
    if re.search(r"\s", clue):
        return "A dica é uma palavra só, sem espaço."
    if not re.fullmatch(r"[^\W_]+(?:['’-][^\W_]+)*", clue):
        return "Use só letras na dica."
    plain = normalize(clue)
    if len(plain) < 2 or not any(ch.isalpha() for ch in plain):
        return "Escreva uma palavra de verdade."
    words = state.get("words") or []
    if plain in [normalize(item) for item in words]:
        return f"{clue.upper()} está no quadro. Escolha outra."
    revealed = state.get("revealed") or []
    for index, item in enumerate(words):
        if index < len(revealed) and revealed[index]:
            continue
        if _contains(clue, item):
            return f"{clue.upper()} é parecida demais com {item}, que está no quadro."
    return None


def give_clue(state, player, word, count, now_ts=None):
    if state.get("phase") != "clue":
        return "O time já está adivinhando." if state.get("phase") == "guess" else "A partida não está rolando."
    if not _is_master(state, player):
        return "Só o mestre dá a dica."
    if _team_of(state, player) != state.get("turn_team"):
        return "Não é a vez do seu time."
    problem = clue_problem(state, word)
    if problem:
        return problem
    if not 0 <= count <= MAX_COUNT:
        return "O número vai de 0 a 9."

    now = _now(now_ts)
    clue = unicodedata.normalize("NFC", word).strip()[:24].upper()
    team = state["turn_team"]
    _remember(state, "clue", word=clue, team=team)
    state["clue"] = {"word": clue, "count": count, "team": team, "player_id": player.id}
    # O palpite extra é o que permite recuperar uma dica antiga.
    state["guesses_left"] = count + 1 if count > 0 else GRID
    state["phase"] = "guess"
    _clear_table(state)
    _arm(state, now)
    _log(state, {"type": "clue", "team": team, "player_id": player.id, "word": clue, "count": count})
    return None


def _agents(state, team, players=None):
    """Quem do time ainda pode adivinhar: fora o mestre e quem já viu o gabarito."""
    blocked = set(state.get("saw_key") or []) | {pid for pid in _masters(state).values() if pid}
    return [pid for pid in _teams(state, players)[team] if pid not in blocked]


def _agent_problem(state, player):
    if state.get("phase") != "guess":
        return "Espere a dica do mestre." if state.get("phase") == "clue" else "A partida não está rolando."
    if _is_master(state, player):
        return "O mestre não adivinha."
    if _team_of(state, player) != state.get("turn_team"):
        return "Não é a vez do seu time."
    if player.id in (state.get("saw_key") or []):
        return "Você já viu o gabarito: agora é só torcer."
    return None


def _card_problem(state, index):
    if index is None or not 0 <= index < len(state.get("words") or []):
        return "Palavra inválida."
    if state["revealed"][index]:
        return "Essa palavra já foi virada."
    return None


def point(state, player, index):
    """Aponta uma palavra (ou tira o dedo, com None). Não vira nada."""
    problem = _agent_problem(state, player)
    if problem:
        return problem
    pointers = dict(state.get("pointers") or {})
    ask = state.get("ask")
    if index is None:
        pointers.pop(str(player.id), None)
    else:
        problem = _card_problem(state, index)
        if problem:
            return problem
        pointers[str(player.id)] = index
    # Mudou de ideia: o pedido de confirmação dele cai junto.
    if ask and ask.get("player_id") == player.id and ask.get("index") != index:
        state["ask"] = None
    state["pointers"] = pointers
    return None


def guess_word(state, player, index, now_ts=None, players=None):
    """
    "É essa!": só vira a carta que a pessoa já estava apontando. Com 3+
    agentes, espera uma segunda pessoa concordar (ou alguns segundos).
    """
    problem = _agent_problem(state, player) or _card_problem(state, index)
    if problem:
        return problem
    now = _now(now_ts)
    pointers = dict(state.get("pointers") or {})
    ask = state.get("ask")
    seconding = bool(ask) and ask.get("index") == index and ask.get("player_id") != player.id
    if pointers.get(str(player.id)) != index and not seconding:
        # Também segura dois "É essa!" ao mesmo tempo: a primeira carta que
        # vira limpa todos os dedos da mesa.
        return "Aponte a palavra primeiro e depois confirme."
    if seconding:
        _flip(state, index, ask["player_id"], now)
        return None

    double_check = (state.get("options") or {}).get("double_check", True)
    alone = not any(at == index for pid, at in pointers.items() if pid != str(player.id))
    if double_check and alone and len(_agents(state, state["turn_team"], players)) >= DOUBLE_CHECK_FROM:
        mine = ask and ask.get("player_id") == player.id and ask.get("index") == index
        if not mine:
            state["ask"] = {"player_id": player.id, "index": index, "ready_ts": now + CONFIRM_SECONDS}
            return None
        if now < ask["ready_ts"]:
            return None
    _flip(state, index, player.id, now)
    return None


def _flip(state, index, player_id, now):
    team = state["turn_team"]
    rival = other_team(team)
    owner = state["key"][index]
    _remember(state, "guess", word=state["words"][index], team=team, index=index)
    state["revealed"][index] = True
    # Todos os dedos saem da mesa: a próxima carta pede uma escolha nova.
    _clear_table(state)
    _log(
        state,
        {
            "type": "guess",
            "team": team,
            "player_id": player_id,
            "index": index,
            "word": state["words"][index],
            "owner": owner,
        },
    )

    if owner == ASSASSIN:
        _end(state, rival, "assassino", now)
    elif remaining(state, team) == 0:
        _end(state, team, "palavras", now)
    elif remaining(state, rival) == 0:
        _end(state, rival, "palavras", now)
    elif owner != team:
        # Errou: o turno passa na hora, mesmo que ainda houvesse palpites.
        _switch_turn(state, now)
    else:
        state["guesses_left"] = int(state.get("guesses_left") or 1) - 1
        if state["guesses_left"] <= 0:
            _switch_turn(state, now)


def end_turn(state, player, now_ts=None):
    """Parar por conta própria é jogada: evita entregar palavra ao adversário."""
    problem = _agent_problem(state, player)
    if problem:
        return problem
    team = state["turn_team"]
    _remember(state, "pass", team=team)
    _log(state, {"type": "pass", "team": team, "player_id": player.id})
    _switch_turn(state, _now(now_ts))
    return None


def tick(state, now_ts=None):
    """
    Relógio da mesa: vira a carta confirmada que ninguém contestou e passa a
    vez de quem estourou o tempo. Devolve True se mudou alguma coisa.
    """
    now = _now(now_ts)
    if state.get("phase") not in {"clue", "guess"}:
        return False
    changed = False
    deadline = state.get("deadline_ts")
    ask = state.get("ask")
    if ask and state["phase"] == "guess" and now >= ask["ready_ts"]:
        if not deadline or ask["ready_ts"] <= deadline + GRACE_SECONDS:
            _flip(state, ask["index"], ask["player_id"], now)
            changed = True
            deadline = state.get("deadline_ts")
    if deadline and state["phase"] in {"clue", "guess"} and now > deadline + GRACE_SECONDS:
        team = state["turn_team"]
        _remember(state, "timeout", team=team)
        _log(state, {"type": "timeout", "team": team, "phase": state["phase"]})
        _switch_turn(state, now)
        changed = True
    return changed


# --- Poderes do host --------------------------------------------------------


def skip_turn(state, now_ts=None):
    if state.get("phase") not in {"clue", "guess"}:
        return "A partida não está rolando."
    team = state["turn_team"]
    _remember(state, "skip", team=team)
    _log(state, {"type": "skip", "team": team})
    _switch_turn(state, _now(now_ts))
    return None


def undo(state, now_ts=None):
    """Volta a última jogada. Depois que o gabarito aparece, não tem volta."""
    now = _now(now_ts)
    shots = list(state.get("undo") or [])
    if not shots or state.get("phase") not in {"clue", "guess", "ended"}:
        return "Não há jogada para corrigir."
    if state["phase"] == "ended" and now >= (state.get("reveal_ts") or 0):
        return "O gabarito já apareceu. Comecem outra partida."
    shot = shots.pop()
    if shot["kind"] == "guess":
        state["revealed"][shot["index"]] = False
    state["undo"] = shots
    state["phase"] = shot["phase"]
    state["turn_team"] = shot["turn_team"]
    state["clue"] = shot["clue"]
    state["guesses_left"] = shot["guesses_left"]
    state["wins"] = shot["wins"]
    state["winner"] = None
    state["loss_reason"] = None
    state["reveal_ts"] = None
    state["log"] = [entry for entry in state.get("log") or [] if entry.get("id", 0) <= shot["log_id"]]
    _clear_table(state)
    _arm(state, now)
    _log(state, {"type": "undo", "kind": shot["kind"], "team": shot["turn_team"], "word": shot.get("word")})
    return None


def change_master(state, player_id, players):
    """Mestre sumiu: outra pessoa do mesmo time assume, com o gabarito na mão."""
    phase = state.get("phase")
    target = next((p for p in players if p.id == player_id), None)
    team = _team_of(state, target) if target else None
    if team is None:
        return "Escolha alguém que esteja em um time."
    masters = _masters(state)
    if masters[team] == target.id:
        return None
    if phase in {"clue", "guess"}:
        agents = _agents(state, team, players)
        if target.id in agents and len(agents) < 2:
            return "O time ficaria sem ninguém para adivinhar. Pule a vez."
        saw = list(state.get("saw_key") or [pid for pid in masters.values() if pid])
        if target.id not in saw:
            saw.append(target.id)
        state["saw_key"] = saw
        state["past_masters"] = ((state.get("past_masters") or []) + [target.id])[-60:]
        pointers = dict(state.get("pointers") or {})
        pointers.pop(str(target.id), None)
        state["pointers"] = pointers
        if (state.get("ask") or {}).get("player_id") == target.id:
            state["ask"] = None
        _log(state, {"type": "master", "team": team, "player_id": target.id})
    elif phase != "setup":
        return "A partida já acabou."
    masters[team] = target.id
    state["spymasters"] = masters
    state["volunteers"] = {**(state.get("volunteers") or {}), team: True}
    _write_player_states(state, players)
    return None


# --- O que a mesa vê --------------------------------------------------------


def public_board(state):
    """Grade como a mesa vê: a cor só aparece depois que a palavra é virada."""
    words = state.get("words") or []
    key = state.get("key") or []
    revealed = state.get("revealed") or []
    board = []
    for index, word in enumerate(words):
        is_up = bool(index < len(revealed) and revealed[index])
        board.append(
            {
                "word": word,
                "revealed": is_up,
                "owner": key[index] if is_up and index < len(key) else None,
            }
        )
    return board


def redact_state(state, now_ts=None):
    """
    O gabarito nunca vai para a sala durante a partida — os mestres recebem uma
    cópia no próprio estado de jogador. Quando acaba, a mesa inteira vê, depois
    dos segundos em que o host ainda pode corrigir.

    Aguenta qualquer estado: sala no lobby ({}), partida do formato antigo.
    """
    now = _now(now_ts)
    safe = dict(state or {})
    for secret in ("key", "words", "undo", "used"):
        safe.pop(secret, None)
    safe["board"] = public_board(state or {})
    safe["remaining"] = {team: remaining(state or {}, team) for team in TEAMS}
    # O relógio do servidor vai junto: celular com a hora torta conta certo.
    safe["now_ts"] = now
    shots = (state or {}).get("undo") or []
    ended = safe.get("phase") == "ended"
    revealed_to_all = ended and now >= (safe.get("reveal_ts") or 0)
    if shots and not revealed_to_all:
        safe["undo"] = {field: shots[-1].get(field) for field in ("kind", "word", "team")}
    if revealed_to_all:
        safe["key"] = list(state.get("key") or [])
    return safe
