"""
Palavra-Chave: regras, sigilo do gabarito, confirmação, tempo, trocas de time e
de mestre, correções do host e salas do formato antigo.
"""

import json
import random
from collections import Counter
from datetime import timedelta
from unittest import mock

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from . import palavra_chave as pc
from . import tests_novos_jogos as base
from .models import Player, Room

SAFE_CLUE = "QWXKZ"


class PalavraChaveBase(base.GameTestBase):
    slug = "palavra-chave"
    name = "Palavra-Chave"
    min_players = 4
    max_players = 15
    player_count = 4

    def setUp(self):
        super().setUp()
        self.host = self.players[0].id

    def setup_op(self, player_id, **payload):
        return self.post(player_id, "palavra_chave_setup", payload)

    def host_op(self, op, **payload):
        return self.post(self.host, "palavra_chave_host", {"op": op, **payload})

    def begin(self, **options):
        self.start()
        if options:
            self.ok(self.setup_op(self.host, op="options", **options))
        self.ok(self.setup_op(self.host, op="start"))
        return self.refresh()

    def ok(self, response):
        self.assertEqual(response.status_code, 200, response.content)
        return response.json()

    def refused(self, response, text=None):
        self.assertEqual(response.status_code, 400, response.content)
        if text:
            self.assertIn(text, response.json()["detail"])

    def turn(self):
        return self.refresh()["turn_team"]

    def master(self, team=None):
        return self.refresh()["spymasters"][team or self.turn()]

    def agents(self, team=None):
        state = self.refresh()
        team = team or state["turn_team"]
        return [pid for pid in state["teams"][team] if pid != state["spymasters"][team]]

    def clue(self, count=2, word=SAFE_CLUE):
        return self.ok(self.post(self.master(), "palavra_chave_clue", {"word": word, "count": count}))

    def card(self, owner, skip=0):
        state = self.refresh()
        free = [i for i, who in enumerate(state["key"]) if who == owner and not state["revealed"][i]]
        return free[skip]

    def flip(self, owner, agent=None):
        """Aponta e confirma; com 3+ agentes, um colega concorda."""
        agents = self.agents()
        agent = agent or agents[0]
        index = self.card(owner)
        self.ok(self.post(agent, "palavra_chave_point", {"index": index}))
        self.ok(self.post(agent, "palavra_chave_guess", {"index": index}))
        if self.refresh().get("ask"):
            helper = next(pid for pid in agents if pid != agent)
            self.ok(self.post(helper, "palavra_chave_guess", {"index": index}))
        return index

    def later(self, seconds):
        """Anda o relógio do motor sem dormir."""
        real = pc.time.time
        patcher = mock.patch.object(pc.time, "time", lambda: real() + seconds)
        patcher.start()
        self.addCleanup(patcher.stop)

    def tick(self):
        return APIClient().post(f"/api/rooms/{self.room.code}/palavra_chave_tick/", {}, format="json")

    def rival(self, team):
        return pc.other_team(team)


