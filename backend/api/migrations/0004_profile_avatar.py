from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0003_room_fx_room_version'),
    ]

    operations = [
        migrations.AddField(
            model_name='profile',
            name='avatar',
            field=models.JSONField(blank=True, default=dict),
        ),
        migrations.AddField(
            model_name='profile',
            name='avatar_grants',
            field=models.JSONField(blank=True, default=list),
        ),
    ]
