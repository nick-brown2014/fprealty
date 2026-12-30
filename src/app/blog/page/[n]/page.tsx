import { notFound } from 'next/navigation'
import BlogIndex from '../../blog-index'
import { blogIndexMetadata } from '@/lib/blog-seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params
  const page = Number(n)
  if (!Number.isInteger(page) || page < 1) notFound()
  return blogIndexMetadata(page)
}

export default async function BlogPaginatedPage({
  params,
}: {
  params: Promise<{ n: string }>
}) {
  const { n } = await params
  const page = Number(n)
  if (!Number.isInteger(page) || page < 1) notFound()
  return <BlogIndex page={page} />
}
