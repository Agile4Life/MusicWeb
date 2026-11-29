'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useTheme } from './ThemeContext'
import { loadSakuga } from '@/lib/sakuga/loader'

interface SakugaSliderElement extends HTMLElement {
  value: string
  valueAsNumber: number
}

interface SakugaVolumeSliderProps {
  /** 0..1, as the player keeps it */
  volume: number
  onChange: (volume: number) => void
  label: string
  /** The app's own volume track for every other theme (and while slider.js loads). */
  children: React.ReactNode
}

/** In the Sakuga theme, the library's <sakuga-slider> drives the volume; otherwise the app's own track. */
export function SakugaVolumeSlider({ volume, onChange, label, children }: SakugaVolumeSliderProps) {
  const { themeStyle } = useTheme()
  const active = themeStyle === 'sakuga'
  const [ready, setReady] = useState(false)
  const ref = useRef<SakugaSliderElement>(null)
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    if (!active) return
    let dead = false
    loadSakuga('slider')
      .then(() => customElements.whenDefined('sakuga-slider'))
      .then(() => !dead && setReady(true))
      .catch((err) => console.warn(err))
    return () => {
      dead = true
    }
  }, [active])

  // the slider's inner range input fires a composed input event, so the host hears every move
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const handle = () => onChangeRef.current(Math.min(1, Math.max(0, el.valueAsNumber / 100)))
    el.addEventListener('input', handle)
    return () => el.removeEventListener('input', handle)
  }, [active, ready])

  // volume changed elsewhere (mute button, keyboard): move the slider, but only when it differs
  useEffect(() => {
    const el = ref.current
    const v = String(Math.round(volume * 100))
    if (el && el.value !== v) el.value = v
  }, [volume, active, ready])

  if (!active || !ready) return <>{children}</>
  return (
    <sakuga-slider
      ref={ref}
      className="sakuga-volume"
      label={label}
      min="0"
      max="100"
      step="1"
      value={String(Math.round(volume * 100))}
    />
  )
}
