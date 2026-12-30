import type { Metadata } from 'next'
import SellerLanding from '@/app/components/SellerLanding'
import { sellerLandingCanonical } from '@/lib/guide-seo'
import { siteUrl } from '@/lib/site-seo'

const title = 'Sell Your NoCo Home — Fred Porter | Porter Real Estate'
const description = 'Sell your Northern Colorado home with Fort Collins local Fred Porter. Work with Fred from pricing through closing and request a free home valuation.'
const image = siteUrl('/selling-header.jpg')

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: sellerLandingCanonical },
  openGraph: {
    title,
    description,
    url: sellerLandingCanonical,
    siteName: 'Porter Real Estate',
    type: 'website',
    locale: 'en_US',
    images: [image],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [image],
  },
}

export default function SellYourNorthernColoradoHomePage() {
  return <SellerLanding campaign />
}
