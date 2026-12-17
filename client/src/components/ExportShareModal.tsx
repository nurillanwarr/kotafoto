import React, { useEffect, useState } from 'react';
import {
  X,
  Download,
  Film,
  Printer,
  Share2,
  Copy,
  Check,
  QrCode,
  Globe,
  Lock,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { FilterPreset, FrameTheme, LayoutPreset, StickerItem, StripRecord } from '../types/photobox';
import { renderPhotostripCanvas } from '../utils/canvasRender';
import { generateAnimatedGif } from '../utils/gifExport';
import { playPrinterSound } from '../utils/sound';

interface ExportShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  photos: (string | null)[];
  layout: LayoutPreset;
  filter: FilterPreset;
  frame: FrameTheme;
  customBgColor: string | null;
  customOverlayUrl: string | null;
  caption: string;
  showDate: boolean;
  stickers: StickerItem[];
  mode?: 'solo' | 'multiplayer';
}

export function ExportShareModal({
  isOpen,
  onClose,
  photos,
  layout,
  filter,
  frame,
  customBgColor,
  customOverlayUrl,
  caption,
  showDate,
  stickers,
  mode = 'solo',
}: ExportShareModalProps) {
  const [pngUrl, setPngUrl] = useState<string>('');
  const [gifUrl, setGifUrl] = useState<string | null>(null);
  const [renderingPng, setRenderingPng] = useState(false);
  const [renderingGif, setRenderingGif] = useState(false);

  // Print dispenser animation states
  const [printKey, setPrintKey] = useState(0);
  const [isPrintingAnim, setIsPrintingAnim] = useState(false);

  // 3D tilt + glossy sheen state
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const [isPublic, setIsPublic] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savedRecord, setSavedRecord] = useState<StripRecord | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const triggerPrintAnimation = () => {
    setPrintKey((k) => k + 1);
    setIsPrintingAnim(true);
    playPrinterSound();
    setTimeout(() => {
      setIsPrintingAnim(false);
    }, 2250);
  };

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setRenderingPng(true);
    setSavedRecord(null);
    setUploadError(null);
    setGifUrl(null);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });

    renderPhotostripCanvas({
      photos,
      layout,
      filter,
      frame,
      customBgColor,
      customOverlayUrl,
      caption,
      showDate,
      stickers,
      scale: 2,
    })
      .then(({ dataUrl }) => {
        if (!cancelled) {
          setPngUrl(dataUrl);
          triggerPrintAnimation();
        }
      })
      .finally(() => {
        if (!cancelled) setRenderingPng(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    isOpen,
    photos,
    layout,
    filter,
    frame,
    customBgColor,
    customOverlayUrl,
    caption,
    showDate,
    stickers,
  ]);

  if (!isOpen) return null;

  const handleTiltMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPrintingAnim) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 14,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const handleDownloadPng = () => {
    if (!pngUrl) return;
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `kotakfoto-${layout.id}-${Date.now()}.png`;
    a.click();
  };

  const handleGenerateAndDownloadGif = async () => {
    try {
      setRenderingGif(true);
      let url = gifUrl;
      if (!url) {
        const validPhotos = photos.filter((p): p is string => Boolean(p));
        const res = await generateAnimatedGif(validPhotos, filter, frame, caption);
        url = res.dataUrl;
        setGifUrl(url);
      }
      const a = document.createElement('a');
      a.href = url;
      a.download = `kotakfoto-anim-${Date.now()}.gif`;
      a.click();
    } catch (err) {
      console.error(err);
    } finally {
      setRenderingGif(false);
    }
  };

  const handleSaveAndGenerateQr = async () => {
    if (!pngUrl) return;
    setUploading(true);
    setUploadError(null);
    try {
      let generatedGif = gifUrl;
      const validPhotos = photos.filter((p): p is string => Boolean(p));
      if (!generatedGif && validPhotos.length > 1) {
        try {
          const res = await generateAnimatedGif(validPhotos, filter, frame, caption);
          generatedGif = res.dataUrl;
          setGifUrl(generatedGif);
        } catch {
          // GIF optional
        }
      }

      const resp = await fetch('/api/strips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageData: pngUrl,
          gifData: generatedGif,
          layout: layout.id,
          filter: filter.id,
          frameName: customBgColor ? `Custom (${customBgColor})` : frame.name,
          caption,
          isPublic,
          mode,
        }),
      });
      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.error || 'Gagal menyimpan ke server.');
      }
      const record: StripRecord = await resp.json();
      setSavedRecord(record);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal menyimpan photostrip.');
    } finally {
      setUploading(false);
    }
  };

  const shareUrl = savedRecord ? `${window.location.origin}/strip/${savedRecord.id}` : '';

  const handleCopyLink = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#451110]/70 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] border-2 border-[#FFD6E0] bg-[#FFF9F2] p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full bg-[#FFD6E0] p-2 text-[#451110] hover:bg-[#451110] hover:text-[#FAF0CA] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2">
          <span className="font-hand text-2xl font-bold text-[#C92A2E]">
            {isPrintingAnim ? 'sedang mencetak...' : 'siap diambil! ♡'}
          </span>
        </div>
        <h2 className="font-display text-2xl font-bold text-[#451110]">
          Mesin Cetak KOTAKFOTO
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Left: Photobox Dispenser Slot + Stepped Printing Animation + 3D Tilt Card */}
          <div className="md:col-span-5 flex flex-col items-center rounded-3xl bg-[#451110] p-5 shadow-inner">
            {/* Hardware Dispenser Header */}
            <div className="w-full rounded-2xl border border-[#FAF0CA]/30 bg-[#2E0A09] px-4 py-3 shadow-md">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono-code text-[10px] font-bold tracking-widest text-[#FAF0CA]/80">
                  PHOTO DISPENSER
                </span>
                <span className="flex items-center gap-1.5 font-mono-code text-[10px] font-bold">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isPrintingAnim
                        ? 'bg-[#C92A2E] animate-ping'
                        : 'bg-emerald-400'
                    }`}
                  />
                  <span className={isPrintingAnim ? 'text-[#FFD6E0]' : 'text-emerald-300'}>
                    {isPrintingAnim ? 'PRINTING...' : 'READY'}
                  </span>
                </span>
              </div>
              {/* Physical Paper Slot Lip */}
              <div className="h-3 w-full rounded-full bg-black shadow-[inset_0_3px_6px_rgba(0,0,0,0.9)] ring-1 ring-[#FAF0CA]/25" />
            </div>

            {/* Paper Exit Chute (overflow-hidden clips paper inside the slot until it prints out!) */}
            <div className="relative -mt-1.5 w-full overflow-hidden pt-2 pb-4 flex justify-center">
              {renderingPng ? (
                <div className="flex h-64 flex-col items-center justify-center gap-2 text-xs text-[#FAF0CA]/80">
                  <Loader2 className="h-6 w-6 animate-spin text-[#FFD6E0]" />
                  Menyiapkan kertas foto...
                </div>
              ) : (
                <div
                  key={printKey}
                  onPointerMove={handleTiltMove}
                  onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
                  className="animate-printer-feed relative cursor-grab active:cursor-grabbing"
                >
                  <div
                    style={{
                      transform: isPrintingAnim
                        ? 'none'
                        : `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                      transition: 'transform 120ms ease-out',
                    }}
                    className="relative overflow-hidden rounded-md shadow-[0_18px_36px_rgba(0,0,0,0.55)]"
                  >
                    <img
                      id="printable-strip"
                      src={pngUrl}
                      alt="Final Photostrip"
                      className="max-h-[410px] w-auto block"
                    />
                    {/* Glossy Photo Paper Sheen */}
                    {!isPrintingAnim && (
                      <div
                        style={{
                          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28), transparent 60%)`,
                        }}
                        className="pointer-events-none absolute inset-0"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>

            {!renderingPng && (
              <button
                type="button"
                onClick={triggerPrintAnimation}
                className="mt-1 flex items-center gap-1.5 rounded-full bg-[#FAF0CA]/15 px-3 py-1 text-[11px] font-bold text-[#FAF0CA] hover:bg-[#FAF0CA]/25 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Putar Ulang Animasi Cetak
              </button>
            )}
          </div>

          {/* Right: Export Actions & QR Code */}
          <div className="md:col-span-7 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!pngUrl}
                  onClick={handleDownloadPng}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-[#451110] px-4 py-3.5 text-sm font-bold text-[#FAF0CA] hover:bg-[#5c1816] cursor-pointer shadow-sm"
                >
                  <Download className="h-4 w-4 text-[#FFD6E0]" />
                  Download PNG HD
                </button>

                <button
                  type="button"
                  disabled={renderingGif || photos.filter(Boolean).length === 0}
                  onClick={handleGenerateAndDownloadGif}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-[#C5C6FF] px-4 py-3.5 text-sm font-bold text-[#451110] hover:bg-[#b2b4ff] disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {renderingGif ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Film className="h-4 w-4" />
                  )}
                  Download GIF Animasi
                </button>
              </div>

              <button
                type="button"
                disabled={!pngUrl}
                onClick={() => window.print()}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#451110]/15 bg-white px-4 py-2.5 text-xs font-bold text-[#451110] hover:bg-[#FFD6E0]/35 cursor-pointer"
              >
                <Printer className="h-4 w-4 text-[#C92A2E]" />
                Print Fisik (Printer Thermal / Inkjet)
              </button>
            </div>

            {/* Cloud Save & QR Section */}
            <div className="rounded-3xl border-2 border-[#451110]/12 bg-white p-4">
              <div className="flex items-center gap-2 mb-3">
                <QrCode className="h-4 w-4 text-[#C92A2E]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#451110]">
                  Simpan & Scan QR Code ke HP
                </span>
              </div>

              {!savedRecord ? (
                <div className="space-y-3">
                  <label className="flex items-center justify-between rounded-xl bg-[#FFF9F2] border border-[#451110]/12 px-3.5 py-2.5 cursor-pointer">
                    <span className="flex items-center gap-2 text-xs font-bold text-[#451110]">
                      {isPublic ? (
                        <Globe className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Lock className="h-4 w-4 text-amber-600" />
                      )}
                      {isPublic ? 'Tampilkan di Galeri Publik' : 'Privat (Hanya via Link/QR)'}
                    </span>
                    <input
                      type="checkbox"
                      checked={isPublic}
                      onChange={(e) => setIsPublic(e.target.checked)}
                      className="h-4 w-4 accent-[#451110] cursor-pointer"
                    />
                  </label>

                  {uploadError && (
                    <p className="text-xs font-semibold text-[#C92A2E]">{uploadError}</p>
                  )}

                  <button
                    type="button"
                    disabled={uploading || !pngUrl}
                    onClick={handleSaveAndGenerateQr}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C92A2E] px-4 py-3 text-xs sm:text-sm font-bold text-white hover:bg-[#b52327] disabled:opacity-50 cursor-pointer"
                  >
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Share2 className="h-4 w-4" />
                    )}
                    Buat QR Code & Link Download
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="rounded-2xl bg-[#FFF9F2] p-3 shadow-xs border-2 border-[#FFD6E0]">
                    <QRCodeSVG
                      value={shareUrl}
                      size={116}
                      level="M"
                      fgColor="#451110"
                      bgColor="#FFF9F2"
                    />
                  </div>
                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <div className="text-xs font-bold text-emerald-700">
                      Tersimpan! Scan QR ini dengan kamera HP untuk langsung download.
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        readOnly
                        value={shareUrl}
                        className="w-full rounded-xl border border-[#451110]/15 bg-[#FFF9F2] px-2.5 py-1.5 font-mono-code text-[11px] text-[#7A4B49]"
                      />
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="shrink-0 rounded-xl bg-[#451110] p-2 text-[#FAF0CA] hover:bg-[#5c1816] cursor-pointer"
                        title="Salin link"
                      >
                        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