class SetupTests(PalavraChaveBase):
    player_count = 7

    def test_lobby_and_empty_state_do_not_break_the_api(self):
        view = APIClient().get(f"/api/rooms/{self.room.code}/")
        self.assertEqual(view.status_code, 200)
        self.assertFalse(view.json()["state"].get("board"))
        self.refused(self.setup_op(self.host, op="start"), "não está aberta")

    def test_room_created_through_the_api_opens_before_the_start(self):
        """Antes, criar a sala dava 500: o quadro era montado com o estado vazio."""
        owner = self.client_by_id(self.host)
        created = owner.post("/api/rooms/", {"game_slug": self.slug}, format="json")
        self.assertEqual(created.status_code, 201, created.content)
        code = created.json()["code"]
        joined = owner.post(
            f"/api/rooms/{code}/join/",
            {"name": "Dona", "is_host": True, "device_id": "dona"},
            format="json",
        )
        self.assertLess(joined.status_code, 300, joined.content)
        for client in (APIClient(), owner):
            view = client.get(f"/api/rooms/{code}/")
            self.assertEqual(view.status_code, 200, view.content)
            for state in [view.json()["state"], *(p["state"] or {} for p in view.json()["players"])]:
                self.assertNotIn("key", state)
                self.assertNotIn("words", state)

    def test_redaction_drops_secrets_from_any_state(self):
        for state in (None, {}, {"words": ["SOL"], "key": ["assassino"]}, {"phase": "clue", "key": ["azul"], "words": ["SOL"]}):
            with self.subTest(state=state):
                safe = pc.redact_state(state)
                self.assertNotIn("key", safe)
                self.assertNotIn("words", safe)
                self.assertNotIn("assassino", json.dumps(safe))

    def test_draw_is_ready_to_start_and_has_no_words_yet(self):
        self.start()
        state = self.refresh()
        self.assertEqual(state["phase"], "setup")
        self.assertEqual(sorted(len(m) for m in state["teams"].values()), [3, 4])
        for team in pc.TEAMS:
            self.assertIn(state["spymasters"][team], state["teams"][team])
        self.assertNotIn("key", state)
        self.ok(self.setup_op(self.host, op="start"))
        self.assertEqual(self.refresh()["phase"], "clue")

    def test_switching_teams_and_volunteering(self):
        self.start()
        state = self.refresh()
        blue_master = state["spymasters"]["azul"]
        self.ok(self.setup_op(blue_master, op="team", team="vermelho"))
        state = self.refresh()
        self.assertIn(blue_master, state["teams"]["vermelho"])
        self.assertNotEqual(state["spymasters"]["azul"], blue_master, "o time ganha outro mestre")
        self.assertIn(state["spymasters"]["azul"], state["teams"]["azul"])

        self.ok(self.setup_op(blue_master, op="master"))
        self.assertEqual(self.refresh()["spymasters"]["vermelho"], blue_master)
        other = next(p for p in self.refresh()["teams"]["vermelho"] if p != blue_master)
        self.refused(self.setup_op(other, op="master"), "já se ofereceu")
        self.ok(self.setup_op(blue_master, op="master", wants=False))
        self.assertNotEqual(self.refresh()["spymasters"]["vermelho"], blue_master)
        self.ok(self.setup_op(other, op="master"))

        begun = self.ok(self.setup_op(self.host, op="start"))
        self.assertEqual(begun["state"]["spymasters"]["vermelho"], other)
        self.refused(self.setup_op(blue_master, op="team", team="azul"), "já começou")

    def test_only_the_host_shuffles_sets_options_and_starts(self):
        self.start()
        guest = self.players[1].id
        for payload in ({"op": "shuffle"}, {"op": "options", "seconds": 60}, {"op": "start"}):
            self.refused(self.setup_op(guest, **payload), "host")
        # Host com o celular apagado: a mesa não fica presa.
        Player.objects.filter(pk=self.host).update(last_seen_at=timezone.now() - timedelta(minutes=5))
        self.ok(self.setup_op(guest, op="shuffle"))

    def test_options_are_kept_and_checked(self):
        self.start()
        self.ok(self.setup_op(self.host, op="options", pack="memes", seconds=90))
        self.ok(self.setup_op(self.host, op="options", double_check=False))
        self.assertEqual(
            self.refresh()["options"], {"pack": "memes", "seconds": 90, "double_check": False}
        )
        self.refused(self.setup_op(self.host, op="options", seconds=5))
        self.ok(self.setup_op(self.host, op="start"))
        self.assertTrue(set(self.refresh()["words"]) <= set(pc.MEME_WORDS))

    def test_a_team_needs_two_people(self):
        self.start()
        for pid in self.refresh()["teams"]["azul"][1:]:
            self.ok(self.setup_op(pid, op="team", team="vermelho"))
        self.refused(self.setup_op(self.host, op="start"), "Azul")

    def test_offline_people_are_not_drawn_as_masters(self):
        away = [p.id for p in self.players[3:]]
        Player.objects.filter(pk__in=away).update(last_seen_at=timezone.now() - timedelta(minutes=5))
        for _ in range(8):
            self.start()
            self.assertFalse(set(self.refresh()["spymasters"].values()) & set(away))

    def test_late_arrival_joins_a_team_as_agent(self):
        self.begin()
        user = base.make_user(50)
        late = Player.objects.create(room=self.room, user=user, name="Atrasada")
        client = APIClient()
        client.force_authenticate(user)
        url = f"/api/rooms/{self.room.code}/palavra_chave_setup/"
        self.ok(client.post(url, {"op": "team", "team": "azul"}, format="json"))
        self.assertIn(late.id, self.refresh()["teams"]["azul"])
        late.refresh_from_db()
        self.assertIsNone(late.state["key"])
        self.refused(client.post(url, {"op": "team", "team": "vermelho"}, format="json"))


