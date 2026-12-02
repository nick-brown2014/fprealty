import { after, NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { Resend } from 'resend'

type SignupContact = {
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
}

const GHL_LOCATION_ID = 'zGwqa9Oyk55imvfPlRzO'

async function sendSignupEmail({ firstName, lastName, email, phoneNumber }: SignupContact) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) throw new Error('RESEND_API_KEY not configured')

  const resend = new Resend(apiKey)
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || 'Fred Porter Real Estate <noreply@alerts.nocorealtor.com>',
    to: ['fred@nocorealtor.com'],
    subject: 'New website signup - Porter Real Estate',
    text: `Name: ${firstName} ${lastName}\nEmail: ${email}\nPhone: ${phoneNumber}`
  })

  if (error) throw new Error(error.name)
}

async function createSignupContact({ firstName, lastName, email, phoneNumber }: SignupContact) {
  const token = process.env.GHL_CONTACTS_WRITE
  if (!token) throw new Error('GHL_CONTACTS_WRITE not configured')

  const response = await fetch('https://services.leadconnectorhq.com/contacts/', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Version: '2021-07-28',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      locationId: GHL_LOCATION_ID,
      firstName,
      lastName,
      email,
      phone: phoneNumber,
      source: 'Website Signup',
      tags: ['website signup']
    }),
    signal: AbortSignal.timeout(10_000)
  })

  if (!response.ok) throw new Error(`HTTP ${response.status}`)
}

export async function POST(request: NextRequest) {
  try {
    const { email, password, firstName, lastName, phoneNumber, emailOptIn } = await request.json()

    // Validate input
    if (!email || !password || !firstName || !lastName || !phoneNumber) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address' },
        { status: 400 }
      )
    }

    // Validate password strength
    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long' },
        { status: 400 }
      )
    }
    if (!/(?=.*[a-z])/.test(password)) {
      return NextResponse.json(
        { error: 'Password must contain at least one lowercase letter' },
        { status: 400 }
      )
    }
    if (!/(?=.*[A-Z])/.test(password)) {
      return NextResponse.json(
        { error: 'Password must contain at least one uppercase letter' },
        { status: 400 }
      )
    }
    if (!/(?=.*\d)/.test(password)) {
      return NextResponse.json(
        { error: 'Password must contain at least one number' },
        { status: 400 }
      )
    }

    // Validate phone number
    const phoneDigits = phoneNumber.replace(/\D/g, '')
    if (phoneDigits.length < 10) {
      return NextResponse.json(
        { error: 'Please provide a valid 10-digit phone number' },
        { status: 400 }
      )
    }

    // Check if user already exists by email
    const existingUserByEmail = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUserByEmail) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in or use a different email.' },
        { status: 400 }
      )
    }

    // Check if user already exists by phone number
    const existingUserByPhone = await prisma.user.findFirst({
      where: { phoneNumber }
    })

    if (existingUserByPhone) {
      return NextResponse.json(
        { error: 'An account with this phone number already exists. Please use a different phone number.' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        phoneNumber,
        emailOptIn: emailOptIn || false
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        emailOptIn: true,
        createdAt: true
      }
    })

    after(async () => {
      const [notification, contact] = await Promise.allSettled([
        sendSignupEmail(user),
        createSignupContact(user)
      ])
      if (notification.status === 'rejected') {
        console.error('Signup notification email failed:', notification.reason)
      }
      if (contact.status === 'rejected') {
        console.error('Signup GoHighLevel contact creation failed:', contact.reason)
      }
    })

    return NextResponse.json(
      {
        message: 'User created successfully',
        user
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Sign up error:', error)
    console.error('Error details:', JSON.stringify(error, null, 2))
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}