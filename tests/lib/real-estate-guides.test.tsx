import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import NorthernColoradoSellers, { metadata as northernColoradoSellers } from '@/app/sell-your-northern-colorado-home/page'
import { metadata as selling } from '@/app/selling/page'
import sitemap from '@/app/sitemap'
import { GuideFaq, RealEstateGuide } from '@/app/components/RealEstateGuide'
import { guideMetadata, type GuideSeo } from '@/lib/guide-seo'

vi.mock('@/app/components/Nav', () => ({ default: () => null }))
vi.mock('@/app/components/Footer', () => ({ default: () => null }))
vi.mock('@/lib/prisma', () => ({ prisma: { blogPost: { findMany: async () => [] } } }))

const example: GuideSeo = {
  title: 'Fort Collins Guide | Porter Real Estate',
  description: 'A local real estate guide.',
  ogTitle: 'Fort Collins Guide',
  ogDescription: 'A local real estate guide.',
  image: '/fort-collins.jpg',
  breadcrumbs: [
    { label: 'Home', path: '/' },
    { label: 'Buy', path: '/buying' },
    { label: 'Fort Collins Guide', path: '/example-guide' },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [{ question: 'What should I check?', answer: 'Compare recent sales, including homes < $500K.' }],
}

function renderPage(page: React.ReactNode) {
  return new DOMParser().parseFromString(renderToStaticMarkup(page), 'text/html')
}

describe('real estate guide routes', () => {
  it('keeps FAQ structured data in sync with visible questions and answers', () => {
    const canonical = 'https://www.nocorealtor.com/example-guide'
    const metadata = guideMetadata(example)
    expect(metadata.alternates?.canonical).toBe(canonical)
    expect(metadata.openGraph?.url).toBe(canonical)

    const html = renderPage(<RealEstateGuide seo={example}><GuideFaq seo={example} /></RealEstateGuide>)
    const { '@graph': schema } = JSON.parse(html.querySelector('script[type="application/ld+json"]')!.textContent!)
    expect(schema[0]['@type']).toBe('RealEstateAgent')
    expect(schema[1].itemListElement[2].item).toBe(canonical)
    const answers = Array.from(html.querySelectorAll('details'), (detail) => ({
      name: detail.querySelector('summary')!.textContent,
      acceptedAnswer: { text: detail.querySelector('p')!.textContent },
    }))
    expect(answers).toHaveLength(1)
    expect(schema[2].mainEntity).toMatchObject(answers)
  })

  it.each([
    '/first-time-home-buyer-fort-collins',
    '/fort-collins-home-values',
    '/moving-to-fort-collins',
    '/relocating-to-northern-colorado',
    '/sell-my-house-fort-collins',
  ])('lists %s under its canonical domain', async (path) => {
    expect((await sitemap()).map(({ url }) => url)).toContain('https://www.nocorealtor.com' + path)
  })

  it('uses one canonical for the seller landing page and retains the valuation wizard', async () => {
    const canonical = 'https://www.nocorealtor.com/sell-your-northern-colorado-home'
    const urls = (await sitemap()).map(({ url }) => url)
    expect(northernColoradoSellers.alternates?.canonical).toBe(canonical)
    expect(selling.alternates?.canonical).toBe(canonical)
    expect(urls).toContain(canonical)
    expect(urls.some((url) => url.endsWith('/selling'))).toBe(false)

    const html = renderPage(<NorthernColoradoSellers />)
    expect(html.querySelector('main h1')?.textContent).toContain('With the Agent Who Shows Up.')
    expect(html.querySelector('main a[href="#valuation"]')).not.toBeNull()
    expect(html.querySelector('main #valuation form')).not.toBeNull()
    expect(html.querySelector('main a[href="#process"]')).not.toBeNull()
    expect(html.querySelector('main #process')).not.toBeNull()
  })
})
