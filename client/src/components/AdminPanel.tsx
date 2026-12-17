import React, { useEffect, useRef, useState } from 'react';
import {
  Lock,
  Upload,
  Download,
  Trash2,
  CheckCircle2,
  Ruler,
  LogOut,
  Loader2,
  Sparkles,
  ImagePlus,
} from 'lucide-react';
import { FILTER_PRESETS, LAYOUT_PRESETS } from '../data/presets';
import { FrameTheme, LayoutPreset } from '../types/photobox';
import {
  generateLayoutGuidePng,
  getStripDimensions,
  renderPhotostripCanvas,
} from '../utils/canvasRender';
import { FrameMiniPreview } from './FrameMiniPreview';

interface AdminPanelProps {
  customFrames: FrameTheme[];
  onFramesUpdated: () => void;
}

export function AdminPanel({ customFrames, onFramesUpdated }: AdminPanelProps) {
  const [pinInput, setPinInput] = useState('');
  const [adminPin, setAdminPin] = useState<string | null>(() =>
    sessionStorage.getItem('kotakfoto_admin_pin')
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(false);

  // Upload form state
  const [selectedLayout, setSelectedLayout] = useState<LayoutPreset>(LAYOUT_PRESETS[0]);
  const [frameName, setFrameName] = useState('');
  const [category, setCategory] = useState<FrameTheme['category']>('Signature');
  const [tag, setTag] = useState('NEW');
  const [textColor, setTextColor] = useState('#451110');
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | null>(null);
  const [uploadedFileSize, setUploadedFileSize] = useState<{ w: number; h: number } | null>(null);
  const [livePreviewUrl, setLivePreviewUrl] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const dims = getStripDimensions(selectedLayout);
  const hdW = dims.width * 2;
  const hdH = dims.height * 2;

  // Live composite alignment preview whenever layout / uploaded PNG / textColor changes
  useEffect(() => {
    let cancelled = false;
    const previewTheme: FrameTheme = {
      id: 'admin-preview',
      name: frameName || 'Preview Frame',
      category,
      bg: '#FFFFFF',
      text: textColor,
      accent: '#C92A2E',
      pattern: 'custom-png',
      overlayUrl: uploadedDataUrl || undefined,
    };

    renderPhotostripCanvas({
      photos: Array(selectedLayout.shots).fill(null),
      layout: selectedLayout,
      filter: FILTER_PRESETS[0],
      frame: previewTheme,
      customOverlayUrl: uploadedDataUrl,
      caption: frameName || 'kotakfoto ♡',
      showDate: true,
      stickers: [],
      scale: 0.75,
    }).then(({ dataUrl }) => {
      if (!cancelled) setLivePreviewUrl(dataUrl);
    });

    return () => {
      cancelled = true;
    };
  }, [selectedLayout, uploadedDataUrl, frameName, textColor, category]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingAuth(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinInput }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'PIN Admin salah.');
      }
      sessionStorage.setItem('kotakfoto_admin_pin', pinInput);
      setAdminPin(pinInput);
      setPinInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Gagal login.');
    } finally {
      setCheckingAuth(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('kotakfoto_admin_pin');
    setAdminPin(null);
  };

  const handleDownloadGuide = () => {
    const { dataUrl, hdWidth, hdHeight } = generateLayoutGuidePng(selectedLayout);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `panduan-frame-${selectedLayout.id}-${hdWidth}x${hdHeight}.png`;
    a.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setStatusMsg(null);

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      setUploadedDataUrl(result);
      const img = new Image();
      img.onload = () => setUploadedFileSize({ w: img.width, h: img.height });
      img.src = result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePublishFrame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPin) return;
    if (!frameName.trim() || !uploadedDataUrl) {
      setErrorMsg('Lengkapi nama frame dan upload file PNG transparan terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/frames', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': adminPin,
        },
        body: JSON.stringify({
          name: frameName.trim(),
          layoutId: selectedLayout.id,
          category,
          tag: tag.trim(),
          imageData: uploadedDataUrl,
          textColor,
          bgColor: '#FFFFFF',
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Gagal menyimpan frame.');
      }
      setFrameName('');
      setUploadedDataUrl(null);
      setUploadedFileSize(null);
      setStatusMsg('Frame berhasil dipublikasikan! Kini langsung tampil untuk semua pengguna.');
      onFramesUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal upload frame.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteFrame = async (id: string) => {
    if (!adminPin) return;
    const res = await fetch(`/api/admin/frames/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-pin': adminPin },
    });
    if (res.ok) {
      onFramesUpdated();
    }
  };

  // Login Gate
  if (!adminPin) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <form
          onSubmit={handleLogin}
          className="rounded-[2rem] border-2 border-[#451110]/15 bg-[#FFF9F2] p-7 shadow-xl space-y-4"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#451110] text-[#FAF0CA]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#451110]">Admin Studio Frame</h1>
            <p className="mt-1 text-xs text-[#7A4B49]">
              Masuk untuk mengunggah desain frame PNG buatanmu (Canva / Figma / Photoshop) agar bisa
              dipakai semua pengunjung.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#7A4B49] mb-1">
              PIN Admin
            </label>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Masukkan PIN Admin"
              className="w-full rounded-xl border-2 border-[#451110]/15 bg-white px-3.5 py-2.5 text-sm font-bold text-[#451110] focus:border-[#451110] focus:outline-none"
            />
            <p className="mt-1.5 font-mono-code text-[10px] text-[#7A4B49]">
              PIN default lokal: <strong>kotakfoto123</strong> (ubah via env <code>ADMIN_PIN</code>)
            </p>
          </div>

          {authError && <p className="text-xs font-bold text-[#C92A2E]">{authError}</p>}

          <button
            type="submit"
            disabled={checkingAuth}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#451110] py-3 text-sm font-bold text-[#FAF0CA] hover:bg-[#5c1816] cursor-pointer"
          >
            {checkingAuth ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Masuk Panel Admin'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#451110] px-3.5 py-1 font-mono-code text-[10px] font-bold uppercase tracking-widest text-[#FAF0CA]">
            <Sparkles className="h-3.5 w-3.5 text-[#FFD6E0]" /> Admin Frame Manager
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#451110]">
            Upload Desain Frame Sendiri (Canva / Figma / Photoshop)
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-1.5 rounded-full border-2 border-[#451110]/15 bg-[#FFF9F2] px-4 py-2 text-xs font-bold text-[#451110] hover:bg-[#FFD6E0]/60 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" /> Keluar Admin
        </button>
      </div>

      {/* STEP 1: EXACT DIMENSION SPEC & DOWNLOADABLE PNG GUIDE */}
      <div className="rounded-[2rem] border-2 border-[#451110]/15 bg-[#FFF9F2] p-5 sm:p-7 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Ruler className="h-5 w-5 text-[#C92A2E]" />
            <h2 className="font-display text-xl font-bold text-[#451110]">
              1. Panduan Ukuran Frame & Template Transparan
            </h2>
          </div>

          <button
            type="button"
            onClick={handleDownloadGuide}
            className="flex items-center gap-2 rounded-full bg-[#C92A2E] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#b52327] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Download Panduan PNG ({hdW} × {hdH} px)
          </button>
        </div>

        {/* Layout Selector */}
        <div className="flex flex-wrap gap-2 mb-5">
          {LAYOUT_PRESETS.map((l) => {
            const active = l.id === selectedLayout.id;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => setSelectedLayout(l)}
                className={`flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                  active
                    ? 'border-[#451110] bg-[#451110] text-[#FAF0CA]'
                    : 'border-[#451110]/15 bg-white text-[#451110] hover:border-[#451110]/45'
                }`}
              >
                <span className="font-mono-code text-[10px] opacity-80">{l.badge}</span>
                {l.name}
              </button>
            );
          })}
        </div>

        {/* Exact Pixel Specs Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-[#451110]/12 bg-white p-3.5">
            <div className="font-mono-code text-[10px] font-bold uppercase text-[#7A4B49]">
              Ukuran Kanvas HD (2x)
            </div>
            <div className="mt-1 font-mono-code text-base font-extrabold text-[#451110]">
              {hdW} × {hdH} px
            </div>
            <div className="text-[10px] text-[#7A4B49]">Rasio 1x: {dims.width}×{dims.height}</div>
          </div>

          <div className="rounded-2xl border border-[#451110]/12 bg-white p-3.5">
            <div className="font-mono-code text-[10px] font-bold uppercase text-[#7A4B49]">
              Ukuran per Slot Foto
            </div>
            <div className="mt-1 font-mono-code text-base font-extrabold text-[#451110]">
              {dims.slotW * 2} × {dims.slotH * 2} px
            </div>
            <div className="text-[10px] text-[#7A4B49]">Total {selectedLayout.shots} lubang foto</div>
          </div>

          <div className="rounded-2xl border border-[#451110]/12 bg-white p-3.5">
            <div className="font-mono-code text-[10px] font-bold uppercase text-[#7A4B49]">
              Margin (Kiri/Atas/Footer)
            </div>
            <div className="mt-1 font-mono-code text-sm font-extrabold text-[#451110]">
              {dims.padX * 2} / {dims.padTop * 2} / {dims.padBottom * 2} px
            </div>
            <div className="text-[10px] text-[#7A4B49]">Jarak antar foto: {dims.gap * 2} px</div>
          </div>

          <div className="rounded-2xl border border-[#451110]/12 bg-[#FFD6E0]/45 p-3.5">
            <div className="font-mono-code text-[10px] font-bold uppercase text-[#451110]">
              Format Wajib
            </div>
            <div className="mt-1 font-mono-code text-base font-extrabold text-[#C92A2E]">
              PNG Transparan
            </div>
            <div className="text-[10px] text-[#451110]/80">
              Lubangi kotak foto agar foto terlihat!
            </div>
          </div>
        </div>
      </div>

      {/* STEP 2: UPLOAD FORM + LIVE ALIGNMENT PREVIEW */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handlePublishFrame}
          className="lg:col-span-7 rounded-[2rem] border-2 border-[#451110]/15 bg-[#FFF9F2] p-6 shadow-sm space-y-4"
        >
          <h2 className="font-display text-xl font-bold text-[#451110]">
            2. Upload & Publikasikan Frame Baru
          </h2>

          {/* File Drop Box */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#451110]/30 bg-white px-4 py-8 text-center transition-colors hover:border-[#C92A2E] hover:bg-[#FFD6E0]/20 cursor-pointer"
            >
              <ImagePlus className="h-8 w-8 text-[#C92A2E] mb-2" />
              <span className="text-sm font-bold text-[#451110]">
                {uploadedDataUrl
                  ? 'Ganti File Frame PNG'
                  : `Klik untuk pilih file PNG (${hdW} × ${hdH} px)`}
              </span>
              {uploadedFileSize ? (
                <span className="mt-1 font-mono-code text-xs font-semibold text-emerald-700">
                  Terpilih: {uploadedFileSize.w} × {uploadedFileSize.h} px
                </span>
              ) : (
                <span className="mt-1 text-xs text-[#7A4B49]">
                  Gunakan file hasil export PNG Transparan dari Canva / Figma / Photoshop
                </span>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold uppercase text-[#7A4B49] mb-1">
                Nama Desain Frame
              </label>
              <input
                type="text"
                maxLength={40}
                value={frameName}
                onChange={(e) => setFrameName(e.target.value)}
                placeholder="Misal: Kawaii Cat Cafe"
                className="w-full rounded-xl border-2 border-[#451110]/15 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#451110] focus:border-[#451110] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#7A4B49] mb-1">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as FrameTheme['category'])}
                className="w-full rounded-xl border-2 border-[#451110]/15 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#451110] focus:border-[#451110] focus:outline-none"
              >
                <option value="Signature">Signature</option>
                <option value="Cute">Cute</option>
                <option value="Retro">Retro</option>
                <option value="Minimal">Minimal</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#7A4B49] mb-1">
                Badge Label (Opsional)
              </label>
              <input
                type="text"
                maxLength={12}
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="NEW / HITS / EVENT"
                className="w-full rounded-xl border-2 border-[#451110]/15 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#451110] focus:border-[#451110] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#7A4B49] mb-1">
                Warna Teks Footer
              </label>
              <div className="flex items-center gap-2 rounded-xl border-2 border-[#451110]/15 bg-white px-3 py-1.5">
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="h-7 w-10 cursor-pointer rounded border-0"
                />
                <span className="font-mono-code text-xs font-bold text-[#451110]">{textColor}</span>
              </div>
            </div>
          </div>

          {errorMsg && <p className="text-xs font-bold text-[#C92A2E]">{errorMsg}</p>}
          {statusMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> {statusMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !uploadedDataUrl}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#451110] px-5 py-3.5 text-sm font-bold text-[#FAF0CA] shadow-md hover:bg-[#5c1816] disabled:opacity-45 cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4 text-[#FFD6E0]" />
            )}
            Publikasikan Frame ke Semua Pengguna
          </button>
        </form>

        {/* Live Alignment Preview */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-[2rem] border-2 border-[#451110]/15 bg-candy-stripe p-6">
          <span className="mb-3 rounded-full bg-[#FFF9F2] px-3.5 py-1 font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#451110] shadow-xs">
            Live Preview Presisi Lubang Foto ({selectedLayout.badge})
          </span>
          {livePreviewUrl && (
            <img
              src={livePreviewUrl}
              alt="Live Frame Preview"
              className="max-h-[460px] w-auto rounded-lg shadow-2xl ring-2 ring-[#451110]/15"
            />
          )}
        </div>
      </div>

      {/* STEP 3: MANAGE PUBLISHED ADMIN FRAMES */}
      <div className="rounded-[2rem] border-2 border-[#451110]/15 bg-[#FFF9F2] p-6 shadow-sm">
        <h2 className="font-display text-xl font-bold text-[#451110] mb-4">
          3. Daftar Frame Custom Admin ({customFrames.length})
        </h2>

        {customFrames.length === 0 ? (
          <p className="text-sm text-[#7A4B49]">
            Belum ada frame custom yang diupload. Upload desain PNG pertamamu di atas!
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {customFrames.map((f) => (
              <div
                key={f.id}
                className="relative flex flex-col items-center rounded-2xl border border-[#451110]/15 bg-white p-3"
              >
                <FrameMiniPreview theme={f} size="md" />
                <div className="mt-2.5 text-center w-full">
                  <div className="truncate text-xs font-bold text-[#451110]">{f.name}</div>
                  <div className="font-mono-code text-[10px] text-[#7A4B49]">
                    {f.layoutId || 'all'} • {f.category}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteFrame(f.id)}
                  className="mt-2 flex w-full items-center justify-center gap-1 rounded-xl bg-[#C92A2E]/10 py-1.5 text-[11px] font-bold text-[#C92A2E] hover:bg-[#C92A2E] hover:text-white cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" /> Hapus
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