class SecretTests(PalavraChaveBase):
    player_count = 6

    def everything_seen_by(self, client):
        """Todas as respostas que uma tela consegue: GET, sync e lista de jogadores."""
        root = f"/api/rooms/{self.room.code}"
        return [client.get(f"{root}/{path}").json() for path in ("", "sync/", "sync/?mine=1", "players/")]

    def assert_clean(self, payload, own_id=None):
        text = json.dumps(payload)
        self.assertNotIn('"used"', text)
        state = payload.get("state") or (payload.get("room") or {}).get("state") or {}
        self.assertNotIn("key", state)
        self.assertNotIn("words", state)
        for cell in state.get("board", []):
            if not cell["revealed"]:
                self.assertIsNone(cell["owner"])
        for entry in payload.get("players", []):
            if entry["id"] != own_id:
                self.assertIsNone((entry.get("state") or {}).get("key"))

    def test_key_reaches_only_the_masters_in_every_response(self):
        self.begin()
        self.clue()
        masters = set(self.refresh()["spymasters"].values())
        for payload in self.everything_seen_by(APIClient()):
            self.assert_clean(payload)
        for player in self.fresh_players():
            for payload in self.everything_seen_by(self.client_by_id(player.id)):
                self.assert_clean(payload, own_id=player.id if player.id in masters else None)
            mine = self.client_by_id(player.id).get(f"/api/rooms/{self.room.code}/").json()
            me = next(p for p in mine["players"] if p["id"] == player.id)
            if player.id in masters:
                self.assertEqual(me["state"]["key"], self.room.state["key"])
            else:
                self.assertIsNone(me["state"]["key"])
        # As respostas das próprias jogadas também.
        agent = self.agents()[0]
        self.assert_clean(self.ok(self.post(agent, "palavra_chave_point", {"index": 0})))
        self.assert_clean(self.ok(self.host_op("skip")), own_id=self.host if self.host in masters else None)
        self.assert_clean(self.ok(self.tick()))

    def test_lying_in_the_player_state_gives_no_power(self):
        self.begin()
        agent = self.agents()[0]
        self.post(agent, "state", {"state": {"is_spymaster": True, "team": self.turn()}})
        self.refused(self.post(agent, "palavra_chave_clue", {"word": SAFE_CLUE, "count": 1}), "mestre")

    def test_key_is_shown_to_all_only_after_the_end(self):
        self.begin()
        self.clue(1)
        self.flip(pc.ASSASSIN)
        self.assertNotIn("key", self.anon_state(), "o host ainda pode corrigir")
        self.later(pc.REVEAL_SECONDS + 1)
        self.assertEqual(self.anon_state()["key"], self.refresh()["key"])


