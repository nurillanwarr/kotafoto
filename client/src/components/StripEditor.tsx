import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Frame,
  Palette,
  Smile,
  Trash2,
  RotateCw,
  Calendar,
  Type,
  Sliders,
  Upload,
  Printer,
  X,
} from 'lucide-react';
import { FILTER_PRESETS, FRAME_THEMES, STICKER_PACK } from '../data/presets';
import { FilterPreset, FrameTheme, LayoutPreset, StickerItem } from '../types/photobox';
import { getStripDimensions, renderPhotostripCanvas } from '../utils/canvasRender';
import { FrameMiniPreview } from './FrameMiniPreview';

interface StripEditorProps {
  frames?: FrameTheme[];
  photos: (string | null)[];
  layout: LayoutPreset;
  filter: FilterPreset;
  onChangeFilter: (filter: FilterPreset) => void;
  frame: FrameTheme;
  onChangeFrame: (frame: FrameTheme) => void;
  customBgColor: string | null;
  onChangeCustomBgColor: (color: string | null) => void;
  customOverlayUrl: string | null;
  onChangeCustomOverlayUrl: (url: string | null) => void;
  caption: string;
  onChangeCaption: (caption: string) => void;
  showDate: boolean;
  onChangeShowDate: (show: boolean) => void;
  stickers: StickerItem[];
  onChangeStickers: React.Dispatch<React.SetStateAction<StickerItem[]>>;
  onBackToCamera: () => void;
  onOpenExport: () => void;
}

type EditorTab = 'frame' | 'sticker' | 'filter';

