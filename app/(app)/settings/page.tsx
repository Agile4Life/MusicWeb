'use client'

import React, { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { EASE_OUT } from '@/lib/motion'
import { ThemeSelector } from '@/components/theme/ThemeSelector'
import { LanguageSelector } from '@/components/i18n/LanguageSelector'
import { useLanguage } from '@/components/i18n/LanguageContext'
import { createClient } from '@/lib/supabase/client'
import { useCurrentUser } from '@/components/auth/CurrentUserContext'
import { getValidUserId, isAdmin as checkIsAdmin } from '@/lib/accessControl'
import { useTheme } from '@/components/theme/ThemeContext'
import { SakugaSwitch } from '@/components/theme/SakugaSwitch'
import { Volume2, Globe, Bell, Mail, Edit2, Gamepad2, CheckCircle2, Keyboard } from 'lucide-react'

function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" {...props}>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  )
}

function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

export default function SettingsPage() {
  const { t } = useLanguage()
  const supabase = createClient()
  const { userEmail } = useCurrentUser()
  const { gamingMode, setGamingMode } = useTheme()
  const [autoPlayNext, setAutoPlayNext] = useState(true)
  const reduced = useReducedMotion()

  React.useEffect(() => {
    if (!userEmail) return
    const userId = getValidUserId({ email: userEmail })
    supabase
      .from('user_settings')
      .select('auto_play')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data }: any) => {
        if (data) {
          setAutoPlayNext(data.auto_play ?? true)
        }
      })
  }, [supabase, userEmail])

  const saveSettings = async (updates: { auto_play?: boolean }) => {
    if (!userEmail) return
    const userId = getValidUserId({ email: userEmail })
    await supabase.from('user_settings').upsert({
      user_id: userId,
      auto_play: updates.auto_play ?? autoPlayNext,
      updated_at: new Date().toISOString(),
    })
  }

  return (
    <div className="p-3.5 sm:p-6 lg:p-8 flex flex-col gap-4 sm:gap-6 lg:gap-8 max-w-5xl mx-auto w-full select-none pb-36 lg:pb-8">
      {/* Settings Header */}
      <div className="flex flex-col gap-1 border-b border-white/[0.05] pb-4">
        <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">{t('settings_title')}</h1>
        <p className="text-xs text-slate-400">
          {t('settings_desc')}
        </p>
      </div>

      {/* Theme Selection Section */}
      <div className="glass-panel bg-[var(--elevation-1-bg)] p-4 sm:p-6 rounded-2xl border border-white/[0.06]">
        <ThemeSelector />
      </div>

      {/* Language Selection Section */}
      <div className="glass-panel bg-[var(--elevation-1-bg)] p-6 rounded-2xl border border-white/[0.06] flex flex-col gap-4">
        <div className="flex items-center gap-2 text-sm font-bold text-white border-b border-white/[0.05] pb-3">
          <Globe className="w-4 h-4 text-[var(--primary-spotify,#06b6d4)]" />
          <span>{t('language_title')}</span>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
          <p className="text-xs text-slate-400">{t('language_desc')}</p>
          <LanguageSelector variant="select" />
        </div>
      </div>

      {/* Playback Options */}
      <div className="glass-panel bg-[var(--elevation-1-bg)] p-6 rounded-2xl border border-white/[0.06] flex flex-col gap-5">
        <div className="flex items-center gap-2 text-sm font-bold text-white border-b border-white/[0.05] pb-3">
          <Volume2 className="w-4 h-4 text-[var(--primary-spotify,#06b6d4)]" />
          <span>{t('audio_playback_title')}</span>
        </div>

        <div className="flex items-center justify-between gap-4 py-1">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-white">{t('auto_play')}</p>
            <p className="text-[11px] text-slate-400">{t('auto_play_desc')}</p>
          </div>
          <SakugaSwitch
            checked={autoPlayNext}
            label={t('auto_play')}
            onChange={(value) => {
              setAutoPlayNext(value)
              void saveSettings({ auto_play: value })
            }}
          >
            <button
              type="button"
              role="switch"
              aria-checked={autoPlayNext}
              onClick={() => {
                const value = !autoPlayNext
                setAutoPlayNext(value)
                void saveSettings({ auto_play: value })
              }}
              className={`w-11 h-6 rounded-full p-1 transition-[background-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.96] shrink-0 cursor-pointer ${
                autoPlayNext ? 'bg-[var(--primary-spotify,#06b6d4)]' : 'bg-white/20'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white/90 shadow-sm transition-transform duration-200 ease-[var(--ease-out)] ${
                  autoPlayNext ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </SakugaSwitch>
        </div>
      </div>

      {/* Gaming Mode */}
      <div className="glass-panel bg-[var(--elevation-1-bg)] p-6 rounded-2xl border border-white/[0.06] flex flex-col gap-5">
        <div className="flex items-center gap-2 text-sm font-bold text-white border-b border-white/[0.05] pb-3">
          <Gamepad2 className="w-4 h-4 text-[var(--primary-spotify,#06b6d4)]" />
          <span>Gaming Mode</span>
          <AnimatePresence initial={false}>
            {gamingMode && (
              <motion.span
                key="gaming-mode-on-badge"
                initial={reduced ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.92)' }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, transform: 'scale(1)' }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.92)' }}
                transition={{ duration: 0.16, ease: EASE_OUT }}
                className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-500/20 text-green-300 border border-green-400/40"
              >
                ON
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between gap-4 py-1">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-white">Tối ưu RAM khi chuyển tab</p>
            <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
              Khi bật, chuyển sang tab khác sẽ tự động tắt toàn bộ giao diện (hiệu ứng, sidebar, player bar...) để giảm RAM. Nhạc vẫn phát bình thường, dùng phím media trên bàn phím/Windows để chuyển bài.
            </p>
          </div>
          <SakugaSwitch checked={gamingMode} label="Gaming Mode" id="gaming-mode-toggle" onChange={setGamingMode}>
            <button
              type="button"
              role="switch"
              aria-checked={gamingMode}
              id="gaming-mode-toggle"
              onClick={() => setGamingMode(!gamingMode)}
              className={`w-11 h-6 rounded-full p-1 transition-[background-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.96] shrink-0 cursor-pointer ${
                gamingMode ? 'bg-[var(--primary-spotify,#06b6d4)]' : 'bg-white/20'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white/90 shadow-sm transition-transform duration-200 ease-[var(--ease-out)] ${
                  gamingMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </SakugaSwitch>
        </div>

        <AnimatePresence initial={false}>
          {gamingMode && (
            <motion.div
              key="gaming-mode-detail"
              initial={reduced ? { opacity: 0 } : { opacity: 0, transform: 'translate3d(0, -6px, 0) scale(0.985)' }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, transform: 'translate3d(0, -6px, 0) scale(0.985)' }}
              transition={{ duration: reduced ? 0.14 : 0.2, ease: EASE_OUT }}
              className="rounded-xl bg-green-500/[0.06] border border-green-500/20 px-4 py-3 flex items-start gap-3"
            >
              <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
              <div className="text-[11px] text-green-300/90 leading-relaxed min-w-0">
                <p className="font-bold text-green-300 mb-1">Gaming Mode đã bật</p>
                <p>Khi bạn alt-tab sang game hoặc app khác, MusicWeb sẽ tự động giải phóng RAM và khôi phục giao diện khi quay lại tab.</p>
                <p className="mt-1 text-green-400/80 flex items-center gap-1.5">
                  <Keyboard className="w-3.5 h-3.5 shrink-0" />
                  <span>Điều khiển nhạc bằng phím Play/Pause/Next/Prev trên bàn phím hoặc Windows media overlay.</span>
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Thông báo & Liên hệ */}
      <div className="glass-panel bg-[var(--elevation-1-bg)] p-6 rounded-2xl border border-white/[0.06] flex flex-col gap-4 relative overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Bell className="w-4 h-4 text-[var(--primary-spotify,#06b6d4)]" />
            <span>Thông báo & Liên hệ</span>
          </div>
          {checkIsAdmin(userEmail) && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[var(--primary-spotify,#06b6d4)]/20 text-[var(--spotify-glow,#22d3ee)] border border-[var(--spotify-glow,#22d3ee)]/40">
              Admin Mode
            </span>
          )}
        </div>

        <div className="flex flex-col gap-3 pt-1">
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
            Trần Phong cảm ơn tất cả mọi người đã trải nghiệm web đầu tay của Phong, nếu có thắc mắc hay feedback và cần Phong thêm tính năng gì mọi người hãy liên hệ mình qua Instagram hoặc Facebook hoặc Gmail:
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            {/* Facebook Icon */}
            <a
              href="https://www.facebook.com/phong.trancongtuan"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/20 active:scale-[0.97] transition-[transform,filter,background-color,border-color,color] duration-150 ease-[var(--ease-out)]"
              title="Facebook: phong.trancongtuan"
            >
              <FacebookIcon className="w-5 h-5 fill-current" />
            </a>

            {/* Instagram Icon */}
            <a
              href="https://www.instagram.com/phongtct/"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-pink-600/10 hover:bg-pink-600/20 text-pink-400 border border-pink-500/20 active:scale-[0.97] transition-[transform,filter,background-color,border-color,color] duration-150 ease-[var(--ease-out)]"
              title="Instagram: phongtct"
            >
              <InstagramIcon className="w-5 h-5" />
            </a>

            {/* Gmail Text */}
            <a
              href="mailto:tranphong16012006@gmail.com"
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[var(--spotify-glow,#22d3ee)] border border-white/10 text-xs font-mono active:scale-[0.97] transition-[transform,filter,background-color,border-color,color] duration-150 ease-[var(--ease-out)] flex items-center gap-2 hover:border-[var(--primary-spotify,#06b6d4)]/30"
            >
              <Mail className="w-4 h-4 text-[var(--spotify-glow,#22d3ee)]" />
              <span>tranphong16012006@gmail.com</span>
            </a>
          </div>

          <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/[0.05] mt-1">
            <span className="text-[11px] text-slate-400">
              {checkIsAdmin(userEmail)
                ? 'Bạn có quyền Admin: Có thể chỉnh sửa nội dung và xuất bản thông báo cho toàn bộ người dùng'
                : 'Pop-up thông báo hiển thị ở giữa màn hình khi truy cập web'}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              {checkIsAdmin(userEmail) && (
                <button
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent('musicweb:open-welcome-modal', { detail: { editMode: true } })
                    )
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[var(--primary-spotify,#06b6d4)] hover:brightness-110 text-black text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.97] transition-[transform,filter,background-color,border-color,color] duration-150 ease-[var(--ease-out)] cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Chỉnh sửa thông báo</span>
                </button>
              )}

              <button
                onClick={() => {
                  try {
                    localStorage.removeItem('musicweb_announcement_dismissed_v')
                    localStorage.removeItem('musicweb_hide_welcome_modal')
                  } catch {}
                  window.dispatchEvent(new CustomEvent('musicweb:open-welcome-modal'))
                }}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 border border-white/15 text-xs font-medium flex items-center justify-center gap-1.5 active:scale-[0.97] transition-[transform,filter,background-color,border-color,color] duration-150 ease-[var(--ease-out)] cursor-pointer"
              >
                <span>Xem lại pop-up</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