class RulesTests(PalavraChaveBase):
    def test_key_distribution(self):
        state = self.begin()
        count = Counter(state["key"])
        self.assertEqual(count[state["first_team"]], 9)
        self.assertEqual(count[self.rival(state["first_team"])], 8)
        self.assertEqual(count[pc.ASSASSIN], 1)
        self.assertEqual(count[pc.NEUTRAL], 7)
        self.assertEqual(len(set(state["words"])), 25)

    def test_clue_rules(self):
        self.begin()
        state = self.room.state
        state["words"][:4] = ["CHUVA", "PÃO DE QUEIJO", "ÁGUIA", "GUARDA-SOL"]
        self.room.save()
        master = self.master()
        for word, text in {
            "chuva": "está no quadro",
            "aguia": "está no quadro",
            "guarda-chuva": "parecida demais",
            "queijo": "parecida demais",
            "duas palavras": "uma palavra só",
            "!!!": "só letras",
            "7": "de verdade",
        }.items():
            self.refused(self.post(master, "palavra_chave_clue", {"word": word, "count": 1}), text)
        self.assertIsNone(pc.clue_problem({"words": ["CHUVA"], "revealed": [False]}, "CHUVEIRO"))
        self.assertIsNone(
            pc.clue_problem({"words": ["CHUVA"], "revealed": [True]}, "GUARDA-CHUVA"),
            "palavra já virada não atrapalha",
        )
        self.refused(self.post(master, "palavra_chave_clue", {"word": SAFE_CLUE, "count": 10}))
        self.refused(
            self.post(self.master(self.rival(self.turn())), "palavra_chave_clue", {"word": SAFE_CLUE, "count": 1}),
            "vez",
        )
        self.clue(3)
        self.assertEqual(self.refresh()["guesses_left"], 4)

    def test_turn_flow(self):
        state = self.begin()
        first = state["turn_team"]
        self.clue(1)
        self.flip(first)
        self.assertEqual(self.turn(), first)
        self.assertEqual(self.refresh()["guesses_left"], 1)
        self.flip(first)
        self.assertNotEqual(self.turn(), first, "acabaram os palpites")

        second = self.turn()
        self.clue(3)
        before = pc.remaining(self.refresh(), first)
        self.flip(first)
        self.assertEqual(pc.remaining(self.refresh(), first), before - 1, "palavra do rival ajuda o rival")
        self.assertEqual(self.turn(), first, "e passa a vez")

        self.clue(3)
        index = self.flip(pc.NEUTRAL)
        self.assertEqual(self.turn(), second)
        self.assertEqual(self.api_state()["board"][index]["owner"], pc.NEUTRAL)

        self.clue(2)
        self.ok(self.post(self.agents()[0], "palavra_chave_pass"))
        self.assertEqual(self.turn(), first)

    def test_dead_word_loses_at_once(self):
        first = self.begin()["turn_team"]
        self.clue(1)
        self.flip(pc.ASSASSIN)
        state = self.refresh()
        self.assertEqual((state["phase"], state["loss_reason"]), ("ended", "assassino"))
        self.assertEqual(state["winner"], self.rival(first))
        self.assertEqual(self.room.status, Room.STATUS_ENDED)
        self.assertEqual(state["wins"], {first: 0, self.rival(first): 1})

    def test_finding_every_word_wins_even_through_the_rival(self):
        first = self.begin()["turn_team"]
        rival = self.rival(first)
        for _ in range(7):
            self.clue(1)
            self.flip(rival)
            self.clue(1)
            self.ok(self.post(self.agents()[0], "palavra_chave_pass"))
        self.clue(1)
        self.flip(rival)
        state = self.refresh()
        self.assertEqual((state["winner"], state["loss_reason"]), (rival, "palavras"))

    def test_master_does_not_guess_or_point(self):
        self.begin()
        self.clue()
        for action in ("palavra_chave_point", "palavra_chave_guess"):
            self.refused(self.post(self.master(), action, {"index": 0}), "mestre")
        self.refused(self.post(self.master(), "palavra_chave_pass"), "mestre")


