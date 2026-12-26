"""Toda sala do catálogo precisa abrir, antes de qualquer partida começar."""

from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from .models import Game


class RoomOpensForEveryGameTests(TestCase):
    def test_create_room_for_every_game(self):
        call_command("seed_games", verbosity=0)
        client = APIClient()
        token = client.post("/api/auth/guest/", {"nickname": "Porteiro"}, format="json").json()["token"]
        client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
        for slug in Game.objects.values_list("slug", flat=True):
            with self.subTest(slug=slug):
                response = client.post("/api/rooms/", {"game_slug": slug}, format="json")
                self.assertEqual(response.status_code, 201)
                code = response.json()["code"]
                self.assertEqual(client.get(f"/api/rooms/{code}/").status_code, 200)
