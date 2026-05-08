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

ในกรณีแรกสิ่งที่ทำง่ายที่สุด คือการทำ Indexing database โดยเลือก field ที่มีการใช้ค้นหาบ่อยๆ ครับ

### Database Complex Query

หากมีการ Join ที่ซับซ้อนมากและกระทบกับ Performance อาจจะพิจารณาการทำ Read Model โดยเฉพาะเพื่อ Query ออกมาแสดงผลได้เลย แต่จะมีความยากในการ implement

### Database Replication

หากมีการอ่านที่เยอะมาก หรือมีการทำ Report แล้วไม่อยากให้ส่งผลกระทบกับ Primary DB การทำ Repication ก็จะช่วยเรื่องนี้ได้ครับ

#### Caching with Redis

ในกรณีที่มีการดึงข้อมูลที่เหมือนๆ กัน หรือเป็นข้อมูลที่ไม่ได้มีการเปลี่ยนแปลงบ่อย การทำ Caching ไว้ที่ Redis สำหรับการตอบกลับเลย ก็จะลดจำนวนการ Process ของ Service ลดการเข้าถึง Database ได้

#### CDN for the Frontend

กรณีการเข้ารูปภาพที่ใช้บ่อยๆ อาจจะพิจาณาการใช้ CDN (AWS Cloudfront) มาเพื่อช่วยให้เข้าถึงได้เร็ว หรือกรณีที่ภาพมีความใหญ่ เราอาจจะมี Background Async Image Processing สำหรับทำ Thumnail (S3 + SQS + Lambda) แล้วใช้ภาพ Thumnail แทนภาพจริง

#### Horizontal Scaling of the Backend

กรณีหากมี User ใช้งานเยอะๆ อาจจะพิจารณาการทำ Horizontal Scaling สำหรับขยาย Service (AWS ASG + AWS ELB)

#### Pagination

การทำ Pagination เพื่อจำกัดขนาดของ Response ก็จะช่วยเรื่อง Performance

---

### 2. Concurrency Control — Race Conditions

> How do you handle 1,000 users trying to reserve the last 10 seats at the exact same millisecond?

#### Pessimistic Locking

วิธีที่ใช้ใน Project นี้คือการทำ **Pessimistic Locking** (`SELECT ... FOR UPDATE`) ครับ โดยก่อนที่จะตรวจสอบว่าที่นั่งเหลือพอไหม จะล็อก row นั้นไว้ก่อน ทำให้ Transaction อื่นต้องรอจนกว่าจะปล่อย Lock ป้องกันการอ่านค่าซ้ำกันพร้อมกัน และไม่มีทางเกิด Overbooking ได้

#### Message Queue

สำหรับ Scale ที่ใหญ่มากๆ อาจพิจารณาใช้ **Message Queue** (เช่น SQS หรือ RabbitMQ) ให้ทุก Request ไปเข้าคิวก่อน แล้วมี Consumer ดึงออกมาประมวลผลทีละรายการ วิธีนี้ช่วยลด Lock Contention ที่ Database ได้ดี แต่การจองจะกลายเป็น Async ผู้ใช้จะยังไม่รู้ผลทันที ซึ่งอาจไม่เหมาะกับระบบที่ต้องการ Confirm แบบ Real-time


