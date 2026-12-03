import { useCallback, useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'anonymous-search-count'
const PROMPT_AT = 3
const LOCK_AT = 10

export default function useSearchGate(isSignedIn: boolean) {
  const count = useRef(0)
  const storageUnavailable = useRef(false)
  const [promptOpen, setPromptOpen] = useState(false)
  const [locked, setLocked] = useState(false)

  const readCount = useCallback(() => {
    if (storageUnavailable.current) return count.current

    try {
      const savedCount = Number(window.localStorage.getItem(STORAGE_KEY))
      if (Number.isSafeInteger(savedCount) && savedCount >= 0) {
        count.current = savedCount
      }
    } catch {
      storageUnavailable.current = true
    }
    return count.current
  }, [])

  useEffect(() => {
    if (isSignedIn) {
      setPromptOpen(false)
      return
    }

    const syncLock = () => setLocked(readCount() >= LOCK_AT)
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) syncLock()
    }
    syncLock()
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [isSignedIn, readCount])

  const canFetch = useCallback((isInitial: boolean) => {
    if (isSignedIn) return true

    const previousCount = readCount()
    if (previousCount >= LOCK_AT) {
      setLocked(true)
      return false
    }
    if (isInitial) return true

    const nextCount = previousCount + 1
    count.current = nextCount
    if (!storageUnavailable.current) {
      try {
        window.localStorage.setItem(STORAGE_KEY, String(nextCount))
      } catch {
        storageUnavailable.current = true
      }
    }

    if (nextCount === PROMPT_AT) setPromptOpen(true)
    if (nextCount === LOCK_AT) setLocked(true)
    return true
  }, [isSignedIn, readCount])

  return {
    canFetch,
    promptOpen: !isSignedIn && promptOpen,
    locked: !isSignedIn && locked,
    dismissPrompt: () => setPromptOpen(false),
  }
}