class ConfirmationTests(PalavraChaveBase):
    player_count = 8

    def test_pointing_never_flips_and_everybody_sees_it(self):
        self.begin()
        self.clue()
        agent = self.agents()[0]
        for index in (3, 4, 4):
            self.ok(self.post(agent, "palavra_chave_point", {"index": index}))
        self.assertFalse(any(self.refresh()["revealed"]))
        self.assertEqual(self.anon_state()["pointers"], {str(agent): 4})
        self.ok(self.post(agent, "palavra_chave_point", {"index": None}))
        self.assertEqual(self.anon_state()["pointers"], {})
        rival = self.agents(self.rival(self.turn()))[0]
        self.refused(self.post(rival, "palavra_chave_point", {"index": 1}), "vez")

    def test_confirming_without_pointing_is_refused(self):
        self.begin()
        self.clue()
        self.refused(self.post(self.agents()[0], "palavra_chave_guess", {"index": 2}), "Aponte")

    def test_second_person_agrees(self):
        first = self.begin()["turn_team"]
        self.clue()
        one, two, three = self.agents()
        index = self.card(first)
        self.ok(self.post(one, "palavra_chave_point", {"index": index}))
        self.ok(self.post(one, "palavra_chave_guess", {"index": index}))
        self.assertFalse(self.refresh()["revealed"][index])
        self.assertEqual(self.anon_state()["ask"]["player_id"], one)
        self.ok(self.post(two, "palavra_chave_point", {"index": index}))
        self.assertFalse(self.refresh()["revealed"][index], "só apontar não vira")
        self.ok(self.post(three, "palavra_chave_guess", {"index": index}))
        self.assertTrue(self.refresh()["revealed"][index])
        self.assertEqual(self.room.state["log"][-1]["player_id"], one, "o dedo é de quem pediu")

    def test_two_fingers_on_the_same_word_count_as_agreement(self):
        first = self.begin()["turn_team"]
        self.clue()
        index = self.card(first)
        one, two, _ = self.agents()
        for pid in (one, two):
            self.ok(self.post(pid, "palavra_chave_point", {"index": index}))
        self.ok(self.post(two, "palavra_chave_guess", {"index": index}))
        self.assertTrue(self.refresh()["revealed"][index])

    def test_nobody_answers_and_one_is_enough(self):
        first = self.begin()["turn_team"]
        self.clue()
        index = self.card(first)
        one = self.agents()[0]
        self.ok(self.post(one, "palavra_chave_point", {"index": index}))
        self.ok(self.post(one, "palavra_chave_guess", {"index": index}))
        self.ok(self.tick())
        self.assertFalse(self.refresh()["revealed"][index])
        self.later(pc.CONFIRM_SECONDS + 0.5)
        self.ok(self.tick())
        self.assertTrue(self.refresh()["revealed"][index])

    def test_changing_your_mind_cancels(self):
        first = self.begin()["turn_team"]
        self.clue()
        index = self.card(first)
        one = self.agents()[0]
        self.ok(self.post(one, "palavra_chave_point", {"index": index}))
        self.ok(self.post(one, "palavra_chave_guess", {"index": index}))
        self.ok(self.post(one, "palavra_chave_point", {"index": None}))
        self.later(60)
        self.ok(self.tick())
        self.assertFalse(any(self.refresh()["revealed"]))

    def test_option_off_and_small_teams_need_one_person(self):
        first = self.begin(double_check=False)["turn_team"]
        self.clue()
        index = self.card(first)
        one = self.agents()[0]
        self.ok(self.post(one, "palavra_chave_point", {"index": index}))
        self.ok(self.post(one, "palavra_chave_guess", {"index": index}))
        self.assertTrue(self.refresh()["revealed"][index])

    def test_two_confirmations_at_once_flip_only_one_card(self):
        first = self.begin(double_check=False)["turn_team"]
        self.clue(3)
        one, two, _ = self.agents()
        a, b = self.card(first), self.card(first, skip=1)
        self.ok(self.post(one, "palavra_chave_point", {"index": a}))
        self.ok(self.post(two, "palavra_chave_point", {"index": b}))
        self.ok(self.post(one, "palavra_chave_guess", {"index": a}))
        self.refused(self.post(two, "palavra_chave_guess", {"index": b}), "Aponte")
        self.refused(self.post(one, "palavra_chave_guess", {"index": a}), "já foi virada")
        self.assertEqual(sum(self.refresh()["revealed"]), 1)

    def test_every_play_takes_the_room_lock_before_reading(self):
        """O UPDATE da sala vem antes do SELECT que carrega o estado."""
        self.begin()
        self.clue()
        agent = self.agents()[0]
        client = self.client_by_id(agent)
        from django.db import connection
        from django.test.utils import CaptureQueriesContext

        with CaptureQueriesContext(connection, ) as queries:
            client.post(f"/api/rooms/{self.room.code}/palavra_chave_point/", {"index": 0}, format="json")
        sql = [q["sql"] for q in queries]
        begin = next(i for i, q in enumerate(sql) if q.startswith("SAVEPOINT"))
        self.assertTrue(sql[begin + 1].startswith('UPDATE "api_room"'), sql[begin + 1])


