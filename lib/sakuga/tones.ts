// Paper tones for the Sakuga theme. The colours themselves live in app/sakuga-theme.css
// (keyed by data-sakuga-tone on <html>); this is the list the picker shows and the status-bar colour.

export type SakugaTone = 'sand' | 'milktea' | 'dusk' | 'night'

export const DEFAULT_SAKUGA_TONE: SakugaTone = 'dusk'

export const SAKUGA_TONES: Record<SakugaTone, { name: string; desc: string; page: string; card: string; ink: string }> = {
  sand: { name: 'Giấy cát', desc: 'Sáng vừa, ấm', page: '#E3D9C3', card: '#EDE5D3', ink: '#1D1A4A' },
  milktea: { name: 'Trà sữa', desc: 'Ấm, trầm hơn', page: '#D6C8B4', card: '#E4D9C8', ink: '#2A1F3D' },
  dusk: { name: 'Tím hoàng hôn', desc: 'Mát, liền mực tím', page: '#CBC6DC', card: '#DCD8EA', ink: '#1D1A4A' },
  night: { name: 'Đêm dịu', desc: 'Tối, không chói', page: '#2A2640', card: '#353050', ink: '#EDEAFB' },
}

export const SAKUGA_TONE_STORAGE_KEY = 'musicweb-sakuga-tone'

export function isSakugaTone(v: unknown): v is SakugaTone {
  return typeof v === 'string' && v in SAKUGA_TONES
}

/** The tone currently on <html>, for code outside React (status-bar colour). */
export function currentSakugaTone(): SakugaTone {
  const v = typeof document === 'undefined' ? null : document.documentElement.getAttribute('data-sakuga-tone')
  return isSakugaTone(v) ? v : DEFAULT_SAKUGA_TONE
}
