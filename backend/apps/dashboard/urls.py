from django.urls import path
from . import views

urlpatterns = [
    path('kpis/', views.kpis, name='kpis'),
    path('request-trends/', views.request_trends, name='request_trends'),
    path('errors-by-service/', views.errors_by_service, name='errors_by_service'),
    path('traffic-volume/', views.traffic_volume, name='traffic_volume'),
    path('log-distribution/', views.log_distribution, name='log_distribution'),
    path('recent-errors/', views.recent_errors, name='recent_errors'),
    path('chat/', views.mock_chat, name='mock_chat'),
]