export function StripEditor({
  frames = FRAME_THEMES,
  photos,
  layout,
  filter,
  onChangeFilter,
  frame,
  onChangeFrame,
  customBgColor,
  onChangeCustomBgColor,
  customOverlayUrl,
  onChangeCustomOverlayUrl,
  caption,
  onChangeCaption,
  showDate,
  onChangeShowDate,
  stickers,
  onChangeStickers,
  onBackToCamera,
  onOpenExport,
}: StripEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('frame');
  const [frameCategory, setFrameCategory] = useState<'Semua' | FrameTheme['category']>('Semua');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const overlayInputRef = useRef<HTMLInputElement | null>(null);

  const dims = getStripDimensions(layout);

  useEffect(() => {
    let cancelled = false;
    renderPhotostripCanvas({
      photos,
      layout,
      filter,
      frame,
      customBgColor,
      customOverlayUrl,
      caption,
      showDate,
      stickers: [],
      scale: 1,
    }).then(({ dataUrl }) => {
      if (!cancelled) setPreviewUrl(dataUrl);
    });
    return () => {
      cancelled = true;
    };
  }, [photos, layout, filter, frame, customBgColor, customOverlayUrl, caption, showDate]);

  const addSticker = (emoji: string) => {
    const id = `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newItem: StickerItem = {
      id,
      content: emoji,
      x: 0.25 + Math.random() * 0.5,
      y: 0.2 + Math.random() * 0.6,
      size: 64,
      rotation: Math.round((Math.random() - 0.5) * 24),
    };
    onChangeStickers((prev) => [...prev, newItem]);
    setSelectedStickerId(id);
  };

  const updateSticker = (id: string, patch: Partial<StickerItem>) => {
    onChangeStickers((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeSticker = (id: string) => {
    onChangeStickers((prev) => prev.filter((s) => s.id !== id));
    if (selectedStickerId === id) setSelectedStickerId(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.min(0.96, Math.max(0.04, (e.clientX - rect.left) / rect.width));
    const y = Math.min(0.96, Math.max(0.04, (e.clientY - rect.top) / rect.height));
    updateSticker(draggingId, { x, y });
  };

  const handleUploadOverlay = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChangeCustomOverlayUrl(String(reader.result));
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const selectedSticker = stickers.find((s) => s.id === selectedStickerId) || null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToCamera}
          className="flex items-center gap-2 rounded-full border-2 border-[#451110]/15 bg-[#FFF9F2] px-4 py-2 text-xs sm:text-sm font-bold text-[#451110] hover:bg-[#FFD6E0]/50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Kamera
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="flex items-center gap-2 rounded-full bg-[#C92A2E] px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#C92A2E]/25 hover:bg-[#b52327] cursor-pointer transition-transform active:scale-95"
        >
          <Printer className="h-4 w-4" />
          Cetak Photostrip & QR Code
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Photostrip Preview */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center rounded-[2rem] border-2 border-[#451110]/12 bg-candy-stripe p-6 sm:p-8 min-h-[540px]">
          <p className="mb-3 rounded-full bg-[#FFF9F2]/95 px-3.5 py-1 font-hand text-lg font-bold text-[#451110] shadow-xs">
            seret stiker langsung di atas photostrip ✨
          </p>

          <div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDraggingId(null)}
            onPointerLeave={() => setDraggingId(null)}
            onClick={() => setSelectedStickerId(null)}
            style={{ aspectRatio: `${dims.width} / ${dims.height}` }}
            className="relative max-h-[680px] w-full max-w-[360px] select-none overflow-hidden rounded-lg shadow-2xl ring-2 ring-[#451110]/15 touch-none bg-white"
          >
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Photostrip Preview"
                draggable={false}
                className="h-full w-full object-contain pointer-events-none"
              />
            )}

            {stickers.map((stk) => {
              const isSelected = stk.id === selectedStickerId;
              const previewScale = stageRef.current
                ? stageRef.current.clientWidth / dims.width
                : 0.5;
              return (
                <div
                  key={stk.id}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setSelectedStickerId(stk.id);
                    setDraggingId(stk.id);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    left: `${stk.x * 100}%`,
                    top: `${stk.y * 100}%`,
                    transform: `translate(-50%, -50%) rotate(${stk.rotation}deg)`,
                    fontSize: `${Math.max(18, stk.size * previewScale)}px`,
                  }}
                  className={`animate-sticker-pop absolute cursor-grab active:cursor-grabbing leading-none p-1 rounded-lg transition-shadow ${
                    isSelected
                      ? 'ring-2 ring-[#C92A2E] bg-white/40 backdrop-blur-[1px] drop-shadow-md'
                      : ''
                  }`}
                >
                  {stk.content}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Customization Controls */}
        <div className="lg:col-span-6 flex flex-col rounded-[2rem] border-2 border-[#451110]/12 bg-[#FFF9F2] p-5 sm:p-6 shadow-sm">
          {/* Sub-tabs */}
          <div className="mb-5 grid grid-cols-3 gap-1.5 rounded-full bg-[#FFD6E0]/60 p-1">
            {[
              { id: 'frame' as const, label: 'Template', icon: Frame },
              { id: 'sticker' as const, label: `Stiker (${stickers.length})`, icon: Smile },
              { id: 'filter' as const, label: 'Filter', icon: Sliders },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#451110] text-[#FAF0CA] shadow-sm'
                      : 'text-[#451110]/80 hover:text-[#451110]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: FRAME & TEXT */}
          {activeTab === 'frame' && (
            <div className="space-y-5">
              <div>
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#7A4B49]">
                    Desain Frame ({frames.length} Gratis)
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {(['Semua', 'Signature', 'Cute', 'Retro', 'Minimal'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFrameCategory(cat)}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                          frameCategory === cat
                            ? 'bg-[#451110] text-[#FAF0CA]'
                            : 'bg-[#FFD6E0]/50 text-[#451110] hover:bg-[#FFD6E0]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-[320px] overflow-y-auto pr-1">
                  {(frameCategory === 'Semua'
                    ? frames
                    : frames.filter((t) => t.category === frameCategory)
                  ).map((theme) => {
                    const active = !customBgColor && frame.id === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => {
                          onChangeCustomBgColor(null);
                          onChangeFrame(theme);
                        }}
                        className={`relative flex flex-col items-center gap-1.5 rounded-2xl border-2 p-2 text-center transition-all cursor-pointer ${
                          active
                            ? 'border-[#451110] bg-[#FFD6E0]/55 shadow-xs'
                            : 'border-[#451110]/10 bg-white hover:border-[#451110]/40'
                        }`}
                      >
                        <FrameMiniPreview theme={theme} size="sm" />
                        <span className="text-[11px] font-bold text-[#451110] leading-tight line-clamp-1">
                          {theme.name}
                        </span>
                        {theme.tag && (
                          <span className="absolute -top-1.5 right-1.5 rounded-full bg-[#C92A2E] px-1.5 py-0.5 font-mono-code text-[8px] font-bold text-white">
                            {theme.tag}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Color & Custom Transparent PNG Frame Overlay */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center justify-between rounded-2xl border border-[#451110]/15 bg-white p-3">
                  <div className="flex items-center gap-2">
                    <Palette className="h-4 w-4 text-[#C92A2E]" />
                    <div className="text-xs font-bold text-[#451110]">Warna Bebas</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={customBgColor || frame.bg}
                      onChange={(e) => onChangeCustomBgColor(e.target.value)}
                      className="h-7 w-9 cursor-pointer rounded-md border border-[#451110]/20 bg-white p-0.5"
                    />
                    {customBgColor && (
                      <button
                        type="button"
                        onClick={() => onChangeCustomBgColor(null)}
                        className="text-[11px] font-bold text-[#C92A2E] hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-[#451110]/15 bg-white p-3">
                  <input
                    ref={overlayInputRef}
                    type="file"
                    accept="image/png"
                    onChange={handleUploadOverlay}
                    className="hidden"
                  />
                  <div className="flex items-center gap-2 min-w-0">
                    <Upload className="h-4 w-4 text-[#451110] shrink-0" />
                    <div className="text-xs font-bold text-[#451110] truncate">
                      {customOverlayUrl ? 'Frame PNG Aktif' : 'Frame PNG Sendiri'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => overlayInputRef.current?.click()}
                      className="rounded-lg bg-[#FFD6E0] px-2.5 py-1 text-[11px] font-bold text-[#451110] hover:bg-[#451110] hover:text-[#FAF0CA] cursor-pointer"
                    >
                      Upload
                    </button>
                    {customOverlayUrl && (
                      <button
                        type="button"
                        onClick={() => onChangeCustomOverlayUrl(null)}
                        className="rounded-lg bg-[#C92A2E]/10 p-1 text-[#C92A2E] cursor-pointer"
                        title="Hapus frame PNG"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Caption & Date Stamp */}
              <div className="space-y-3">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7A4B49]">
                    <Type className="h-3.5 w-3.5" /> Teks Footer (Kosongkan untuk Tanpa Watermark)
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={caption}
                    onChange={(e) => onChangeCaption(e.target.value)}
                    placeholder="Misal: Bestie Date 2026 ♡"
                    className="w-full rounded-xl border-2 border-[#451110]/15 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#451110] focus:border-[#451110] focus:outline-none"
                  />
                </div>

                <label className="flex items-center justify-between rounded-xl border border-[#451110]/15 bg-white p-3 cursor-pointer">
                  <span className="flex items-center gap-2 text-xs font-bold text-[#451110]">
                    <Calendar className="h-4 w-4 text-[#C92A2E]" />
                    Tampilkan Cap Tanggal & Kode Layout
                  </span>
                  <input
                    type="checkbox"
                    checked={showDate}
                    onChange={(e) => onChangeShowDate(e.target.checked)}
                    className="h-4 w-4 accent-[#451110] cursor-pointer"
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: STICKERS */}
          {activeTab === 'sticker' && (
            <div className="space-y-5">
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#7A4B49]">
                    Klik Stiker untuk Menempel
                  </h3>
                  {stickers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onChangeStickers([]);
                        setSelectedStickerId(null);
                      }}
                      className="text-xs font-bold text-[#C92A2E] hover:underline cursor-pointer"
                    >
                      Hapus Semua
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {STICKER_PACK.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => addSticker(emoji)}
                      className="flex h-12 items-center justify-center rounded-2xl border border-[#451110]/12 bg-white text-2xl transition-transform hover:scale-110 hover:border-[#451110] cursor-pointer"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {selectedSticker ? (
                <div className="rounded-2xl border-2 border-[#451110]/20 bg-[#FFD6E0]/35 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#451110]">
                      Atur Stiker Terpilih:{' '}
                      <span className="text-lg ml-1">{selectedSticker.content}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => removeSticker(selectedSticker.id)}
                      className="flex items-center gap-1 rounded-full bg-[#C92A2E] px-3 py-1 text-xs font-bold text-white hover:bg-[#b52327] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Hapus
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-[#7A4B49] mb-1">
                      <span>Ukuran</span>
                      <span>{selectedSticker.size}px</span>
                    </div>
                    <input
                      type="range"
                      min={28}
                      max={140}
                      value={selectedSticker.size}
                      onChange={(e) =>
                        updateSticker(selectedSticker.id, { size: Number(e.target.value) })
                      }
                      className="w-full accent-[#451110]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-[#7A4B49] mb-1">
                      <span className="flex items-center gap-1">
                        <RotateCw className="h-3 w-3" /> Rotasi
                      </span>
                      <span>{selectedSticker.rotation}°</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={selectedSticker.rotation}
                      onChange={(e) =>
                        updateSticker(selectedSticker.id, { rotation: Number(e.target.value) })
                      }
                      className="w-full accent-[#451110]"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border-2 border-dashed border-[#451110]/20 bg-white p-4 text-center text-xs text-[#7A4B49]">
                  Pilih stiker di atas untuk menambahkannya ke photostrip, lalu klik stiker di
                  preview untuk mengatur ukuran, rotasi, atau menghapusnya.
                </div>
              )}
            </div>
          )}

          {/* TAB 3: FILTER */}
          {activeTab === 'filter' && (
            <div className="grid grid-cols-2 gap-2.5">
              {FILTER_PRESETS.map((f) => {
                const active = f.id === filter.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChangeFilter(f)}
                    className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#451110] bg-[#FFD6E0]/45'
                        : 'border-[#451110]/10 bg-white hover:border-[#451110]/35'
                    }`}
                  >
                    <span
                      className="h-8 w-8 rounded-full border border-[#451110]/20 shrink-0"
                      style={{ background: f.previewGradient }}
                    />
                    <div>
                      <div className="text-xs font-bold text-[#451110]">{f.name}</div>
                      <div className="text-[10px] text-[#7A4B49]">Klik untuk pratinjau</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
