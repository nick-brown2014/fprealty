'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

type PixelArgs = ['init', string] | ['track', 'PageView']
type FacebookPixel = ((...args: PixelArgs) => void) & {
  callMethod?: (...args: PixelArgs) => void
  push?: FacebookPixel
  loaded: boolean
  version: string
  queue: PixelArgs[]
}

declare global {
  interface Window {
    fbq?: FacebookPixel
    _fbq?: FacebookPixel
  }
}

function loadPixel() {
  if (window.fbq) return window.fbq

  const fbq: FacebookPixel = function (...args: PixelArgs) {
    if (fbq.callMethod) {
      fbq.callMethod(...args)
    } else {
      fbq.queue.push(args)
    }
  }
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []
  window.fbq = window._fbq = fbq

  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(script)
  return fbq
}

export default function MetaPixel({ pixelId }: { pixelId?: string }) {
  const pathname = usePathname()
  const lastPage = useRef<{ id: string; path: string } | null>(null)

  useEffect(() => {
    if (!pixelId || !pathname) return
    if (lastPage.current?.id === pixelId && lastPage.current.path === pathname) return

    const fbq = loadPixel()
    if (lastPage.current?.id !== pixelId) fbq('init', pixelId)
    fbq('track', 'PageView')
    lastPage.current = { id: pixelId, path: pathname }
  }, [pathname, pixelId])

  return null
}
