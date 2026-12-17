interface VelvetCurtainProps {
  /** 'fullscreen' for page transition, 'booth' for interactive cabin drape */
  mode?: 'fullscreen' | 'booth';
  /** In 'booth' mode, controls whether the curtain is pulled open */
  isOpen?: boolean;
}

export function VelvetCurtain({ mode = 'fullscreen', isOpen = false }: VelvetCurtainProps) {
  if (mode === 'fullscreen') {
    const pleats = Array.from({ length: 7 });
    return (
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden perspective-[1200px]">
        {/* Top Brass Curtain Rod */}
        <div className="brass-rod absolute top-0 left-0 right-0 z-30 h-3.5 shadow-[0_6px_16px_rgba(0,0,0,0.65)]" />

        {/* Left 3D Velvet Panel */}
        <div className="animate-velvet-left absolute inset-y-0 left-0 flex w-1/2 shadow-[16px_0_45px_rgba(0,0,0,0.8)]">
          {pleats.map((_, i) => (
            <div
              key={i}
              className={`relative h-full flex-1 ${i % 2 === 0 ? 'velvet-pleat' : 'velvet-pleat-alt'}`}
            >
              {/* Brass ring at top */}
              <div className="mx-auto mt-1 h-4 w-3.5 rounded-full border-[2.5px] border-[#E6C47A] bg-transparent shadow-sm" />
            </div>
          ))}
          {/* Inner velvet trim hem */}
          <div className="h-full w-2 bg-gradient-to-b from-[#FAF0CA]/40 via-[#C89B54]/60 to-[#FAF0CA]/30" />
        </div>

        {/* Right 3D Velvet Panel */}
        <div className="animate-velvet-right absolute inset-y-0 right-0 flex w-1/2 shadow-[-16px_0_45px_rgba(0,0,0,0.8)]">
          {/* Inner velvet trim hem */}
          <div className="h-full w-2 bg-gradient-to-b from-[#FAF0CA]/40 via-[#C89B54]/60 to-[#FAF0CA]/30" />
          {pleats.map((_, i) => (
            <div
              key={i}
              className={`relative h-full flex-1 ${i % 2 === 0 ? 'velvet-pleat-alt' : 'velvet-pleat'}`}
            >
              <div className="mx-auto mt-1 h-4 w-3.5 rounded-full border-[2.5px] border-[#E6C47A] bg-transparent shadow-sm" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Interactive Booth Drape (single heavy velvet curtain pulled to the left side of the cabin doorway)
  const boothPleats = Array.from({ length: 6 });
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {/* Brass Rod inside doorway */}
      <div className="brass-rod absolute top-0 left-0 right-0 z-30 h-2.5 shadow-md" />

      {/* Heavy 3D Velvet Curtain gathering to the left when opened */}
      <div
        style={{
          transformOrigin: 'left top',
          transform: isOpen
            ? 'translateX(-4%) scaleX(0.32) skewY(1.8deg)'
            : 'translateX(0%) scaleX(0.84) skewY(0deg)',
          transition: 'transform 750ms cubic-bezier(0.34, 1.12, 0.4, 1)',
        }}
        className="flex h-[84%] w-full shadow-[10px_8px_24px_rgba(0,0,0,0.65)]"
      >
        {boothPleats.map((_, i) => (
          <div
            key={i}
            className={`relative h-full flex-1 ${i % 2 === 0 ? 'velvet-pleat' : 'velvet-pleat-alt'}`}
          >
            <div className="mx-auto mt-0.5 h-3 w-2.5 rounded-full border-2 border-[#E6C47A]" />
          </div>
        ))}
        {/* Gold braided edge trim */}
        <div className="h-full w-1 bg-gradient-to-b from-[#F5D793] via-[#A97834] to-[#F5D793]" />
      </div>
    </div>
  );
}
