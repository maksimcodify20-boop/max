# Zyro AI

**Твой интеллект. Твои возможности. Твоё будущее.**

Zyro AI — бесплатный AI-помощник онлайн на русском языке: чат с искусственным интеллектом, генерация изображений, создание кода сайтов и студия услуг Zyro AI Studio.

Сайт: https://zyro-ai.pages.dev/zyro-ai/

## Возможности

| Страница | Что умеет |
|---|---|
| [Чат](https://zyro-ai.pages.dev/zyro-ai/) (`zyro-ai/index.html`) | Диалог с AI, ответы с Markdown-разметкой, несколько чатов с историей в браузере, поиск по истории, генерация изображений, голосовой ввод, аккаунт (вход, регистрация, восстановление пароля), установка как приложение |
| [О помощнике](https://zyro-ai.pages.dev/zyro-ai/ai-assistant) (`ai-assistant.html`) | Описание возможностей и частые вопросы |
| [Website Creator](https://zyro-ai.pages.dev/zyro-ai/website-creator) (`website-creator.html`) | Создание, исправление и разбор HTML-кода сайта с предпросмотром, копированием и скачиванием |
| [Zyro AI Studio](https://zyro-ai.pages.dev/zyro-ai/business) (`business.html`) | Услуги, стартовые цены и форма заявки |
| [Сообщить об ошибке](https://zyro-ai.pages.dev/zyro-ai/report) (`report.html`) | Форма для сообщений об ошибках |

Пока не реализовано: обработка прикреплённых файлов (сайт предупреждает об этом), оплата и лимиты тарифов, синхронизация истории между устройствами.

## Как устроено

- **Frontend** — статические HTML-страницы без сборщика и зависимостей npm; CSS и JavaScript встроены в каждую страницу. PWA: `zyro-ai/manifest.webmanifest` и `zyro-ai/sw.js`.
- **Backend** — Cloudflare Worker (`restless-recipe-f74f.maksimcodify20.workers.dev`): ответы чата, генерация изображений, приём заявок (`/lead`). Исходный код Worker в этом репозитории не хранится.
- **Авторизация** — Supabase Auth (email и пароль), подключается с CDN jsDelivr.
- **Защита от ботов** — Cloudflare Turnstile.
- **История чатов** — `localStorage` браузера; серверу отправляются последние 20 сообщений.
- **Хостинг** — Cloudflare Pages, сайт открывается по пути `/zyro-ai/`. Заголовки безопасности — в `zyro-ai/_headers`.

## Структура

```
index.html              редирект на ./zyro-ai/
robots.txt, sitemap.xml
CLAUDE.md               инструкции для Claude Code
zyro-ai/
  index.html            чат (основное приложение)
  ai-assistant.html     о помощнике и FAQ
  website-creator.html  Website Creator
  business.html         Zyro AI Studio
  report.html           сообщить об ошибке
  sw.js                 офлайн-кеш (при изменении страниц повышать CACHE_NAME)
  manifest.webmanifest, app-icon.svg, favicon.svg
  _headers              заголовки Cloudflare Pages
  sitemap.xml, sitemap-google.xml
  COPYRIGHT.md
```

## Локальный запуск

Сборка не нужна. Запусти любой статический сервер из корня репозитория:

```bash
python3 -m http.server 8000
```

и открой http://localhost:8000/zyro-ai/. Ответы AI, вход и капча работают только с доступом к Worker, Supabase и Turnstile; сервис-воркер регистрируется только по HTTPS.

## Безопасность

В HTML хранятся только публичные ключи (Supabase publishable key, Turnstile site key). Секретные ключи (Supabase service_role, ключи AI-провайдеров, секрет Turnstile) в репозиторий не добавляются.

## Авторские права

© 2026 Zyro AI. Подробнее — в [zyro-ai/COPYRIGHT.md](zyro-ai/COPYRIGHT.md).
