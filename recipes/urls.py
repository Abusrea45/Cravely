from django.urls import path

from . import views

urlpatterns = [
    path('manage/recipes/', views.manage_list, name='manage_list'),
    path('manage/recipes/new/', views.recipe_form, name='recipe_add'),
    path('manage/recipes/<int:pk>/edit/', views.recipe_form, name='recipe_edit'),
    path('manage/recipes/<int:pk>/delete/', views.recipe_delete, name='recipe_delete'),
    path('manage/recipes/check-name/', views.check_name, name='check_name'),
]
