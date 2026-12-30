import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { pageMetadata } from '@/lib/site-seo'
import ListingPage from './listing-page'

type ListingPageProps = { params: Promise<{ listing_id: string }> }

export async function generateMetadata({ params }: ListingPageProps) {
  const { listing_id } = await params
  const listing = await prisma.listing.findUnique({
    where: { listingKey: listing_id },
    select: {
      streetNumber: true, streetName: true, streetSuffix: true, streetDirPrefix: true,
      streetDirSuffix: true, unitNumber: true, unparsedAddress: true,
      city: true, stateOrProvince: true, listPrice: true,
    },
  })
  if (!listing) notFound()

  const street = [
    listing.streetNumber, listing.streetDirPrefix, listing.streetName, listing.streetSuffix,
    listing.streetDirSuffix, listing.unitNumber && `#${listing.unitNumber}`,
  ].filter(Boolean).join(' ')
  const city = [listing.city, listing.stateOrProvince].filter(Boolean).join(', ')
  const location = listing.streetName
    ? [street, city].filter(Boolean).join(', ')
    : listing.unparsedAddress || city
  const price = Number(listing.listPrice)
  const priceText = price > 0
    ? ` Listed at ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price)}.`
    : ''

  return pageMetadata(
    `/listing/${encodeURIComponent(listing_id)}`,
    `${location || 'Property Listing'} | Porter Real Estate`,
    `View property photos and listing details${location ? ` for ${location}` : ''}.${priceText}`,
  )
}

export default ListingPage
