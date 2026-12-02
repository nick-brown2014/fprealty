import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import SearchNav from './SearchNav'

vi.mock('next/navigation', () => ({
  usePathname: () => '/search'
}))

const buyLinks = ['/buying', 'https://www.showingnew.com/nocorealtor']
const marketLinks = [
  '/sell-your-northern-colorado-home',
  '/moving-to-fort-collins',
  '/relocating-to-northern-colorado',
  '/first-time-home-buyer-fort-collins',
  '/sell-my-house-fort-collins',
  '/fort-collins-home-values',
  '/mortgage-calculator',
]

it('groups desktop and mobile links consistently and links Contact to Fred', () => {
  render(<SearchNav />)

  const hrefsIn = (element: HTMLElement) =>
    within(element).getAllByRole('link').map(link => link.getAttribute('href'))

  expect(hrefsIn(screen.getByRole('button', { name: 'Buy' }).parentElement!)).toEqual(buyLinks)
  expect(hrefsIn(screen.getByRole('button', { name: 'Market' }).parentElement!)).toEqual(marketLinks)
  expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', 'tel:+19705108414')
  expect(screen.getByText('(970) 510-8414')).toBeInTheDocument()

  const toggle = screen.getByRole('button', { name: 'Toggle navigation' })
  fireEvent.click(toggle)
  expect(toggle).toHaveAttribute('aria-expanded', 'true')

  for (const [label, links] of [['Buy', buyLinks], ['Market', marketLinks]] as const) {
    const summary = screen.getByText(label, { selector: 'summary' })
    const details = summary.parentElement!
    expect(details).not.toHaveAttribute('open')
    fireEvent.click(summary)
    expect(details).toHaveAttribute('open')
    expect(hrefsIn(details)).toEqual(links)
  }

  fireEvent.click(within(screen.getByText('Market', { selector: 'summary' }).parentElement!).getByRole('link', { name: 'Calculator' }))
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
})
