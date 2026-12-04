# Список дел

Веб-приложение с общим списком задач. Можно добавить задачу, изменить её название, отметить выполнение и удалить. Список хранится в PostgreSQL и обновляется при возврате на вкладку.

При разработке применял OpenAI Codex.

## Быстрый запуск

Понадобится Docker с Compose. При первом запуске скопируйте `.env.example` в `.env` в корне репозитория. Значения из примера подходят для локального запуска.

```bash
docker compose up --build --wait
```

Откройте [http://localhost:8080](http://localhost:8080) или адрес с выбранным портом. Compose сам запустит базу и применит миграции. Для остановки выполните `docker compose down`. Задачи сохранятся в томе `pgdata`.

## Настройки .env

- `APP_PORT` — порт сайта на вашем компьютере. По умолчанию используется `8080`.
- `POSTGRES_DB`, `POSTGRES_USER` и `POSTGRES_PASSWORD` задают имя базы, пользователя и пароль при первом запуске PostgreSQL.
- `DATABASE_URL` — строка подключения для API и миграций Prisma. В шаблоне она собирается из параметров выше. Хост `db` — имя сервиса PostgreSQL в сети Compose.

## Стек

| Часть проекта | Технологии |
| --- | --- |
| `frontend/` | Интерфейс на React 19 и TypeScript. Vite собирает его для браузера. |
| `backend/` | REST API на NestJS 11 и Node.js 24. Prisma 7 сохраняет задачи в PostgreSQL 17. |
| `infra/` | Nginx направляет запросы к `/api/` в бэкенд, а остальные — на фронтенд. |

Frontend - React, Typescript.

Backend - Node.js, Nest.js, Typescript, Prisma.

Infra - nginx, PostgreSQL, Docker.