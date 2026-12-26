"""
Correio: leva e traz recados entre uma TV e os celulares, para jogos que moram
fora daqui (hoje o OBITUÁRIO, em dn.sabadogames.app).

O servidor não conhece regra nenhuma: a TV é o juiz e roda o jogo no navegador.
Aqui só existe uma caixa de recados por sala. Uma chamada faz tudo — entrega o
que o aparelho mandou e devolve o que chegou para ele — porque a conta é
gratuita, com um worker só.

- Cada celular tem um endereço sorteado por ele mesmo, que só ele e a TV
  conhecem: ninguém lê a caixa de outro jogador.
- `vaga`: recado que substitui o anterior ainda não lido (o estado da mesa só
  interessa na versão mais nova).
- `visto`: até onde o aparelho já leu; o que ficou para trás é apagado.
- `posto`: sobe quando a TV reabre a sala. A tela antiga perde a vez e os
  celulares sabem que precisam se apresentar de novo.

O corpo chega como text/plain de propósito: assim o navegador não manda um
OPTIONS antes de cada chamada, o que dobraria os pedidos.
"""

import hashlib
import json
import re
from datetime import timedelta

from django.db import transaction
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from .models import CorreioAparelho, CorreioRecado, CorreioSala

CODIGO = re.compile(r"^[A-Z]{4}$")
ENDERECO = re.compile(r"^[A-Za-z0-9_-]{16,40}$")
VAGA = re.compile(r"^[a-z]{0,12}$")
PARA_TV = ""

VIVO = timedelta(seconds=20)
GRAVA_PRESENCA = timedelta(seconds=7)
SALA_VELHA = timedelta(hours=12)

MAX_CORPO = 1_500_000
MAX_RECADO_TV = 200_000
MAX_RECADO_CELULAR = 20_000
MAX_POR_CHAMADA = 80
MAX_NA_CAIXA = 120
MAX_APARELHOS = 40
MAX_SALAS = 200


class Recusa(Exception):
    def __init__(self, erro, status=400):
        super().__init__(erro)
        self.erro = erro
        self.status = status


def _hash(chave):
    return hashlib.sha256(chave.encode()).hexdigest()


def _texto(dados, nome, regra=None, maximo=200):
    valor = dados.get(nome, "")
    if not isinstance(valor, str) or len(valor) > maximo or (regra and not regra.match(valor)):
        raise Recusa(f"{nome}_invalido")
    return valor


def _inteiro(dados, nome):
    valor = dados.get(nome, 0)
    if isinstance(valor, bool) or not isinstance(valor, int) or not 0 <= valor < 2**62:
        raise Recusa(f"{nome}_invalido")
    return valor


def _envios(dados):
    envia = dados.get("envia", [])
    if not isinstance(envia, list) or len(envia) > MAX_POR_CHAMADA:
        raise Recusa("envia_invalido")
    return envia


def _recado(corpo, maximo):
    if not isinstance(corpo, str) or not corpo or len(corpo) > maximo:
        raise Recusa("recado_invalido")
    return corpo


def rota(fn):
    @csrf_exempt
    @require_POST
    def view(request):
        try:
            if len(request.body) > MAX_CORPO:
                raise Recusa("grande_demais", 413)
            try:
                dados = json.loads(request.body)
            except ValueError as erro:
                raise Recusa("json_invalido") from erro
            if not isinstance(dados, dict):
                raise Recusa("json_invalido")
            resposta = JsonResponse(fn(dados))
        except Recusa as recusa:
            resposta = JsonResponse({"erro": recusa.erro}, status=recusa.status)
        resposta["Cache-Control"] = "no-store"
        return resposta

    return view


def _pega_a_vez():
    """
    Primeira coisa de uma transação que lê e depois grava. No SQLite, quem começa lendo leva
    "database is locked" na hora se outro pedido gravou no meio; quem começa gravando espera.
    """
    CorreioRecado.objects.filter(pk=0).update(vaga="")


def _faxina(agora):
    CorreioSala.objects.filter(vista_em__lt=agora - SALA_VELHA).delete()


