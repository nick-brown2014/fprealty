import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { POST } from '@/app/api/auth/signup/route'
import { prismaMock } from '../../setup'
import { after, NextRequest } from 'next/server'

const { sendEmail } = vi.hoisted(() => ({ sendEmail: vi.fn() }))

vi.mock('next/server', async (importOriginal) => ({
  ...await importOriginal<typeof import('next/server')>(),
  after: vi.fn()
}))

vi.mock('resend', () => ({
  Resend: class {
    emails = { send: sendEmail }
  }
}))

describe('POST /api/auth/signup', () => {
  const schedule = vi.mocked(after)
  const fetchContact = vi.mocked(fetch)

  beforeEach(() => {
    schedule.mockReset()
    sendEmail.mockReset().mockResolvedValue({ error: null })
    fetchContact.mockReset().mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubEnv('RESEND_API_KEY', 'test-resend-key')
    vi.stubEnv('RESEND_FROM_EMAIL', 'noreply@example.com')
    vi.stubEnv('GHL_CONTACTS_WRITE', 'test-ghl-token')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('returns 400 when required fields are missing', async () => {
    const req = new NextRequest('http://localhost', {
      method: 'POST',
      body: JSON.stringify({ email: 'test@test.com' })
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('All fields are required')
  })

  it('validates email format', async () => {
    const req = new NextRequest('http://localhost', {
      method: 'POST',
      body: JSON.stringify({
        email: 'invalid-email',
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890'
      })
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Please provide a valid email address')
  })

  it('enforces password length requirement', async () => {
    const req = new NextRequest('http://localhost', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@test.com',
        password: 'Short1',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890'
      })
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Password must be at least 8 characters long')
  })

  it('requires lowercase letter in password', async () => {
    const req = new NextRequest('http://localhost', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@test.com',
        password: 'TEST1234!',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890'
      })
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Password must contain at least one lowercase letter')
  })

  it('requires uppercase letter in password', async () => {
    const req = new NextRequest('http://localhost', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@test.com',
        password: 'test1234!',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890'
      })
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Password must contain at least one uppercase letter')
  })

  it('requires number in password', async () => {
    const req = new NextRequest('http://localhost', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@test.com',
        password: 'TestTest!',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890'
      })
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Password must contain at least one number')
  })

  it('validates phone number format', async () => {
    const req = new NextRequest('http://localhost', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@test.com',
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '123'
      })
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Please provide a valid 10-digit phone number')
  })

  it('prevents duplicate email registration', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'existing-user',
      email: 'test@test.com',
      password: 'hashed',
      firstName: 'John',
      lastName: 'Doe',
      phoneNumber: '1234567890',
      emailOptIn: false,
      isAdmin: false,
      resetToken: null,
      resetTokenExpiry: null,
      createdAt: new Date(),
      updatedAt: new Date()
    })

    const req = new NextRequest('http://localhost', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@test.com',
        password: 'Test123!',
        firstName: 'Jane',
        lastName: 'Smith',
        phoneNumber: '9876543210'
      })
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toContain('email already exists')
    expect(schedule).not.toHaveBeenCalled()
  })

  it('prevents duplicate phone number registration', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null)
    prismaMock.user.findFirst.mockResolvedValue({
      id: 'existing-user',
      email: 'existing@test.com',
      password: 'hashed',
      firstName: 'John',
      lastName: 'Doe',
      phoneNumber: '1234567890',
      emailOptIn: false,
      isAdmin: false,
      resetToken: null,
      resetTokenExpiry: null,
      createdAt: new Date(),
      updatedAt: new Date()
    })

    const req = new NextRequest('http://localhost', {
      method: 'POST',
      body: JSON.stringify({
        email: 'new@test.com',
        password: 'Test123!',
        firstName: 'Jane',
        lastName: 'Smith',
        phoneNumber: '1234567890'
      })
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toContain('phone number already exists')
  })

  it('creates user with hashed password', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null)
    prismaMock.user.findFirst.mockResolvedValue(null)
    prismaMock.user.create.mockResolvedValue({
      id: 'new-user-id',
      email: 'test@test.com',
      password: 'hashed-password',
      firstName: 'John',
      lastName: 'Doe',
      phoneNumber: '1234567890',
      emailOptIn: true,
      isAdmin: false,
      resetToken: null,
      resetTokenExpiry: null,
      createdAt: new Date(),
      updatedAt: new Date()
    })

    const req = new NextRequest('http://localhost', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@test.com',
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
        emailOptIn: true
      })
    })
    const res = await POST(req)
    expect(res.status).toBe(201)
    expect(prismaMock.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'test@test.com',
          firstName: 'John',
          lastName: 'Doe'
        })
      })
    )

    expect(sendEmail).not.toHaveBeenCalled()
    expect(fetchContact).not.toHaveBeenCalled()
    expect(schedule).toHaveBeenCalledTimes(1)
    const notify = schedule.mock.calls[0][0] as () => Promise<void>
    await notify()
    expect(sendEmail).toHaveBeenCalledWith({
      from: 'noreply@example.com',
      to: ['fred@nocorealtor.com'],
      subject: 'New website signup - Porter Real Estate',
      text: 'Name: John Doe\nEmail: test@test.com\nPhone: 1234567890'
    })
    expect(fetchContact).toHaveBeenCalledWith('https://services.leadconnectorhq.com/contacts/', expect.objectContaining({
      method: 'POST',
      headers: {
        Authorization: 'Bearer test-ghl-token',
        Version: '2021-07-28',
        'Content-Type': 'application/json'
      }
    }))
    expect(JSON.parse(fetchContact.mock.calls[0][1]?.body as string)).toEqual({
      locationId: 'zGwqa9Oyk55imvfPlRzO',
      firstName: 'John',
      lastName: 'Doe',
      email: 'test@test.com',
      phone: '1234567890',
      source: 'Website Signup',
      tags: ['website signup']
    })
  })

  it('defaults emailOptIn to false when not provided', async () => {
    sendEmail.mockResolvedValue({ error: { name: 'validation_error' } })
    fetchContact.mockResolvedValue(new Response(null, { status: 403 }))
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})

    prismaMock.user.findUnique.mockResolvedValue(null)
    prismaMock.user.findFirst.mockResolvedValue(null)
    prismaMock.user.create.mockResolvedValue({
      id: 'new-user-id',
      email: 'test@test.com',
      password: 'hashed-password',
      firstName: 'John',
      lastName: 'Doe',
      phoneNumber: '1234567890',
      emailOptIn: false,
      isAdmin: false,
      resetToken: null,
      resetTokenExpiry: null,
      createdAt: new Date(),
      updatedAt: new Date()
    })

    const req = new NextRequest('http://localhost', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@test.com',
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890'
      })
    })
    const res = await POST(req)
    expect(res.status).toBe(201)
    expect(prismaMock.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          emailOptIn: false
        })
      })
    )

    const notify = schedule.mock.calls[0][0] as () => Promise<void>
    await expect(notify()).resolves.toBeUndefined()
    expect(log).toHaveBeenCalledWith('Signup notification email failed:', expect.any(Error))
    expect(log).toHaveBeenCalledWith('Signup GoHighLevel contact creation failed:', expect.any(Error))
  })
})
