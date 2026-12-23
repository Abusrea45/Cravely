from django import forms

from .models import Ingredient, Recipe


class RecipeForm(forms.ModelForm):
    class Meta:
        model = Recipe
        fields = ['name', 'course', 'prep_time', 'description', 'instructions']
        widgets = {
            'description': forms.Textarea(attrs={'rows': 3, 'minlength': 20}),
            'instructions': forms.Textarea(attrs={'rows': 6, 'minlength': 20}),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['name'].widget.attrs['minlength'] = 3
        self.fields['prep_time'].widget.attrs.update(min=1, max=1440)

    def clean_name(self):
        name = self.cleaned_data['name']
        if Recipe.objects.filter(name__iexact=name).exclude(pk=self.instance.pk).exists():
            raise forms.ValidationError('A recipe with this name already exists.')
        return name


class AdminSearchForm(forms.Form):
    q = forms.CharField(required=False, max_length=60)


class BaseIngredientFormSet(forms.BaseInlineFormSet):
    def clean(self):
        super().clean()
        seen = set()
        for form in self.forms:
            data = getattr(form, 'cleaned_data', {})
            name = data.get('name', '').lower()
            if not name or data.get('DELETE'):
                continue
            if name in seen:
                raise forms.ValidationError('Each ingredient can appear only once.')
            seen.add(name)


IngredientFormSet = forms.inlineformset_factory(
    Recipe, Ingredient, formset=BaseIngredientFormSet, fields=['name', 'quantity'],
    extra=0, min_num=1, validate_min=True, can_delete=True,
    widgets={
        'name': forms.TextInput(attrs={'required': True, 'minlength': 2, 'class': 'ingredient-name'}),
        'quantity': forms.TextInput(attrs={'required': True}),
    })
