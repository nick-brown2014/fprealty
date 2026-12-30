import BlogIndex from './blog-index'
import { blogIndexMetadata } from '@/lib/blog-seo'

export const dynamic = 'force-dynamic'

export const metadata = blogIndexMetadata()

export default function BlogPage() {
  return <BlogIndex page={1} />
}
