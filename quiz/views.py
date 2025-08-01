from django.shortcuts import render, redirect
from .models import GameSession

def login_view(request):
    if request.method=='POST':
        name = request.POST['name']
        session, _ = GameSession.objects.get_or_create(host_name='yunus')
        return redirect('lobby', session_id=session.id)
    return render(request,'quiz/login.html')

def lobby_view(request, session_id):
    session = GameSession.objects.get(id=session_id)
    return render(request,'quiz/lobby.html', {'session_id':session_id, 'host_name': session.host_name})

def host_panel(request):
    # Soru ekleme formu
    if request.method=='POST':
        text = request.POST['text']
        q = Question.objects.create(text=text)
        for i in range(1,5):
            Choice.objects.create(question=q, text=request.POST[f'choice{i}'], is_correct=(i==int(request.POST['correct'])))
    return render(request,'quiz/host.html')

def game_view(request, session_id):
    return render(request,'quiz/game.html', {'session_id':session_id})