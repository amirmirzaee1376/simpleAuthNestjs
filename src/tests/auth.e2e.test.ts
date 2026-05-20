import type { INestApplication } from '@nestjs/common'
import { Test, type TestingModule } from '@nestjs/testing'
import request from 'supertest'
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
} from 'vitest'

import { AppModule } from '../app.module'
import type { AppDatabase } from '../database/database.service'
import {
  cleanupDatabase,
  createTestUser,
  getTestDatabase,
} from './setup/database-test-helpers'

describe('Auth E2E', () => {
  let app: INestApplication
  let db: AppDatabase

  beforeAll(async () => {
    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      }).compile()

    app = moduleFixture.createNestApplication()

    await app.init()

    db = getTestDatabase(app)

    await cleanupDatabase(db)
  })

  afterEach(async () => {
    await cleanupDatabase(db)
  })

  afterAll(async () => {
    await cleanupDatabase(db)
    await app.close()
  })

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200)

      expect(response.body.message).toBe('OK')
      expect(response.body.status).toBe('ok')
      expect(response.body.timestamp).toBeDefined()
    })
  })

  describe('POST /auth/register', () => {
    it('should register a new user and return access token', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test@example.com',
          username: 'testuser',
          password: 'password123',
          firstName: 'Amir',
          lastName: 'Test',
        })
        .expect(201)

      expect(response.body.message).toBe(
        'User registered successfully'
      )

      expect(response.body.data.user).toBeDefined()
      expect(response.body.data.accessToken).toBeDefined()

      expect(response.body.data.user.email).toBe('test@example.com')
      expect(response.body.data.user.username).toBe('testuser')
      expect(response.body.data.user.firstName).toBe('Amir')
      expect(response.body.data.user.lastName).toBe('Test')

      expect(response.body.data.user.passwordHash).toBeUndefined()
    })

    it('should reject duplicate email or username', async () => {
      await createTestUser(db, {
        email: 'duplicate@example.com',
        username: 'duplicateuser',
      })

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'duplicate@example.com',
          username: 'newuser',
          password: 'password123',
        })
        .expect(409)

      expect(response.body.error.message).toBe(
        'Email or username already exists'
      )
      expect(response.body.error.code).toBe('CONFLICT')
      expect(response.body.error.statusCode).toBe(409)
    })

    it('should reject invalid register input', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'wrong-email',
          username: 'ab',
          password: '123',
        })
        .expect(400)

      expect(response.body.error.message).toBe('Validation Error')
      expect(response.body.error.code).toBe('VALIDATION_ERROR')
      expect(response.body.error.statusCode).toBe(400)

      expect(response.body.error.details.email).toBeDefined()
      expect(response.body.error.details.username).toBeDefined()
      expect(response.body.error.details.password).toBeDefined()
    })
  })

  describe('POST /auth/login', () => {
    it('should login with email and return access token', async () => {
      const testUser = await createTestUser(db, {
        email: 'login@example.com',
        username: 'loginuser',
        password: 'password123',
      })

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          identifier: testUser.user.email,
          password: testUser.password,
        })
        .expect(200)

      expect(response.body.message).toBe(
        'User logged in successfully'
      )

      expect(response.body.data.user.email).toBe(testUser.user.email)
      expect(response.body.data.user.username).toBe(
        testUser.user.username
      )
      expect(response.body.data.user.passwordHash).toBeUndefined()
      expect(response.body.data.accessToken).toBeDefined()
    })

    it('should login with username and return access token', async () => {
      const testUser = await createTestUser(db, {
        email: 'username-login@example.com',
        username: 'username_login_user',
        password: 'password123',
      })

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          identifier: testUser.user.username,
          password: testUser.password,
        })
        .expect(200)

      expect(response.body.message).toBe(
        'User logged in successfully'
      )

      expect(response.body.data.user.email).toBe(testUser.user.email)
      expect(response.body.data.user.username).toBe(
        testUser.user.username
      )
      expect(response.body.data.accessToken).toBeDefined()
    })

    it('should reject invalid credentials', async () => {
      const testUser = await createTestUser(db, {
        email: 'wrong-password@example.com',
        username: 'wrongpassworduser',
        password: 'password123',
      })

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          identifier: testUser.user.email,
          password: 'wrongpassword',
        })
        .expect(401)

      expect(response.body.error.message).toBe('Invalid credentials')
      expect(response.body.error.code).toBe('UNAUTHORIZED')
      expect(response.body.error.statusCode).toBe(401)
    })

    it('should reject invalid login input', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          identifier: '',
          password: '123',
        })
        .expect(400)

      expect(response.body.error.message).toBe('Validation Error')
      expect(response.body.error.code).toBe('VALIDATION_ERROR')
      expect(response.body.error.details.identifier).toBeDefined()
      expect(response.body.error.details.password).toBeDefined()
    })
  })

  describe('GET /auth/me', () => {
    it('should return current user when access token is valid', async () => {
      const registerResponse = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'me@example.com',
          username: 'meuser',
          password: 'password123',
          firstName: 'Current',
          lastName: 'User',
        })
        .expect(201)

      const accessToken = registerResponse.body.data.accessToken

      const response = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)

      expect(response.body.message).toBe(
        'Current user fetched successfully'
      )

      expect(response.body.data.user.email).toBe('me@example.com')
      expect(response.body.data.user.username).toBe('meuser')
      expect(response.body.data.user.passwordHash).toBeUndefined()
    })

    it('should reject request without access token', async () => {
      const response = await request(app.getHttpServer())
        .get('/auth/me')
        .expect(401)

      expect(response.body.error.message).toBe('Missing access token')
      expect(response.body.error.code).toBe('UNAUTHORIZED')
      expect(response.body.error.statusCode).toBe(401)
    })

    it('should reject request with invalid access token', async () => {
      const response = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401)

      expect(response.body.error.message).toBe(
        'Invalid or expired access token'
      )
      expect(response.body.error.code).toBe('UNAUTHORIZED')
      expect(response.body.error.statusCode).toBe(401)
    })
  })
})