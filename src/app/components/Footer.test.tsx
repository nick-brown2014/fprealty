import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import Footer from './Footer'

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ openAuthModal: vi.fn() })
}))

it('links the public contact address to Fred', () => {
  render(<Footer />)

  expect(screen.getByRole('link', { name: 'fred@nocorealtor.com' }))
    .toHaveAttribute('href', 'mailto:fred@nocorealtor.com')
})
