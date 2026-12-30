import type { ReactNode } from 'react'
import { pageMetadata } from '@/lib/site-seo'

export const metadata = pageMetadata(
  '/mortgage-calculator',
  'Fort Collins Mortgage Calculator | Porter Real Estate',
  'Estimate your monthly mortgage payment with property taxes, insurance, PMI, and HOA fees, and see how payments change over the life of your loan.',
)

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