@rota
def abrir(dados):
    """A TV abre a sala (ou a reabre com a mesma chave) e recebe o posto."""
    codigo = _texto(dados, "codigo", CODIGO)
    chave = _texto(dados, "chave", ENDERECO)
    agora = timezone.now()
    with transaction.atomic():
        _pega_a_vez()
        _faxina(agora)
        sala = CorreioSala.objects.filter(codigo=codigo).first()
        if sala is None:
            if CorreioSala.objects.count() >= MAX_SALAS:
                raise Recusa("cheio", 503)
            sala = CorreioSala.objects.create(codigo=codigo, chave=_hash(chave), posto=1, vista_em=agora)
        elif sala.chave != _hash(chave):
            raise Recusa("ocupada", 409)
        else:
            sala.posto += 1
            sala.vista_em = agora
            sala.save(update_fields=["posto", "vista_em"])
            # O que a tela antiga deixou no ar não vale mais.
            sala.recados.all().delete()
    return {"posto": sala.posto}


@rota
def tv(dados):
    codigo = _texto(dados, "codigo", CODIGO)
    chave = _texto(dados, "chave", ENDERECO)
    posto = _inteiro(dados, "posto")
    visto = _inteiro(dados, "visto")
    envia = _envios(dados)
    agora = timezone.now()

    sala = CorreioSala.objects.filter(codigo=codigo).first()
    if sala is None or sala.chave != _hash(chave):
        raise Recusa("sem_sala", 404)
    if sala.posto != posto:
        raise Recusa("outra_tela", 409)

    novos = []
    for item in envia:
        if not isinstance(item, dict):
            raise Recusa("recado_invalido")
        novos.append(
            CorreioRecado(
                sala=sala,
                para=_texto(item, "para", ENDERECO),
                vaga=_texto(item, "vaga", VAGA),
                corpo=_recado(item.get("corpo"), MAX_RECADO_TV),
                criado_em=agora,
            )
        )
    if novos:
        with transaction.atomic():
            _pega_a_vez()
            for novo in novos:
                if novo.vaga:
                    sala.recados.filter(para=novo.para, vaga=novo.vaga).delete()
            CorreioRecado.objects.bulk_create(novos)
    if agora - sala.vista_em > GRAVA_PRESENCA:
        CorreioSala.objects.filter(pk=sala.pk).update(vista_em=agora)

    recados = _ler(sala, PARA_TV, visto)
    vivos = list(
        CorreioAparelho.objects.filter(sala=sala, visto_em__gte=agora - VIVO).values_list("endereco", flat=True)
    )
    return {"recados": [{"id": r.id, "de": r.de, "corpo": r.corpo} for r in recados], "vivos": vivos}


@rota
def celular(dados):
    codigo = _texto(dados, "codigo", CODIGO)
    de = _texto(dados, "de", ENDERECO)
    visto = _inteiro(dados, "visto")
    envia = [_recado(corpo, MAX_RECADO_CELULAR) for corpo in _envios(dados)]
    agora = timezone.now()

    sala = CorreioSala.objects.filter(codigo=codigo).first()
    if sala is None:
        raise Recusa("sem_sala", 404)

    aparelho = CorreioAparelho.objects.filter(sala=sala, endereco=de).first()
    if aparelho is None:
        # Aparelho que sumiu há tempos libera o lugar (cada recarga da página é um endereço novo).
        CorreioAparelho.objects.filter(sala=sala, visto_em__lt=agora - timedelta(minutes=10)).delete()
        if CorreioAparelho.objects.filter(sala=sala).count() >= MAX_APARELHOS:
            raise Recusa("cheio", 503)
        CorreioAparelho.objects.get_or_create(sala=sala, endereco=de, defaults={"visto_em": agora})
    elif agora - aparelho.visto_em > GRAVA_PRESENCA:
        CorreioAparelho.objects.filter(pk=aparelho.pk).update(visto_em=agora)

    if envia:
        if sala.recados.filter(de=de, para=PARA_TV).count() + len(envia) > MAX_NA_CAIXA:
            raise Recusa("caixa_cheia", 429)
        CorreioRecado.objects.bulk_create(
            [CorreioRecado(sala=sala, de=de, para=PARA_TV, corpo=corpo, criado_em=agora) for corpo in envia]
        )

    recados = _ler(sala, de, visto)
    return {
        "posto": sala.posto,
        "tv": agora - sala.vista_em <= VIVO,
        "recados": [
            {"id": r.id, "corpo": r.corpo, "idade": max(0, int((agora - r.criado_em).total_seconds() * 1000))}
            for r in recados
        ],
    }


def _ler(sala, para, visto):
    """Os recados desta caixa, do mais antigo ao mais novo. Um passe só: apaga se sobrou algo já lido."""
    todos = list(sala.recados.filter(para=para).order_by("id")[:MAX_NA_CAIXA * 8])
    if todos and todos[0].id <= visto:
        sala.recados.filter(para=para, id__lte=visto).delete()
    return [r for r in todos if r.id > visto]
