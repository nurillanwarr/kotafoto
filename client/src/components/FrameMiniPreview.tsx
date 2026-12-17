import { FrameTheme } from '../types/photobox';

interface FrameMiniPreviewProps {
  theme: FrameTheme;
  size?: 'sm' | 'md';
}

export function FrameMiniPreview({ theme, size = 'md' }: FrameMiniPreviewProps) {
  const getBgStyle = (): React.CSSProperties => {
    if (theme.gradient) {
      return { background: `linear-gradient(135deg, ${theme.gradient[0]}, ${theme.gradient[1]})` };
    }
    switch (theme.pattern) {
      case 'airmail':
        return {
          backgroundColor: '#FFFBF5',
          backgroundImage:
            'repeating-linear-gradient(135deg, #C92A2E 0 5px, #FFFBF5 5px 10px, #254E85 10px 15px, #FFFBF5 15px 20px)',
        };
      case 'theater':
        return {
          backgroundColor: '#FAF3E7',
          border: '3px dashed #6A1414',
        };
      case 'movie':
        return {
          backgroundColor: '#F7EFE1',
          border: '3px dashed #2B5B84',
        };
      case 'candy':
        return {
          backgroundImage: 'repeating-linear-gradient(90deg, #FFF9F2 0 7px, #FFD6E0 7px 14px)',
        };
      case 'gingham':
        return {
          backgroundColor: '#FFF5F7',
          backgroundImage:
            'linear-gradient(90deg, rgba(244,63,94,0.16) 50%, transparent 50%), linear-gradient(rgba(244,63,94,0.16) 50%, transparent 50%)',
          backgroundSize: '12px 12px',
        };
      case 'notebook':
        return {
          backgroundColor: '#FFF9F2',
          backgroundImage:
            'linear-gradient(to right, rgba(244,178,194,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,178,194,0.45) 1px, transparent 1px)',
          backgroundSize: '8px 8px',
        };
      case 'checker':
        return {
          backgroundColor: '#FFF9F2',
          backgroundImage:
            'conic-gradient(#451110 90deg, #FFF9F2 90deg 180deg, #451110 180deg 270deg, #FFF9F2 270deg)',
          backgroundSize: '10px 10px',
        };
      case 'denim':
        return {
          backgroundColor: '#2B4468',
          backgroundImage:
            'repeating-linear-gradient(135deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 6px)',
        };
      default:
        return { backgroundColor: theme.bg };
    }
  };

  const isSm = size === 'sm';

  // If this is an Admin-uploaded custom PNG frame, show the real uploaded PNG over sample photo slots!
  if (theme.overlayUrl) {
    return (
      <div
        style={{ backgroundColor: theme.bg || '#FFFFFF' }}
        className={`relative overflow-hidden rounded-md shadow-sm ring-1 ring-black/15 flex items-center justify-center ${
          isSm ? 'w-14 h-24' : 'w-28 h-44'
        }`}
      >
        {/* Soft sample photo backdrop behind transparent cutouts */}
        <div
          className="absolute inset-2 rounded-sm opacity-85"
          style={{
            background: 'linear-gradient(160deg, #FDE8E8 0%, #E0E7FF 50%, #FEF3C7 100%)',
          }}
        />
        <img
          src={theme.overlayUrl}
          alt={theme.name}
          className="relative z-10 h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      style={getBgStyle()}
      className={`relative overflow-hidden rounded-md shadow-sm ring-1 ring-black/15 flex flex-col items-center justify-between ${
        isSm ? 'w-14 h-24 p-1.5' : 'w-28 h-44 p-2.5'
      }`}
    >
      {/* Top Theme Micro-Decoration */}
      {theme.pattern === 'hunnie' && (
        <div className="pointer-events-none absolute inset-1 rounded border border-[#FAF0CA]/80" />
      )}
      {theme.pattern === 'denim' && (
        <div className="pointer-events-none absolute inset-1 rounded border border-dashed border-[#F59E0B]" />
      )}
      {theme.pattern === 'lace' && (
        <div className="pointer-events-none absolute inset-0 border-[3px] border-dotted border-white" />
      )}
      {theme.pattern === 'candy' && (
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-2 bg-[#C92A2E]" />
      )}
      {theme.pattern === 'birthday' && (
        <div className="pointer-events-none absolute top-0 left-0 right-0 flex justify-around">
          <span className="h-2 w-2 bg-[#F43F5E] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
          <span className="h-2 w-2 bg-[#FBBF24] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
          <span className="h-2 w-2 bg-[#60A5FA] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
          <span className="h-2 w-2 bg-[#34D399] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
        </div>
      )}
      {theme.pattern === 'film' && (
        <>
          <div className="pointer-events-none absolute left-0.5 inset-y-1 flex flex-col justify-between">
            {[0, 1, 2, 3, 4].map((n) => (
              <span key={n} className="h-1.5 w-1 rounded-[1px] bg-black" />
            ))}
          </div>
          <div className="pointer-events-none absolute right-0.5 inset-y-1 flex flex-col justify-between">
            {[0, 1, 2, 3, 4].map((n) => (
              <span key={n} className="h-1.5 w-1 rounded-[1px] bg-black" />
            ))}
          </div>
        </>
      )}

      {/* Header label */}
      <div
        style={{ color: theme.text }}
        className={`relative z-10 font-mono-code font-bold leading-none opacity-85 ${
          isSm ? 'text-[5px]' : 'text-[7px]'
        }`}
      >
        {theme.pattern === 'theater'
          ? '★ THEATER ★'
          : theme.pattern === 'movie'
          ? 'MOVIE TICKET'
          : theme.pattern === 'airmail'
          ? '✈ AIRMAIL'
          : theme.pattern === 'newspaper'
          ? 'DAILY SNAP'
          : theme.pattern === 'hunnie'
          ? '♡ PHOTOS ♡'
          : theme.pattern === 'gingham'
          ? '🍒 PICNIC 🍒'
          : theme.pattern === 'lace'
          ? '🎀'
          : theme.pattern === 'disco'
          ? '✦ ★ ✦'
          : '• • •'}
      </div>

      {/* 3 Mini Photo Windows */}
      <div className={`relative z-10 w-full flex-1 flex flex-col justify-center ${isSm ? 'gap-1 my-1' : 'gap-1.5 my-1.5'}`}>
        {[0, 1, 2].map((slot) => (
          <div
            key={slot}
            className="relative w-full flex-1 rounded-[2px] bg-[#2D1A1A]/15 border border-black/10 overflow-hidden flex items-center justify-center"
          >
            <div
              className="h-full w-full opacity-80"
              style={{
                background:
                  slot === 0
                    ? 'linear-gradient(135deg, #FDE8E8, #FBCFE8)'
                    : slot === 1
                    ? 'linear-gradient(135deg, #E0E7FF, #DDD6FE)'
                    : 'linear-gradient(135deg, #FEF3C7, #FDE68A)',
              }}
            />
            {theme.pattern === 'notebook' && slot === 0 && (
              <span className="absolute -top-0.5 -left-1 h-1.5 w-4 -rotate-12 bg-[#C92A2E]/75" />
            )}
          </div>
        ))}
      </div>

      {/* Footer brand text */}
      <div
        style={{ color: theme.text }}
        className={`relative z-10 font-display font-bold leading-none truncate max-w-full ${
          isSm ? 'text-[6px]' : 'text-[8px]'
        }`}
      >
        kotakfoto
      </div>
    </div>
  );
}
