'use client'

import { useEffect } from 'react'
import { useTheme } from './ThemeContext'
import { loadSakuga } from '@/lib/sakuga/loader'
import { attachSakugaEffects } from '@/lib/sakuga/effects'

/** Loads the Sakuga VFX core and wires anime reactions onto the app's controls while the Sakuga theme is active. */
export function SakugaEngine() {
  const { themeStyle } = useTheme()

  useEffect(() => {
    if (themeStyle !== 'sakuga') return
    let detach: (() => void) | undefined
    let dead = false
    loadSakuga()
      .then(() => {
        if (!dead && window.SakugaFX) detach = attachSakugaEffects(window.SakugaFX)
      })
      .catch((err) => console.warn(err))
    return () => {
      dead = true
      detach?.()
    }
  }, [themeStyle])

  return null
}
