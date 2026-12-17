import { useEffect, useState } from 'react';
import { Heart, Download, Film, RefreshCw, Sparkles, ExternalLink } from 'lucide-react';
import { StripRecord } from '../types/photobox';

export function GalleryView() {
  const [items, setItems] = useState<StripRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<StripRecord | null>(null);

  const loadGallery = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/gallery');
      if (res.ok) {
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGallery();
  }, []);

  const handleLike = async (id: string) => {
    const res = await fetch(`/api/strips/${id}/like`, { method: 'POST' });
    if (res.ok) {
      const updated: StripRecord = await res.json();
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
      if (selected?.id === id) setSelected(updated);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD6E0] px-3.5 py-1 font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#451110]">
            <Sparkles className="h-3.5 w-3.5 text-[#C92A2E]" /> Dinding Komunitas
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#451110]">
            Galeri Photostrip Publik
          </h1>
          <p className="text-sm text-[#7A4B49] mt-1">
            Kumpulan hasil jepretan publik dari pengunjung KOTAKFOTO.
          </p>
        </div>

        <button
          type="button"
          onClick={loadGallery}
          className="flex items-center gap-2 rounded-full border-2 border-[#451110]/15 bg-[#FFF9F2] px-4 py-2 text-xs font-bold text-[#451110] hover:bg-[#FFD6E0]/50 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Segarkan
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-3xl bg-[#FFD6E0]/45" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[2rem] border-2 border-dashed border-[#451110]/20 bg-[#FFF9F2] p-12 text-center">
          <p className="font-display text-xl font-bold text-[#451110]">
            Belum ada photostrip di galeri publik ♡
          </p>
          <p className="mt-1 text-sm text-[#7A4B49]">
            Ambil fotomu di Studio Solo lalu klik "Buat QR Code & Link Download" untuk memajangnya di sini.
          </p>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-5 space-y-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="relative break-inside-avoid overflow-hidden rounded-3xl border-2 border-[#451110]/12 bg-[#FFF9F2] shadow-sm transition-transform hover:-translate-y-1"
            >
              <div
                onClick={() => setSelected(item)}
                className="cursor-pointer bg-candy-stripe p-4 flex justify-center"
              >
                <img
                  src={item.imageUrl}
                  alt={item.caption || 'Photostrip'}
                  loading="lazy"
                  className="max-h-96 w-auto rounded shadow-md"
                />
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <div className="min-w-0">
                  <div className="truncate font-display text-sm font-bold text-[#451110]">
                    {item.caption || 'kotakfoto ♡'}
                  </div>
                  <div className="font-mono-code text-[10px] text-[#7A4B49]">
                    {item.frameName} • {new Date(item.createdAt).toLocaleDateString('id-ID')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleLike(item.id)}
                  className="flex items-center gap-1 rounded-full bg-[#FFD6E0]/60 px-2.5 py-1 text-xs font-bold text-[#451110] hover:bg-[#C92A2E] hover:text-white cursor-pointer"
                >
                  <Heart className="h-3.5 w-3.5" />
                  {item.likes || 0}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#451110]/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] border-2 border-[#FFD6E0] bg-[#FFF9F2] p-5 shadow-2xl"
          >
            <div className="flex justify-center rounded-2xl bg-[#451110] p-4">
              <img
                src={selected.imageUrl}
                alt={selected.caption}
                className="max-h-[60vh] w-auto rounded shadow-lg"
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-[#451110]">
                  {selected.caption || 'kotakfoto ♡'}
                </h3>
                <p className="text-xs text-[#7A4B49]">{selected.frameName}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={selected.imageUrl}
                  download={`kotakfoto-${selected.id}.png`}
                  className="flex items-center gap-1.5 rounded-full bg-[#451110] px-4 py-2 text-xs font-bold text-[#FAF0CA]"
                >
                  <Download className="h-3.5 w-3.5" /> PNG
                </a>
                {selected.gifUrl && (
                  <a
                    href={selected.gifUrl}
                    download={`kotakfoto-${selected.id}.gif`}
                    className="flex items-center gap-1.5 rounded-full bg-[#C5C6FF] px-4 py-2 text-xs font-bold text-[#451110]"
                  >
                    <Film className="h-3.5 w-3.5" /> GIF
                  </a>
                )}
                <a
                  href={`/strip/${selected.id}`}
                  className="flex items-center gap-1 rounded-full border border-[#451110]/20 px-3 py-2 text-xs font-bold text-[#451110]"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Halaman
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
