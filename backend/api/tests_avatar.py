"""Avatar da conta: validação, exclusivos, salas que se atualizam e o que vaza."""

import io
import json

from django.core.management import CommandError, call_command
from rest_framework.authtoken.models import Token
from rest_framework.test import APIClient

from . import avatar
from .models import Player, Profile, Room
from .tests_halloween import DepositoTestBase, User, make_user

LOOK = {"skin": "s5", "hair": "afro", "hue": "ink", "face": "joy", "top": "aloha", "dye": "red"}
FULL = {**LOOK, "beard": "full", "acc": "y2027"}


class AvatarTests(DepositoTestBase):
    def save(self, index=0, **payload):
        return self.phone(index).put("/api/auth/profile/", payload, format="json")

    def profile(self, index=0):
        return Profile.objects.get(user=self.users[index])

    def test_default_is_the_mascot(self):
        self.assertEqual(self.profile().avatar, {})
        self.assertEqual(self.profile().avatar_grants, [])
        self.assertNotIn("avatar", self.sync()["players"][0], "sem avatar o sync não engorda")

    def test_avatar_alone_keeps_the_nickname(self):
        response = self.save(avatar=FULL)
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["profile"], {"nickname": "Fantasma p0", "avatar": FULL})
        self.assertEqual(self.profile().avatar, FULL)
        self.assertEqual(self.save(avatar={}).status_code, 200)
        self.assertEqual(self.profile().avatar, {}, "{} volta ao mascote")

    def test_nickname_alone_keeps_the_avatar(self):
        self.save(avatar=LOOK)
        self.assertEqual(self.save(nickname="Rolha").status_code, 200)
        self.assertEqual((self.profile().nickname, self.profile().avatar), ("Rolha", LOOK))
        self.assertEqual(Player.objects.get(user=self.users[0]).name, "Rolha")
        both = self.save(nickname="Uva", avatar=FULL).json()["profile"]
        self.assertEqual(both, {"nickname": "Uva", "avatar": FULL})

    def test_empty_request_is_refused(self):
        self.assertIn("nickname", self.save().json())
        self.assertEqual(self.save().status_code, 400)

    def test_only_the_closed_list_gets_in(self):
        bad = [
            None, "afro", [], [LOOK], 7,
            {"skin": "s5"},
            {**LOOK, "skin": "s99"},
            {**LOOK, "skin": 5},
            {**LOOK, "hair": ["afro"]},
            {**LOOK, "beard": ""},
            {**LOOK, "extra": "x"},
            {**LOOK, "hue": "ink" * 5000},
            {str(i): "x" for i in range(500)},
            {**LOOK, "special": "zenite"},
            {"special": "outro"},
            {"special": ["zenite"]},
        ]
        for value in bad:
            self.assertEqual(self.save(avatar=value).status_code, 400, str(value)[:60])
        self.assertEqual(self.profile().avatar, {})

    def test_every_piece_is_accepted_and_ids_stay_short(self):
        for key, pieces in avatar.PIECES.items():
            for piece in pieces:
                self.assertEqual(avatar.clean_avatar({**FULL, key: piece})[key], piece)
        biggest = {key: max(pieces, key=len) for key, pieces in avatar.PIECES.items()}
        self.assertLess(len(json.dumps(biggest, separators=(",", ":"))), 150)

    def test_guest_can_save(self):
        data = APIClient().post("/api/auth/guest/", {"nickname": "Visita"}, format="json").json()
        self.assertEqual(data["user"]["profile"], {"nickname": "Visita", "avatar": {}, "avatar_grants": []})
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION=f"Token {data['token']}")
        self.assertEqual(client.put("/api/auth/profile/", {"avatar": LOOK}, format="json").status_code, 200)
        self.assertEqual(client.get("/api/auth/me/").json()["user"]["profile"]["avatar"], LOOK)

    def test_anonymous_cannot_save(self):
        response = APIClient().put("/api/auth/profile/", {"avatar": LOOK}, format="json")
        self.assertIn(response.status_code, (401, 403))

    def test_account_without_profile_can_save(self):
        user = User.objects.create_user(username="sem@x.com", email="sem@x.com", password=None)
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION=f"Token {Token.objects.create(user=user).key}")
        response = client.put("/api/auth/profile/", {"avatar": LOOK}, format="json")
        self.assertEqual(response.json()["profile"], {"nickname": "Jogador", "avatar": LOOK})

    def test_special_needs_the_grant(self):
        denied = self.save(avatar={"special": "zenite"})
        self.assertEqual(denied.status_code, 400)
        self.assertEqual(denied.json(), {"avatar": [avatar.NOT_GRANTED]})
        # Mandar a permissão junto não adianta.
        self.save(avatar={"special": "zenite"}, avatar_grants=["zenite"])
        self.save(nickname="Esperto", avatar_grants=["zenite"])
        self.assertEqual(self.profile().avatar_grants, [])

        Profile.objects.filter(user=self.users[0]).update(avatar_grants=["zenite"])
        self.assertEqual(self.save(avatar={"special": "zenite"}).status_code, 200)
        self.assertEqual(self.save(1, avatar={"special": "zenite"}).status_code, 400, "só quem tem")

    def test_command_grants_and_wears(self):
        before = self.version()
        for _ in range(2):
            call_command("conceder_avatar", email="P0@x.com", avatar="zenite", stdout=io.StringIO())
        self.assertEqual(self.profile().avatar, {"special": "zenite"})
        self.assertEqual(self.profile().avatar_grants, ["zenite"], "rodar de novo não repete")
        self.assertEqual(self.version(), before + 2)
        # Troca e volta quando quiser: a permissão fica.
        self.save(avatar=LOOK)
        self.assertEqual(self.save(avatar={"special": "zenite"}).status_code, 200)
        for options in ({"email": "ninguem@x.com", "avatar": "zenite"}, {"email": "p0@x.com", "avatar": "nada"}):
            with self.assertRaises(CommandError):
                call_command("conceder_avatar", **options)

    def test_saving_bumps_every_room_of_the_person_only(self):
        other = Room.objects.create(game=self.game, code="4242")
        Player.objects.create(room=other, user=self.users[0], name="x")
        stranger = Room.objects.create(game=self.game, code="4343")
        Player.objects.create(room=stranger, user=make_user("longe"), name="y")
        activity = self.room.last_activity_at

        def versions():
            return [Room.objects.get(pk=r.pk).version for r in (self.room, other, stranger)]

        a, b, c = versions()
        self.save(avatar=LOOK)
        self.assertEqual(versions(), [a + 1, b + 1, c])
        self.save(nickname="Novo Nome")
        self.assertEqual(versions(), [a + 2, b + 2, c])
        self.save(avatar={"skin": "nada"})
        self.assertEqual(versions(), [a + 2, b + 2, c], "recusado não sobe versão")
        self.assertEqual(Room.objects.get(pk=self.room.pk).last_activity_at, activity)

    def test_every_player_list_shows_it_without_extra_queries(self):
        self.save(avatar=FULL)
        phone = self.phone(1)
        for extra in range(2):
            with self.assertNumQueries(3):
                synced = self.sync()
            with self.assertNumQueries(4):
                mine = self.sync(self.phone(1), mine=1)
            with self.assertNumQueries(2):
                detail = APIClient().get(f"/api/rooms/{self.room.code}/").json()
            for payload in (synced, mine):
                self.assertEqual(payload["players"][0]["avatar"], FULL)
                self.assertNotIn("avatar", payload["players"][1])
            self.assertEqual(detail["players"][0]["user"]["profile"]["avatar"], FULL)
            for index in range(5):
                Player.objects.create(room=self.room, user=make_user(f"mais{extra}-{index}"), name="z")
        listed = phone.get(self.url("players")).json()["players"]
        self.assertEqual(listed[0]["user"]["profile"]["avatar"], FULL)

    def test_grants_are_only_seen_by_their_owner(self):
        call_command("conceder_avatar", email="p0@x.com", avatar="zenite", stdout=io.StringIO())
        me = self.phone(0).get("/api/auth/me/").json()["user"]["profile"]
        self.assertEqual(me["avatar_grants"], ["zenite"])
        for client in (self.phone(0), self.phone(1), APIClient()):
            for action in ("", "players/", "sync/"):
                body = client.get(f"/api/rooms/{self.room.code}/{action}").content.decode()
                self.assertIn("zenite", body)
                self.assertNotIn("grants", body)
        self.assertNotIn("grants", self.save(avatar={"special": "zenite"}).content.decode())
