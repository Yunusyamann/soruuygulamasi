import json
from channels.generic.websocket import AsyncWebsocketConsumer
from asgiref.sync import sync_to_async
from .models import GameSession, Player
from .tasks import countdown_task

class LobbyConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        print("+++ LobbyConsumer.connect called, session_id:", self.scope['url_route']['kwargs']['session_id'])
        self.session_id = self.scope["url_route"]["kwargs"]["session_id"]
        self.group_name = f"lobby_{self.session_id}"

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

        session = await sync_to_async(GameSession.objects.get)(id=self.session_id)
        players = await sync_to_async(list)(
            Player.objects.filter(session_id=self.session_id)
                  .values_list("name", flat=True)
        )
        await self.send(text_data=json.dumps({
            "event": "lobby_update",
            "host": session.host_name,
            "players": players,
        }))

    async def receive(self, text_data):
        data = json.loads(text_data)
        session = await sync_to_async(GameSession.objects.get)(id=self.session_id)

        # Oyuncu katıldı
        if data.get("action") == "join":
            await sync_to_async(Player.objects.create)(
                session_id=self.session_id,
                name=data["name"]
            )
            players = await sync_to_async(list)(
                Player.objects.filter(session_id=self.session_id)
                      .values_list("name", flat=True)
            )
            await self.channel_layer.group_send(
                self.group_name,
                {"type": "lobby_update_event", "host": session.host_name, "players": players}
            )

        # Host oyunu başlattı
        elif data.get("action") == "start" and data["name"] == session.host_name:
            countdown_task.delay(self.session_id)
            await self.channel_layer.group_send(
                self.group_name,
                {"type": "start_game_event"}
            )

    async def lobby_update_event(self, event):
        await self.send(text_data=json.dumps({
            "event": "lobby_update",
            "host": event["host"],
            "players": event["players"],
        }))

    async def start_game_event(self, event):
        await self.send(text_data=json.dumps({
            "event": "start_game"
        }))

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)
