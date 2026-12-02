import Link from 'next/link'
import { requireAdmin } from '@/lib/admin'
import { DEFAULT_HOME_YOUTUBE_VIDEO_IDS, HOME_YOUTUBE_VIDEOS_ID } from '@/lib/home-youtube-videos'
import { prisma } from '@/lib/prisma'
import VideoForm from './video-form'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Admin · YouTube Videos' }

export default async function AdminYouTubeVideosPage() {
  await requireAdmin()
  const videos = await prisma.homeYouTubeVideos.findUnique({ where: { id: HOME_YOUTUBE_VIDEOS_ID } })

  return (
    <div className='min-h-screen bg-gray-50 p-8'>
      <div className='max-w-4xl mx-auto'>
        <div className='flex flex-wrap justify-between items-center gap-4 mb-8'>
          <div>
            <p className='font-condensed text-xs font-bold tracking-[0.22em] uppercase text-primary mb-2'>Home page</p>
            <h1 className='text-3xl font-bold text-gray-900'>YouTube Videos</h1>
          </div>
          <div className='flex gap-4 items-center'>
            <Link href='/admin' className='text-blue-600 hover:text-blue-800 transition'>
              Admin dashboard
            </Link>
            <Link href='/' className='text-blue-600 hover:text-blue-800 transition'>
              View home page
            </Link>
          </div>
        </div>

        <VideoForm videoIds={videos?.videoIds ?? DEFAULT_HOME_YOUTUBE_VIDEO_IDS} />
      </div>
    </div>
  )
}
