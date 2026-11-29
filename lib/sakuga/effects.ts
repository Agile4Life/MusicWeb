// Sakuga theme: anime-style reactions for the app's own controls, drawn with the Sakuga VFX core (window.SakugaFX).
// One delegated listener set on document; attach while the Sakuga theme is active, call the returned function to detach.
// Rules followed from the library: plain at rest, one word only on a confirm, undoing is quiet, effects follow speed.
import type { SakugaFXApi } from '@/types/sakuga'

const INTERACTIVE =
  'button, a[href], [role="button"], [role="switch"], [role="tab"], [role="checkbox"], [role="menuitem"], [role="option"], input[type="checkbox"], input[type="radio"], summary'
const SLIDER = 'input[type="range"], [role="slider"]'
const TEXT_INPUT = 'input:not([type]), input[type="text"], input[type="search"], input[type="email"], input[type="url"], input[type="password"], textarea'

export type SakugaKind =
  | 'play'
  | 'pause'
  | 'like'
  | 'unlike'
  | 'skip-next'
  | 'skip-prev'
  | 'shuffle'
  | 'switch'
  | 'check'
  | 'nav'
  | 'danger'
  | 'confirm'
  | 'plain'

const RX: [SakugaKind, RegExp][] = [
  ['pause', /^(tạm dừng|pause|暂停)\b/],
  ['play', /^(phát|play|播放|phát nhanh|quick play)\b/],
  ['unlike', /(bỏ khỏi yêu thích|remove from favo|unlike|bỏ thích)/],
  ['like', /(yêu thích|favorite|favourite|\blike\b|thích)/],
  ['skip-next', /(bài tiếp|next|tiếp theo|skip)/],
  ['skip-prev', /(bài trước|previous|prev\b)/],
  ['shuffle', /(ngẫu nhiên|shuffle|repeat|lặp)/],
  ['danger', /(xóa|xoá|delete|remove|đăng xuất|log ?out|sign ?out)/],
  ['confirm', /(lưu|save|xác nhận|confirm|tạo|create|đăng nhập|sign ?in|log ?in|thêm|add|import|nhập|tải lên|upload|gửi|send|submit)/],
]

/** Decide which reaction a control gets. `data-sk` on the element (or an ancestor) wins over the label heuristics. */
export function classifySakuga(el: Element): SakugaKind {
  const forced = el.closest('[data-sk]')?.getAttribute('data-sk')
  if (forced) return forced as SakugaKind
  const role = el.getAttribute('role')
  if (role === 'switch') return 'switch'
  const type = (el as HTMLInputElement).type
  if (role === 'checkbox' || (el.tagName === 'INPUT' && (type === 'checkbox' || type === 'radio'))) return 'check'
  if (role === 'tab' || el.closest('nav, .app-sidebar, .sidebar-item, [role="tablist"]')) {
    // nav links still get a play/like reaction when they are one (sidebar "now playing" mini controls)
    const k = byLabel(el)
    return k === 'plain' || k === 'confirm' || k === 'danger' ? 'nav' : k
  }
  const k = byLabel(el)
  if (k === 'plain' && el.tagName === 'BUTTON' && type === 'submit' && (el as HTMLButtonElement).form) return 'confirm'
  return k
}

