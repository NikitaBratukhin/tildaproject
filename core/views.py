from django.shortcuts import render, redirect
from django.conf import settings
import requests
from .forms import ContactForm


# Функция отправки в Telegram
def send_telegram_message(message_text):
    bot_token = settings.TELEGRAM_BOT_TOKEN
    chat_id = settings.TELEGRAM_CHAT_ID
    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    payload = {
        'chat_id': chat_id,
        'text': message_text,
        'parse_mode': 'Markdown'
    }
    try:
        # Увеличиваем таймаут для надежности
        requests.post(url, json=payload, timeout=10)
        return True
    except Exception as e:
        # В реальном проекте здесь должно быть логирование
        print(f"Error sending Telegram message: {e}")
        return False


# Главная страница (с формой калькулятора)
def home_view(request):
    if request.method == 'POST':
        form = ContactForm(request.POST)
        if form.is_valid():
            name = form.cleaned_data['name']
            phone = form.cleaned_data['phone']
            message = form.cleaned_data.get('message', 'Нет сообщения')

            # Формируем текст для Telegram
            text = f"*Новая заявка (Главная / Калькулятор):*\n\n*Имя:* {name}\n*Телефон:* {phone}\n*Сообщение:* {message}"

            send_telegram_message(text)

            # Перенаправляем на страницу "Спасибо"
            return redirect('success')
    else:
        form = ContactForm()

    context = {'form': form}
    return render(request, 'core/home.html', context)


# Страница услуг
def services_view(request):
    return render(request, 'core/services.html')


# Страница политики
def policy_view(request):
    return render(request, 'core/policy.html')


# Страница договора
def agreement_view(request):
    return render(request, 'core/agreement.html')


# Страница "Спасибо"
def success_view(request):
    return render(request, 'core/success.html')


# Страница контактов (со своей формой)
def contact_view(request):
    if request.method == 'POST':
        form = ContactForm(request.POST)
        if form.is_valid():
            name = form.cleaned_data['name']
            phone = form.cleaned_data['phone']
            message = form.cleaned_data.get('message', 'Нет сообщения')

            # Обновленный текст, чтобы отличать от заявки с главной
            text = f"*Новая заявка (Страница 'Контакты'):*\n\n*Имя:* {name}\n*Телефон:* {phone}\n*Сообщение:* {message}"

            send_telegram_message(text)

            return redirect('success')
    else:
        form = ContactForm()

    context = {'form': form}
    return render(request, 'core/contacts.html', context)
