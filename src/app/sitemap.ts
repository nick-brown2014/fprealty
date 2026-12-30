import { MetadataRoute } from 'next'
import { blogHref, postHref } from '@/lib/blog-seo'
import { sellerLandingPath } from '@/lib/guide-seo'
import { prisma } from '@/lib/prisma'
import { siteUrl } from '@/lib/site-seo'

export const dynamic = 'force-dynamic'

const guidePaths = [
  sellerLandingPath,
  '/moving-to-fort-collins',
  '/relocating-to-northern-colorado',
  '/first-time-home-buyer-fort-collins',
  '/sell-my-house-fort-collins',
  '/fort-collins-home-values',
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blogEntries: MetadataRoute.Sitemap = []
  try {
    const posts = await prisma.blogPost.findMany({
      where: { publishedAt: { lte: new Date() } },
      select: { slug: true, updatedAt: true, categories: true },
    })
    const categories = new Set<string>()
    for (const post of posts) {
      blogEntries.push({ url: siteUrl(postHref(post.slug)), lastModified: post.updatedAt })
      for (const category of post.categories) categories.add(category)
    }
    for (const category of categories) {
      blogEntries.push({ url: siteUrl(blogHref(1, category)) })
    }
  } catch {
    console.warn('Could not load blog URLs for the sitemap')
  }

  return [
    {
      url: siteUrl('/'),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: siteUrl('/search'),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: siteUrl('/buying'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...guidePaths.map((path) => ({
      url: siteUrl(path),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    {
      url: siteUrl('/home-valuation'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: siteUrl('/blog'),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: siteUrl('/about'),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: siteUrl('/privacy-policy'),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: siteUrl('/terms-and-conditions'),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    ...blogEntries,
  ]
}