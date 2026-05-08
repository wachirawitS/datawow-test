# DataWow Full-Stack Assignment

A concert ticket reservation system built with **Next.js 16** (frontend) and **NestJS** (backend), featuring JWT authentication, role-based access control, and pessimistic locking to prevent race conditions.

---

## Quick Start (Docker)

> Prerequisites: [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

```bash
git clone https://github.com/wachirawitS/datawow-test.git
cd datawow-test
docker compose up --build
```

| Service  | URL                          |
|----------|------------------------------|
| Frontend | http://localhost:3001        |
| Backend  | http://localhost:3000        |
| Swagger  | http://localhost:3000/docs   |

The first run automatically:
1. Waits for PostgreSQL to be healthy
2. Runs all database migrations
3. Seeds a default **admin** account

**Default admin credentials**
```
Email:    admin@example.com
Password: admin1234
```

---

## Manual Setup (Local Development)

### Prerequisites

- Node.js 20+
- PostgreSQL 16 running locally

### Backend

```bash
cd backend
cp .env.example .env        # edit DB credentials if needed
npm install
npm run migration:run       # apply migrations
npm run seed                # create admin account
npm run start:dev           # starts on http://localhost:3000
```

### Frontend

```bash
cd frontend
cp .env.example .env.local  # edit NEXT_PUBLIC_API_URL if needed
npm install
npm run dev                 # starts on http://localhost:3000 (Next.js default)
```

---

## Architecture Overview

```
datawow-test/
├── backend/          # NestJS REST API
│   ├── src/
│   │   ├── auth/         # JWT login & register, Guards, Decorators
│   │   ├── users/        # User entity & service
│   │   ├── concerts/     # Concert CRUD (Admin only for write)
│   │   ├── reservations/ # Reserve / Cancel / History
│   │   └── database/
│   │       ├── migrations/   # TypeORM versioned migrations
│   │       └── seeds/        # Admin account seeder
│   └── Dockerfile
├── frontend/         # Next.js 16 App Router
│   ├── app/
│   │   ├── (auth)/       # Login & Signup pages (no sidebar)
│   │   └── (dashboard)/  # Protected pages with sidebar layout
│   │       ├── admin/    # Home (CRUD), History (audit trail)
│   │       └── user/     # Concert list with Reserve / Cancel
│   ├── components/       # Shared UI components
│   ├── hooks/            # useAuth (client-side JWT decode)
│   ├── lib/              # API client, auth helpers, typed API functions
│   └── Dockerfile
└── docker-compose.yml
```

### Request Flow

```
Browser → Next.js (3001) → NestJS (3000) → PostgreSQL (5432)
```

- All API calls are made from the **browser** directly to the NestJS backend
- The JWT token is stored in `localStorage` and attached via `Authorization: Bearer` header
- The backend validates the token with `JwtAuthGuard` and enforces roles with `RolesGuard`

---

## Library List

### Backend

| Library | Purpose |
|---------|---------|
| `@nestjs/core` + `@nestjs/common` | NestJS framework |
| `@nestjs/jwt` | JWT signing & verification |
| `@nestjs/typeorm` + `typeorm` | ORM & database migrations |
| `pg` | PostgreSQL driver |
| `bcrypt` | Password hashing |
| `class-validator` + `class-transformer` | Request body validation |
| `@nestjs/swagger` | API documentation (Swagger UI) |

### Frontend

| Library | Purpose |
|---------|---------|
| `next` 16 | React framework with App Router |
| `react-hook-form` | Form state management |
| `zod` v4 | Schema validation |
| `@hookform/resolvers` | Bridge between Zod and React Hook Form |
| `tailwindcss` v4 | Utility-first CSS |

---

## API Endpoints

### Auth
| Method | Path | Role | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | Public | Register new user (role: USER) |
| POST | `/auth/login` | Public | Login, returns JWT |

### Concerts
| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/concerts` | ADMIN, USER | List all concerts |
| POST | `/concerts` | ADMIN | Create concert |
| DELETE | `/concerts/:id` | ADMIN | Delete concert |

### Reservations
| Method | Path | Role | Description |
|--------|------|------|-------------|
| POST | `/reservations` | USER | Reserve a seat (1 per concert) |
| DELETE | `/reservations/:id` | USER | Cancel reservation |
| GET | `/reservations/mine` | USER | My reservation history |
| GET | `/reservations` | ADMIN | All reservations (audit trail) |

---

## Running Tests

### Backend Unit Tests

```bash
cd backend
npm run test            # run all unit tests
npm run test:cov        # with coverage report
npm run test:e2e        # end-to-end tests
```

### Frontend

```bash
cd frontend
npm run lint            # ESLint check
```

---

## Bonus: Design Decisions

### Performance Optimization

For high traffic / large datasets:

- **Database indexes** on `reservations(userId, concertId, status)` and `concerts(createdAt)` to speed up common queries
- **Redis caching** for the `GET /concerts` list (invalidated on create/delete)
- **CDN** (e.g., Cloudflare) in front of the Next.js frontend to serve static assets and cached pages
- **Horizontal scaling** of the NestJS backend behind a load balancer; stateless JWT means no sticky sessions needed

### Concurrency Control (Race Conditions)

The `reserve()` method uses **pessimistic write locking** (`SELECT ... FOR UPDATE`) inside a database transaction:

```typescript
const concert = await manager.findOne(Concert, {
  where: { id: dto.concertId },
  lock: { mode: 'pessimistic_write' },
});
```

This ensures that when 1,000 users simultaneously try to book the last seat:
1. Only one transaction acquires the row lock at a time
2. Each subsequent transaction reads the updated `reservedSeats` count
3. Any transaction that sees `reservedSeats >= totalSeats` throws `ConflictException`
4. No over-booking is possible — guaranteed at the database level
