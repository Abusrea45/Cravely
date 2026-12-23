from django.contrib import messages
from django.db import transaction
from django.db.models import Count
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_GET

from accounts.decorators import role_required

from .forms import AdminSearchForm, IngredientFormSet, RecipeForm
from .models import Recipe


@role_required('admin')
def manage_list(request):
    search = AdminSearchForm(request.GET)
    q = search.cleaned_data['q'] if search.is_valid() else ''
    recipes = Recipe.objects.all()
    if q:
        recipes = recipes.filter(name__icontains=q)
    most_saved = (Recipe.objects.annotate(saves=Count('favorites'))
                  .filter(saves__gt=0).order_by('-saves', 'name').first())
    return render(request, 'recipes/manage_list.html', {
        'recipes': recipes, 'q': q, 'total': Recipe.objects.count(),
        'most_saved': most_saved, 'course_count': len(Recipe.Course.choices)})


@role_required('admin')
def recipe_form(request, pk=None):
    recipe = get_object_or_404(Recipe, pk=pk) if pk else Recipe(created_by=request.user)
    data = request.POST if request.method == 'POST' else None
    form = RecipeForm(data, instance=recipe)
    formset = IngredientFormSet(data, instance=recipe)

    if request.method == 'POST':
        # Run both so that all errors show together.
        form_ok, formset_ok = form.is_valid(), formset.is_valid()
        if form_ok and formset_ok:
            with transaction.atomic():
                form.save()
                formset.save()
            messages.success(request, 'Recipe saved.')
            return redirect('manage_list')

    return render(request, 'recipes/recipe_form.html',
                  {'form': form, 'formset': formset, 'editing': pk is not None, 'recipe_id': pk})


@role_required('admin')
def recipe_delete(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)
    if request.method == 'POST':
        name = recipe.name
        recipe.delete()
        messages.success(request, f'"{name}" was deleted.')
        return redirect('manage_list')
    return render(request, 'recipes/confirm_delete.html', {'recipe': recipe})


@require_GET
@role_required('admin')
def check_name(request):
    others = Recipe.objects.filter(name__iexact=request.GET.get('name', '').strip())
    exclude = request.GET.get('exclude', '')
    if exclude.isdigit():
        others = others.exclude(pk=exclude)
    return JsonResponse({'taken': others.exists()})
