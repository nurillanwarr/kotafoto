import { useEffect, useState } from 'react';
import { Download, Film, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { StripRecord } from '../types/photobox';

interface SharedStripViewProps {
  stripId: string;
  onGoHome: () => void;
}

export function SharedStripView({ stripId, onGoHome }: SharedStripViewProps) {
  const [record, setRecord] = useState<StripRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/strips/${stripId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((data) => setRecord(data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [stripId]);

  return (
    <div className="min-h-screen bg-notebook-grid px-4 py-8">
      <div className="mx-auto max-w-xl">
        <button
          type="button"
          onClick={onGoHome}
          className="mb-6 inline-flex items-center gap-2 rounded-full border-2 border-[#451110]/15 bg-[#FFF9F2] px-4 py-2 text-xs font-bold text-[#451110] hover:bg-[#FFD6E0]/60 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Buka KOTAKFOTO Studio
        </button>

        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-[2rem] bg-[#FFF9F2] p-12 shadow-sm border-2 border-[#451110]/10">
            <Loader2 className="h-7 w-7 animate-spin text-[#C92A2E]" />
            <p className="mt-3 text-xs font-bold text-[#7A4B49]">Memuat photostrip...</p>
          </div>
        ) : notFound || !record ? (
          <div className="rounded-[2rem] bg-[#FFF9F2] p-10 text-center shadow-sm border-2 border-[#451110]/10">
            <h1 className="font-display text-xl font-bold text-[#451110]">
              Photostrip tidak ditemukan
            </h1>
            <p className="mt-1 text-sm text-[#7A4B49]">
              Link mungkin sudah kedaluwarsa atau dihapus.
            </p>
          </div>
        ) : (
          <div className="rounded-[2rem] border-2 border-[#FFD6E0] bg-[#FFF9F2] p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#C92A2E]" />
                <span className="font-display text-lg font-bold text-[#451110]">
                  {record.caption || 'kotakfoto ♡'}
                </span>
              </div>
              <span className="font-mono-code text-[11px] font-bold text-[#7A4B49]">
                {new Date(record.createdAt).toLocaleDateString('id-ID')}
              </span>
            </div>

            <div className="flex justify-center rounded-2xl bg-[#451110] p-5">
              <img
                src={record.imageUrl}
                alt={record.caption || 'Shared Photostrip'}
                className="animate-printer-feed max-h-[65vh] w-auto rounded-md shadow-2xl"
              />
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={record.imageUrl}
                download={`kotakfoto-${record.id}.png`}
                className="flex items-center justify-center gap-2 rounded-2xl bg-[#451110] px-4 py-3.5 text-sm font-bold text-[#FAF0CA] hover:bg-[#5c1816]"
              >
                <Download className="h-4 w-4 text-[#FFD6E0]" /> Download PNG HD
              </a>
              {record.gifUrl && (
                <a
                  href={record.gifUrl}
                  download={`kotakfoto-${record.id}.gif`}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-[#C5C6FF] px-4 py-3.5 text-sm font-bold text-[#451110] hover:bg-[#b2b4ff]"
                >
                  <Film className="h-4 w-4" /> Download GIF
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
