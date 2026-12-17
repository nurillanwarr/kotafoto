import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navbar, AppTab } from './components/Navbar';
import { LandingHero } from './components/LandingHero';
import { VelvetCurtain } from './components/VelvetCurtain';
import { CameraBooth } from './components/CameraBooth';
import { StripEditor } from './components/StripEditor';
import { ExportShareModal } from './components/ExportShareModal';
import { MultiplayerBooth } from './components/MultiplayerBooth';
import { GalleryView } from './components/GalleryView';
import { SharedStripView } from './components/SharedStripView';
import { AdminPanel } from './components/AdminPanel';
import { FILTER_PRESETS, FRAME_THEMES, LAYOUT_PRESETS } from './data/presets';
import { FilterPreset, FrameTheme, LayoutPreset, StickerItem } from './types/photobox';

function getStripIdFromPath(): string | null {
  const match = window.location.pathname.match(/^\/strip\/([a-zA-Z0-9_-]+)$/);
  return match ? match[1] : null;
}

export function App() {
  const [sharedStripId, setSharedStripId] = useState<string | null>(() => getStripIdFromPath());
  const [activeTab, setActiveTab] = useState<AppTab>(() =>
    window.location.pathname === '/admin' ? 'admin' : 'home'
  );
  const [studioStep, setStudioStep] = useState<'camera' | 'edit'>('camera');
  const [studioMode, setStudioMode] = useState<'solo' | 'multiplayer'>('solo');
  const [showCurtain, setShowCurtain] = useState(false);

  const [customFrames, setCustomFrames] = useState<FrameTheme[]>([]);
  const allFrames = useMemo(() => [...customFrames, ...FRAME_THEMES], [customFrames]);

  const [layout, setLayout] = useState<LayoutPreset>(LAYOUT_PRESETS[0]);
  const [filter, setFilter] = useState<FilterPreset>(FILTER_PRESETS[0]);
  const [frame, setFrame] = useState<FrameTheme>(FRAME_THEMES[0]);
  const [customBgColor, setCustomBgColor] = useState<string | null>(null);
  const [customOverlayUrl, setCustomOverlayUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState<string>('kotakfoto ♡');
  const [showDate, setShowDate] = useState<boolean>(true);
  const [photos, setPhotos] = useState<(string | null)[]>(Array(LAYOUT_PRESETS[0].shots).fill(null));
  const [stickers, setStickers] = useState<StickerItem[]>([]);
  const [exportOpen, setExportOpen] = useState(false);

  const fetchCustomFrames = useCallback(async () => {
    try {
      const res = await fetch('/api/frames');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setCustomFrames(data);
      }
    } catch {
      // ignore offline
    }
  }, []);

  useEffect(() => {
    fetchCustomFrames();
  }, [fetchCustomFrames]);

  // Secret owner-only shortcut: Ctrl + Shift + A opens Admin Frame Manager
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setActiveTab((prev) => (prev === 'admin' ? 'home' : 'admin'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (sharedStripId) {
    return (
      <SharedStripView
        stripId={sharedStripId}
        onGoHome={() => {
          window.history.pushState({}, '', '/');
          setSharedStripId(null);
        }}
      />
    );
  }

  const handleChangeLayout = (nextLayout: LayoutPreset) => {
    setLayout(nextLayout);
    setPhotos((prev) => {
      const next = Array(nextLayout.shots).fill(null);
      for (let i = 0; i < Math.min(prev.length, nextLayout.shots); i++) {
        next[i] = prev[i];
      }
      return next;
    });
  };

  const handleSelectFrame = (nextFrame: FrameTheme) => {
    setCustomBgColor(null);
    setFrame(nextFrame);
    // If Admin uploaded a frame for a specific layout, auto-switch layout so cutouts align!
    if (nextFrame.layoutId && nextFrame.layoutId !== layout.id) {
      const matchedLayout = LAYOUT_PRESETS.find((l) => l.id === nextFrame.layoutId);
      if (matchedLayout) handleChangeLayout(matchedLayout);
    }
  };

  const triggerCurtainToTab = (tab: AppTab, selectedFrame?: FrameTheme) => {
    if (selectedFrame) {
      handleSelectFrame(selectedFrame);
    }
    setShowCurtain(true);
    setActiveTab(tab);
    if (tab === 'studio') {
      setStudioMode('solo');
      setStudioStep('camera');
    }
    setTimeout(() => setShowCurtain(false), 1200);
  };

  const handleCompleteMultiplayer = (mergedPhotos: string[]) => {
    const targetLayout = LAYOUT_PRESETS[0];
    setLayout(targetLayout);
    const padded = Array(targetLayout.shots).fill(null);
    mergedPhotos.slice(0, targetLayout.shots).forEach((p, idx) => {
      padded[idx] = p;
    });
    setPhotos(padded);
    setStudioMode('multiplayer');
    setActiveTab('studio');
    setStudioStep('edit');
  };

  return (
    <div className="min-h-screen flex flex-col bg-notebook-grid text-[#451110]">
      <Navbar
        activeTab={activeTab}
        onChangeTab={(tab) => {
          if (tab === 'studio' && activeTab === 'home') {
            triggerCurtainToTab('studio');
          } else {
            setActiveTab(tab);
            if (tab === 'studio') setStudioMode('solo');
          }
        }}
      />

      {showCurtain && <VelvetCurtain mode="fullscreen" />}

      <main className="flex-1 pb-12">
        {activeTab === 'home' && (
          <LandingHero
            frames={allFrames}
            onEnterStudio={(chosenFrame) => triggerCurtainToTab('studio', chosenFrame)}
            onEnterMultiplayer={() => setActiveTab('multiplayer')}
            onOpenGallery={() => setActiveTab('gallery')}
          />
        )}

        {activeTab === 'studio' && studioStep === 'camera' && (
          <CameraBooth
            frames={allFrames}
            layout={layout}
            onChangeLayout={handleChangeLayout}
            filter={filter}
            onChangeFilter={setFilter}
            frame={frame}
            onChangeFrame={handleSelectFrame}
            photos={photos}
            onChangePhotos={setPhotos}
            onProceedToEdit={() => setStudioStep('edit')}
          />
        )}

        {activeTab === 'studio' && studioStep === 'edit' && (
          <StripEditor
            frames={allFrames}
            photos={photos}
            layout={layout}
            filter={filter}
            onChangeFilter={setFilter}
            frame={frame}
            onChangeFrame={handleSelectFrame}
            customBgColor={customBgColor}
            onChangeCustomBgColor={setCustomBgColor}
            customOverlayUrl={customOverlayUrl}
            onChangeCustomOverlayUrl={setCustomOverlayUrl}
            caption={caption}
            onChangeCaption={setCaption}
            showDate={showDate}
            onChangeShowDate={setShowDate}
            stickers={stickers}
            onChangeStickers={setStickers}
            onBackToCamera={() => setStudioStep('camera')}
            onOpenExport={() => setExportOpen(true)}
          />
        )}

        {activeTab === 'multiplayer' && (
          <MultiplayerBooth onCompleteMultiplayerPhotos={handleCompleteMultiplayer} />
        )}

        {activeTab === 'gallery' && <GalleryView />}

        {activeTab === 'admin' && (
          <AdminPanel customFrames={customFrames} onFramesUpdated={fetchCustomFrames} />
        )}
      </main>

      <footer className="border-t border-[#451110]/10 bg-[#FFF9F2]/90 py-5 text-center text-xs text-[#7A4B49]">
        <span className="font-display font-bold text-[#451110]">kotakfoto</span> • Photobox Online
        100% Gratis Tanpa Watermark • Dibuat dengan React + Node.js
      </footer>

      <ExportShareModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        photos={photos}
        layout={layout}
        filter={filter}
        frame={frame}
        customBgColor={customBgColor}
        customOverlayUrl={customOverlayUrl}
        caption={caption}
        showDate={showDate}
        stickers={stickers}
        mode={studioMode}
      />
    </div>
  );
}

export default App;
