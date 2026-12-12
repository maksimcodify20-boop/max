# CLAUDE.md — Zyro AI

Инструкции для Claude Code в репозитории `maksimcodify20-boop/max`, где лежит сайт **Zyro AI**
(https://zyro-ai.pages.dev/zyro-ai/).

## Снимок проекта (проверено по коду, 2026-12-12, ветка этапа 1 `claude/stage-1-stabilization`)

**Цель.** Zyro AI — бесплатный AI-помощник онлайн на русском языке. Возможности: чат с AI, генерация изображений, создание кода сайтов (Website Creator), а также страница услуг и заказов «Zyro AI Studio».

**Frontend.** Статические HTML-страницы без сборщика и без `package.json`. CSS и JS встроены в каждую страницу. Подключено:
- `@supabase/supabase-js@2` с jsDelivr (CDN);
- Cloudflare Turnstile (`challenges.cloudflare.com/turnstile/v0/api.js`).

Сайт работает как PWA: `zyro-ai/manifest.webmanifest` и `zyro-ai/sw.js` (кеш `zyro-ai-pwa-v3`: все 5 страниц под чистыми URL Pages и файлы приложения; страницы — network-first, статика — cache-first).

**Backend.** Один Cloudflare Worker: `https://restless-recipe-f74f.maksimcodify20.workers.dev`. **Исходного кода Worker в этом репозитории нет.** По тексту ошибки во фронтенде можно предположить, что изображения генерирует Workers AI, но в коде это не проверено.

**Структура**
```
index.html              редирект на ./zyro-ai/
robots.txt, sitemap.xml  SEO в корне (robots ссылается на zyro-ai/sitemap-google.xml)
README.md                описание Zyro AI
.nojekyll
zyro-ai/
  index.html             основное приложение: чат, история, файлы, голосовой ввод, изображения, аккаунт
  ai-assistant.html      SEO-страница о возможностях и FAQ
  website-creator.html   генерация и исправление кода сайтов с предпросмотром
  business.html          Zyro AI Studio: услуги, цены, форма заявки
  report.html            форма «Сообщить об ошибке»
  sw.js, manifest.webmanifest, app-icon.svg, favicon.svg
  _headers               заголовки безопасности Cloudflare Pages
  sitemap.xml, sitemap-google.xml, COPYRIGHT.md
```

**API (вызовы Worker из фронтенда)**
- `zyro-ai/index.html` → `POST API_URL`:
  - чат: тело `{messages}` — последние 20 сообщений (`MAX_CONTEXT_MESSAGES`, только `role` и `content`), ответ `{answer}`;
  - изображение: тело `{action:'generate-image', prompt}`, ответ `dataURI` | `imageUrl` | `image` (base64).
  - Заголовки: `Authorization: Bearer <Supabase access_token>` (если пользователь вошёл) и `X-Turnstile-Token`. При ответе 401/403 или сообщении об истёкшей сессии запрос повторяется после `refreshSession()` (функция `zyroApiFetch`).
- `website-creator.html` → `POST API_URL` с `{messages:[...]}`.
- `business.html` и `report.html` → `POST <worker>/lead` с Turnstile-токеном.

**База данных и авторизация.** Supabase Auth (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` в `zyro-ai/index.html`). Поддерживаются вход и регистрация по email и паролю (минимум 6 символов), восстановление пароля (`resetPasswordForEmail` и событие `PASSWORD_RECOVERY`) и выход. Captcha: Turnstile, два виджета — `zyroChatTurnstile` над полем ввода чата и `zyroTurnstile` в окне входа (`zyroTurnstileToken(holderId)`). **Запросов к таблицам Supabase (`.from(...)`) во фронтенде нет.** История чатов хранится только в `localStorage`: ключи `zyro_chats` и `zyro_active_chat` (старый ключ `zyro_messages` переносится в новый формат). Сгенерированные изображения сохраняются в сообщении (`image`, сжатый JPEG); при переполнении хранилища — `imageNotSaved`, старая история не удаляется.

**Ответы AI** выводятся через встроенный безопасный Markdown-рендер (`zyroRenderMarkdown`: только `createElement`/`textContent`, ссылки только http/https/mailto).

**Cloudflare.** Хостинг на Pages, путь сайта `/zyro-ai/`. `wrangler.toml` в репозитории нет, настройки сборки и деплоя хранятся в панели Cloudflare. Используются Turnstile и Worker, указанный выше. `zyro-ai/_headers` задаёт заголовки nosniff, Referrer-Policy, `X-Frame-Options: DENY`, Permissions-Policy (camera и microphone только `self`), HSTS.

**Наблюдения (зафиксированы, не исправлены)**
- Прикреплённые файлы Worker не обрабатывает; сайт предупреждает об этом, сообщение без текста не отправляется.
- Ключи Turnstile разные: чат — один site key, `business.html` и `report.html` — другой. Website Creator не передаёт токен капчи и сессию. Требует проверки в коде Worker.
- Блокировка F12 и правого клика — только сдерживающая мера, она не защищает код.

## Правила работы
- Не менять архитектуру и не удалять существующий код без явной просьбы.
- Публичные ключи (Supabase publishable, Turnstile site key) уже есть в HTML. Секреты (service_role, ключи AI-провайдеров) в репозиторий не добавлять.
- После изменения файлов из `APP_SHELL` в `sw.js` повышать версию `CACHE_NAME`.
- Обновлять «Снимок проекта», когда меняются архитектура, API, авторизация или Cloudflare.

## CONTEXT PRESERVATION

Этот раздел действует при каждом сжатии контекста: автоматическом (Auto Compact) и ручном (`/compact`).

### Правила сводки
- Сводка краткая, но её должно хватить, чтобы продолжить разработку Zyro AI, не перечитывая всю историю.
- В сводку попадают только факты, подтверждённые кодом, файлами или явными словами пользователя. Функции, настройки, эндпоинты и таблицы не придумываются. Если что-то неизвестно, пишется «не установлено». Помнить, что кода Worker в этом репозитории нет.
- Название проекта всегда пишется как **Zyro AI** (в бренд-материалах **ZYRO AI**).
- Указываются точные пути к файлам, имена функций и констант, команды и ветки. Пересказывать их своими словами нельзя.
- Устаревшие сведения не повторяются. Если решение изменилось, остаётся только новое и одна строка о том, почему его поменяли.
- Секреты, токены, пароли и персональные данные в сводку не попадают.

### Обязательные пункты сводки
1. **Цель.** Главная цель Zyro AI и текущая цель сессии.
2. **Архитектура.** Frontend (статические страницы, PWA) и Backend (Cloudflare Worker), что из этого менялось.
3. **Структура и важные файлы**, которые затрагивались или важны для текущей задачи.
4. **API и интеграции.** Эндпоинты Worker, формат запросов и ответов, Turnstile, Supabase, внешние сервисы.
5. **База данных и авторизация.** Supabase Auth, хранение в `localStorage`, любые изменения.
6. **Cloudflare.** Pages, Worker, Turnstile, `_headers`, домены, деплой. Только то, что реально настроено или подтверждено.
7. **Завершённые задачи** с результатом проверки.
8. **Ошибки.** Текущие: симптом, причина, файл или функция, план исправления. Исправленные: одна строка и чем исправлено.
9. **Незавершённые функции** и их состояние.
10. **Последние изменения в коде.** Файлы, суть изменений, ветка, есть ли коммит и push.
11. **Следующие задачи и конкретный шаг продолжения.** Первое действие после сжатия: файл, функция, команда или проверка.
