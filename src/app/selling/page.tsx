import type { Metadata } from 'next'
import SellerLanding from '@/app/components/SellerLanding'
import { sellerLandingCanonical } from '@/lib/guide-seo'

export const metadata: Metadata = {
  title: 'Sell Your NoCo Home | Fred Porter | Porter Real Estate',
  description: 'Sell your Northern Colorado home fast with Fred Porter — a 30-year Fort Collins local who lists, markets, and closes your home personally, every time.',
  alternates: { canonical: sellerLandingCanonical },
  openGraph: {
    title: 'Sell Your Home in Northern Colorado | Porter Real Estate',
    description: 'Get the best price for your NoCo home with expert listing agent Fred Porter at Porter Real Estate.',
  },
}

export default function SellingPage() {
  return <SellerLanding />
}
