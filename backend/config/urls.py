from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/dashboard/', include('apps.dashboard.urls')),
    path('api/v1/llm/', include('apps.llm_proxy.urls')),
    path('api/v1/custom-dashboard/', include('apps.custom_dashboard.urls')),
    path('api/v1/accounts/', include('apps.accounts.urls')),
]
