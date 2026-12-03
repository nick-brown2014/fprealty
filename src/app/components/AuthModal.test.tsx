import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import AuthModal from './AuthModal'

const searchLimitNotice = /you've reached the free search limit\. sign up to continue searching/i

describe('AuthModal dismissal', () => {
  it('opens the signup form and allows dismissal by default', () => {
    const onClose = vi.fn()
    const { container } = render(<AuthModal isOpen initialSignUp onClose={onClose} />)
    expect(screen.getByRole('heading', { name: 'Sign up' })).toBeInTheDocument()
    expect(screen.queryByText(searchLimitNotice)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close modal' }))
    fireEvent.click(container.firstElementChild!)
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('prevents dismissal while locked and still allows existing users to sign in', () => {
    const onClose = vi.fn()
    const { container } = render(<AuthModal isOpen initialSignUp dismissible={false} onClose={onClose} />)
    expect(screen.getByText(searchLimitNotice)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Close modal' })).not.toBeInTheDocument()
    fireEvent.click(container.firstElementChild!)
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })
})
