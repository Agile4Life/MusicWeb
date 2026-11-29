// Sakuga theme: anime-style reactions for the app's own controls, drawn with the Sakuga VFX core (window.SakugaFX).
// One delegated listener set on document; attach while the Sakuga theme is active, call the returned function to detach.
// Rules followed from the library: plain at rest, one word only on a confirm, undoing is quiet, effects follow speed.
import type { SakugaFXApi } from '@/types/sakuga'

const INTERACTIVE =
  'button, a[href], [role="button"], [role="switch"], [role="tab"], [role="checkbox"], [role="menuitem"], [role="option"], input[type="checkbox"], input[type="radio"], summary'
const SLIDER = 'input[type="range"], [role="slider"]'
const CARD = '.media-card, .album-3d-card:not(.now-playing-cover), .song-row, .recent-row, .history-track-row, .queue-track-row'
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
  | 'card'
  | 'song'
  | 'lyric'
  | 'land'
  | 'hover'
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
    // nav links only keep a transport reaction (mini play/skip controls); "Bài hát yêu thích" is a page, not a like
    const k = byLabel(el)
    return k === 'play' || k === 'pause' || k === 'skip-next' || k === 'skip-prev' ? k : 'nav'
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
  // size from the control, but never smaller than a hand-sized hit: icon buttons are ~32px and read as specks otherwise
  const R = Math.max(Math.max(c.w, c.h), 48)
  const { puff, burst, ticks, sfx, hollow, dotted, kira, lines, slash, splash, shards, donut, wob, ring, later } = fx
  const corners = (size: number, spread = 30) => {
    puff(c.x - c.w / 2, c.y + c.h / 2, { size, n: 4, vx: -spread, vy: 4, life: 0.7 })
    puff(c.x + c.w / 2, c.y + c.h / 2, { size, n: 4, vx: spread, vy: 4, life: 0.7 })
  }
  switch (kind) {
    case 'play': {
      // the confirm: impact star, wedges, clouds rolling off the corners, ドン!
      burst(c.x, c.y, { r: R * 1.5, spikes: 15, life: 0.42 })
      ticks(c.x, c.y, { dir: -Math.PI / 2, n: 9, r: R * 0.85, len: 26, fan: 0.42, life: 0.55 })
      lines(c.x, c.y, { dir: Math.PI, n: 8, len: 70, spread: R * 0.7, life: 0.34 })
      later(90, () => corners(14, 40))
      sfx('don', c.x + R * 0.9 + 30, c.y - R * 0.9 - 30, { size: 150 })
      break
    }
    case 'pause':
      ticks(c.x, c.y, { dir: -Math.PI / 2, n: 5, r: R * 0.7, len: 18, life: 0.45 })
      puff(c.x, c.y + c.h / 2, { size: 13, n: 4, life: 0.6 })
      wob(c.x + R * 0.55, c.y, { dir: 1, r: R * 0.45 })
      sfx('kachi', c.x + R * 0.7 + 20, c.y - R * 0.7 - 16, { size: 96, ...hollow() })
      break
    case 'like':
      burst(c.x, c.y, { r: R * 1.05, spikes: 11, life: 0.36 })
      ticks(c.x, c.y, { dir: -Math.PI / 2, n: 9, r: R * 0.75, len: 22, fan: 0.6, life: 0.55 })
      kira(c.x + R * 0.7, c.y - R * 0.6, { r: 18 })
      later(120, () => kira(c.x - R * 0.6, c.y - R * 0.4, { r: 12 }))
      later(110, () => puff(c.x + 26, c.y - 22, { size: 12, n: 4, vx: 22, vy: -18 }))
      sfx('pon', c.x + R * 0.5 + 30, c.y - R - 30, { size: 130, ...hollow() })
      break
    case 'unlike':
      puff(c.x, c.y, { size: 13, n: 4, life: 0.55 })
      wob(c.x + R * 0.5, c.y, { dir: 1, r: R * 0.4 })
      break
    case 'skip-next':
    case 'skip-prev': {
      const dir = kind === 'skip-next' ? 1 : -1
      lines(c.x - dir * R * 0.5, c.y, { dir: dir > 0 ? Math.PI : 0, n: 9, len: 80, spread: R * 0.7, life: 0.36 })
      slash(c.x + dir * 10, c.y + 6, { len: R * 2, ang: dir > 0 ? -0.5 : Math.PI + 0.5, thick: 20, life: 0.42 })
      wob(c.x + dir * R * 0.7, c.y, { dir, r: R * 0.5 })
      later(80, () => puff(c.x - dir * R * 0.6, c.y + R * 0.3, { size: 12, n: 4, vx: -dir * 30, vy: -6 }))
      sfx('shu', c.x + dir * (R * 0.6 + 40), c.y - R * 0.8 - 20, { size: 110, ...hollow() })
      break
    }
    case 'shuffle':
      donut(c.x, c.y - 6, { r: R * 0.85, vx: 14, vy: -40, life: 0.85 })
      ticks(c.x, c.y, { dir: -0.6, n: 5, r: R * 0.7, len: 18, life: 0.45 })
      sfx('pon', c.x + R * 0.6 + 26, c.y - R * 0.8 - 20, { size: 96, ...hollow() })
      break
    case 'switch': {
      const on = el.getAttribute('aria-checked') !== 'true' // label is read before React flips it
      const ex = on ? c.x + c.w * 0.35 : c.x - c.w * 0.35
      if (on) {
        splash(ex, c.y + c.h * 0.15, { w: Math.max(c.h * 2, 54), h: Math.max(c.h * 1.8, 46), life: 0.7 })
        kira(ex + 10, c.y - c.h - 6, { r: 13 })
        sfx('kachi', ex + 40, c.y - 60, { size: 90, ...hollow() })
      } else puff(ex, c.y, { size: 11, n: 4, life: 0.5 })
      break
    }
    case 'check': {
      const on = el instanceof HTMLInputElement ? !el.checked : el.getAttribute('aria-checked') !== 'true'
      if (!on) break
      slash(c.x - R * 0.6, c.y + 6, { len: R * 1.4, ang: -0.6, thick: 14, life: 0.38 })
      later(70, () => slash(c.x + R * 0.6, c.y - 6, { len: R * 1.4, ang: Math.PI - 0.6, thick: 14, life: 0.38 }))
      shards(c.x, c.y - c.h * 0.3, { n: 10, size: 7, speed: 230, life: 0.7 })
      sfx('zuza', c.x + R * 0.6 + 40, c.y - R * 0.6 - 24, { size: 110, ...dotted() })
      break
    }
    case 'nav':
      // like the library's tabs: the pick slides in and lands with wedges, a puff and シュッ
      lines(c.x + c.w / 2, c.y, { dir: 0, n: 6, len: 60, spread: c.h * 0.4, life: 0.3 })
      ticks(c.x - c.w / 2 + 12, c.y, { dir: Math.PI, n: 5, r: 18, len: 16, fan: 0.45, life: 0.42 })
      puff(c.x - c.w / 2 + 16, c.y + c.h / 2, { size: 12, n: 4, vx: -22, vy: -6, life: 0.6 })
      sfx('shu', c.x + c.w / 2 + 50, c.y - 26, { size: 84, ...hollow() })
      break
    case 'danger':
      shards(c.x, c.y, { n: 9, size: 7, speed: 200, life: 0.65 })
      wob(c.x + R * 0.6, c.y, { dir: 1, r: R * 0.5 })
      wob(c.x - R * 0.6, c.y, { dir: -1, r: R * 0.5 })
      sfx('zuza', c.x + R * 0.6 + 30, c.y - R * 0.6 - 20, { size: 96 })
      break
    case 'confirm':
      burst(c.x, c.y, { r: R * 1.2, spikes: 14, life: 0.38 })
      ticks(c.x, c.y, { dir: -Math.PI / 2, n: 7, r: R * 0.75, len: 22, fan: 0.48, life: 0.5 })
      later(90, () => corners(13, 34))
      sfx('kachi', c.x + c.w * 0.5 + 34, c.y - R * 0.7 - 30, { size: 110, ...hollow() })
      break
    case 'card':
      // a card or a track row picked: a burst behind its cover and clouds out of the bottom
      burst(c.x, c.y, { r: Math.min(R, 220) * 0.62, spikes: 14, life: 0.38 })
      ring(c.x, c.y + c.h * 0.42, { rx: c.w * 0.55, ry: 14, life: 0.5, w: 6 })
      ticks(c.x, c.y - c.h * 0.2, { dir: -Math.PI / 2, n: 7, r: Math.min(c.w, c.h) * 0.45, len: 22, fan: 0.5, life: 0.5 })
      later(80, () => corners(14, 36))
      sfx('don', c.x + c.w * 0.3, c.y - c.h * 0.5 - 10, { size: 120 })
      break
    case 'song':
      // a new track started: the player cover gets the full impact frame
      burst(c.x, c.y, { r: R * 1.7, spikes: 16, life: 0.46 })
      ring(c.x, c.y, { rx: R * 1.2, ry: R * 0.5, life: 0.55, w: 7 })
      shards(c.x, c.y - R * 0.3, { n: 10, size: 7, speed: 240, life: 0.75 })
      kira(c.x + R, c.y - R * 0.8, { r: 18 })
      sfx('don', c.x + R + 40, c.y - R - 34, { size: 140 })
      break
    case 'lyric':
      // the sung line changes: a slash sweeps in and wedges point at the bubble
      slash(c.x - c.w / 2 - 10, c.y + 4, { len: Math.max(90, c.h * 2.2), ang: -0.4, thick: 18, life: 0.42 })
      ticks(c.x - c.w / 2 - 6, c.y, { dir: Math.PI, n: 5, r: 14, len: 20, fan: 0.45, life: 0.45 })
      puff(c.x + c.w / 2, c.y + c.h / 2, { size: 12, n: 4, vx: 28, vy: -6, life: 0.6 })
      break
    case 'land':
      // the new page arrived: a burst behind the page header and dust along its bottom edge
      burst(c.x - c.w * 0.3, c.y, { r: Math.min(c.h, 140) * 0.9, spikes: 14, life: 0.4 })
      puff(c.x - c.w / 2 + 30, c.y + c.h / 2, { size: 16, n: 5, vx: -30, vy: -8, life: 0.75 })
      puff(c.x + c.w / 2 - 30, c.y + c.h / 2, { size: 14, n: 4, vx: 30, vy: -8, life: 0.75 })
      lines(c.x + c.w / 2, c.y, { dir: 0, n: 8, len: 90, spread: c.h * 0.4, life: 0.34 })
      break
    case 'hover':
      // pointer arrives on a card: a glint and two wedges, no word (it fires a lot)
      kira(c.x + c.w * 0.4, c.y - c.h * 0.4, { r: 24, life: 0.7 })
      later(90, () => kira(c.x + c.w * 0.22, c.y - c.h * 0.46, { r: 12 }))
      ticks(c.x + c.w * 0.44, c.y - c.h * 0.44, { dir: -0.8, n: 5, r: 18, len: 22, fan: 0.5, life: 0.45 })
      break
    default:
      // the library's secondary button: a squash (CSS), wedges and a puff
      ticks(c.x, c.y, { dir: -Math.PI / 2, n: 5, r: R * 0.6, len: 16, fan: 0.55, life: 0.42 })
      puff(c.x, c.y + c.h / 2, { size: 10, n: 3, life: 0.5 })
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
      const target = e.target as Element
      if (target.closest?.('[data-sk="off"], sakuga-toggle, sakuga-progress')) return // library components react themselves
      const el = target.closest?.(INTERACTIVE)
      const card = target.closest?.(CARD)
      const kind = el && !(el as HTMLButtonElement).disabled ? classifySakuga(el) : null
      // a specific control inside a card (play, like…) keeps its own reaction; a plain hit on the card is the card's
      if (card && (!kind || kind === 'plain' || el === card || !card.contains(el))) {
        reactSakuga(fx, card.querySelector('.cover-img, img') ?? card, 'card')
        return
      }
      if (el && kind) reactSakuga(fx, el, kind)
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
      fx.puff(x, y, { size: deleting ? 8 : 10, n: 4, vx: deleting ? 16 : -14, vy: -16, life: 0.55 })
      if (!deleting && Math.random() < 0.25) fx.ticks(x, y - 6, { dir: -Math.PI / 2, n: 3, r: 10, len: 12, life: 0.35 })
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
      fx.puff(x + back * 14, y, { size: 12, n: 4, vx: back * 40, vy: -16, life: 0.6 })
      if (!drag.spoke && Math.abs(drag.v) > Math.max(420, r.width * 3)) {
        drag.spoke = true
        fx.lines(x, y, { dir: drag.v > 0 ? Math.PI : 0, n: 8, len: 60, spread: 14, life: 0.34 })
        fx.sfx('shu', x, y - 60, { size: 100, ...fx.hollow() })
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
      fx.slash(x + dir * 24, y, { len: 90, ang: dir > 0 ? -0.4 : Math.PI + 0.4, thick: 16, life: 0.4 })
      fx.burst(x + dir * 40, y, { r: 30, life: 0.3 })
      fx.puff(x - dir * 10, y, { size: 10, n: 4, life: 0.55 })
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
      fx.lines(c.x - c.w / 2, c.y, { dir: Math.PI, n: 9, len: 80, spread: c.h * 0.45, life: 0.34 })
      fx.puff(c.x - c.w / 2 + 10, c.y + c.h / 2, { size: 15, n: 5, vx: -32, vy: -8, life: 0.7 })
      fx.puff(c.x + c.w / 2 - 10, c.y + c.h / 2, { size: 13, n: 4, vx: 32, vy: -8, life: 0.7 })
      fx.sfx('zuza', c.x + c.w / 2 - 30, c.y - c.h / 2 - 34, { size: 104 })
    })
  }
  window.addEventListener('sakuga:toast', onToast, { signal: ac.signal })

  // hover: a card the pointer arrives on glints (once per arrival, throttled per card)
  const hoveredAt = new WeakMap<Element, number>()
  let lastCard: Element | null = null
  document.addEventListener(
    'pointerover',
    (e) => {
      if (!isOn() || e.pointerType !== 'mouse') return
      const card = (e.target as Element).closest?.('.media-card, .album-3d-card:not(.now-playing-cover)')
      if (card === lastCard) return
      lastCard = card
      if (!card || e.timeStamp - (hoveredAt.get(card) ?? -1e9) < 900) return
      hoveredAt.set(card, e.timeStamp)
      reactSakuga(fx, card, 'hover')
    },
    { passive: true, signal: ac.signal }
  )

  // a new track starts: the player cover gets the impact frame (media events don't bubble, so listen in capture)
  let lastSrc = ''
  document.addEventListener(
    'play',
    (e) => {
      if (!isOn()) return
      const media = e.target
      if (!(media instanceof HTMLMediaElement)) return
      const src = media.currentSrc || media.src
      if (!src || src === lastSrc) return
      lastSrc = src
      fx.later(120, () => {
        const cover = [...document.querySelectorAll('.player-bar .player-cover, .mini-player .player-cover')].find(
          (n) => n.getBoundingClientRect().width > 0
        )
        if (cover) reactSakuga(fx, cover, 'song')
      })
    },
    opt
  )

  // the sung lyric line changes: one observer on class flips, cheap check per mutation
  let lyricAt = 0
  const lyricObs = new MutationObserver((records) => {
    if (!isOn()) return
    for (const r of records) {
      const t = r.target as Element
      if (!t.classList?.contains('active-lyric-pill') || r.oldValue?.includes('active-lyric-pill')) continue
      const now = performance.now()
      if (now - lyricAt < 400 || t.getBoundingClientRect().width === 0) return
      lyricAt = now
      fx.later(60, () => reactSakuga(fx, t, 'lyric'))
      return
    }
  })
  lyricObs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true })

  // a new page landed (SakugaRouteLoader fires this after its ドン!): dust under the page header
  const onLand = () => {
    if (!isOn()) return
    const head = [...document.querySelectorAll('.main-content-scroll .hero-banner, .main-content-scroll h1')].find(
      (n) => n.getBoundingClientRect().width > 0
    )
    if (head) reactSakuga(fx, head.closest('.hero-banner') ?? head, 'land')
  }
  window.addEventListener('sakuga:land', onLand, { signal: ac.signal })

  return () => {
    release()
    lyricObs.disconnect()
    ac.abort()
  }
}