function byLabel(el: Element): SakugaKind {
  const label = (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').trim().toLowerCase().slice(0, 80)
  if (!label) return 'plain'
  for (const [kind, rx] of RX) if (rx.test(label)) return kind
  return 'plain'
}

/** Fire the reaction for `kind` at `el`. Exported so components can trigger one by hand. */
export function reactSakuga(fx: SakugaFXApi, el: Element, kind: SakugaKind) {
  const c = fx.at(el)
  const big = Math.max(c.w, c.h)
  const { puff, burst, ticks, sfx, hollow, dotted, kira, lines, slash, splash, shards, donut, wob, later } = fx
  switch (kind) {
    case 'play': {
      // the confirm: impact star, wedges, clouds rolling off the corners, ドン!
      burst(c.x, c.y, { r: Math.max(34, big * 0.9), life: 0.36 })
      ticks(c.x, c.y, { dir: -Math.PI / 2, n: 7, r: big * 0.6 + 6, len: 14, fan: 0.5, life: 0.5 })
      later(90, () => {
        puff(c.x - c.w / 2, c.y + c.h / 2, { size: 8, n: 3, vx: -22, vy: 6, life: 0.6 })
        puff(c.x + c.w / 2, c.y + c.h / 2, { size: 8, n: 3, vx: 22, vy: 6, life: 0.6 })
      })
      sfx('don', c.x + big * 0.6 + 26, c.y - big * 0.6 - 26, { size: 84 })
      break
    }
    case 'pause':
      ticks(c.x, c.y, { dir: -Math.PI / 2, n: 3, r: big * 0.55 + 4, len: 9, life: 0.38 })
      puff(c.x, c.y + c.h / 2, { size: 7, n: 3, life: 0.5 })
      break
    case 'like':
      ticks(c.x, c.y, { dir: -Math.PI / 2, n: 7, r: big * 0.5 + 8, len: 13, fan: 0.55, life: 0.5 })
      kira(c.x + c.w * 0.55, c.y - c.h * 0.45, { r: 9 })
      later(110, () => puff(c.x + 18, c.y - 16, { size: 7, n: 3, vx: 14, vy: -12 }))
      sfx('pon', c.x + 26, c.y - 56, { size: 78, ...hollow() })
      break
    case 'unlike':
      puff(c.x, c.y, { size: 7, n: 3, life: 0.4 })
      break
    case 'skip-next':
    case 'skip-prev': {
      const dir = kind === 'skip-next' ? 1 : -1
      lines(c.x - dir * c.w * 0.4, c.y, { dir: dir > 0 ? Math.PI : 0, n: 6, len: 34, spread: c.h * 0.5 + 4, life: 0.32 })
      slash(c.x + dir * 6, c.y + 4, { len: 60, ang: dir > 0 ? -0.5 : Math.PI + 0.5, thick: 10, life: 0.36 })
      wob(c.x + dir * c.w * 0.5, c.y, { dir, r: c.h * 0.4 + 4 })
      break
    }
    case 'shuffle':
      donut(c.x, c.y - 4, { r: big * 0.55 + 6, vx: 10, vy: -26, life: 0.7 })
      ticks(c.x, c.y, { dir: -0.6, n: 3, r: big * 0.5 + 4, len: 9, life: 0.4 })
      break
    case 'switch': {
      const on = el.getAttribute('aria-checked') !== 'true' // label is read before React flips it
      const ex = on ? c.x + c.w * 0.35 : c.x - c.w * 0.35
      if (on) {
        splash(ex, c.y + c.h * 0.15, { w: c.h * 1.3, h: c.h * 1.1, life: 0.6 })
        kira(ex + 6, c.y - c.h * 0.6, { r: 7 })
      } else puff(ex, c.y, { size: 6, n: 3, life: 0.4 })
      break
    }
    case 'check': {
      const on = el instanceof HTMLInputElement ? !el.checked : el.getAttribute('aria-checked') !== 'true'
      if (!on) break
      slash(c.x - c.w * 0.6, c.y + 4, { len: 44, ang: -0.6, thick: 8, life: 0.34 })
      later(70, () => slash(c.x + c.w * 0.6, c.y - 4, { len: 44, ang: Math.PI - 0.6, thick: 8, life: 0.34 }))
      shards(c.x, c.y - c.h * 0.3, { n: 6, size: 4, speed: 150, life: 0.6 })
      sfx('zuza', c.x + 44, c.y - 34, { size: 62, ...dotted() })
      break
    }
    case 'nav':
      // like the library's tabs: the pick lands with wedges and a puff
      ticks(c.x - c.w / 2 + 10, c.y, { dir: Math.PI, n: 3, r: 12, len: 8, fan: 0.5, life: 0.36 })
      puff(c.x - c.w / 2 + 14, c.y + c.h / 2 - 2, { size: 6, n: 3, vx: -12, vy: -4, life: 0.5 })
      break
    case 'danger':
      shards(c.x, c.y, { n: 5, size: 4, speed: 130, life: 0.55 })
      wob(c.x + c.w * 0.5, c.y, { dir: 1, r: c.h * 0.4 + 2 })
      break
    case 'confirm':
      burst(c.x, c.y, { r: Math.max(30, big * 0.55), life: 0.32 })
      ticks(c.x, c.y, { dir: -Math.PI / 2, n: 5, r: big * 0.5 + 6, len: 12, fan: 0.5, life: 0.45 })
      later(90, () => {
        puff(c.x - c.w / 2, c.y + c.h / 2, { size: 7, n: 3, vx: -18, vy: 4, life: 0.55 })
        puff(c.x + c.w / 2, c.y + c.h / 2, { size: 7, n: 3, vx: 18, vy: 4, life: 0.55 })
      })
      sfx('kachi', c.x + c.w * 0.5 + 20, c.y - c.h * 0.5 - 22, { size: 60, ...hollow() })
      break
    default:
      // the library's secondary button: a small squash (CSS) and three wedges
      ticks(c.x + c.w * 0.5, c.y - c.h * 0.5, { dir: -0.8, n: 3, r: 8, len: 8, life: 0.36 })
  }
}

function caretX(input: HTMLInputElement | HTMLTextAreaElement, measure: CanvasRenderingContext2D) {
  const r = input.getBoundingClientRect()
  const cs = getComputedStyle(input)
  measure.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
  const before = input.type === 'password' ? '•'.repeat(input.selectionStart ?? input.value.length) : input.value.slice(0, input.selectionStart ?? input.value.length)
  const line = before.split('\n').pop() ?? ''
  const pl = parseFloat(cs.paddingLeft) || 0
  const x = r.left + pl + measure.measureText(line).width - input.scrollLeft
  return Math.min(r.right - 6, Math.max(r.left + pl, x)) + scrollX
}

export function attachSakugaEffects(fx: SakugaFXApi): () => void {
  const isOn = () => document.documentElement.getAttribute('data-theme-style') === 'sakuga'
  const ac = new AbortController()
  const opt = { capture: true, signal: ac.signal } as const
  const measure = document.createElement('canvas').getContext('2d')!

  // press: squash keeps volume (CSS `scale`, which composes with framer-motion's transform instead of fighting it)
  let pressed: Element | null = null
  const release = () => {
    if (!pressed) return
    const el = pressed
    pressed = null
    el.classList.remove('sk-press')
    el.classList.add('sk-pop')
    el.addEventListener('animationend', () => el.classList.remove('sk-pop'), { once: true })
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!isOn() || e.button > 0) return
      const el = (e.target as Element).closest?.(INTERACTIVE)
      if (!el || (el as HTMLButtonElement).disabled || el.matches(SLIDER)) return
      pressed = el
      el.classList.remove('sk-pop')
      el.classList.add('sk-press')
    },
    opt
  )
  for (const t of ['pointerup', 'pointercancel', 'dragstart'] as const) window.addEventListener(t, release, opt)

  // click: the reaction
  document.addEventListener(
    'click',
    (e) => {
      if (!isOn()) return
      const el = (e.target as Element).closest?.(INTERACTIVE)
      if (!el || (el as HTMLButtonElement).disabled || el.closest('[data-sk="off"]')) return
      if (el.tagName.includes('-') || el.closest('sakuga-toggle')) return // library components react themselves
      reactSakuga(fx, el, classifySakuga(el))
    },
    opt
  )

  // typing: every key kicks up dust where the caret is (the library's input)
  document.addEventListener(
    'input',
    (e) => {
      if (!isOn()) return
      const el = e.target as Element
      if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) || !el.matches(TEXT_INPUT)) return
      const r = el.getBoundingClientRect()
      const x = caretX(el, measure)
      const y = r.top + scrollY + Math.min(r.height, 40) * 0.72
      const deleting = (e as InputEvent).inputType?.startsWith('delete')
      fx.puff(x, y, { size: deleting ? 4 : 5, n: 3, vx: deleting ? 10 : -8, vy: -10, life: 0.45 })
    },
    opt
  )

  // sliders (volume, scrubber): quiet when slow; fast drags roll cloud behind the thumb, a fast release throws a crescent ahead
  let drag: { el: Element; lastX: number; lastT: number; v: number; puffAt: number; spoke: boolean } | null = null
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!isOn()) return
      const el = (e.target as Element).closest?.(SLIDER)
      if (el) drag = { el, lastX: e.clientX, lastT: e.timeStamp, v: 0, puffAt: 0, spoke: false }
    },
    opt
  )
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!drag) return
      const dt = Math.max(1, e.timeStamp - drag.lastT) / 1000
      drag.v = drag.v * 0.6 + ((e.clientX - drag.lastX) / dt) * 0.4
      drag.lastX = e.clientX
      drag.lastT = e.timeStamp
      const r = drag.el.getBoundingClientRect()
      const fast = Math.abs(drag.v) > Math.max(160, r.width * 1.2)
      if (!fast || e.timeStamp - drag.puffAt < 55) return
      drag.puffAt = e.timeStamp
      const x = Math.min(r.right, Math.max(r.left, e.clientX)) + scrollX
      const y = r.top + scrollY + r.height / 2
      const back = -Math.sign(drag.v)
      fx.puff(x + back * 10, y, { size: 6, n: 3, vx: back * 26, vy: -10, life: 0.5 })
      if (!drag.spoke && Math.abs(drag.v) > Math.max(420, r.width * 3)) {
        drag.spoke = true
        fx.lines(x, y, { dir: drag.v > 0 ? Math.PI : 0, n: 5, len: 30, spread: 8, life: 0.3 })
        fx.sfx('shu', x, y - 44, { size: 56, ...fx.hollow() })
      }
    },
    { passive: true, signal: ac.signal }
  )
  window.addEventListener(
    'pointerup',
    (e) => {
      if (!drag) return
      const d = drag
      drag = null
      const r = d.el.getBoundingClientRect()
      if (Math.abs(d.v) < Math.max(260, r.width * 2)) return
      const x = Math.min(r.right, Math.max(r.left, e.clientX)) + scrollX
      const y = r.top + scrollY + r.height / 2
      const dir = Math.sign(d.v)
      fx.slash(x + dir * 18, y, { len: 46, ang: dir > 0 ? -0.4 : Math.PI + 0.4, thick: 8, life: 0.34 })
      fx.puff(x - dir * 8, y, { size: 5, n: 3, life: 0.45 })
    },
    opt
  )

  // toasts announce themselves (ToastContext dispatches this); they land in dust with ズザッ
  const onToast = (e: Event) => {
    if (!isOn()) return
    const id = (e as CustomEvent<string>).detail
    fx.later(260, () => {
      const el = document.querySelector(`[data-toast-id="${CSS.escape(id)}"]`)
      if (!el) return
      const c = fx.at(el)
      fx.lines(c.x - c.w / 2, c.y, { dir: Math.PI, n: 6, len: 40, spread: c.h * 0.4, life: 0.3 })
      fx.puff(c.x - c.w / 2 + 8, c.y + c.h / 2, { size: 9, n: 4, vx: -20, vy: -6, life: 0.6 })
      fx.puff(c.x + c.w / 2 - 8, c.y + c.h / 2, { size: 8, n: 3, vx: 20, vy: -6, life: 0.6 })
      fx.sfx('zuza', c.x + c.w / 2 - 20, c.y - c.h / 2 - 22, { size: 58 })
    })
  }
  window.addEventListener('sakuga:toast', onToast, { signal: ac.signal })

  return () => {
    release()
    ac.abort()
  }
}
