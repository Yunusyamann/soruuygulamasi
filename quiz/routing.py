from django.urls import re_path
from quiz.consumers import LobbyConsumer, GameConsumer

websocket_urlpatterns = [
    re_path(r"ws/lobby/(?P<session_id>\d+)/$", LobbyConsumer.as_asgi()),
    re_path(r"ws/game/(?P<session_id>\d+)/$",  GameConsumer.as_asgi()),
]
