/* eslint-disable @next/next/no-img-element -- Local brand assets render immediately at their intrinsic aspect ratios. */
'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { loadSakuga } from '@/lib/sakuga/loader'
import {
  INTRO_EXIT_DURATION_MS,
  INTRO_REDUCED_MOTION_DURATION_MS,
  getIntroSplashTimings,
  shouldBypassIntroSplash,
} from './webIntroTiming'

declare global {
  interface Window {
    __musicwebAuthReady?: boolean
  }
}

const introStyle = {
  '--intro-exit-duration': `${INTRO_EXIT_DURATION_MS}ms`,
  '--intro-reduced-duration': `${INTRO_REDUCED_MOTION_DURATION_MS}ms`,
} as CSSProperties

interface SakugaProgressElement extends HTMLElement {
  set: (n: number, instant?: boolean) => void
}

export function WebIntroSplash() {
  const [phase, setPhase] = useState<'entering' | 'exiting' | 'done'>('entering')
  // Sakuga theme: the library's progress bar replaces the light sweep and the intro leaves on its ドン!
  const [sakuga, setSakuga] = useState(false)
  const progressRef = useRef<SakugaProgressElement>(null)

  useEffect(() => {
    let hasSeenOnboardingFlag = false
    let isGamingMode = false

    try {
      hasSeenOnboardingFlag = window.localStorage.getItem('has_seen_onboarding') === 'true'
      isGamingMode = (
        window.localStorage.getItem('musicweb-gaming-mode') ??
        window.localStorage.getItem('musicweb_gaming_mode')
      ) === 'true'
    } catch {
      // Storage can be unavailable in private or embedded browsing contexts.
    }

    const completeIntro = () => {
      setPhase('done')
      window.dispatchEvent(new CustomEvent('musicweb:intro-complete'))
    }

    if (shouldBypassIntroSplash({ hasSeenOnboardingFlag, isGamingMode })) {
      document.documentElement.setAttribute('data-skip-intro', 'true')
      const skipTimer = setTimeout(completeIntro, 0)
      return () => clearTimeout(skipTimer)
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timings = getIntroSplashTimings({ reducedMotion, skipIntro: false })
    const isSakuga = document.documentElement.getAttribute('data-theme-style') === 'sakuga' && !reducedMotion
    let sakugaReady = false
    let fillTimer: ReturnType<typeof setInterval> | null = null
    let doneTimer: ReturnType<typeof setTimeout> | null = null
    const startedAt = performance.now()

    let minHoldDone = false
    let authDone =
      Boolean(window.__musicwebAuthReady) ||
      window.location.pathname.startsWith('/login') ||
      window.location.pathname.startsWith('/register') ||
      window.location.pathname.startsWith('/reset-password') ||
      window.location.pathname.startsWith('/qr-tree')
    let exitStarted = false
    let exitTimer: ReturnType<typeof setTimeout> | null = null

    const startExit = () => {
      if (exitStarted) return
      exitStarted = true
      setPhase('exiting')
      exitTimer = setTimeout(completeIntro, timings.exitDurationMs)
    }

    let finishing = false
    const tryStartExit = () => {
      if (exitStarted || !minHoldDone || !authDone) return
      const el = progressRef.current
      if (!isSakuga || !sakugaReady || !el) {
        startExit()
        return
      }
      // ride the bar to the end; leave once ドン! and the check have landed
      if (finishing) return
      finishing = true
      if (fillTimer) clearInterval(fillTimer)
      // the app is ready: jump to full (no easing lag), let ドン! land, then leave
      el.addEventListener('sakuga:done', () => {
        if (doneTimer) clearTimeout(doneTimer)
        doneTimer = setTimeout(startExit, 450)
      }, { once: true })
      el.set(1, true)
      // never hold the page waiting on the bar's own event
      doneTimer = setTimeout(startExit, 900)
    }

    if (isSakuga) {
      loadSakuga('progress')
        .then(() => customElements.whenDefined('sakuga-progress'))
        .then(() => {
          // until the script is here the plain sweep shows; then swap in the bar and give React a frame to mount it
          setSakuga(true)
          return new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
        })
        .then(() => {
          sakugaReady = true
          // no byte count for app start: fill with the hold, in surges, up to 90% until the page is ready
          fillTimer = setInterval(() => {
            const t = Math.min(1, (performance.now() - startedAt) / timings.holdDurationMs)
            progressRef.current?.set(Math.min(0.9, t * 0.9 * (0.85 + Math.random() * 0.3)))
          }, 240)
          tryStartExit()
        })
        .catch(() => {
          // the script failed: fall back to the plain intro exit
          tryStartExit()
        })
    }

    const holdTimer = setTimeout(() => {
      minHoldDone = true
      tryStartExit()
    }, timings.holdDurationMs)

    // Even if authentication never responds, the intro must release the page.
    const maxWaitTimer = setTimeout(() => {
      authDone = true
      minHoldDone = true
      tryStartExit()
    }, Math.max(timings.holdDurationMs + 1000, 3600))

    const handleAuthReady = () => {
      authDone = true
      tryStartExit()
    }

    window.addEventListener('musicweb:auth-ready', handleAuthReady)

    return () => {
      clearTimeout(holdTimer)
      clearTimeout(maxWaitTimer)
      if (exitTimer) clearTimeout(exitTimer)
      if (fillTimer) clearInterval(fillTimer)
      if (doneTimer) clearTimeout(doneTimer)
      window.removeEventListener('musicweb:auth-ready', handleAuthReady)
    }
  }, [])

  if (phase === 'done') return null

  return (
    <div
      data-phase={phase}
      aria-hidden="true"
      className="intro-splash-backdrop"
      style={introStyle}
    >
      <div className="intro-splash-ambient" />

      {/* Exit belongs to this wrapper so entrance keyframes can settle naturally. */}
      <div className="intro-splash-content">
        <div className="intro-splash-orbits">
          <span className="intro-splash-orbit" />
          <span className="intro-splash-orbit intro-splash-orbit-outer" />
        </div>

        <div className="intro-splash-plaque">
          <span className="intro-plaque-highlight" />
          <span className="intro-plaque-shimmer" />

          <div className="intro-icon-badge">
            <span className="intro-icon-halo" />
            <div className="intro-icon-frame">
              <img
                src="/favicon.ico"
                alt=""
                width={192}
                height={192}
                className="intro-favicon-img"
              />
            </div>
          </div>

          <div className="intro-plaque-divider" />

          <div className="intro-signature-wrap">
            <img
              src="/phong-signature.png"
              alt=""
              width={780}
              height={282}
              className="intro-signature-img signature-img-invert"
            />
          </div>

          {sakuga ? (
            <div className="intro-sakuga-progress">
              <sakuga-progress ref={progressRef} label="Đang mở MusicWeb" done-label="Sẵn sàng ✓" />
            </div>
          ) : (
            /* An ongoing light sweep, rather than a loading bar that stops full. */
            <div className="intro-progress-track">
              <span className="intro-progress-fill" />
              <span className="intro-progress-runner" />
            </div>
          )}
        </div>

        <div className="intro-sound-signal">
          <span className="intro-sound-rule" />
          <div className="intro-equalizer">
            {Array.from({ length: 9 }, (_, index) => (
              <span key={index} className="intro-equalizer-bar" />
            ))}
          </div>
          <span className="intro-sound-rule" />
        </div>
      </div>
    </div>
  )
}
