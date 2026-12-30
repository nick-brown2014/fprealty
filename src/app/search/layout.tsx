import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/site-seo'

export const metadata = pageMetadata(
  '/search',
  'Fort Collins, CO Homes for Sale | Porter Real Estate',
  'Browse homes for sale in Fort Collins, CO, and Northern Colorado. Explore listings on the map and filter by price, property type, and more.',
  { keywords: ['Homes for sale Fort Collins CO'], image: '/fort-collins.jpg' },
)

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
