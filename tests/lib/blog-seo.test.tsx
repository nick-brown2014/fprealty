import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import BlogPostPage, { generateMetadata } from '@/app/blog/[slug]/page'
import sitemap from '@/app/sitemap'
import { blogIndexMetadata } from '@/lib/blog-seo'
import { prisma } from '@/lib/prisma'

vi.mock('@/app/components/Nav', () => ({ default: () => null }))
vi.mock('@/app/components/Footer', () => ({ default: () => null }))
vi.mock('@/lib/prisma', () => ({
  prisma: { blogPost: { findUnique: vi.fn(), findMany: vi.fn() } },
}))

const post = {
  id: 'example',
  slug: 'market-update',
  title: 'Fort Collins Market Update',
  excerpt: 'Local market highlights. </script>',
  content: null,
  heroImage: '/fort-collins.jpg',
  categories: ['market-updates'],
  publishedAt: new Date('2026-11-01'),
  updatedAt: new Date('2026-11-10'),
  createdAt: new Date('2026-11-01'),
}

afterEach(() => vi.restoreAllMocks())

describe('blog SEO', () => {
  it('uses post fields and the same canonical in metadata and structured data', async () => {
    vi.mocked(prisma.blogPost.findUnique).mockResolvedValue(post)
    const props = { params: Promise.resolve({ slug: post.slug }) }
    const canonical = 'https://www.nocorealtor.com/blog/market-update'
    const image = 'https://www.nocorealtor.com/fort-collins.jpg'
    const metadata = await generateMetadata(props)
    expect(metadata).toMatchObject({
      title: 'Fort Collins Market Update | Porter Real Estate',
      description: post.excerpt,
      alternates: { canonical },
      openGraph: { type: 'article', url: canonical, images: [image], publishedTime: post.publishedAt.toISOString() },
      twitter: { card: 'summary_large_image', images: [image] },
    })

    const html = renderToStaticMarkup(await BlogPostPage(props))
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const schema = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!)
    expect(schema['@graph']).toMatchObject([
      { '@type': 'BlogPosting', url: canonical, description: post.excerpt, image },
      { '@type': 'BreadcrumbList', itemListElement: [{ position: 1 }, { position: 2 }, { position: 3, item: canonical }] },
    ])
  })

  it('gives pagination distinct metadata while canonicalizing page one to the index', () => {
    expect(blogIndexMetadata(1).alternates?.canonical).toBe('https://www.nocorealtor.com/blog')
    expect(blogIndexMetadata(2, 'market-updates')).toMatchObject({
      title: 'Market Updates – Page 2 | Porter Real Estate',
      description: expect.stringContaining('Page 2.'),
      alternates: { canonical: 'https://www.nocorealtor.com/blog/category/market-updates/page/2' },
    })
  })

  it('includes published posts and unique categories, and keeps fixed URLs on database failure', async () => {
    const findMany = vi.mocked(prisma.blogPost.findMany)
    findMany.mockResolvedValueOnce([post, { ...post, slug: 'next-update' }]).mockRejectedValueOnce(new Error('DB offline'))
    const urls = await sitemap()
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { publishedAt: { lte: expect.any(Date) } },
    }))
    expect(urls).toContainEqual({
      url: 'https://www.nocorealtor.com/blog/market-update',
      lastModified: post.updatedAt,
    })
    expect(urls.filter(({ url }) => url === 'https://www.nocorealtor.com/blog/category/market-updates')).toHaveLength(1)

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const fallback = await sitemap()
    expect(warn).toHaveBeenCalled()
    expect(fallback).toContainEqual(expect.objectContaining({ url: 'https://www.nocorealtor.com/blog' }))
    expect(fallback.some(({ url }) => url.includes('/blog/market-update'))).toBe(false)
  })
})
