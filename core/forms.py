from django import forms

class ContactForm(forms.Form):
    name = forms.CharField(
        max_length=100,
        widget=forms.TextInput(attrs={
            'placeholder': 'Имя',
            'class': 'neo-input'  # Этот класс соответствует style.css
        })
    )
    phone = forms.CharField(
        max_length=100,
        widget=forms.TextInput(attrs={
            'placeholder': 'Телефон или Telegram',
            'class': 'neo-input'
        })
    )
    message = forms.CharField(
        widget=forms.Textarea(attrs={
            'placeholder': 'Ваш вопрос или комментарий (марка, модель, бюджет...)',
            'rows': 4,
            'class': 'neo-input'
        }),
        required=False # Сообщение не обязательно
    )
