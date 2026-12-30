import { notFound } from 'next/navigation'
import BlogIndex from '../../../../blog-index'
import { blogIndexMetadata } from '@/lib/blog-seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string; n: string }> }) {
  const { n, slug } = await params
  const page = Number(n)
  if (!Number.isInteger(page) || page < 1) notFound()
  return blogIndexMetadata(page, slug)
}

export default async function BlogCategoryPaginatedPage({
  params,
}: {
  params: Promise<{ slug: string; n: string }>
}) {
  const { slug, n } = await params
  const page = Number(n)
  if (!Number.isInteger(page) || page < 1) notFound()
  return <BlogIndex page={page} category={slug} />
}
