export const HOME_YOUTUBE_VIDEOS_ID = 'home'
export const DEFAULT_HOME_YOUTUBE_VIDEO_IDS = ['VYysxfzgMx0', 'N2g1gFCXq1g', '_gYoP3U2hFE']

const videoIdPattern = /^[a-zA-Z0-9_-]{11}$/
const youtubeHosts = ['youtube.com', 'www.youtube.com', 'm.youtube.com']
const youtubeEmbedHosts = ['youtube-nocookie.com', 'www.youtube-nocookie.com']

function parseVideoId(value: string) {
  const input = value.trim()
  if (videoIdPattern.test(input)) return input

  let url: URL
  try {
    url = new URL(input)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null

  const [path, id, ...rest] = url.pathname.slice(1).split('/')
  let videoId: string | null = null
  if (url.hostname === 'youtu.be' && !id) {
    videoId = path
  } else if (youtubeHosts.includes(url.hostname) && url.pathname === '/watch') {
    videoId = url.searchParams.get('v')
  } else if (
    rest.length === 0 &&
    ((youtubeHosts.includes(url.hostname) && ['embed', 'shorts', 'live'].includes(path)) ||
      (youtubeEmbedHosts.includes(url.hostname) && path === 'embed'))
  ) {
    videoId = id ?? null
  }
  return videoId && videoIdPattern.test(videoId) ? videoId : null
}

export function parseHomeYouTubeVideos(entries: FormDataEntryValue[]) {
  const videoIds = new Set<string>()
  for (const [index, entry] of entries.entries()) {
    const id = typeof entry === 'string' ? parseVideoId(entry) : null
    if (!id) return { error: `Video ${index + 1}: enter a valid YouTube URL or video ID.` }
    if (videoIds.has(id)) return { error: `Video ${index + 1}: this video is already in the list.` }
    videoIds.add(id)
  }
  return { videoIds: [...videoIds] }
}
