import { render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { usePathname } from 'next/navigation'
import MetaPixel from './MetaPixel'

vi.mock('next/navigation', () => ({ usePathname: vi.fn() }))

const pixelScript = 'script[src="https://connect.facebook.net/en_US/fbevents.js"]'

afterEach(() => {
  document.querySelector(pixelScript)?.remove()
  delete window.fbq
  delete window._fbq
})

it('does not load or send events without a pixel ID', () => {
  vi.mocked(usePathname).mockReturnValue('/')
  render(<MetaPixel />)

  expect(window.fbq).toBeUndefined()
  expect(document.querySelector(pixelScript)).toBeNull()
})

it('initializes once and sends one PageView per pathname, including back navigation', () => {
  vi.mocked(usePathname).mockReturnValue('/')
  const { rerender } = render(<MetaPixel pixelId="123" />, { reactStrictMode: true })
  expect(window.fbq?.queue).toEqual([
    ['init', '123'],
    ['track', 'PageView'],
  ])

  vi.mocked(usePathname).mockReturnValue('/search')
  rerender(<MetaPixel pixelId="123" />)
  rerender(<MetaPixel pixelId="123" />)
  vi.mocked(usePathname).mockReturnValue('/')
  rerender(<MetaPixel pixelId="123" />)

  expect(window.fbq?.queue).toEqual([
    ['init', '123'],
    ['track', 'PageView'],
    ['track', 'PageView'],
    ['track', 'PageView'],
  ])
  expect(document.querySelectorAll(pixelScript)).toHaveLength(1)
})
