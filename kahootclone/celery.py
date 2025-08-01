import os
from celery import Celery

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'kahootclone.settings')
app = Celery('kahootclone')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()