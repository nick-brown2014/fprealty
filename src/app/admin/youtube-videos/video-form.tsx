'use client'

import { useActionState, useRef, useState } from 'react'
import { saveHomeYouTubeVideos } from './actions'

const rowButtonClass = 'rounded-md border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-40'

export default function VideoForm({ videoIds }: { videoIds: string[] }) {
  const [state, formAction, pending] = useActionState(saveHomeYouTubeVideos, {})
  const [rows, setRows] = useState(() => videoIds.map((value, key) => ({ key, value })))
  const nextKey = useRef(videoIds.length)

  function addVideo() {
    const key = nextKey.current++
    setRows((current) => [...current, { key, value: '' }])
  }

  function moveVideo(index: number, direction: -1 | 1) {
    setRows((current) => {
      const next = [...current]
      const otherIndex = index + direction
      next[index] = current[otherIndex]
      next[otherIndex] = current[index]
      return next
    })
  }

  return (
    <form action={formAction} className='bg-white rounded-lg shadow-md p-6'>
      <p className='mb-5 text-gray-600'>
        Paste a YouTube URL or video ID. Videos appear on the home page in the order listed below.
      </p>
      <fieldset disabled={pending}>
        <ol className='space-y-4'>
          {rows.map((row, index) => (
            <li key={row.key} className='flex flex-wrap items-end gap-2'>
              <label className='flex-1 min-w-48 text-sm font-medium text-gray-700'>
                Video {index + 1}
                <input
                  className='mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md'
                  name='video'
                  value={row.value}
                  onChange={(event) => {
                    const value = event.target.value
                    setRows((current) => current.map((item) => item.key === row.key ? { ...item, value } : item))
                  }}
                  placeholder='https://www.youtube.com/watch?v=…'
                  required
                />
              </label>
              <button type='button' className={rowButtonClass} aria-label={`Move video ${index + 1} up`} disabled={index === 0} onClick={() => moveVideo(index, -1)}>
                Move up
              </button>
              <button type='button' className={rowButtonClass} aria-label={`Move video ${index + 1} down`} disabled={index === rows.length - 1} onClick={() => moveVideo(index, 1)}>
                Move down
              </button>
              <button type='button' className={`${rowButtonClass} text-red-700`} aria-label={`Remove video ${index + 1}`} onClick={() => setRows((current) => current.filter((item) => item.key !== row.key))}>
                Remove
              </button>
            </li>
          ))}
        </ol>
        {rows.length === 0 && <p className='text-sm text-gray-500'>No videos. Save to hide the YouTube videos on the home page.</p>}
        <div className='flex flex-wrap gap-3 mt-6'>
          <button type='button' className={rowButtonClass} onClick={addVideo}>Add video</button>
          <button type='submit' className='bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50'>
            {pending ? 'Saving…' : 'Save videos'}
          </button>
        </div>
      </fieldset>
      {state.error && <p role='alert' className='mt-4 text-sm text-red-700'>{state.error}</p>}
      {state.message && <p role='status' className='mt-4 text-sm text-green-700'>{state.message}</p>}
    </form>
  )
}
