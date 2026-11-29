// Types for the vendored Sakuga VFX core (public/sakuga-vfx/core.js) — only the parts this app calls.
import type * as React from 'react'

type Opts = Record<string, unknown>

export interface SakugaFXApi {
  calm: boolean
  P: { fill: string; shade: string; line: string; accent: string; ink: string; sfx: [string, string] }
  at: (el: Element, fx?: number, fy?: number) => { x: number; y: number; w: number; h: number }
  later: (ms: number, fn: () => void) => void
  puff: (x: number, y: number, o?: Opts) => void
  burst: (x: number, y: number, o?: Opts) => void
  shards: (x: number, y: number, o?: Opts) => void
  ring: (x: number, y: number, o?: Opts) => void
  splash: (x: number, y: number, o?: Opts) => void
  slash: (x: number, y: number, o?: Opts) => void
  lines: (x: number, y: number, o?: Opts) => void
  ticks: (x: number, y: number, o?: Opts) => void
  donut: (x: number, y: number, o?: Opts) => void
  wob: (x: number, y: number, o?: Opts) => void
  kira: (x: number, y: number, o?: Opts) => void
  sfx: (word: 'don' | 'gogo' | 'kachi' | 'pon' | 'shu' | 'zuza', x: number, y: number, o?: Opts) => void
  hollow: () => Opts
  dotted: () => Opts
}

export interface SakugaToggleElement extends HTMLElement {
  checked: boolean
  disabled: boolean
}

declare global {
  interface Window {
    SakugaFX?: SakugaFXApi
  }
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'sakuga-toggle': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { label?: string }
      'sakuga-slider': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { label?: string; min?: string; max?: string; step?: string; value?: string; unit?: string }
      'sakuga-progress': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { label?: string; 'done-label'?: string }
    }
  }
}
