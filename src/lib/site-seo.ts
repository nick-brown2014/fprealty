import type { Metadata } from 'next'

export const siteOrigin = 'https://www.nocorealtor.com'
export const siteName = 'Porter Real Estate'

export function siteUrl(path: string): string {
  return new URL(path, siteOrigin).href
}

export function pageMetadata(path: string, title: string, description: string, options?: {
  keywords?: string[]
  image?: string
}): Metadata {
  const url = siteUrl(path)
  const images = options?.image ? [siteUrl(options.image)] : undefined
  return {
    title,
    description,
    keywords: options?.keywords,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName, type: 'website', locale: 'en_US', images },
    twitter: { title, description, card: images ? 'summary_large_image' : 'summary', images },
  }
}
