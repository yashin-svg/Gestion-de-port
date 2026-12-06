from django.urls import path
from . import views

urlpatterns = [
    path('api/marchandises/', views.marchandise_list, name='marchandise_list'),
    path('api/marchandises/<int:id>/', views.marchandise_detail, name='marchandise_detail'),

    path('api/navires/', views.navire_list, name='navire_list'),
    path('api/navires/<int:id>/', views.navire_detail, name='navire_detail'),

    path('api/conteneurs/', views.conteneur_list, name='conteneur_list'),
    path('api/conteneurs/<int:id>/', views.conteneur_detail, name='conteneur_detail'),

    path('api/utilisateurs/', views.utilisateur_list, name='utilisateur_list'),
    path('api/utilisateurs/<int:id>/', views.utilisateur_detail, name='utilisateur_detail'),

    path('api/send-email/', views.send_email_api, name='send_email_api'),
]