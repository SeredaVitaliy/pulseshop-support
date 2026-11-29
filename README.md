<div align="center">

# 🛍️ PulseShop — E-Commerce Storefront & AI Support Platform

**Витрина интернет-магазина с AI-ботом поддержки (доступ к каталогу и заказам) и пультом live-оператора по WebSocket**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://pulseshop-support.netlify.app)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Realtime-010101?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.prisma.io/)

</div>

---

## 📸 Демонстрация интерфейса

<div align="center">
  <img src="docs/screenshots/demo.gif" alt="PulseShop Demo — Витрина, AI-чат и пульт оператора" width="100%" />
</div>

<details>
<summary>Посмотреть отдельные скриншоты (Витрина · AI-чат · Пульт оператора)</summary>

| Витрина магазина | Виджет AI-поддержки | Пульт оператора (Realtime) |
| :---: | :---: | :---: |
| ![Витрина](docs/screenshots/storefront.png) | ![AI-чат](docs/screenshots/ai-chat.png) | ![Пульт оператора](docs/screenshots/support-desk.png) |

</details>

---

## ✨ В чём фишка проекта

Вместо обычного учебного магазина упор сделан на **производственный контур клиентской поддержки**:

- 🤖 **AI-консультант с доступом к реальным данным:**
  - Проверяет статусы и трек-коды заказов (`#1001`, `CDEK-8842190`).
  - Подбирает товары **в наличии** по категории и бюджету, возвращая **интерактивные карточки прямо в чат** с кнопкой «В корзину».
  - Атомарно отменяет оплаченные заказы с возвратом остатков на склад (и запрещает отмену уже отправленных заказов).
  - Работает в двух режимах: **LLM Tool Calling** (`OpenAI` / `Netlify AI Gateway`) и **автономный детерминированный режим** без внешних ключей.
- ⚡ **Бесшовный Handoff на живого оператора (WebSocket):**
  - По запросу клиента тикет мгновенно переходит в статус `WAITING_OPERATOR` с кратким summary контекста.
  - Оператор в `/support` видит очередь тикетов в реальном времени, переписку и **все заказы клиента справа от чата**.
- 🧱 **Production-архитектура:**
  - Монорепозиторий (`npm workspaces`): `packages/shared` (единые `Zod`-схемы) + `apps/api` (NestJS) + `apps/web` (**Feature-Sliced Design**).

---

## 🧭 Как устроен поток обращения

```mermaid
flowchart LR
    U["Покупатель (Витрина + Чат)"] -->|WebSocket / REST| API["NestJS API + SupportGateway"]
    API --> AI["AI Support Engine (LLM Tool Calling)"]
    AI -->|Поиск товаров / Заказы| DB[("Store / PostgreSQL")]
    AI -->|Карточки товаров или статус| U
    AI -->|Эскалация: позови оператора| OP["Пульт оператора (Live Queue)"]
    OP <-->|Realtime переписка| U
```

---

## 💬 Примеры сценариев AI-бота

| Запрос в чате | Что делает система | Результат |
| :--- | :--- | :--- |
| `Где мой заказ #1001?` | Ищет заказ в базе по номеру и `customerId` | Статус `В пути` и трек-номер `CDEK-8842190` |
| `Посоветуй наушники до 15000` | Фильтрует каталог (`stock > 0`, `price <= 15000`) | Текст + интерактивные карточки товаров с кнопкой **«В корзину»** |
| `Отмени заказ #1002` | Атомарно проверяет статус и возвращает остатки | Заказ переходит в `CANCELLED` |
| `Отмени заказ #1001` | Проверяет, что заказ уже `SHIPPED` | Отказ автоотмены и предложение позвать оператора |
| `Позови оператора` | Меняет статус тикета на `WAITING_OPERATOR` | Тикет мгновенно появляется в очереди у оператора |

---

## 🗂 Структура монорепозитория

```text
pulseshop-support/
├── packages/
│   └── shared/              # Общие Zod-схемы и TypeScript-контракты API/WS
├── apps/
│   ├── api/                 # NestJS, Socket.IO Gateway, Swagger, Prisma schema, Vitest
│   └── web/                 # React 18 + TypeScript + Ant Design 5 (FSD)
│       └── src/
│           ├── app/         # Корневой layout и переключение Витрина / Оператор
│           ├── pages/       # ShopPage, SupportDeskPage
│           ├── widgets/     # ChatWidget (AI-чат с карточками товаров)
│           ├── features/    # cart (useCart, CartDrawer), orders (OrdersDrawer)
│           ├── entities/    # product (ProductCard)
│           └── shared/      # API/WebSocket клиент, конфиг, форматтеры
├── netlify/functions/       # Serverless AI Gateway функция (ai-chat.ts)
└── docker-compose.yml       # PostgreSQL 16 + API + Web
```

---

## 🚀 Быстрый старт

### Локально (Node.js 22+)

```bash
npm install
npm run build --workspace=packages/shared

# Терминал 1 — Backend (http://localhost:3001, Swagger: http://localhost:3001/api/docs)
npm run dev:api

# Терминал 2 — Frontend (http://localhost:5173)
npm run dev:web
```

> По умолчанию бот работает в автономном режиме без ключей. Чтобы включить полноценный LLM tool calling локально, скопируйте `.env.example` в `.env` и укажите `OPENAI_API_KEY`.

### Через Docker Compose

```bash
docker compose up
```

---

## 🧪 Тесты и сборка

```bash
# Интеграционные тесты API (Supertest) + 9 unit-тестов AI-бота (Vitest)
npm test

# Сборка всех пакетов монорепо
npm run build
```
