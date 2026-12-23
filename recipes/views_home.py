from django.shortcuts import render

from .models import Recipe


def home(request):
    return render(request, 'home.html', {'courses': Recipe.Course.choices})
