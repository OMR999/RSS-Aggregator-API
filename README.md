# 🚀 RSS Aggregator API

A professional, modular backend RSS Aggregator API built with **NestJS**, **TypeScript**, **TypeORM**, and **MySQL**. It features JWT-based authentication, personalized RSS feed subscriptions, interactive API documentation, read/unread status tracking, and background synchronization via scheduled cron jobs.

---

## 🗺️ System Architecture

The project follows a **modular architecture** design. The backend logic is organized into highly cohesive, loosely coupled modules (`UsersModule` and `FeedsModule`), ensuring scalability, clear boundaries, and clean dependency lines.

### Request-Response Flow Diagram

```mermaid
graph TD
    User([Client / Postman]) -->|HTTP Request| Main[src/main.ts]
    Main -->|Pipes & Validation| Controller{Controllers}
    Controller -->|Auth Guard| JwtGuard[JwtAuthGuard / Passport]
    JwtGuard -->|Valid Token| FeedsController[src/feeds/feeds.controller.ts]
    JwtGuard -->|Valid Token| UsersController[src/users/users.controller.ts]
    
    FeedsController -->|Injects| FeedsService[src/feeds/feeds.service.ts]
    UsersController -->|Injects| UsersService[src/users/users.service.ts]
    
    FeedsService -->|Fetches| Parser[rss-parser]
    Parser -->|Queries| RSS_Feed_URL(External RSS Endpoints)
    
    FeedsService -->|TypeORM| DB[(MySQL Database)]
    UsersService -->|TypeORM| DB
```

---

## 💾 Database Schema

The database model is designed to support multi-user subscriptions and item read status tracking without duplicating data.

```mermaid
erDiagram
    User ||--o{ Subscription : "has"
    Feed ||--o{ Subscription : "has"
    Feed ||--o{ FeedItem : "contains"
    User ||--o{ ReadStatus : "tracks"
    FeedItem ||--o{ ReadStatus : "tracks"

    User {
        int id PK
        string userName "Unique"
        string password "Hashed (bcrypt)"
    }
    Feed {
        int id PK
        string title
        string url "Unique"
        string description
        timestamp createdAt
    }
    FeedItem {
        int id PK
        string title
        string link "Indexed"
        text content
        string pubDate
        int feedId FK
    }
    Subscription {
        int id PK
        int userId FK
        int feedId FK
    }
    ReadStatus {
        int id PK
        int userId FK
        int itemId FK "Unique composite: [userId, itemId]"
    }
```

---

## 🛠️ Tech Stack & Key Libraries

- **Framework:** [NestJS](https://nestjs.com/) (V11) - A progressive Node.js framework for building efficient, reliable, and scalable server-side applications.
- **Language:** [TypeScript](https://www.typescriptlang.org/) - Structured, typed JavaScript for reliable development.
- **Database:** [MySQL](https://www.mysql.com/) (V8) - Relational DBMS for strong consistency.
- **ORM:** [TypeORM](https://typeorm.io/) - Active record and data mapper patterns implementation for SQL.
- **Authentication:** [Passport.js](http://www.passportjs.org/) & [JSON Web Tokens (JWT)](https://jwt.io/) - Robust authentication and bearer token validation.
- **Scheduler:** [@nestjs/schedule](https://docs.nestjs.com/techniques/task-scheduling) - For background RSS feeds polling and updates.
- **Parser:** [rss-parser](https://www.npmjs.com/package/rss-parser) - A lightweight XML to JSON parser for RSS feeds.
- **Documentation:** [Swagger / OpenAPI](https://swagger.io/) - Automated, interactive API documentation.

---

## ✨ Design Patterns & Clean Code Features

Hiring managers will find the following clean code practices and design patterns demonstrated in this codebase:

1. **Dependency Injection (DI) & Inversion of Control (IoC):** Built-in NestJS DI decoupling service implementations from controller routing.
2. **Modular Organization:** Separate domain folders (`src/users`, `src/feeds`) encapsulate entities, modules, services, and controllers to mimic a production-level modular monolith.
3. **Data Transfer Objects (DTOs) & Validation:** Strict typing on incoming payloads using Class-DTOs paired with `class-validator` and NestJS `ValidationPipe` to filter and secure controller endpoints.
4. **Passport Guard & Strategies:** Clean separation of auth policy via the `JwtStrategy` [src/users/jwt.strategy.ts](./src/users/jwt.strategy.ts).
5. **Scheduled Task Workers (Cron Jobs):** Background polling is handled in a decoupled way via `@Cron()` worker methods [src/feeds/feeds.service.ts](./src/feeds/feeds.service.ts).

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **MySQL** database server running locally or remotely

### 1. Installation

Clone the repository and install dependencies:

```bash
git clone <your-repository-url>
cd rss-aggregator-api
npm install
```

### 2. Environment Variables Setup

Copy the example environment configuration:

```bash
cp .env.example .env
```

Configure your credentials in the newly created `.env` file:

```env
# Database Credentials
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USER=your_db_username
DATABASE_PASSWORD=your_db_password
DATABASE_NAME=rss_aggregator

# Auth Configuration
JWT_SECRET=your_super_secure_secret_key
```

> [!NOTE]
> The database specified in `DATABASE_NAME` must be created in MySQL before starting the application.

### 3. Running the Application

```bash
# Start in development watch mode
npm run start:dev

# Start in production mode
npm run build
npm run start:prod
```

Once the application starts, open **[http://localhost:3000/api](http://localhost:3000/api)** in your browser to view the interactive Swagger API documentation.

---

## 📖 API Documentation (Swagger)

All API endpoints are fully documented with request schemas, validation parameters, and response structures.

### Users Endpoint (`/users`)
- `POST /users/signup` - Register a new user profile.
- `POST /users/login` - Authenticate credentials and receive a signed JWT token.

### Feeds Endpoint (`/feeds`)
- `POST /feeds/subscribe` *(Authenticated)* - Subscribe to an RSS feed URL. (Auto-registers the feed if it's the first subscription).
- `GET /feeds/my-subscriptions` *(Authenticated)* - Get personalized feed list with unread article status.
- `GET /feeds` *(Public)* - Get all registered feeds and items.
- `GET /feeds/:id` *(Public)* - Retrieve a single feed and its items.
- `PATCH /feeds/items/:id/read` *(Authenticated)* - Mark a specific feed article as read.
- `DELETE /feeds/unfollow/:id` *(Authenticated)* - Unsubscribe from a feed.

---

## 🕒 Background Synchronization

Background updates are managed by a scheduled cron job inside [feeds.service.ts](./src/feeds/feeds.service.ts) configured to poll external RSS sources every 10 minutes:

```typescript
@Cron(CronExpression.EVERY_10_MINUTES)
async handleCron() {
  // Syncs and parses updates from all registered feeds automatically
}
```
This demonstrates how to decouple time-consuming background update jobs from user HTTP requests.
