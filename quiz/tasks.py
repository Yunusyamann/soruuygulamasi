from celery import shared_task
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from .models import GameSession, Question, Choice
import time

@shared_task
def countdown_task(session_id):
    channel_layer = get_channel_layer()
    # Geri sayım 5 saniye
    for i in range(5, 0, -1):
        async_to_sync(channel_layer.group_send)(
            f'game_{session_id}',
            {'type':'countdown', 'value': i}
        )
        time.sleep(1)
    # Soruları sırayla gönder
    questions = Question.objects.all()
    for q in questions:
        choices = list(Choice.objects.filter(question=q).values('id','text'))
        async_to_sync(channel_layer.group_send)(
            f'game_{session_id}',
            {'type':'send_question','q': q.text,'c': choices}
        )
        time.sleep(20)
    # Skor tablosunu hesapla ve yayınla
    from .models import Player
    scoreboard = list(Player.objects.filter(session_id=session_id).order_by('-score').values('name','score'))
    async_to_sync(channel_layer.group_send)(
        f'game_{session_id}',
        {'type':'send_score','scoreboard': scoreboard}
    )