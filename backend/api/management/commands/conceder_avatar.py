"""
Libera um avatar exclusivo para uma conta e já o coloca nela.

    python manage.py conceder_avatar --email voce@exemplo.com --avatar zenite
"""

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from api import deposito
from api.avatar import SPECIALS
from api.models import Profile


class Command(BaseCommand):
    help = "Autoriza um avatar exclusivo para a conta e já o coloca."

    def add_arguments(self, parser):
        parser.add_argument("--email", required=True, help="E-mail da conta.")
        parser.add_argument("--avatar", required=True, help=f"Um de: {', '.join(SPECIALS)}.")

    def handle(self, *args, **options):
        special = options["avatar"].strip().lower()
        if special not in SPECIALS:
            raise CommandError(f"Avatar desconhecido. Use um de: {', '.join(SPECIALS)}.")
        users = list(get_user_model().objects.filter(email__iexact=options["email"].strip())[:2])
        if not users:
            raise CommandError("Nenhuma conta com esse e-mail.")
        if len(users) > 1:
            raise CommandError("Mais de uma conta com esse e-mail; resolva no painel antes.")
        user = users[0]
        with transaction.atomic():
            profile = Profile.objects.filter(user=user).first()
            if profile is None:
                raise CommandError("A conta não tem perfil. Rode antes o ensure_admin ou salve um apelido.")
            grants = profile.avatar_grants if isinstance(profile.avatar_grants, list) else []
            if special not in grants:
                grants = [*grants, special]
            profile.avatar_grants = grants
            profile.avatar = {"special": special}
            profile.save(update_fields=["avatar", "avatar_grants"])
            deposito.bump_user_rooms(user.pk)
        self.stdout.write(self.style.SUCCESS(f"Avatar {special} liberado e colocado em {profile.nickname}."))
