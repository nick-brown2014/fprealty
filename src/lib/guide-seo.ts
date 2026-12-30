import type { Metadata } from 'next'
import { siteName, siteOrigin, siteUrl } from '@/lib/site-seo'

export const sellerLandingPath = '/sell-your-northern-colorado-home'
export const sellerLandingCanonical = siteUrl(sellerLandingPath)

export type GuideSeo = {
  title: string
  description: string
  keywords?: string[]
  ogTitle: string
  ogDescription: string
  image: string
  breadcrumbs: readonly [{ label: string; path: string }, { label: string; path: string }, { label: string; path: string }]
  faqTitle: string
  faq: readonly { question: string; answer: string }[]
}

export function guideMetadata(seo: GuideSeo): Metadata {
  const url = siteUrl(seo.breadcrumbs[2].path)
  const image = siteUrl(seo.image)

  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    authors: [{ name: 'Fred Porter, Porter Real Estate' }],
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      title: seo.ogTitle,
      description: seo.ogDescription,
      url,
      siteName,
      locale: 'en_US',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.ogTitle,
      description: seo.ogDescription,
      images: [image],
    },
    other: {
      'geo.region': 'US-CO',
      'geo.placename': 'Fort Collins',
      'geo.position': '40.5853;-105.0844',
      ICBM: '40.5853, -105.0844',
    },
  }
}

export function guideSchema(seo: GuideSeo) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateAgent',
        '@id': siteUrl('/#agent'),
        name: 'Porter Real Estate – Fred Porter',
        url: siteOrigin,
        telephone: '+1-970-510-8414',
        email: 'info@nocorealtor.com',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Fort Collins',
          addressRegion: 'CO',
          addressCountry: 'US',
        },
        areaServed: [
          'Fort Collins, CO', 'Timnath, CO', 'Wellington, CO', 'Windsor, CO',
          'Loveland, CO', 'Laporte, CO', 'Bellvue, CO', 'Livermore, CO',
          'Red Feather Lakes, CO', 'Larimer County, CO',
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: seo.breadcrumbs.map(({ label, path }, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: label,
          item: siteUrl(path),
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: seo.faq.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  }
}
