import { describe, it, expect } from 'vitest'
import { classifySakuga } from '../effects'

// minimal Element stand-in: attributes, tag, optional form/type, and which ancestor selectors match
function el(tag: string, attrs: Record<string, string> = {}, extra: { type?: string; form?: object; inside?: string[] } = {}) {
  return {
    tagName: tag.toUpperCase(),
    type: extra.type,
    form: extra.form ?? null,
    textContent: attrs.text ?? '',
    getAttribute: (k: string) => attrs[k] ?? null,
    closest: (sel: string) => {
      if (sel === '[data-sk]') return attrs['data-sk'] ? { getAttribute: () => attrs['data-sk'] } : null
      return (extra.inside ?? []).some((s) => sel.includes(s)) ? {} : null
    },
  } as unknown as Element
}

describe('classifySakuga', () => {
  it('reads player labels in Vietnamese and English', () => {
    expect(classifySakuga(el('button', { 'aria-label': 'Phát' }))).toBe('play')
    expect(classifySakuga(el('button', { 'aria-label': 'Pause' }))).toBe('pause')
    expect(classifySakuga(el('button', { 'aria-label': 'Bài tiếp theo' }))).toBe('skip-next')
    expect(classifySakuga(el('button', { 'aria-label': 'Previous' }))).toBe('skip-prev')
  })

  it('makes adding a favourite loud and removing it quiet', () => {
    expect(classifySakuga(el('button', { 'aria-label': 'Thêm vào yêu thích' }))).toBe('like')
    expect(classifySakuga(el('button', { 'aria-label': 'Bỏ khỏi yêu thích' }))).toBe('unlike')
  })

  it('uses roles before labels', () => {
    expect(classifySakuga(el('button', { role: 'switch', 'aria-label': 'Lưu' }))).toBe('switch')
    expect(classifySakuga(el('input', {}, { type: 'checkbox' }))).toBe('check')
    expect(classifySakuga(el('a', { text: 'Albums' }, { inside: ['nav'] }))).toBe('nav')
    expect(classifySakuga(el('a', { text: 'Bài hát yêu thích' }, { inside: ['nav'] }))).toBe('nav')
    expect(classifySakuga(el('button', { 'aria-label': 'Phát' }, { inside: ['nav'] }))).toBe('play')
  })

  it('treats unlabeled default-submit buttons outside a form as plain', () => {
    expect(classifySakuga(el('button', {}, { type: 'submit' }))).toBe('plain')
    expect(classifySakuga(el('button', {}, { type: 'submit', form: {} }))).toBe('confirm')
  })

  it('lets data-sk override everything', () => {
    expect(classifySakuga(el('button', { 'data-sk': 'play', 'aria-label': 'Xóa' }))).toBe('play')
  })
})
