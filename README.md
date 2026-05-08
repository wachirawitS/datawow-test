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

### 1. Performance Optimization

> How would you optimize the website if the dataset becomes massive and high traffic starts slowing down the site?

#### Database Indexing

Adding the right indexes is the highest-ROI step before anything else.

```sql
-- Speed up "find my reservations" and the uniqueness check (one active reservation per user per concert)
CREATE INDEX idx_reservations_user_concert ON reservations (user_id, concert_id, status);

-- Speed up the admin history page which orders by newest first
CREATE INDEX idx_reservations_created_at ON reservations (created_at DESC);

-- Speed up concert list sorted by creation date
CREATE INDEX idx_concerts_created_at ON concerts (created_at DESC);
```

Without these, every reservation lookup performs a full-table scan. With them, PostgreSQL resolves the query via index seek — query time drops from O(n) to O(log n) at any scale.

#### Caching with Redis

Not every request needs to hit the database. Read-heavy, infrequently-changing data is a good candidate for caching.

| Data | Cache TTL | Invalidation trigger |
|------|-----------|----------------------|
| `GET /concerts` list | 60 s | Admin creates or deletes a concert |
| Individual concert detail | 120 s | Concert updated or deleted |
| Reservation count per concert | 5 s | Any reservation is made or cancelled |

Implementation strategy in NestJS:

```typescript
// Cache-aside pattern: read cache first, fall back to DB, then repopulate
async getConcerts(): Promise<Concert[]> {
  const cached = await this.redis.get('concerts:all');
  if (cached) return JSON.parse(cached);

  const concerts = await this.concertRepo.find({ order: { createdAt: 'DESC' } });
  await this.redis.set('concerts:all', JSON.stringify(concerts), 'EX', 60);
  return concerts;
}
```

For reservation counts that need near-real-time accuracy, a shorter TTL (5 s) limits the blast radius of stale data without eliminating the cache benefit entirely.

#### CDN for the Frontend

Static assets (JS bundles, CSS, images, fonts) are served from the Next.js server by default. Under high load this is wasteful. Placing a CDN in front of the frontend:

- Serves static assets from edge nodes geographically close to the user — latency drops from ~100 ms to ~5 ms
- Reduces origin load by offloading ~80–90% of static requests
- Next.js's `Cache-Control: public, max-age=31536000, immutable` on hashed assets means CDN nodes can cache indefinitely

For dynamic pages (SSR), CDN edge caching with a short TTL (10–30 s) or stale-while-revalidate can dramatically reduce origin hits during traffic spikes.

#### Horizontal Scaling of the Backend

The NestJS API is stateless — authentication is JWT-based, so no session affinity is needed. This allows running multiple backend replicas behind a load balancer:

```
[Load Balancer]
   ├── NestJS instance 1
   ├── NestJS instance 2
   └── NestJS instance N
        └── Shared PostgreSQL (+ Read Replica for heavy reads)
```

A **read replica** handles all `SELECT` queries (concert lists, reservation history), keeping the primary database free for writes. This is especially effective for the admin history page which is read-only but can return thousands of rows.

#### Pagination

`GET /concerts` and `GET /reservations` should never return unbounded result sets. Cursor-based pagination is preferred over offset for large tables:

```
GET /reservations?cursor=<last_seen_id>&limit=50
```

Offset pagination (`LIMIT 50 OFFSET 10000`) becomes slow as the offset grows because the database still scans the skipped rows. Cursor pagination always seeks to a known row via index, making it O(log n) regardless of page number.

---

### 2. Concurrency Control — Race Conditions

> How do you handle 1,000 users trying to reserve the last 10 seats at the exact same millisecond?

#### The Problem

Without protection, two transactions can read `reservedSeats = 9` simultaneously, both decide there is one seat left, and both insert a reservation — resulting in `reservedSeats = 11` when `totalSeats = 10`. This is a classic **lost update** problem.

#### Current Implementation: Pessimistic Locking

The `reserve()` method wraps the entire operation in a transaction and acquires an **exclusive row lock** on the concert row before reading the seat count:

```typescript
await this.dataSource.transaction(async (manager) => {
  // SELECT ... FOR UPDATE — only one transaction holds this lock at a time
  const concert = await manager.findOne(Concert, {
    where: { id: dto.concertId },
    lock: { mode: 'pessimistic_write' },
  });

  if (concert.reservedSeats >= concert.totalSeats) {
    throw new ConflictException('Concert is fully booked');
  }

  // Check for duplicate reservation
  const existing = await manager.findOne(Reservation, {
    where: { userId, concertId: dto.concertId, status: 'ACTIVE' },
  });
  if (existing) throw new ConflictException('Already reserved');

  // Safe to write — lock is held
  concert.reservedSeats += 1;
  await manager.save(concert);
  return manager.save(manager.create(Reservation, { userId, concertId: dto.concertId }));
});
```

**What happens when 1,000 requests arrive simultaneously:**

1. All 1,000 transactions try to acquire `SELECT ... FOR UPDATE` on the same concert row
2. PostgreSQL queues them — only one holds the lock at any point in time
3. Transaction 1 succeeds (seats 1–1), releases the lock
4. Transaction 2 acquires the lock, reads the updated count, succeeds (seat 2), releases
5. …this continues until `reservedSeats === totalSeats`
6. Transactions 11–1000 read the full count and receive `ConflictException` — no over-booking

**Guarantee:** Because the lock is held for the duration of the transaction, there is no window in which two concurrent transactions can both see available capacity and both succeed beyond the limit. The database enforces this at the storage engine level, regardless of application-level concurrency.

#### Alternative: Optimistic Locking

Pessimistic locking serializes all reservations for the same concert, which creates a queue under high load. An alternative is **optimistic locking** using a version counter:

```typescript
@VersionColumn()
version: number;

// In the service:
const concert = await repo.findOne({ where: { id } }); // no lock
concert.reservedSeats += 1;
await repo.save(concert); // throws OptimisticLockVersionMismatchError if version changed
```

If two transactions read `version = 5` simultaneously, only the first `UPDATE WHERE version = 5` succeeds. The second finds `version = 6` and retries. Optimistic locking is better for **low-contention** scenarios (most of the time seats are available). For the "last 10 seats with 1,000 simultaneous users" scenario, pessimistic locking is more appropriate because the retry storm from optimistic locking would amplify load rather than reduce it.

#### Alternative: Message Queue

For extreme scale, a **message queue** (e.g., Redis LPUSH / BRPOP, or RabbitMQ) serializes reservations without holding database locks:

```
1,000 users → [Queue] → single consumer → DB write (no lock contention)
```

The consumer processes one reservation at a time in FIFO order. Advantages: no lock queuing in the database, the queue absorbs traffic spikes, and failed reservations can be retried. Trade-off: the reservation is no longer synchronous — the user receives a "queued" acknowledgement and must poll or receive a webhook when confirmed. For a concert ticketing system where instant confirmation is expected, this UX trade-off may not be acceptable unless combined with a reservation hold/confirm flow.
