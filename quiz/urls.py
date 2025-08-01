# quiz/urls.py
from django.urls import path
from . import views
urlpatterns = [
    path('', views.login_view, name='login'),
    path('lobby/<int:session_id>/', views.lobby_view, name='lobby'),
    path('host/', views.host_panel, name='host'),
    path('game/<int:session_id>/', views.game_view, name='game'),
]