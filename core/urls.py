from django.urls import path
from . import views

# Этот файл у вас был, он корректен
urlpatterns = [
    path('', views.home_view, name='home'),
    path('services/', views.services_view, name='services'),
    path('contacts/', views.contact_view, name='contacts'),
    path('policy/', views.policy_view, name='policy'),
    path('agreement/', views.agreement_view, name='agreement'),
    path('success/', views.success_view, name='success'),
]
