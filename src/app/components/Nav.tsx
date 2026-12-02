'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type NavLink = { label: string; href: string; external?: boolean }
type NavGroup = { label: string; links: NavLink[] }

const items: (NavLink | NavGroup)[] = [
  { label: 'Search', href: '/search' },
  {
    label: 'Buy',
    links: [
      { label: 'Buying a Home', href: '/buying' },
      { label: 'New Construction', href: 'https://www.showingnew.com/nocorealtor', external: true },
    ],
  },
  {
    label: 'Sell',
    links: [
      { label: 'Sell Your Home', href: '/selling' },
      { label: 'Home Valuation', href: '/home-valuation' },
    ],
  },
  {
    label: 'Market',
    links: [
      { label: 'Sell Your Northern Colorado Home', href: '/sell-your-northern-colorado-home' },
      { label: 'Moving to Fort Collins', href: '/moving-to-fort-collins' },
      { label: 'Relocating to Northern Colorado', href: '/relocating-to-northern-colorado' },
      { label: 'First-Time Home Buyer in Fort Collins', href: '/first-time-home-buyer-fort-collins' },
      { label: 'Sell My House in Fort Collins', href: '/sell-my-house-fort-collins' },
      { label: 'Fort Collins Home Values', href: '/fort-collins-home-values' },
      { label: 'Mortgage Calculator', href: '/mortgage-calculator' },
    ],
  },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
]

const contactPhone = { label: '(970) 510-8414', href: 'tel:+19705108414' }

const Nav = ({ alwaysSolid = false, hideOnScroll = true }: { alwaysSolid?: boolean; hideOnScroll?: boolean }) => {
  const pathname = usePathname()
  const [navVisible, setNavVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)
  const [scrolledPastTop, setScrolledPastTop] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isScrolled = alwaysSolid || scrolledPastTop
  const navText = isScrolled ? 'text-black' : 'text-white'
  const mobileNavText = mobileMenuOpen ? 'text-black' : navText

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + '/')
  const itemActive = (item: NavLink | NavGroup) => 'links' in item
    ? item.links.some(link => isActive(link.href))
    : isActive(item.href)

  const itemClass = (item: NavLink | NavGroup, textColor: string) =>
    `hover:text-primary transition uppercase tracking-wide text-sm ${itemActive(item) ? 'text-primary' : textColor}`

  useEffect(() => {
    if (!hideOnScroll) return

    const handleScroll = () => {
      const currentScrollY = window.scrollY

      // Handle nav visibility
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        // Scrolling down & past threshold - hide nav
        setNavVisible(false)
        setMobileMenuOpen(false) // Close mobile menu when hiding nav
      } else {
        // Scrolling up - show nav
        setNavVisible(true)
      }

      // Check if scrolled past top
      setScrolledPastTop(currentScrollY > 50)

      setLastScrollY(currentScrollY)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [hideOnScroll, lastScrollY])

  return (
    <nav
      className={`font-body fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        navVisible ? 'translate-y-0' : '-translate-y-full'
      } ${isScrolled ? 'bg-white shadow-lg' : mobileMenuOpen ? 'bg-white shadow-lg lg:bg-transparent lg:shadow-none' : 'bg-transparent'}`}
    >
      <div className={`${isScrolled ? '' : 'backdrop-blur-sm'}`}>
        <div className='max-w-7xl mx-auto px-6 py-4'>
          <div className='flex justify-between items-center gap-4'>
            <Link
              href='/'
              className={`text-xl font-bold tracking-wide hover:text-primary transition ${
                mobileMenuOpen ? `text-black ${isScrolled ? '' : 'lg:text-white'}` : navText
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              PORTER REAL ESTATE
            </Link>

            <div className='flex items-center gap-4 lg:gap-8'>
              <div className='hidden lg:flex items-center gap-8'>
                {items.map(item => 'links' in item ? (
                  <div key={item.label} className='relative group'>
                    <button type='button' className={itemClass(item, navText)}>
                      {item.label}
                      {item.label !== 'Sell' && <span aria-hidden='true' className='ml-1 inline-block size-1.5 -translate-y-0.5 rotate-45 border-r border-b' />}
                    </button>
                    <div className='absolute left-1/2 top-full hidden -translate-x-1/2 pt-3 group-hover:block group-focus-within:block'>
                      <div className={`${item.label === 'Market' ? 'w-72' : 'w-48'} rounded bg-white p-2 shadow-lg`}>
                        {item.links.map(link => (
                          <Link
                            key={link.href}
                            href={link.href}
                            target={link.external ? '_blank' : undefined}
                            className={`block px-3 py-2 text-sm hover:bg-black/5 hover:text-primary ${isActive(link.href) ? 'text-primary' : 'text-black'}`}
                          >
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <Link key={item.href} href={item.href} className={itemClass(item, navText)}>
                    {item.label}
                  </Link>
                ))}
              </div>

              <a
                href={contactPhone.href}
                aria-label={`Contact ${contactPhone.label}`}
                className='group grid whitespace-nowrap rounded bg-primary px-3 py-2 text-center text-sm font-semibold uppercase tracking-wide text-background transition hover:bg-primary/90 lg:px-4'
              >
                <span className='col-start-1 row-start-1 hidden transition-opacity lg:block lg:group-hover:opacity-0 lg:group-focus-visible:opacity-0'>Contact</span>
                <span className='col-start-1 row-start-1 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100'>
                  {contactPhone.label}
                </span>
              </a>

              <button
                type='button'
                aria-label='Toggle navigation'
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`lg:hidden ${mobileNavText}`}
              >
                <svg className='w-6 h-6' fill='none' stroke='currentColor' viewBox='0 0 24 24' aria-hidden='true'>
                  {mobileMenuOpen ? (
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
                  ) : (
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M4 6h16M4 12h16M4 18h16' />
                  )}
                </svg>
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className='lg:hidden mt-4 pb-4 max-h-[calc(100dvh-6rem)] overflow-y-auto'>
              <div className='flex flex-col gap-4'>
                {items.map(item => {
                  if ('links' in item) {
                    const links = (
                      <div className='flex flex-col gap-3 pl-4 pt-3 normal-case tracking-normal'>
                        {item.links.map(link => (
                          <Link
                            key={link.href}
                            href={link.href}
                            target={link.external ? '_blank' : undefined}
                            className={`hover:text-primary transition text-sm ${isActive(link.href) ? 'text-primary' : mobileNavText}`}
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    )

                    return item.label === 'Sell' ? (
                      <div key={item.label}>
                        <div className={itemClass(item, mobileNavText)}>{item.label}</div>
                        {links}
                      </div>
                    ) : (
                      <details key={item.label}>
                        <summary className={`cursor-pointer ${itemClass(item, mobileNavText)}`}>{item.label}</summary>
                        {links}
                      </details>
                    )
                  }

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={itemClass(item, mobileNavText)}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Nav
