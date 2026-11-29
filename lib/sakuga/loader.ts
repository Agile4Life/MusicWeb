// Loads the vendored Sakuga VFX scripts (public/sakuga-vfx, MIT) as plain scripts, only when the Sakuga theme needs them.
// Each file carries the shared core; the first one loaded sets window.SakugaFX and the rest reuse it.

export type SakugaComponent =
  | 'core'
  | 'button'
  | 'toggle'
  | 'slider'
  | 'checkbox'
  | 'radio'
  | 'input'
  | 'tabs'
  | 'progress'
  | 'rating'
  | 'toast'
  | 'tooltip'

const pending = new Map<SakugaComponent, Promise<void>>()

export function loadSakuga(name: SakugaComponent = 'core'): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve()
  let p = pending.get(name)
  if (!p) {
    p = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script')
      s.src = `/sakuga-vfx/${name}.js`
      s.async = true
      s.onload = () => resolve()
      s.onerror = () => {
        pending.delete(name)
        reject(new Error(`sakuga-vfx: failed to load ${name}.js`))
      }
      document.head.appendChild(s)
    })
    pending.set(name, p)
  }
  return p
}
