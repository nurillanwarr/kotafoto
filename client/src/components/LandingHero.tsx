import { useState } from 'react';
import { Camera, Users, Images, ArrowUpRight } from 'lucide-react';
import { FRAME_THEMES } from '../data/presets';
import { FrameTheme } from '../types/photobox';
import { VelvetCurtain } from './VelvetCurtain';
import { FrameMiniPreview } from './FrameMiniPreview';

interface LandingHeroProps {
  frames?: FrameTheme[];
  onEnterStudio: (initialFrame?: FrameTheme) => void;
  onEnterMultiplayer: () => void;
  onOpenGallery: () => void;
}

const CATEGORIES: ('Semua' | FrameTheme['category'])[] = [
  'Semua',
  'Signature',
  'Cute',
  'Retro',
  'Minimal',
];

export function LandingHero({
  frames = FRAME_THEMES,
  onEnterStudio,
  onEnterMultiplayer,
  onOpenGallery,
}: LandingHeroProps) {
  const [curtainOpen, setCurtainOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'Semua' | FrameTheme['category']>('Semua');

  const visibleFrames =
    activeCategory === 'Semua'
      ? frames
      : frames.filter((f) => f.category === activeCategory);

  return (
    <div className="overflow-x-hidden">
      {/* =================================================================
          SECTION 1: BOUTIQUE STOREFRONT HERO (Notebook Grid + Real 3D Booth)
         ================================================================= */}
      <section className="bg-notebook-grid relative pt-10 pb-16 sm:pt-14 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Editorial Typography */}
            <div className="lg:col-span-6 space-y-5">
              <p className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A4B49]">
                (ONLINE SELF-PHOTO BOOTH • 100% GRATIS)
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold leading-[1.06] tracking-tight text-[#451110]">
                Masuk bilik,
                <br />
                tarik tirai,
                <br />
                <span className="italic font-semibold text-[#C92A2E]">cetak kenanganmu.</span>
              </h1>

              <p className="max-w-md text-sm sm:text-[15px] leading-relaxed text-[#7A4B49]">
                Photobox online gratis yang bisa langsung kamu pakai dari kamera HP maupun laptop.
                Pilih 16 desain frame, tempel stiker, cetak animasi strip, atau foto bareng teman
                jarak jauh.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onEnterStudio()}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#451110] px-6 py-3.5 text-sm font-bold text-[#FAF0CA] shadow-[0_6px_0_#260706] transition-all hover:translate-y-[2px] hover:shadow-[0_4px_0_#260706] active:translate-y-[5px] active:shadow-none cursor-pointer"
                >
                  <Camera className="h-4.5 w-4.5 text-[#FFD6E0]" />
                  Masuk Bilik Foto
                </button>

                <a
                  href="#pilih-frame"
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#451110]/20 bg-[#FFF9F2] px-5 py-3.5 text-sm font-bold text-[#451110] hover:border-[#451110] cursor-pointer"
                >
                  Lihat 16 Frame ↓
                </a>
              </div>

              {/* Handwritten Note + Curved Ink Arrow pointing to the 3D Booth */}
              <div className="flex items-center gap-2 pt-2">
                <span className="font-hand text-2xl text-[#C92A2E] -rotate-2">
                  sentuh bilik untuk buka tirainya!
                </span>
                <svg
                  className="h-9 w-16 text-[#451110] hidden sm:block"
                  viewBox="0 0 80 42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <path d="M4 12 C22 36, 48 34, 70 18" />
                  <path d="M60 14 L72 17 L66 28" />
                </svg>
              </div>
            </div>

            {/* Right: Tactile 3D Vintage Photobooth Machine with Real Velvet Curtain */}
            <div className="lg:col-span-6 flex justify-center">
              <div
                onMouseEnter={() => setCurtainOpen(true)}
                onMouseLeave={() => setCurtainOpen(false)}
                onClick={() => setCurtainOpen((o) => !o)}
                className="relative flex flex-col items-center cursor-pointer select-none group"
              >
                {/* Glowing Top Marquee Sign "PHOTOS" */}
                <div className="relative z-10 -mb-2 rounded-t-2xl border-[3px] border-[#2A0807] bg-gradient-to-b from-[#FFF8DC] to-[#F5E0A3] px-9 py-2 shadow-[0_0_32px_rgba(250,240,202,0.75)]">
                  <span className="font-mono-code text-base font-extrabold tracking-[0.3em] text-[#451110]">
                    PHOTOS
                  </span>
                </div>

                {/* Main Physical Photobooth Cabinet */}
                <div className="relative flex w-[310px] sm:w-[360px] overflow-hidden rounded-[24px] border-[4px] border-[#2A0807] bg-gradient-to-br from-[#5B1716] via-[#451110] to-[#2B0808] p-3.5 shadow-[0_24px_50px_rgba(69,17,16,0.35)]">
                  {/* LEFT SIDE: Booth Entryway with Real 3D Velvet Pleated Curtain */}
                  <div className="relative h-[300px] sm:h-[330px] w-[62%] overflow-hidden rounded-xl border-[3px] border-[#240606] bg-[#1E0A0A] shadow-inner">
                    {/* Interior Glowing Studio Wall + Mirror + Checkered Floor */}
                    <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-b from-[#3B1818] via-[#2A0E0E] to-[#1A0808]">
                      {/* Overhead Warm Booth Lamp */}
                      <div className="mx-auto mt-3 h-2 w-24 rounded-full bg-[#FFF5D1] shadow-[0_6px_28px_8px_rgba(255,245,209,0.55)]" />

                      {/* Interior Camera Screen & Ring Light */}
                      <div className="mx-auto flex flex-col items-center">
                        <div className="flex h-20 w-24 flex-col items-center justify-center rounded-lg border-2 border-[#FAF0CA]/40 bg-[#120707] shadow-[0_0_20px_rgba(255,214,224,0.25)]">
                          <div className="h-7 w-7 rounded-full border-2 border-[#FFD6E0] bg-white/10 shadow-[0_0_12px_#FFD6E0]" />
                          <span className="mt-1.5 font-mono-code text-[8px] font-bold tracking-widest text-[#FAF0CA]">
                            SMILE :)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEnterStudio();
                          }}
                          className="mt-3 rounded-full bg-[#FFD6E0] px-3 py-1 text-[10px] font-extrabold text-[#451110] shadow-md hover:bg-[#FAF0CA] cursor-pointer"
                        >
                          Masuk →
                        </button>
                      </div>

                      {/* Checkered Ceramic Floor */}
                      <div
                        className="h-12 w-full opacity-90"
                        style={{
                          backgroundImage:
                            'conic-gradient(#FAF0CA 90deg, #240808 90deg 180deg, #FAF0CA 180deg 270deg, #240808 270deg)',
                          backgroundSize: '18px 18px',
                        }}
                      />
                    </div>

                    {/* REAL 3D VELVET PLEATED CURTAIN */}
                    <VelvetCurtain mode="booth" isOpen={curtainOpen} />
                  </div>

                  {/* RIGHT SIDE: Outer Metallic Panel, Mini Brand & Dispenser Chute */}
                  <div className="flex w-[38%] flex-col items-center justify-between py-3 pl-3 text-center">
                    <div className="w-full rounded-lg border border-[#FAF0CA]/25 bg-[#2A0908] py-2 px-1">
                      <div className="font-display text-sm italic font-bold text-[#FAF0CA] leading-tight">
                        kotak
                        <br />
                        foto
                      </div>
                      <div className="mt-1 font-mono-code text-[8px] tracking-widest text-[#FFD6E0]">
                        EST. 2026
                      </div>
                    </div>

                    {/* Free Token Indicator */}
                    <div className="rounded-lg border border-[#FAF0CA]/20 bg-[#350C0B] px-2.5 py-2 w-full">
                      <div className="font-mono-code text-[8px] text-[#FAF0CA]/60">HARGA</div>
                      <div className="font-mono-code text-xs font-extrabold text-emerald-300">
                        Rp 0 / FREE
                      </div>
                    </div>

                    {/* Physical Photo Dispenser Chute with Peeking Mini Strip */}
                    <div className="w-full">
                      <div className="mb-1 font-mono-code text-[7px] tracking-wider text-[#FAF0CA]/70">
                        AMBIL FOTO
                      </div>
                      <div className="relative mx-auto h-16 w-full rounded-lg border-2 border-[#FAF0CA]/30 bg-[#140404] p-1.5 shadow-inner overflow-hidden">
                        <div className="h-1.5 w-full rounded-full bg-black" />
                        {/* Mini Strip Peeking Out */}
                        <div className="mx-auto mt-0.5 w-10 rounded-[2px] bg-[#FFF9F2] p-0.5 shadow-md transition-transform duration-500 group-hover:translate-y-1">
                          <div className="h-3 w-full bg-[#FFD6E0] mb-0.5" />
                          <div className="h-3 w-full bg-[#C5C6FF] mb-0.5" />
                          <div className="h-3 w-full bg-[#FAF0CA]" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pinned Sample Strip on the Side (Desktop) */}
                <div className="pointer-events-none absolute -right-10 bottom-6 hidden sm:block rotate-8 transition-transform duration-500 group-hover:rotate-12">
                  <div className="relative">
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 h-3.5 w-10 -rotate-6 bg-[#C92A2E]/80" />
                    <FrameMiniPreview theme={FRAME_THEMES[0]} size="sm" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SECTION 2: CHERRY-RED BINDER BOARD — LIVE FRAME DESIGN WALL (16 FRAMES)
         ================================================================= */}
      <section id="pilih-frame" className="bg-[#C92A2E] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Cream Binder Paper Sheet with Punched Holes at Top (inspired by Nectar) */}
          <div className="relative rounded-2xl bg-[#FFF9F2] px-5 pt-12 pb-8 sm:px-9 sm:pt-14 sm:pb-10 shadow-2xl">
            {/* Punched Binder Holes Row */}
            <div className="pointer-events-none absolute top-3.5 left-6 right-6 flex justify-between overflow-hidden">
              {Array.from({ length: 14 }).map((_, i) => (
                <span
                  key={i}
                  className="h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-[#C92A2E] shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)]"
                />
              ))}
            </div>

            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b-2 border-[#451110]/10 pb-5">
              <div>
                <p className="font-mono-code text-[11px] font-bold uppercase tracking-widest text-[#C92A2E]">
                  KATALOG DESAIN FRAME • KLIK UNTUK LANGSUNG PAKAI
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#451110]">
                  Pilih Frame Favoritmu ({frames.length} Desain + Upload PNG)
                </h2>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#451110] text-[#FAF0CA]'
                          : 'bg-[#FFD6E0]/55 text-[#451110] hover:bg-[#FFD6E0]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Real Visual Miniature Frame Strip Wall */}
            <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 sm:gap-5">
              {visibleFrames.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onEnterStudio(theme)}
                  className="group relative flex flex-col items-center rounded-2xl border-2 border-[#451110]/10 bg-white p-4 transition-all hover:-translate-y-1.5 hover:border-[#451110] hover:shadow-lg cursor-pointer"
                >
                  {theme.tag && (
                    <span className="absolute right-3 top-3 rounded-full bg-[#C92A2E] px-2 py-0.5 font-mono-code text-[9px] font-bold text-white">
                      {theme.tag}
                    </span>
                  )}

                  <div className="transition-transform duration-300 group-hover:rotate-[-2deg] group-hover:scale-105">
                    <FrameMiniPreview theme={theme} size="md" />
                  </div>

                  <div className="mt-3.5 text-center">
                    <div className="font-display text-sm font-bold text-[#451110]">
                      {theme.name}
                    </div>
                    <div className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#C92A2E] opacity-80 group-hover:opacity-100">
                      Pakai frame ini <ArrowUpRight className="h-3 w-3" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CHECKERBOARD DIVIDER */}
      <div className="checker-divider w-full" />

      {/* =================================================================
          SECTION 3: PERIWINKLE SCALLOPED CLUB TICKET (Booth Bareng & Galeri)
         ================================================================= */}
      <section className="bg-[#C5C6FF] py-14 sm:py-18">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="relative rounded-[2.2rem] border-4 border-dashed border-[#451110]/25 bg-[#FFF9F2] p-7 sm:p-11 text-center shadow-xl">
            <span className="inline-block rounded-full bg-[#FFD6E0] px-4 py-1 font-mono-code text-[11px] font-bold uppercase tracking-widest text-[#451110]">
              FITUR SPESIAL • 2 ORANG JARAK JAUH
            </span>

            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[#451110]">
              Ajak Teman atau Pasangan ke{' '}
              <span className="italic text-[#C92A2E]">Booth Bareng</span>
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm text-[#7A4B49]">
              Buat kode room 6 huruf, kirim ke temanmu, lalu berpose bareng dalam satu frame kamera
              secara real-time lewat browser. Atau intip hasil karya pengunjung lain di dinding
              galeri.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onEnterMultiplayer}
                className="inline-flex items-center gap-2 rounded-xl bg-[#451110] px-6 py-3.5 text-sm font-bold text-[#FAF0CA] shadow-[0_5px_0_#260706] transition-all hover:translate-y-[2px] hover:shadow-[0_3px_0_#260706] cursor-pointer"
              >
                <Users className="h-4 w-4 text-[#FFD6E0]" />
                Buka Room Booth Bareng
              </button>

              <button
                type="button"
                onClick={onOpenGallery}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#451110]/20 bg-white px-6 py-3.5 text-sm font-bold text-[#451110] hover:border-[#451110] cursor-pointer"
              >
                <Images className="h-4 w-4 text-[#C92A2E]" />
                Lihat Dinding Galeri
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
