import { pageMetadata } from '@/lib/site-seo'

export function categoryName(slug: string) {
  return slug.split('-').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

export function blogHref(page: number, category?: string) {
  const base = category ? `/blog/category/${encodeURIComponent(category)}` : '/blog'
  return page > 1 ? `${base}/page/${page}` : base
}

export function postHref(slug: string) {
  return `/blog/${encodeURIComponent(slug)}`
}

export function blogIndexMetadata(page = 1, category?: string) {
  const name = category ? categoryName(category) : 'Blog'
  const pageLabel = page > 1 ? ` – Page ${page}` : ''
  const description = category
    ? `Browse Porter Real Estate articles on ${name} in Fort Collins and Northern Colorado.`
    : 'Northern Colorado real estate insights: market updates, buying and selling guides, and local expertise from Porter Real Estate.'
  return pageMetadata(
    blogHref(page, category),
    `${name}${pageLabel} | Porter Real Estate`,
    page > 1 ? `Page ${page}. ${description}` : description,
  )
}
