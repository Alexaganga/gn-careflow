# GN CareFlow

Smart Patient Registration and Hospital Flow Management.

## Architecture

- Frontend: Next.js, TypeScript, Tailwind CSS
- Backend: NestJS
- Database: PostgreSQL
- ORM: Prisma
- Real-time infrastructure: Socket.IO
- Cache: Redis
- Monitoring: Grafana and Prometheus
- Frontend hosting: Vercel
- Backend hosting: Separate Node.js hosting

## Development

### Frontend

npm run dev

### Backend

cd backend
cp .env.example .env
# Configure DATABASE_URL and JWT_SECRET

### Infrastructure

From the project root:

docker compose up -d

### Database

cd backend
npx prisma generate
npx prisma migrate dev --name initial_schema

### Start backend

npm run start:dev

## Frontend

http://localhost:3000

## Backend

http://localhost:4000/api/v1

## Monitoring

Grafana: http://localhost:3001
Prometheus: http://localhost:9090

## Important

This repository starts a development scaffold. It is not
a completed or production-ready hospital information system.

Authentication, authorization, registration workflows,
duplicate matching, queue transactions, audit enforcement,
monitoring exporters, backups, and integration testing
must be implemented and verified before deployment.

Use fictional patient data during development.
