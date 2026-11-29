'use client'

import React, { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTheme, THEMES, ThemeId } from './ThemeContext'
import { Palette, Check, MousePointer, Sliders, Eye, Waves, Disc, Layers, Zap } from 'lucide-react'
import { useLanguage } from '@/components/i18n/LanguageContext'
import { CURSOR_CONFIGS } from '@/lib/cursors'
import { RefractionMode } from '@/lib/theme/liquidGlassFilters'
import { SAKUGA_TONES, type SakugaTone } from '@/lib/sakuga/tones'

export function ThemeSelector() {
  const {
    currentTheme,
    setTheme,
    cursorStyle,
    setCursorStyle,
    themeStyle,
    setThemeStyle,
    liquidGlassConfig,
    setLiquidGlassConfig,
    sakugaTone,
    setSakugaTone,
  } = useTheme()
  const { t } = useLanguage()

  const refractionModes: { id: RefractionMode; name: string; desc: string }[] = [
    { id: 'standard', name: 'Standard (Mượt mà)', desc: 'Khúc xạ tự nhiên dịu mắt' },
    { id: 'polar', name: 'Polar (Tỏa tròn)', desc: 'Khúc xạ đối xứng tâm' },
    { id: 'prominent', name: 'Prominent (Sắc nét)', desc: 'Độ bẻ cong viền mạnh mẽ' },
    { id: 'shader', name: 'Shader SDF (Chất lỏng)', desc: 'Hiệu ứng sóng lỏng procedural' },
  ]

  const reduced = useReducedMotion()
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reduced || liquidGlassConfig?.elasticInteraction === false) {
      if (cardRef.current) {
        cardRef.current.style.transition = ''
        cardRef.current.style.transform = 'none'
      }
    }
  }, [reduced, liquidGlassConfig?.elasticInteraction])

  const handlePreviewMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || liquidGlassConfig?.elasticInteraction === false) return
    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return
    }
    const card = cardRef.current
    if (!card) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    card.style.transition = 'transform 80ms cubic-bezier(0.23, 1, 0.32, 1)'
    card.style.transform = `perspective(700px) rotateX(${(-y * 16).toFixed(2)}deg) rotateY(${(x * 16).toFixed(2)}deg) translate3d(${(x * 18).toFixed(2)}px, ${(y * 18).toFixed(2)}px, 0)`
  }

  const handlePreviewMouseLeave = () => {
    const card = cardRef.current
    if (!card) return
    card.style.transition = 'transform 240ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1))'
    card.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg) translate3d(0px, 0px, 0)'
  }

  return (
    <div className="@container flex flex-col gap-6">
      {/* Interface Style Engine */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Layers className="w-4 h-4 text-[var(--primary-spotify,#06b6d4)]" />
          <span>Phong cách giao diện</span>
        </div>

        <div className="grid grid-cols-1 @[560px]:grid-cols-2 @[900px]:grid-cols-4 gap-3">
          {/* Liquid Glass Option */}
          <button
            onClick={() => setThemeStyle('liquid-glass')}
            style={
              themeStyle === 'liquid-glass'
                ? {
                    boxShadow: '0 0 0 2px var(--primary-spotify, #06b6d4)',
                  }
                : undefined
            }
            className={`relative flex items-center gap-3.5 p-4 rounded-2xl transition-[transform,box-shadow,background-color,border-color] duration-150 ease-[var(--ease-out)] active:scale-[0.98] cursor-pointer text-left border ${
              themeStyle === 'liquid-glass'
                ? 'border-transparent bg-gradient-to-br from-white/[0.12] to-white/[0.04] backdrop-blur-xl'
                : 'border-white/[0.06] bg-[var(--elevation-2-bg)] hover:bg-white/[0.06] hover:border-white/15'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400/25 via-indigo-500/20 to-pink-500/25 border border-white/25 flex items-center justify-center shrink-0">
              <Waves className="w-5 h-5 text-cyan-300" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-xs text-white truncate">Liquid Glass</p>
              <p className="text-[11px] text-slate-400 truncate">Kính khúc xạ nhiều lớp</p>
            </div>
            <div
              aria-hidden={themeStyle !== 'liquid-glass'}
              className={`w-4 h-4 rounded-full flex items-center justify-center text-black shrink-0 transition-[opacity,transform] duration-[180ms] ease-[var(--ease-out)] ${
                themeStyle === 'liquid-glass'
                  ? 'opacity-100 scale-100'
                  : 'opacity-0 scale-[0.85] pointer-events-none'
              }`}
              style={{ backgroundColor: currentTheme.accentColor }}
            >
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </div>
          </button>

          {/* Classic Dark Option */}
          <button
            onClick={() => setThemeStyle('classic')}
            style={
              themeStyle === 'classic'
                ? {
                    boxShadow: '0 0 0 2px var(--primary-spotify, #06b6d4)',
                  }
                : undefined
            }
            className={`relative flex items-center gap-3.5 p-4 rounded-2xl transition-[transform,box-shadow,background-color,border-color] duration-150 ease-[var(--ease-out)] active:scale-[0.98] cursor-pointer text-left border ${
              themeStyle === 'classic'
                ? 'border-transparent bg-[var(--elevation-2-bg)]'
                : 'border-white/[0.06] bg-[var(--elevation-2-bg)] hover:bg-white/[0.06] hover:border-white/15'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
              <Sliders className="w-5 h-5 text-slate-300" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-xs text-white truncate">Classic Dark</p>
              <p className="text-[11px] text-slate-400 truncate">Nền tối hiện đại</p>
            </div>
            <div
              aria-hidden={themeStyle !== 'classic'}
              className={`w-4 h-4 rounded-full flex items-center justify-center text-black shrink-0 transition-[opacity,transform] duration-[180ms] ease-[var(--ease-out)] ${
                themeStyle === 'classic'
                  ? 'opacity-100 scale-100'
                  : 'opacity-0 scale-[0.85] pointer-events-none'
              }`}
              style={{ backgroundColor: currentTheme.accentColor }}
            >
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </div>
          </button>

          {/* Minimal Editorial Option */}
          <button
            onClick={() => setThemeStyle('minimal-flat')}
            style={
              themeStyle === 'minimal-flat'
                ? {
                    boxShadow: '0 0 0 2px #E8A94F',
                  }
                : undefined
            }
            className={`relative flex items-center gap-3.5 p-4 rounded-2xl transition-[transform,box-shadow,background-color,border-color] duration-150 ease-[var(--ease-out)] active:scale-[0.98] cursor-pointer text-left border ${
              themeStyle === 'minimal-flat'
                ? 'border-transparent bg-[#1D1720] text-[#F4ECE1]'
                : 'border-white/[0.06] bg-[var(--elevation-2-bg)] hover:bg-white/[0.06] hover:border-white/15'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-[#E8A94F]/15 border border-[#E8A94F]/30 flex items-center justify-center shrink-0">
              <Disc className="w-5 h-5 text-[#E8A94F]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className={`font-bold text-xs truncate ${themeStyle === 'minimal-flat' ? 'text-[#F4ECE1]' : 'text-white'}`}>
                Minimal Editorial
              </p>
              <p className="text-[11px] text-slate-400 truncate">Phẳng tối giản Vinyl</p>
            </div>
            <div
              aria-hidden={themeStyle !== 'minimal-flat'}
              className={`w-4 h-4 rounded-full flex items-center justify-center text-[#141017] bg-[#E8A94F] shrink-0 transition-[opacity,transform] duration-[180ms] ease-[var(--ease-out)] ${
                themeStyle === 'minimal-flat'
                  ? 'opacity-100 scale-100'
                  : 'opacity-0 scale-[0.85] pointer-events-none'
              }`}
            >
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </div>
          </button>
          {/* Sakuga (anime impact frames) Option */}
          <button
            onClick={() => setThemeStyle('sakuga')}
            style={themeStyle === 'sakuga' ? { boxShadow: '0 0 0 2.5px var(--tk-ink, #1D1A4A), 6px 7px 0 2px var(--tk-shadow, #B8B3FF)' } : undefined}
            className={`relative flex items-center gap-3.5 p-4 rounded-2xl transition-[transform,box-shadow,background-color,border-color] duration-150 ease-[var(--ease-out)] active:scale-[0.98] cursor-pointer text-left border ${
              themeStyle === 'sakuga'
                ? 'border-transparent bg-[var(--elevation-1-bg)] text-white'
                : 'border-white/[0.06] bg-[var(--elevation-2-bg)] hover:bg-white/[0.06] hover:border-white/15'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-[#FF5FA8]/15 border-2 border-[#B8B3FF]/60 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-[#FF5FA8]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className={`font-bold text-xs truncate text-white`}>Sakuga Paper</p>
              <p className="text-[11px] text-slate-400 truncate">Hiệu ứng anime ドン!</p>
            </div>
            <div
              aria-hidden={themeStyle !== 'sakuga'}
              className={`w-4 h-4 rounded-full flex items-center justify-center text-white bg-[#FF5FA8] shrink-0 transition-[opacity,transform] duration-[180ms] ease-[var(--ease-out)] ${
                themeStyle === 'sakuga' ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.85] pointer-events-none'
              }`}
            >
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </div>
          </button>
        </div>

        {/* Sakuga paper tone */}
        {themeStyle === 'sakuga' && (
          <div className="flex flex-col gap-3 p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] mt-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Palette className="w-3.5 h-3.5 text-[var(--primary-spotify)]" aria-hidden="true" />
              Tông nền Sakuga
            </div>
            <div role="radiogroup" aria-label="Tông nền Sakuga" className="grid grid-cols-2 @[560px]:grid-cols-4 gap-2">
              {(Object.keys(SAKUGA_TONES) as SakugaTone[]).map((id) => {
                const tone = SAKUGA_TONES[id]
                const selected = sakugaTone === id
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setSakugaTone(id)}
                    className="flex flex-col gap-2 p-2 rounded-xl text-left cursor-pointer active:scale-[0.98] transition-transform duration-150"
                    style={{
                      background: tone.page,
                      border: `2px solid ${selected ? '#F0479A' : tone.ink}`,
                      boxShadow: selected ? '3px 4px 0 rgba(29, 26, 74, 0.32)' : 'none',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="h-7 rounded-lg"
                      style={{ background: tone.card, border: `2px solid ${tone.ink}` }}
                    />
                    <span className="flex flex-col">
                      <span className="text-[11px] font-bold" style={{ color: tone.ink }}>{tone.name}</span>
                      <span className="text-[10px]" style={{ color: tone.ink, opacity: 0.8 }}>{tone.desc}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Liquid Glass Fine-tuning options */}
        {themeStyle === 'liquid-glass' && (
          <div className="flex flex-col gap-3 p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] mt-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-cyan-400" />
                Chế độ khúc xạ thủy tinh
              </span>
            </div>

            <div className="grid grid-cols-2 @[560px]:grid-cols-4 gap-2">
              {refractionModes.map((m) => {
                const isSelected = (liquidGlassConfig?.refractionMode || 'standard') === m.id
                return (
                  <button
                    key={m.id}
                    onClick={() => setLiquidGlassConfig({ refractionMode: m.id })}
                    className={`relative p-2.5 rounded-xl text-left transition-[transform,box-shadow,background-color,border-color] duration-150 ease-[var(--ease-out)] active:scale-[0.98] border text-xs cursor-pointer flex flex-col gap-1 select-none ${
                      isSelected
                        ? 'bg-cyan-500/20 border-cyan-400 text-white font-bold'
                        : 'bg-white/[0.04] border-white/[0.08] text-slate-400 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full gap-1">
                      <span className="text-[11px] font-semibold truncate">{m.name}</span>
                      <div
                        aria-hidden={!isSelected}
                        className={`w-3.5 h-3.5 rounded-full bg-cyan-400 text-black flex items-center justify-center shrink-0 transition-[opacity,transform] duration-[180ms] ease-[var(--ease-out)] ${
                          isSelected
                            ? 'opacity-100 scale-100'
                            : 'opacity-0 scale-[0.85] pointer-events-none'
                        }`}
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400 font-normal">
                      {m.id === 'prominent'
                        ? 'Vát cạnh & Tách màu'
                        : m.id === 'polar'
                        ? 'Thấu kính cong'
                        : m.id === 'shader'
                        ? 'Sóng lỏng biến thiên'
                        : 'Thủy tinh trong trẻo'}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Live Interactive Glass Refraction Preview */}
            <div
              onMouseMove={handlePreviewMouseMove}
              onMouseLeave={handlePreviewMouseLeave}
              className="relative overflow-hidden rounded-2xl p-4 border border-white/15 bg-black/60 min-h-[88px] flex items-center justify-between cursor-pointer"
            >
              <div
                className={`absolute -left-4 -top-4 w-32 h-32 rounded-full blur-xl pointer-events-none transition-colors duration-[250ms] ease-[var(--ease-out)] ${
                  liquidGlassConfig?.refractionMode === 'prominent'
                    ? 'bg-rose-500/60'
                    : liquidGlassConfig?.refractionMode === 'shader'
                    ? 'bg-purple-500/60'
                    : liquidGlassConfig?.refractionMode === 'polar'
                    ? 'bg-cyan-400/60'
                    : 'bg-cyan-400/35'
                }`}
              />
              <div
                className={`absolute right-6 -bottom-4 w-36 h-36 rounded-full blur-xl pointer-events-none transition-colors duration-[250ms] ease-[var(--ease-out)] ${
                  liquidGlassConfig?.refractionMode === 'prominent'
                    ? 'bg-[var(--spotify-glow,#22d3ee)]/60'
                    : liquidGlassConfig?.refractionMode === 'shader'
                    ? 'bg-pink-500/60'
                    : liquidGlassConfig?.refractionMode === 'polar'
                    ? 'bg-[var(--theme-secondary,#6366f1)]/60'
                    : 'bg-[var(--theme-secondary,#6366f1)]/35'
                }`}
              />

              <div
                ref={cardRef}
                className={`relative z-10 w-full flex items-center justify-between p-3.5 rounded-xl border transition-colors ${
                  liquidGlassConfig?.chromaticAberration !== false
                    ? 'border-t-white/80 border-l-rose-500/70 border-r-[var(--spotify-glow,#22d3ee)]/70 border-b-white/20 bg-white/[0.12]'
                    : 'border-white/25 bg-white/[0.08]'
                }`}
                style={{
                  backdropFilter: 'blur(24px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-white border shrink-0 ${
                      liquidGlassConfig?.chromaticAberration !== false
                        ? 'bg-gradient-to-br from-rose-500/80 to-[var(--primary-spotify,#06b6d4)] border-white/30'
                        : 'bg-white/15 border-white/25'
                    }`}
                  >
                    <Waves className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-xs text-white tracking-wide">
                        Chế độ khúc xạ: <span className="text-[var(--spotify-glow,#22d3ee)] uppercase">{liquidGlassConfig?.refractionMode || 'standard'}</span>
                      </p>
                      {liquidGlassConfig?.chromaticAberration !== false ? (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-400/40">
                          Sắc sai RGB: Bật
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-white/10 text-slate-300 border border-white/20">
                          Sắc sai: Tắt
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-200 mt-0.5">
                      {liquidGlassConfig?.chromaticAberration !== false
                        ? 'Viền kính phản quang quang phổ RGB ở cạnh trái và phải'
                        : 'Kính tinh thể đơn sắc trắng thuần không phân tán màu'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-2 border-t border-white/[0.06] text-xs text-slate-300">
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={liquidGlassConfig?.chromaticAberration !== false}
                    onChange={(e) => setLiquidGlassConfig({ chromaticAberration: e.target.checked })}
                    className="rounded accent-[var(--primary-spotify,#22d3ee)]"
                  />
                  <span className="font-semibold text-white">Sắc sai viền kính</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={liquidGlassConfig?.elasticInteraction !== false}
                    onChange={(e) => setLiquidGlassConfig({ elasticInteraction: e.target.checked })}
                    className="rounded accent-[var(--primary-spotify,#22d3ee)]"
                  />
                  <span>Tương tác đàn hồi</span>
                </label>
              </div>

              {/* Granular Aberration Component Targets */}
              {liquidGlassConfig?.chromaticAberration !== false && (
                <div className="flex flex-col gap-2 pt-2 text-xs mt-0.5">
                  <span className="text-[11px] font-semibold text-[var(--spotify-glow,#22d3ee)]">
                    Vị trí áp dụng sắc sai viền kính
                  </span>
                  <div className="grid grid-cols-2 @[520px]:grid-cols-3 gap-2 text-slate-200">
                    <label className="flex items-center gap-1.5 cursor-pointer hover:text-white select-none">
                      <input
                        type="checkbox"
                        checked={liquidGlassConfig?.aberrationTargets?.playerBar !== false}
                        onChange={(e) =>
                          setLiquidGlassConfig({
                            aberrationTargets: {
                              playerBar: e.target.checked,
                              searchBar: liquidGlassConfig?.aberrationTargets?.searchBar !== false,
                              logoPlaque: liquidGlassConfig?.aberrationTargets?.logoPlaque !== false,
                              heroBanner: liquidGlassConfig?.aberrationTargets?.heroBanner !== false,
                              tiltCards: liquidGlassConfig?.aberrationTargets?.tiltCards !== false,
                            },
                          })
                        }
                        className="rounded accent-[var(--primary-spotify,#22d3ee)]"
                      />
                      <span>Player Bar</span>
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer hover:text-white select-none">
                      <input
                        type="checkbox"
                        checked={liquidGlassConfig?.aberrationTargets?.searchBar !== false}
                        onChange={(e) =>
                          setLiquidGlassConfig({
                            aberrationTargets: {
                              playerBar: liquidGlassConfig?.aberrationTargets?.playerBar !== false,
                              searchBar: e.target.checked,
                              logoPlaque: liquidGlassConfig?.aberrationTargets?.logoPlaque !== false,
                              heroBanner: liquidGlassConfig?.aberrationTargets?.heroBanner !== false,
                              tiltCards: liquidGlassConfig?.aberrationTargets?.tiltCards !== false,
                            },
                          })
                        }
                        className="rounded accent-[var(--primary-spotify,#22d3ee)]"
                      />
                      <span>Tìm kiếm</span>
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer hover:text-white select-none">
                      <input
                        type="checkbox"
                        checked={liquidGlassConfig?.aberrationTargets?.logoPlaque !== false}
                        onChange={(e) =>
                          setLiquidGlassConfig({
                            aberrationTargets: {
                              playerBar: liquidGlassConfig?.aberrationTargets?.playerBar !== false,
                              searchBar: liquidGlassConfig?.aberrationTargets?.searchBar !== false,
                              logoPlaque: e.target.checked,
                              heroBanner: liquidGlassConfig?.aberrationTargets?.heroBanner !== false,
                              tiltCards: liquidGlassConfig?.aberrationTargets?.tiltCards !== false,
                            },
                          })
                        }
                        className="rounded accent-[var(--primary-spotify,#22d3ee)]"
                      />
                      <span>Logo Plaque</span>
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer hover:text-white select-none">
                      <input
                        type="checkbox"
                        checked={liquidGlassConfig?.aberrationTargets?.heroBanner !== false}
                        onChange={(e) =>
                          setLiquidGlassConfig({
                            aberrationTargets: {
                              playerBar: liquidGlassConfig?.aberrationTargets?.playerBar !== false,
                              searchBar: liquidGlassConfig?.aberrationTargets?.searchBar !== false,
                              logoPlaque: liquidGlassConfig?.aberrationTargets?.logoPlaque !== false,
                              heroBanner: e.target.checked,
                              tiltCards: liquidGlassConfig?.aberrationTargets?.tiltCards !== false,
                            },
                          })
                        }
                        className="rounded accent-[var(--primary-spotify,#22d3ee)]"
                      />
                      <span>Hero Banner</span>
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer hover:text-white select-none">
                      <input
                        type="checkbox"
                        checked={liquidGlassConfig?.aberrationTargets?.tiltCards !== false}
                        onChange={(e) =>
                          setLiquidGlassConfig({
                            aberrationTargets: {
                              playerBar: liquidGlassConfig?.aberrationTargets?.playerBar !== false,
                              searchBar: liquidGlassConfig?.aberrationTargets?.searchBar !== false,
                              logoPlaque: liquidGlassConfig?.aberrationTargets?.logoPlaque !== false,
                              heroBanner: liquidGlassConfig?.aberrationTargets?.heroBanner !== false,
                              tiltCards: e.target.checked,
                            },
                          })
                        }
                        className="rounded accent-[var(--primary-spotify,#22d3ee)]"
                      />
                      <span>Thẻ Album / Playlist</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Color Themes Section */}
      {themeStyle !== 'minimal-flat' && themeStyle !== 'sakuga' ? (
        <div className="flex flex-col gap-4 pt-4 border-t border-white/[0.08]">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Palette className="w-4 h-4 text-[var(--primary-spotify,#06b6d4)]" />
            <span>{t('color_theme')}</span>
          </div>

          <div className="grid grid-cols-2 @[480px]:grid-cols-3 @[680px]:grid-cols-[repeat(auto-fill,minmax(145px,1fr))] gap-3">
            {Object.values(THEMES).map((theme) => {
              const isSelected = currentTheme.id === theme.id

              return (
                <button
                  key={theme.id}
                  onClick={() => setTheme(theme.id as ThemeId)}
                  style={
                    isSelected
                      ? {
                          boxShadow: '0 0 0 2px var(--primary-spotify, #06b6d4)',
                        }
                      : undefined
                  }
                  className={`relative flex flex-col items-start p-3.5 rounded-2xl transition-[transform,box-shadow,background-color,border-color] duration-150 ease-[var(--ease-out)] active:scale-[0.98] cursor-pointer text-left border bg-[var(--elevation-2-bg)] ${
                    isSelected
                      ? 'border-transparent z-10 font-semibold'
                      : 'border-white/[0.06] hover:bg-white/[0.06] hover:border-white/15'
                  }`}
                >
                  {/* Color dots preview */}
                  <div className="flex items-center gap-1.5 mb-2.5">
                    {theme.dots.map((color, idx) => (
                      <span
                        key={idx}
                        className="w-3.5 h-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>

                  {/* Title */}
                  <p className="font-bold text-xs text-white truncate w-full">{theme.name}</p>

                  {/* Active checkmark */}
                  <div
                    aria-hidden={!isSelected}
                    className={`absolute top-3 right-3 w-4 h-4 rounded-full flex items-center justify-center text-black transition-[opacity,transform] duration-[180ms] ease-[var(--ease-out)] ${
                      isSelected
                        ? 'opacity-100 scale-100'
                        : 'opacity-0 scale-[0.85] pointer-events-none'
                    }`}
                    style={{ backgroundColor: theme.accentColor }}
                  >
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <div
          className={`flex items-center justify-between p-3.5 rounded-2xl text-xs text-slate-300 border ${
            themeStyle === 'sakuga' ? 'bg-[#FF5FA8]/10 border-[#FF5FA8]/30' : 'bg-[#E8A94F]/10 border-[#E8A94F]/25'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                themeStyle === 'sakuga' ? 'bg-[#FF5FA8]/20 text-[#FF5FA8]' : 'bg-[#E8A94F]/20 text-[#E8A94F]'
              }`}
            >
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <p className={`font-bold ${themeStyle === 'sakuga' ? 'text-white' : 'text-[#F4ECE1]'}`}>{themeStyle === 'sakuga' ? 'Bảng màu Mực & Hồng cố định' : 'Bảng màu Vinyl cố định'}</p>
              <p className={`text-[11px] ${themeStyle === 'sakuga' ? 'text-slate-300' : 'text-[#B9AC9C]'}`}>
                {themeStyle === 'sakuga'
                  ? 'Nét mực, bóng cứng và điểm nhấn hồng như khung hình anime. Chọn tông nền ở ô phía trên.'
                  : 'Chế độ Minimal Editorial sử dụng bảng màu Hổ Phách & Tím Mận cổ điển cố định'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Cursor Style Section */}
      <div className="flex flex-col gap-4 pt-4 border-t border-white/[0.08]">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <MousePointer className="w-4 h-4 text-[var(--primary-spotify,#06b6d4)]" />
          <span>Kiểu con trỏ chuột</span>
        </div>

        <div className="grid grid-cols-2 @[520px]:grid-cols-3 @[720px]:grid-cols-[repeat(auto-fill,minmax(135px,1fr))] gap-3">
          {CURSOR_CONFIGS.map((item) => {
            const isSelected = cursorStyle === item.id

            return (
              <button
                key={item.id}
                onClick={() => setCursorStyle(item.id)}
                style={
                  isSelected
                    ? {
                        boxShadow: '0 0 0 2px var(--primary-spotify, #06b6d4)',
                      }
                    : undefined
                }
                className={`relative flex flex-col items-start p-3.5 rounded-2xl transition-[transform,box-shadow,background-color,border-color] duration-150 ease-[var(--ease-out)] active:scale-[0.98] cursor-pointer text-left border bg-[var(--elevation-2-bg)] ${
                  isSelected
                    ? 'border-transparent z-10 font-semibold'
                    : 'border-white/[0.06] hover:bg-white/[0.06] hover:border-white/15'
                }`}
              >
                {/* Cursor Preview Icon */}
                <div className="mb-2.5">
                  {item.id === 'lottie' ? (
                    <div className={`w-8 h-8 rounded-xl ${item.bgClass} border ${item.borderClass} flex items-center justify-center`}>
                      <MousePointer className="w-4 h-4 text-[var(--spotify-glow,#22d3ee)] fill-[var(--spotify-glow,#22d3ee)]/20" />
                    </div>
                  ) : item.id === 'default' ? (
                    <div className={`w-8 h-8 rounded-xl ${item.bgClass} border ${item.borderClass} flex items-center justify-center`}>
                      <MousePointer className="w-4 h-4 text-slate-300" />
                    </div>
                  ) : (
                    <div className={`w-8 h-8 rounded-xl ${item.bgClass} border ${item.borderClass} flex items-center justify-center`}>
                      <img
                        src={`/cursors/${item.id}/static/Normal.png`}
                        alt={`${item.name} Cursor`}
                        className="w-6 h-6 object-contain pointer-events-none select-none"
                        style={{ imageRendering: 'pixelated' }}
                      />
                    </div>
                  )}
                </div>

                <p className="font-bold text-xs text-white mb-0.5 truncate w-full">{item.name}</p>
                <p className="text-[11px] text-slate-400 line-clamp-2">{item.desc}</p>

                <div
                  aria-hidden={!isSelected}
                  className={`absolute top-3 right-3 w-4 h-4 rounded-full flex items-center justify-center text-black transition-[opacity,transform] duration-[180ms] ease-[var(--ease-out)] ${
                    isSelected
                      ? 'opacity-100 scale-100'
                      : 'opacity-0 scale-[0.85] pointer-events-none'
                  }`}
                  style={{ backgroundColor: currentTheme.accentColor }}
                >
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}