class ClockTests(PalavraChaveBase):
    def test_no_timer_by_default(self):
        self.begin()
        self.later(9999)
        self.ok(self.tick())
        self.assertEqual(self.refresh()["phase"], "clue")

    def test_time_out_passes_the_turn(self):
        first = self.begin(seconds=60)["turn_team"]
        self.assertAlmostEqual(self.room.state["deadline_ts"] - pc.time.time(), 60, delta=3)
        self.ok(self.tick())
        self.assertEqual(self.turn(), first)
        self.later(62)
        # O mestre que demorou demais já perdeu a vez.
        self.refused(self.post(self.master(first), "palavra_chave_clue", {"word": SAFE_CLUE, "count": 1}))
        self.assertEqual(self.turn(), self.rival(first), "o relógio andou mesmo com a jogada recusada")
        self.assertEqual(self.refresh()["log"][-1]["type"], "timeout")
        self.clue()
        self.later(130)
        self.ok(self.tick())
        self.assertEqual(self.turn(), first)


class HostPowerTests(PalavraChaveBase):
    player_count = 7

    def test_only_the_host_corrects(self):
        self.begin()
        guest = next(p.id for p in self.players if p.id != self.host)
        for op in ("undo", "skip", "master"):
            self.refused(self.post(guest, "palavra_chave_host", {"op": op}), "host")

    def test_undo_a_wrong_card_and_then_the_clue(self):
        first = self.begin()["turn_team"]
        self.clue(2)
        index = self.flip(pc.NEUTRAL)
        self.assertNotEqual(self.turn(), first)
        self.assertEqual(self.api_state()["undo"]["kind"], "guess")
        self.ok(self.host_op("undo"))
        state = self.refresh()
        self.assertFalse(state["revealed"][index])
        self.assertEqual((state["turn_team"], state["phase"], state["guesses_left"]), (first, "guess", 3))
        self.assertEqual(state["clue"]["word"], SAFE_CLUE)
        self.assertFalse([e for e in state["log"] if e["type"] == "guess"])
        self.ok(self.host_op("undo"))
        self.assertEqual(self.refresh()["phase"], "clue")
        self.refused(self.host_op("undo"), "Não há jogada")

    def test_undo_the_dead_word_reopens_the_room_until_the_reveal(self):
        first = self.begin()["turn_team"]
        self.clue(1)
        self.flip(pc.ASSASSIN)
        self.ok(self.host_op("undo"))
        state = self.refresh()
        self.assertEqual((state["phase"], state["winner"], self.room.status), ("guess", None, Room.STATUS_LIVE))
        self.assertEqual(sum(state["wins"].values()), 0)
        self.assertEqual(state["turn_team"], first)
        self.flip(pc.ASSASSIN)
        self.later(pc.REVEAL_SECONDS + 1)
        self.refused(self.host_op("undo"), "já apareceu")

    def test_skip_when_the_master_is_gone(self):
        first = self.begin()["turn_team"]
        self.ok(self.host_op("skip"))
        self.assertEqual(self.turn(), self.rival(first))

    def test_changing_the_master_moves_the_key(self):
        self.begin()
        team = self.turn()
        old = self.master()
        new = self.agents()[0]
        self.ok(self.host_op("master", player_id=new))
        states = {p.id: p.state for p in self.fresh_players()}
        self.assertEqual(states[new]["key"], self.refresh()["key"])
        self.assertIsNone(states[old]["key"])
        self.assertFalse(states[old]["is_spymaster"])
        self.clue()
        self.refused(self.post(old, "palavra_chave_point", {"index": 0}), "já viu o gabarito")
        # Sobra um agente ou nenhum: não dá para tirar o último.
        while len(pc._agents(self.refresh(), team)) > 1:
            self.ok(self.host_op("master", player_id=pc._agents(self.refresh(), team)[0]))
        self.refused(self.host_op("master", player_id=pc._agents(self.refresh(), team)[0]), "Pule a vez")

    def test_closed_room_is_not_reopened_by_a_late_tap(self):
        self.begin()
        APIClient().post(f"/api/rooms/{self.room.code}/end/")
        self.refused(self.post(self.master(), "palavra_chave_clue", {"word": SAFE_CLUE, "count": 1}))
        self.refresh()
        self.assertEqual(self.room.status, Room.STATUS_ENDED)

    def test_rematch_changes_masters_words_and_keeps_the_score(self):
        seen = {team: [] for team in pc.TEAMS}
        self.begin()
        words = set(self.room.state["words"])
        for _ in range(3):
            state = self.refresh()
            for team in pc.TEAMS:
                seen[team].append(state["spymasters"][team])
            self.clue(1)
            self.flip(pc.ASSASSIN)
            self.ok(self.host_op("rematch"))
            state = self.refresh()
            self.assertEqual((state["phase"], self.room.status), ("setup", Room.STATUS_LIVE))
            self.assertTrue(all(p.state["key"] is None for p in self.fresh_players()))
            self.ok(self.setup_op(self.host, op="start"))
        for team in pc.TEAMS:
            self.assertEqual(len(set(seen[team])), 3, "cada partida, um mestre novo")
        self.assertEqual(sum(self.refresh()["wins"].values()), 3)
        self.assertFalse(words & set(self.room.state["words"]), "palavras novas")


