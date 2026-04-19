from django.urls import path
from .views import ChatView, ConversationHistoryView

urlpatterns = [
    path('chat/', ChatView.as_view(), name='llm-chat'),
    path('history/', ConversationHistoryView.as_view(), name='llm-history'),
]
