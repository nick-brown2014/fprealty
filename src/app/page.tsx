import { DEFAULT_HOME_YOUTUBE_VIDEO_IDS, HOME_YOUTUBE_VIDEOS_ID } from '@/lib/home-youtube-videos'
import { prisma } from '@/lib/prisma'
import HomePage from './home-page'
import { pageMetadata } from '@/lib/site-seo'

export const metadata = pageMetadata(
  '/',
  'Fort Collins Realtor & Northern Colorado Real Estate | Porter Real Estate',
  'Work with a local Fort Collins real estate agent. Porter Real Estate helps buyers and sellers across Northern Colorado, from city neighborhoods to rural and mountain properties.',
  {
    keywords: ['Fort Collins realtor', 'Fort Collins real estate agent', 'Northern Colorado realtor'],
    image: '/home-header.jpg',
  },
)

export const dynamic = 'force-dynamic'

export default async function Home() {
  const [webinars, videos] = await Promise.all([
    prisma.webinar.findMany({ orderBy: { startsAt: 'desc' } }),
    prisma.homeYouTubeVideos.findUnique({ where: { id: HOME_YOUTUBE_VIDEOS_ID } }),
  ])
  return (
    <HomePage
      youtubeVideoIds={videos?.videoIds ?? DEFAULT_HOME_YOUTUBE_VIDEO_IDS}
      webinars={webinars.map((webinar) => ({
        id: webinar.id,
        title: webinar.title,
        description: webinar.description,
        image: webinar.image,
        signUpUrl: webinar.signUpUrl,
        startsAt: webinar.startsAt.toISOString(),
      }))}
    />
  )
}
