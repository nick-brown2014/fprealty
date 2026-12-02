import { describe, expect, it } from 'vitest'
import { parseHomeYouTubeVideos } from '@/lib/home-youtube-videos'

describe('parseHomeYouTubeVideos', () => {
  it('normalizes IDs and common YouTube links in the submitted order', () => {
    expect(parseHomeYouTubeVideos([
      ' VYysxfzgMx0 ',
      'https://www.youtube.com/watch?v=N2g1gFCXq1g&t=30',
      'https://youtu.be/_gYoP3U2hFE?si=test',
      'https://www.youtube-nocookie.com/embed/M7lc1UVf-VE',
      'https://m.youtube.com/shorts/dQw4w9WgXcQ',
      'https://youtube.com/live/jfKfPfyJRdk',
    ])).toEqual({ videoIds: ['VYysxfzgMx0', 'N2g1gFCXq1g', '_gYoP3U2hFE', 'M7lc1UVf-VE', 'dQw4w9WgXcQ', 'jfKfPfyJRdk'] })
  })

  it.each([
    '',
    'invalid',
    'https://www.youtube.com/playlist?list=N2g1gFCXq1g',
    'https://www.youtube.com/embed/N2g1gFCXq1gx',
    'https://www.youtube.com.example.com/watch?v=N2g1gFCXq1g',
    'ftp://youtube.com/watch?v=N2g1gFCXq1g',
  ])('rejects invalid input %j with the row number', (input) => {
    expect(parseHomeYouTubeVideos(['VYysxfzgMx0', input])).toEqual({ error: 'Video 2: enter a valid YouTube URL or video ID.' })
  })

  it('rejects a duplicate even when the same video is submitted in different formats', () => {
    expect(parseHomeYouTubeVideos(['N2g1gFCXq1g', 'https://youtu.be/N2g1gFCXq1g'])).toEqual({
      error: 'Video 2: this video is already in the list.',
    })
  })

  it('accepts an intentionally empty list', () => {
    expect(parseHomeYouTubeVideos([])).toEqual({ videoIds: [] })
  })
})
