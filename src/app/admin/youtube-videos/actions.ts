'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/admin'
import { HOME_YOUTUBE_VIDEOS_ID, parseHomeYouTubeVideos } from '@/lib/home-youtube-videos'
import { prisma } from '@/lib/prisma'
import type { FormState } from '../actions'

export async function saveHomeYouTubeVideos(_state: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()

  const { error, videoIds } = parseHomeYouTubeVideos(formData.getAll('video'))
  if (!videoIds) return { error }

  await prisma.homeYouTubeVideos.upsert({
    where: { id: HOME_YOUTUBE_VIDEOS_ID },
    create: { id: HOME_YOUTUBE_VIDEOS_ID, videoIds },
    update: { videoIds },
  })

  revalidatePath('/')
  revalidatePath('/admin/youtube-videos')
  return { message: 'Home page videos saved.' }
}
