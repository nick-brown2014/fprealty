import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/site-seo'

export const metadata = pageMetadata(
  '/search/advanced',
  'Advanced Northern Colorado Home Search | Porter Real Estate',
  'Search Northern Colorado listings by price, lot size, school district, property features, and more.',
  { keywords: [] },
)

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