class OldFormatTests(PalavraChaveBase):
    """Partida aberta antes da reforma: sem times na sala, sem opções, sem dedos."""

    def setUp(self):
        super().setUp()
        a, b, c, d = self.players
        rng = random.Random(3)
        key = ["azul"] * 9 + ["vermelho"] * 8 + ["assassino"] + ["neutro"] * 7
        self.room.state = {
            "game": "palavra-chave", "phase": "clue", "words": rng.sample(pc.CLASSIC_WORDS, 25), "key": key,
            "revealed": [False] * 25, "turn_team": "azul", "first_team": "azul", "clue": None, "guesses_left": 0,
            "winner": None, "loss_reason": None, "spymasters": {"azul": a.id, "vermelho": c.id}, "log": [],
        }
        self.room.status = Room.STATUS_LIVE
        self.room.save()
        for player, team, boss in ((a, "azul", True), (b, "azul", False), (c, "vermelho", True), (d, "vermelho", False)):
            player.state = {
                "team": team, "is_spymaster": boss, "key": key if boss else None,
                "words": self.room.state["words"] if boss else None,
            }
            player.save()

    def test_old_match_goes_on_until_the_rematch(self):
        a, b, c, d = (p.id for p in self.players)
        self.assertEqual(len(self.anon_state()["board"]), 25)
        self.ok(self.tick())
        self.ok(self.post(a, "palavra_chave_clue", {"word": SAFE_CLUE, "count": 1}))
        self.ok(self.post(b, "palavra_chave_point", {"index": 0}))
        self.ok(self.post(b, "palavra_chave_guess", {"index": 0}))
        self.assertTrue(self.refresh()["revealed"][0])
        self.ok(self.host_op("undo"))
        self.ok(self.post(b, "palavra_chave_point", {"index": 17}))
        self.ok(self.post(b, "palavra_chave_guess", {"index": 17}))
        self.assertEqual(self.refresh()["winner"], "vermelho")
        self.ok(self.host_op("rematch"))
        self.ok(self.setup_op(self.host, op="start"))
        self.assertEqual(set(self.refresh()["spymasters"].values()), {b, d}, "mestres trocados")

    def test_old_ended_match_still_opens(self):
        self.room.state.update(phase="ended", winner="azul", loss_reason="palavras")
        self.room.status = Room.STATUS_ENDED
        self.room.save()
        self.assertEqual(len(self.anon_state()["key"]), 25)


