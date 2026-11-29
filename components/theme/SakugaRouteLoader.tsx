'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useTheme } from './ThemeContext'
import { loadSakuga } from '@/lib/sakuga/loader'

interface SakugaProgressElement extends HTMLElement {
  set: (n: number, instant?: boolean) => void
  reset: () => void
}

/**
 * Sakuga theme: the library's <sakuga-progress> as the page-change loader.
 * Starts when an in-app link is clicked (or back/forward), fills in surges while the route loads,
 * and rides to the end with ドン! once the new pathname lands, then hides itself.
 */
export function SakugaRouteLoader() {
  const { themeStyle } = useTheme()
  const pathname = usePathname()
  const active = themeStyle === 'sakuga'
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(false)
  const ref = useRef<SakugaProgressElement>(null)
  const loadingRef = useRef(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const goalRef = useRef(0)
  const lastPathRef = useRef(pathname)
  const finishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const hide = () => {
    if (finishTimerRef.current) clearTimeout(finishTimerRef.current)
    finishTimerRef.current = null
    loadingRef.current = false
    setVisible(false)
    ref.current?.reset()
  }

  // the page is here: jump the bar to full (no easing lag), let ドン! land, and step aside even if the
  // element never reports done (the library stops drawing when it thinks it's off screen)
  const finish = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = null
    ref.current?.set(1, true)
    if (finishTimerRef.current) clearTimeout(finishTimerRef.current)
    finishTimerRef.current = setTimeout(hide, 900)
  }

  useEffect(() => {
    if (!active) return
    let dead = false
    loadSakuga('progress')
      .then(() => customElements.whenDefined('sakuga-progress'))
      .then(() => !dead && setReady(true))
      .catch((err) => console.warn(err))
    return () => {
      dead = true
    }
  }, [active])

  // start: an in-app link to another page, or history navigation
  useEffect(() => {
    if (!active || !ready) return
    const start = () => {
      if (loadingRef.current) return
      loadingRef.current = true
      goalRef.current = 0.08
      setVisible(true)
      requestAnimationFrame(() => ref.current?.set(goalRef.current))
      if (timerRef.current) clearInterval(timerRef.current)
      // no real byte count for a route change: creep toward 90% in surges, like the library's demo
      timerRef.current = setInterval(() => {
        goalRef.current = Math.min(0.9, goalRef.current + (0.9 - goalRef.current) * (0.12 + Math.random() * 0.18))
        ref.current?.set(goalRef.current)
      }, 260)
      // a route that never lands (error, aborted) must not leave the bar parked at 90%
      setTimeout(() => {
        if (loadingRef.current && timerRef.current) finish()
      }, 8000)
    }
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || url.pathname === location.pathname) return
      start()
    }
    // capture: Next's <Link> calls preventDefault on the way up
    document.addEventListener('click', onClick, true)
    window.addEventListener('popstate', start)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('popstate', start)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- finish only touches refs and setVisible
  }, [active, ready])

  // finish: the new page is here
  useEffect(() => {
    if (pathname === lastPathRef.current) return
    lastPathRef.current = pathname
    if (!loadingRef.current) return
    finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- finish only touches refs and setVisible
  }, [pathname])

  // after ドン! and the check, step aside
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onDone = () => {
      window.dispatchEvent(new Event('sakuga:land'))
      if (finishTimerRef.current) clearTimeout(finishTimerRef.current)
      finishTimerRef.current = setTimeout(hide, 450)
    }
    el.addEventListener('sakuga:done', onDone)
    return () => el.removeEventListener('sakuga:done', onDone)
  }, [ready, active])

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (finishTimerRef.current) clearTimeout(finishTimerRef.current)
    },
    []
  )

  if (!active || !ready) return null
  return (
    <div
      className="sakuga-route-loader"
      data-visible={visible ? 'true' : 'false'}
      aria-hidden={!visible}
    >
      <sakuga-progress ref={ref} label="Đang tải trang" done-label="Xong ✓" />
    </div>
  )
}
