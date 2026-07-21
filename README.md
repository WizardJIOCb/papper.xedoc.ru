# Papper

Статьи, дополнительные материалы и живые эксперименты для Telegram-канала
[«Лось в проде»](https://t.me/losvprode).

Сайт: [papper.xedoc.ru](https://papper.xedoc.ru)

Счетчик, цели и параметры событий описаны в [ANALYTICS.md](ANALYTICS.md).

## Локальный запуск

```bash
npm install
npm run dev
```

Production-проверка:

```bash
npm run build
npm run preview
```

## Добавить материал

1. Скопировать `templates/article.md` в `src/content/articles/<slug>.md`.
2. Заполнить заголовок, описание, категорию и теги.
3. Оставить `status: draft`, пока материал не готов.
4. Запустить `npm run build`: схема frontmatter проверяется при сборке.
5. Поменять статус на `published` и отправить изменения в `main`.

Страница, категория, теги, поиск, RSS и sitemap обновятся автоматически.

## Добавить интерактивное демо

Статический эксперимент можно положить в `public/labs/<slug>/` и подключить к
статье:

```yaml
kind: experiment
demo:
  type: embed
  url: /labs/<slug>/index.html
  label: Открыть эксперимент
```

Он будет доступен внутри статьи и напрямую по адресу
`https://papper.xedoc.ru/labs/<slug>/`.

Для отдельного Node/Python/Go-сервиса используется свой контейнер и внутренний
порт. В Nginx добавляется `location /labs/<slug>/` с `proxy_pass`. Сам сервис
лучше держать в отдельном репозитории или каталоге, чтобы его зависимости не
влияли на сборку архива.

## Деплой

Серверный каталог: `/var/www/papper.xedoc.ru`.

```bash
cd /var/www/papper.xedoc.ru
./deploy/deploy.sh
```

Скрипт подтягивает `main`, проверяет проект, собирает новый релиз и атомарно
переключает симлинк `current`. Четыре последние сборки остаются в `.releases`
для ручного отката.
