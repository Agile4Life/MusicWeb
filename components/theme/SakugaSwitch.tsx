'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useTheme } from './ThemeContext'
import { loadSakuga } from '@/lib/sakuga/loader'
import type { SakugaToggleElement } from '@/types/sakuga'

interface SakugaSwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  id?: string
  /** The switch to show in every other theme (and while toggle.js loads). */
  children: React.ReactNode
}

/** In the Sakuga theme, renders the library's painted <sakuga-toggle>; otherwise the app's own switch. */
export function SakugaSwitch({ checked, onChange, label, id, children }: SakugaSwitchProps) {
  const { themeStyle } = useTheme()
  const [ready, setReady] = useState(false)
  const ref = useRef<SakugaToggleElement>(null)
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  })
  const active = themeStyle === 'sakuga'

  useEffect(() => {
    if (!active) return
    let dead = false
    loadSakuga('toggle')
      .then(() => customElements.whenDefined('sakuga-toggle'))
      .then(() => !dead && setReady(true))
      .catch((err) => console.warn(err))
    return () => {
      dead = true
    }
  }, [active])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const handle = () => onChangeRef.current(el.checked)
    el.addEventListener('change', handle)
    return () => el.removeEventListener('change', handle)
  }, [active, ready])

  // state from React: only sync when it differs, so a person's flip keeps its animation
  useEffect(() => {
    const el = ref.current
    if (el && el.checked !== checked) el.checked = checked
  }, [checked, active, ready])

  if (!active || !ready) return <>{children}</>
  return <sakuga-toggle ref={ref} id={id} label={label} className="sakuga-switch shrink-0" />
}
