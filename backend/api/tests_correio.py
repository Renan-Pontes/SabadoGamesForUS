import json
from datetime import timedelta

from django.test import TestCase
from django.utils import timezone

from .models import CorreioAparelho, CorreioRecado, CorreioSala

CHAVE = "k" * 24
ANA = "a" * 22
BETO = "b" * 22


class CorreioTests(TestCase):
    def chama(self, rota, **dados):
        r = self.client.post(f"/api/correio/{rota}/", json.dumps(dados), content_type="text/plain")
        return r.status_code, r.json()

    def abre(self, codigo="ABCD", chave=CHAVE):
        return self.chama("abrir", codigo=codigo, chave=chave)

    def tv(self, posto=1, visto=0, envia=(), chave=CHAVE):
        return self.chama("tv", codigo="ABCD", chave=chave, posto=posto, visto=visto, envia=list(envia))

    def cel(self, de=ANA, visto=0, envia=()):
        return self.chama("celular", codigo="ABCD", de=de, visto=visto, envia=list(envia))

    def test_ida_e_volta(self):
        self.assertEqual(self.abre(), (200, {"posto": 1}))
        status, r = self.cel(envia=["oi"])
        self.assertEqual((status, r["posto"], r["tv"], r["recados"]), (200, 1, True, []))
        _, r = self.tv()
        self.assertEqual([(m["de"], m["corpo"]) for m in r["recados"]], [(ANA, "oi")])
        self.assertEqual(r["vivos"], [ANA])
        visto = r["recados"][0]["id"]
        _, r = self.tv(visto=visto, envia=[{"para": ANA, "corpo": "olá"}])
        self.assertEqual(r["recados"], [])
        _, r = self.cel()
        self.assertEqual(r["recados"][0]["corpo"], "olá")
        self.assertGreaterEqual(r["recados"][0]["idade"], 0)

    def test_recado_so_some_depois_de_visto(self):
        self.abre()
        self.cel(envia=["1", "2"])
        _, r = self.tv()
        _, de_novo = self.tv()
        self.assertEqual(r["recados"], de_novo["recados"])
        self.tv(visto=r["recados"][0]["id"])
        self.assertEqual(list(CorreioRecado.objects.values_list("corpo", flat=True)), ["2"])

    def test_ninguem_le_a_caixa_do_outro(self):
        self.abre()
        self.cel(ANA)
        self.cel(BETO)
        self.tv(envia=[{"para": ANA, "corpo": "segredo da Ana"}])
        self.assertEqual(self.cel(BETO)[1]["recados"], [])
        self.assertEqual(len(self.cel(ANA)[1]["recados"]), 1)

    def test_vaga_fica_com_o_mais_novo_sem_tocar_no_resto(self):
        self.abre()
        self.tv(envia=[{"para": ANA, "vaga": "estado", "corpo": "v1"}, {"para": ANA, "corpo": "solto"}, {"para": BETO, "vaga": "estado", "corpo": "b1"}])
        self.tv(envia=[{"para": ANA, "vaga": "estado", "corpo": "v2"}])
        self.assertEqual([m["corpo"] for m in self.cel(ANA)[1]["recados"]], ["solto", "v2"])
        self.assertEqual([m["corpo"] for m in self.cel(BETO)[1]["recados"]], ["b1"])

    def test_vaga_repetida_na_mesma_chamada_mantem_a_ordem(self):
        self.abre()
        self.tv(envia=[{"para": ANA, "vaga": "estado", "corpo": "v1"}, {"para": ANA, "vaga": "estado", "corpo": "v2"}])
        self.assertEqual([m["corpo"] for m in self.cel(ANA)[1]["recados"]][-1], "v2")

    def test_reabrir_troca_o_posto_e_derruba_a_tela_antiga(self):
        self.abre()
        self.tv(envia=[{"para": ANA, "corpo": "velho"}])
        self.assertEqual(self.abre(), (200, {"posto": 2}))
        self.assertEqual(self.tv(posto=1), (409, {"erro": "outra_tela"}))
        _, r = self.cel()
        self.assertEqual((r["posto"], r["recados"]), (2, []))

    def test_chave_errada(self):
        self.abre()
        self.assertEqual(self.abre(chave="x" * 24)[0], 409)
        self.assertEqual(self.tv(chave="x" * 24)[0], 404)
        self.assertNotIn(CHAVE, CorreioSala.objects.get().chave)

    def test_sala_que_nao_existe(self):
        self.assertEqual(self.cel(), (404, {"erro": "sem_sala"}))

    def test_presenca(self):
        self.abre()
        self.cel()
        antes = timezone.now() - timedelta(seconds=40)
        CorreioAparelho.objects.update(visto_em=antes)
        CorreioSala.objects.update(vista_em=antes)
        _, r = self.cel(BETO)
        self.assertFalse(r["tv"])
        self.assertEqual(self.tv()[1]["vivos"], [BETO])
        self.assertTrue(self.cel(ANA)[1]["tv"])
        self.assertEqual(set(self.tv()[1]["vivos"]), {ANA, BETO})

    def test_sala_velha_sai_na_faxina(self):
        self.abre()
        self.cel(envia=["oi"])
        CorreioSala.objects.update(vista_em=timezone.now() - timedelta(hours=13))
        self.abre(codigo="WXYZ")
        self.assertEqual(list(CorreioSala.objects.values_list("codigo", flat=True)), ["WXYZ"])
        self.assertEqual(CorreioRecado.objects.count(), 0)

    def test_entrada_ruim_nunca_da_500(self):
        self.abre()
        ruins = [
            ("abrir", {"codigo": "ab", "chave": CHAVE}),
            ("abrir", {"codigo": "ABCD", "chave": 3}),
            ("tv", {"codigo": "ABCD", "chave": CHAVE, "posto": "1"}),
            ("tv", {"codigo": "ABCD", "chave": CHAVE, "posto": 1, "envia": ["x"]}),
            ("tv", {"codigo": "ABCD", "chave": CHAVE, "posto": 1, "envia": [{"para": ANA, "corpo": {}}]}),
            ("celular", {"codigo": "ABCD", "de": "curto"}),
            ("celular", {"codigo": "ABCD", "de": ANA, "visto": -1}),
            ("celular", {"codigo": "ABCD", "de": ANA, "envia": ["x" * 30_000]}),
            ("celular", {"codigo": "ABCD", "de": ANA, "envia": ["x"] * 200}),
        ]
        for rota, dados in ruins:
            with self.subTest(rota=rota, dados=str(dados)[:60]):
                self.assertEqual(self.chama(rota, **dados)[0], 400)
        r = self.client.post("/api/correio/tv/", "{", content_type="text/plain")
        self.assertEqual(r.status_code, 400)
        self.assertEqual(self.client.get("/api/correio/tv/").status_code, 405)

    def test_caixa_cheia(self):
        self.abre()
        self.cel(envia=["x"] * 80)
        self.assertEqual(self.cel(envia=["x"] * 80)[0], 429)

    def test_poll_parado_e_barato(self):
        self.abre()
        self.cel()
        with self.assertNumQueries(3):
            self.cel()
        with self.assertNumQueries(3):
            self.tv()
