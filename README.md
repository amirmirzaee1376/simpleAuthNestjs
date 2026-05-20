# NestJS Auth API

A simple authentication API built with NestJS, TypeScript, PostgreSQL, Drizzle ORM, Joi validation, bcrypt password hashing, and JWT access tokens.

## Features

- User registration
- User login with email or username
- JWT access token authentication
- Protected `/auth/me` route
- Password hashing with bcrypt
- Joi-based request validation
- PostgreSQL database with Drizzle ORM
- Real database migrations with Drizzle Kit
- Clean three-layer architecture
- Unit and E2E tests with Vitest

## Tech Stack

- Node.js
- NestJS
- TypeScript
- PostgreSQL
- Neon Database
- Drizzle ORM
- Drizzle Kit
- Joi
- bcrypt
- JWT
- Vitest
- Supertest

## Project Structure

```txt
src/
├── common/
├── config/
├── database/
├── health/
└── modules/
    └── auth/
        ├── presentation/
        ├── application/
        ├── domain/
        └── infrastructure/