class FullTableTests(PalavraChaveBase):
    player_count = 15

    def test_fifteen_people_play_to_the_end(self):
        state = self.begin()
        self.assertEqual(sorted(len(m) for m in state["teams"].values()), [7, 8])
        for _ in range(12):
            if self.refresh()["phase"] == "ended":
                break
            self.clue(1)
            self.flip(self.turn())
            if self.refresh()["phase"] == "guess":
                self.ok(self.post(self.agents()[0], "palavra_chave_pass"))
        for _ in range(12):
            if self.refresh()["phase"] == "ended":
                break
            self.clue(1)
            self.flip(self.turn())
            if self.refresh()["phase"] == "guess":
                self.ok(self.post(self.agents()[0], "palavra_chave_pass"))
        self.assertEqual(self.refresh()["phase"], "ended")
        self.assertEqual(self.room.state["loss_reason"], "palavras")


class WordTests(TestCase):
    def test_packs_are_clean(self):
        self.assertEqual(len(set(pc.WORDS)), len(pc.WORDS), "palavra repetida")
        self.assertGreaterEqual(len(pc.CLASSIC_WORDS), 300)
        self.assertGreaterEqual(len(pc.BRAZIL_WORDS), 200)
        self.assertGreaterEqual(len(pc.MEME_WORDS), 200)
        for word in pc.WORDS:
            self.assertEqual(word, word.upper().strip())
            self.assertLessEqual(len(word), 14, word)
            self.assertLessEqual(max(map(len, word.replace("-", " ").split())), 11, word)
        self.assertFalse({"ARANHOL", "ÍNDIO"} & set(pc.WORDS))

    def test_no_board_has_words_that_look_alike(self):
        for seed in range(60):
            rng = random.Random(seed)
            pack = pc.PACK_CHOICES[seed % len(pc.PACK_CHOICES)]
            words = pc.pick_words(pack, [], rng)
            self.assertEqual(len(set(words)), 25)
            for i, one in enumerate(words):
                for other in words[i + 1:]:
                    self.assertFalse(pc.too_similar(one, other), (one, other))

    def test_mix_has_words_from_every_pack(self):
        words = set(pc.pick_words("mistura", [], random.Random(1)))
        for pool in pc.PACKS.values():
            self.assertGreaterEqual(len(words & set(pool)), 7)

    def test_a_pack_almost_used_up_still_fills_the_board(self):
        used = pc.MEME_WORDS[:-3]
        self.assertEqual(len(pc.pick_words("memes", used, random.Random(2))), 25)
