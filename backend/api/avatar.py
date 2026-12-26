"""
O avatar que cada pessoa monta em "Meu perfil" (Profile.avatar).

É um dict pequeno, uma peça por chave, só com ids desta lista fechada:

    {"skin": "s5", "hair": "afro", "hue": "ink", "face": "joy",
     "top": "polo", "dye": "red", "beard": "full", "acc": "cap"}

beard e acc são opcionais (sem a chave = sem barba, sem acessório). {} é
"quero o mascote". Avatar exclusivo é {"special": "<id>"} e só entra se a
conta tiver a permissão (Profile.avatar_grants, ver `conceder_avatar`).

Os ids são curtos de propósito: o avatar vai no sync de cada jogador. A mesma
lista vive em frontend/src/natal/avatars/look.ts — um teste de lá compara as duas.
"""

PIECES = {
    "skin": ("s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"),
    "hair": (
        "bald", "buzz", "short", "fringe", "quiff", "curly", "afro", "fade",
        "puffs", "dreads", "braids", "bun", "long", "wavy", "mohawk",
    ),
    "hue": ("ink", "coffee", "brown", "honey", "blond", "red", "grey", "pink", "blue", "violet"),
    "face": ("joy", "calm", "wink", "lol", "smug", "wow"),
    "top": (
        "tee", "tank", "polo", "aloha", "linen", "stripe", "hoodie", "sequin", "button", "blazer",
    ),
    "dye": ("white", "black", "red", "orange", "yellow", "green", "teal", "blue", "violet", "pink"),
    "beard": ("stub", "stache", "full"),
    "acc": (
        "glasses", "shades", "y2027", "cap", "straw", "phones", "bandana",
        "crown", "hoops", "lei", "flute", "hijab", "flower", "tiara",
    ),
}
OPTIONAL_PIECES = frozenset({"beard", "acc"})
SPECIALS = ("zenite",)

INVALID = "Avatar inválido."
NOT_GRANTED = "Este avatar é exclusivo e não está liberado para a sua conta."


def clean_avatar(value, grants=()):
    """Devolve o avatar pronto para guardar, ou levanta ValueError com o motivo."""
    if not isinstance(value, dict) or len(value) > len(PIECES):
        raise ValueError(INVALID)
    if not value:
        return {}
    if "special" in value:
        special = value["special"]
        if len(value) != 1 or not isinstance(special, str) or special not in SPECIALS:
            raise ValueError(INVALID)
        if not isinstance(grants, (list, tuple)) or special not in grants:
            raise ValueError(NOT_GRANTED)
        return {"special": special}
    for key, piece in value.items():
        if key not in PIECES or not isinstance(piece, str) or piece not in PIECES[key]:
            raise ValueError(INVALID)
    if any(key not in value for key in PIECES if key not in OPTIONAL_PIECES):
        raise ValueError(INVALID)
    return {key: value[key] for key in PIECES if key in value}
