import BlogIndex from '../../blog-index'
import { blogIndexMetadata } from '@/lib/blog-seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return blogIndexMetadata(1, slug)
}

export default async function BlogCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return <BlogIndex page={1} category={slug} />
}
