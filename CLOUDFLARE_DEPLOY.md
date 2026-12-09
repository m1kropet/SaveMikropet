# Публикация SaveMikropet через Cloudflare

В репозитории уже настроен Cloudflare Worker: `wrangler.toml` собирает статические файлы игры, а `worker/worker.js` направляет WebSocket в Durable Object `GameHub`. Это сохраняет онлайн-комнаты и общий игровой сервер без постоянно включённого ПК.

## Однократная настройка

1. Создайте аккаунт Cloudflare: https://dash.cloudflare.com/
2. Откройте **Workers & Pages → Overview** и скопируйте **Account ID**.
3. Откройте **My Profile → API Tokens → Create Token**. Создайте токен с разрешениями для Workers: **Edit** (и доступом к нужному аккаунту). Не отправляйте токен в чат и не добавляйте его в исходники.
4. В GitHub откройте **SaveMikropet → Settings → Secrets and variables → Actions → New repository secret**.
5. Добавьте два секрета:
   - `CLOUDFLARE_API_TOKEN` — созданный API token.
   - `CLOUDFLARE_ACCOUNT_ID` — Account ID из панели Cloudflare.

## Публикация

После слияния мобильного обновления в `main` откройте вкладку **Actions** и запустите workflow **Deploy SaveMikropet to Cloudflare** (или сделайте новый push в main). Workflow сначала запускает `npm test`, затем выполняет `wrangler deploy`.

При первом успешном развёртывании Cloudflare выдаст адрес вида:

`https://savemikropet.<ваш-поддомен>.workers.dev`

Проверьте его и endpoint `/healthz`. После этого откройте адрес в Chrome на Android → меню ⋮ → **Установить приложение** / **Добавить на главный экран**.

## Важные замечания

- В `wrangler.toml` уже есть Durable Object binding и SQLite migration для `GameHub`; не создавайте второй Worker вручную с другим именем.
- OAuth Client ID Twitch/Google уже передаются Worker-ом из `wrangler.toml`. Redirect URL в соответствующих OAuth-консолях должен совпадать с опубликованным HTTPS-адресом игры.
- Service Worker PWA не кеширует динамический `/js/config.js`, чтобы OAuth-настройки не устаревали.
- Не публикуйте API token, приватные ключи или другие секреты в GitHub-файлах.
