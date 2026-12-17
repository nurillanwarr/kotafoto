import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Camera,
  FlipHorizontal2,
  RefreshCw,
  Timer,
  Upload,
  Volume2,
  VolumeX,
  ArrowRight,
  RotateCcw,
  Sparkles,
  SwitchCamera,
  AlertCircle,
} from 'lucide-react';
import { FILTER_PRESETS, FRAME_THEMES, LAYOUT_PRESETS } from '../data/presets';
import { FilterPreset, FrameTheme, LayoutPreset } from '../types/photobox';
import { playBeep, playShutterSound } from '../utils/sound';
import { FrameMiniPreview } from './FrameMiniPreview';

interface CameraBoothProps {
  frames?: FrameTheme[];
  layout: LayoutPreset;
  onChangeLayout: (layout: LayoutPreset) => void;
  filter: FilterPreset;
  onChangeFilter: (filter: FilterPreset) => void;
  frame: FrameTheme;
  onChangeFrame: (frame: FrameTheme) => void;
  photos: (string | null)[];
  onChangePhotos: React.Dispatch<React.SetStateAction<(string | null)[]>>;
  onProceedToEdit: () => void;
}

export function CameraBooth({
  frames = FRAME_THEMES,
  layout,
  onChangeLayout,
  filter,
  onChangeFilter,
  frame,
  onChangeFrame,
  photos,
  onChangePhotos,
  onProceedToEdit,
}: CameraBoothProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);

  const [mirrored, setMirrored] = useState(true);
  const [countdownSec, setCountdownSec] = useState<number>(3);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [activeCountdown, setActiveCountdown] = useState<number | null>(null);
  const [isShooting, setIsShooting] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const [targetSlot, setTargetSlot] = useState<number | null>(null);
  const [lastCapturedSlot, setLastCapturedSlot] = useState<{ idx: number; key: number } | null>(
    null
  );

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(
    async (deviceId?: string) => {
      stopCamera();
      setCameraError(null);
      setCameraReady(false);
      try {
        const constraints: MediaStreamConstraints = {
          video: deviceId
            ? { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 960 } }
            : { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        };
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraReady(true);

        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = allDevices.filter((d) => d.kind === 'videoinput');
        setDevices(videoInputs);
        if (!deviceId && videoInputs[0]) {
          setSelectedDeviceId(videoInputs[0].deviceId);
        }
      } catch (err) {
        console.error(err);
        setCameraError(
          'Kamera tidak dapat diakses. Pastikan izin kamera aktif, atau klik Upload Foto untuk memilih gambar dari galeri.'
        );
      }
    },
    [stopCamera]
  );

  useEffect(() => {
    startCamera(selectedDeviceId || undefined);
    return () => stopCamera();
  }, [selectedDeviceId, startCamera, stopCamera]);

  const captureFrameFromVideo = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return null;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (mirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.92);
  }, [mirrored]);

  const runCountdownAndSnap = useCallback(
    async (slotIndex: number): Promise<boolean> => {
      setTargetSlot(slotIndex);
      for (let c = countdownSec; c >= 1; c--) {
        setActiveCountdown(c);
        if (soundEnabled) playBeep(c === 1);
        await new Promise((r) => setTimeout(r, 920));
      }
      setActiveCountdown(null);

      const frame = captureFrameFromVideo();
      if (!frame) return false;

      if (soundEnabled) playShutterSound();
      setFlashKey((k) => k + 1);
      setLastCapturedSlot({ idx: slotIndex, key: Date.now() });
      onChangePhotos((prev) => {
        const next = [...prev];
        next[slotIndex] = frame;
        return next;
      });
      setTargetSlot(null);
      return true;
    },
    [countdownSec, soundEnabled, captureFrameFromVideo, onChangePhotos]
  );

  const handleAutoSequence = async () => {
    if (isShooting || !cameraReady) return;
    setIsShooting(true);
    try {
      const emptyIndices: number[] = [];
      for (let i = 0; i < layout.shots; i++) {
        if (!photos[i]) emptyIndices.push(i);
      }
      const indicesToShoot =
        emptyIndices.length > 0
          ? emptyIndices
          : Array.from({ length: layout.shots }, (_, i) => i);

      if (emptyIndices.length === 0) {
        onChangePhotos(Array(layout.shots).fill(null));
      }

      for (const idx of indicesToShoot) {
        await runCountdownAndSnap(idx);
        await new Promise((r) => setTimeout(r, 550));
      }
    } finally {
      setIsShooting(false);
    }
  };

  const handleSingleShot = async (explicitSlot?: number) => {
    if (isShooting || !cameraReady) return;
    const slot =
      typeof explicitSlot === 'number'
        ? explicitSlot
        : photos.findIndex((p, idx) => idx < layout.shots && !p);
    const target = slot === -1 ? 0 : slot;

    setIsShooting(true);
    try {
      await runCountdownAndSnap(target);
    } finally {
      setIsShooting(false);
    }
  };

  const handleUploadFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.slice(0, layout.shots).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result);
        onChangePhotos((prev) => {
          const next = [...prev];
          const emptyIdx = next.findIndex((p, i) => i < layout.shots && !p);
          if (emptyIdx !== -1) {
            next[emptyIdx] = result;
          } else {
            next[0] = result;
          }
          return next;
        });
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const filledCount = photos.slice(0, layout.shots).filter(Boolean).length;
  const allFilled = filledCount === layout.shots;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Top Studio Header + Layout Picker */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD6E0] px-3 py-1 font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#451110]">
            <Sparkles className="h-3.5 w-3.5 text-[#C92A2E]" /> Langkah 1 • Bilik Foto
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#451110]">
            Pilih layout, pasang gaya, jepret!
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {LAYOUT_PRESETS.map((preset) => {
            const active = preset.id === layout.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isShooting}
                onClick={() => onChangeLayout(preset)}
                className={`flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'border-[#451110] bg-[#451110] text-[#FAF0CA] shadow-sm'
                    : 'border-[#451110]/15 bg-[#FFF9F2] text-[#451110] hover:border-[#451110]/50'
                }`}
              >
                <span
                  className={`font-mono-code rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-[#FAF0CA]/20 text-[#FAF0CA]' : 'bg-[#FFD6E0] text-[#451110]'
                  }`}
                >
                  {preset.badge}
                </span>
                <span>{preset.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Deep Burgundy Vintage Photobooth Cabin Viewfinder */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="relative rounded-[2rem] bg-[#451110] p-3.5 sm:p-5 shadow-2xl ring-4 ring-[#FFD6E0]/70">
            {/* Marquee "PHOTOS" Pill */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full border border-[#FAF0CA]/50 px-3 py-0.5 font-mono-code text-[11px] font-bold tracking-[0.2em] text-[#FAF0CA]">
                  PHOTOS
                </span>
                <span className="flex items-center gap-1.5 font-mono-code text-xs font-semibold text-[#FAF0CA]/90">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      isShooting
                        ? 'bg-[#C92A2E] animate-ping'
                        : cameraReady
                        ? 'bg-emerald-400'
                        : 'bg-amber-400'
                    }`}
                  />
                  {isShooting
                    ? `MEMOTRET SLOT 0${(targetSlot ?? 0) + 1}`
                    : cameraReady
                    ? `SIAP • ${layout.name.toUpperCase()}`
                    : 'MEMBUKA KAMERA...'}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isShooting}
                  onClick={() =>
                    setCountdownSec((prev) => (prev === 3 ? 5 : prev === 5 ? 10 : 3))
                  }
                  className="flex items-center gap-1 rounded-full bg-[#FAF0CA]/15 px-3 py-1.5 font-mono-code text-xs font-bold text-[#FAF0CA] hover:bg-[#FAF0CA]/25 cursor-pointer"
                  title="Ubah durasi timer"
                >
                  <Timer className="h-3.5 w-3.5 text-[#FFD6E0]" />
                  {countdownSec}s
                </button>

                <button
                  type="button"
                  onClick={() => setMirrored((m) => !m)}
                  className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
                    mirrored
                      ? 'bg-[#FFD6E0] text-[#451110]'
                      : 'bg-[#FAF0CA]/15 text-[#FAF0CA]/80 hover:bg-[#FAF0CA]/25'
                  }`}
                  title="Mirror kamera"
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Mirror</span>
                </button>

                {devices.length > 1 && (
                  <button
                    type="button"
                    disabled={isShooting}
                    onClick={() => {
                      const idx = devices.findIndex((d) => d.deviceId === selectedDeviceId);
                      const next = devices[(idx + 1) % devices.length];
                      if (next) setSelectedDeviceId(next.deviceId);
                    }}
                    className="rounded-full bg-[#FAF0CA]/15 p-1.5 text-[#FAF0CA] hover:bg-[#FAF0CA]/25 cursor-pointer"
                    title="Ganti kamera"
                  >
                    <SwitchCamera className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  className="rounded-full bg-[#FAF0CA]/15 p-1.5 text-[#FAF0CA] hover:bg-[#FAF0CA]/25 cursor-pointer"
                  title="Suara shutter & beep"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4 opacity-50" />
                  )}
                </button>
              </div>
            </div>

            {/* Video Stage */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#240807] ring-2 ring-[#FAF0CA]/25">
              {cameraError ? (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center text-[#FAF0CA]">
                  <AlertCircle className="h-10 w-10 text-[#FFD6E0] mb-3" />
                  <p className="max-w-md text-sm text-[#FAF0CA]/85">{cameraError}</p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => startCamera(selectedDeviceId || undefined)}
                      className="flex items-center gap-1.5 rounded-full bg-[#FFD6E0] px-4 py-2 text-xs font-bold text-[#451110] hover:bg-[#FAF0CA] cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Coba Lagi
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 rounded-full bg-[#C92A2E] px-4 py-2 text-xs font-bold text-white hover:bg-[#b02226] cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" /> Upload Foto
                    </button>
                  </div>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{
                    filter: filter.cssFilter,
                    transform: mirrored ? 'scaleX(-1)' : 'none',
                  }}
                  className="h-full w-full object-cover transition-[filter] duration-200"
                />
              )}

              <div className="pointer-events-none absolute inset-4 rounded-xl border border-[#FAF0CA]/15" />

              {activeCountdown !== null && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#451110]/30 backdrop-blur-[2px]">
                  <span
                    key={activeCountdown}
                    className="animate-count-pop font-display text-8xl sm:text-9xl font-bold text-[#FAF0CA] drop-shadow-[0_8px_24px_rgba(0,0,0,0.65)]"
                  >
                    {activeCountdown}
                  </span>
                </div>
              )}

              {flashKey > 0 && (
                <div
                  key={flashKey}
                  className="pointer-events-none absolute inset-0 bg-white animate-shutter-flash"
                />
              )}
            </div>

            {/* Action Controls Under Viewfinder */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleUploadFiles}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isShooting}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 rounded-full bg-[#FAF0CA]/15 px-4 py-2.5 text-xs font-bold text-[#FAF0CA] hover:bg-[#FAF0CA]/25 cursor-pointer"
                >
                  <Upload className="h-4 w-4" />
                  Upload Galeri
                </button>
                {filledCount > 0 && (
                  <button
                    type="button"
                    disabled={isShooting}
                    onClick={() => onChangePhotos(Array(layout.shots).fill(null))}
                    className="flex items-center gap-1.5 rounded-full bg-[#FAF0CA]/10 px-3.5 py-2.5 text-xs font-bold text-[#FAF0CA]/80 hover:bg-[#FAF0CA]/20 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={isShooting || !cameraReady}
                  onClick={() => handleSingleShot()}
                  className="flex items-center gap-2 rounded-full border border-[#FAF0CA]/30 bg-[#FAF0CA]/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#FAF0CA] hover:bg-[#FAF0CA]/20 disabled:opacity-40 cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  Jepret 1 Foto
                </button>
                <button
                  type="button"
                  disabled={isShooting || !cameraReady}
                  onClick={handleAutoSequence}
                  className="flex items-center gap-2 rounded-full bg-[#C92A2E] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-black/30 hover:bg-[#b52327] disabled:opacity-40 cursor-pointer transition-transform active:scale-95"
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FAF0CA]" />
                  {allFilled ? 'Ulangi Semua' : `Auto-Shoot (${layout.shots - filledCount})`}
                </button>
              </div>
            </div>
          </div>

          {/* Live Filter Strip */}
          <div className="rounded-3xl border-2 border-[#451110]/12 bg-[#FFF9F2] p-4 shadow-xs">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7A4B49]">
                Live Camera Filter
              </span>
              <span className="font-hand text-xl font-bold text-[#C92A2E]">{filter.name}</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {FILTER_PRESETS.map((f) => {
                const active = f.id === filter.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChangeFilter(f)}
                    className={`flex shrink-0 items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'border-[#451110] bg-[#FFD6E0] text-[#451110]'
                        : 'border-[#451110]/10 bg-white text-[#7A4B49] hover:border-[#451110]/35'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-[#451110]/20"
                      style={{ background: f.previewGradient }}
                    />
                    {f.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Frame Design Strip (Visible right inside Studio Camera!) */}
          <div className="rounded-3xl border-2 border-[#451110]/12 bg-[#FFF9F2] p-4 shadow-xs">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7A4B49]">
                Desain Frame ({frames.length} Pilihan)
              </span>
              <span className="font-hand text-xl font-bold text-[#451110]">{frame.name}</span>
            </div>
            <div className="flex gap-2.5 overflow-x-auto pb-1.5">
              {frames.map((theme) => {
                const active = theme.id === frame.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChangeFrame(theme)}
                    className={`flex shrink-0 flex-col items-center gap-1.5 rounded-2xl border-2 p-2 transition-all cursor-pointer ${
                      active
                        ? 'border-[#451110] bg-[#FFD6E0]/55 shadow-xs'
                        : 'border-[#451110]/10 bg-white hover:border-[#451110]/40'
                    }`}
                  >
                    <FrameMiniPreview theme={theme} size="sm" />
                    <span className="max-w-[70px] truncate text-[10px] font-bold text-[#451110]">
                      {theme.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Darkroom Filmstrip Slot Tray */}
        <div className="lg:col-span-4 flex flex-col justify-between rounded-[2rem] border-2 border-[#451110]/12 bg-[#FFF9F2] p-5 shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#451110]">
                  Slot Foto ({filledCount}/{layout.shots})
                </h2>
                <p className="text-xs text-[#7A4B49]">
                  Klik slot mana saja untuk retake ulang.
                </p>
              </div>
              <span className="font-mono-code rounded-full bg-[#FFD6E0] px-3 py-1 text-xs font-bold text-[#451110]">
                {layout.badge}
              </span>
            </div>

            <div
              className={`grid gap-3 ${
                layout.cols === 2 ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-1'
              }`}
            >
              {Array.from({ length: layout.shots }).map((_, idx) => {
                const photo = photos[idx];
                const isTarget = targetSlot === idx;
                const justCaptured = lastCapturedSlot?.idx === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      if (!isShooting && cameraReady) handleSingleShot(idx);
                    }}
                    className={`group relative aspect-[4/3] overflow-hidden rounded-2xl border-2 transition-all cursor-pointer ${
                      isTarget
                        ? 'border-[#C92A2E] ring-4 ring-[#C92A2E]/20'
                        : photo
                        ? 'border-[#451110]/20 hover:border-[#451110]'
                        : 'border-dashed border-[#451110]/25 bg-white hover:border-[#C92A2E]'
                    }`}
                  >
                    {photo ? (
                      <>
                        <img
                          key={justCaptured ? lastCapturedSlot?.key : idx}
                          src={photo}
                          alt={`Shot ${idx + 1}`}
                          style={{ filter: filter.cssFilter }}
                          className={`h-full w-full object-cover ${
                            justCaptured ? 'animate-darkroom-develop' : ''
                          }`}
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-[#451110]/55 opacity-0 transition-opacity group-hover:opacity-100">
                          <span className="flex items-center gap-1 rounded-full bg-[#FAF0CA] px-3 py-1 text-xs font-bold text-[#451110]">
                            <RefreshCw className="h-3 w-3" /> Retake #{idx + 1}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-[#7A4B49]/60">
                        <span className="font-mono-code text-xs font-bold">♡ FRAME 0{idx + 1}</span>
                        <span className="text-[11px] mt-0.5">Klik untuk jepret</span>
                      </div>
                    )}
                    <span className="absolute left-2 top-2 rounded-full bg-[#451110]/80 px-2 py-0.5 font-mono-code text-[10px] font-bold text-[#FAF0CA]">
                      0{idx + 1}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#451110]/10">
            <button
              type="button"
              disabled={filledCount === 0 || isShooting}
              onClick={onProceedToEdit}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#451110] px-5 py-3.5 text-sm font-bold text-[#FAF0CA] shadow-md hover:bg-[#5c1816] disabled:bg-[#451110]/25 disabled:text-[#451110]/50 cursor-pointer transition-all"
            >
              <span>Hias Frame, Stiker & Cetak</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
