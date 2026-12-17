import { Camera, Home, Images, Users } from 'lucide-react';

export type AppTab = 'home' | 'studio' | 'multiplayer' | 'gallery' | 'admin';

interface NavbarProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
}

export function Navbar({ activeTab, onChangeTab }: NavbarProps) {
  const navItems: { id: AppTab; label: string; icon: typeof Camera; badge?: string }[] = [
    { id: 'home', label: 'Beranda', icon: Home },
    { id: 'studio', label: 'Studio Solo', icon: Camera },
    { id: 'multiplayer', label: 'Booth Bareng', icon: Users, badge: 'LIVE' },
    { id: 'gallery', label: 'Galeri', icon: Images },
  ];

  return (
    <header className="scallop-edge sticky top-0 z-40 bg-[#FFD6E0] shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
        {/* Brand Wordmark inspired by Nectar + Hunnie Booth */}
        <button
          type="button"
          onClick={() => onChangeTab('home')}
          className="flex items-center gap-2 text-left group cursor-pointer"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#451110] text-[#FAF0CA] text-sm font-bold shadow-sm transition-transform group-hover:rotate-[-8deg]">
            ♡
          </span>
          <div>
            <div className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#451110] leading-none">
              kotakfoto
            </div>
          </div>
        </button>

        {/* Pill Navigation */}
        <nav className="flex items-center gap-1 rounded-full bg-[#FFF9F2]/85 p-1 ring-1 ring-[#451110]/10">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#451110] text-[#FAF0CA] shadow-sm'
                    : 'text-[#451110]/80 hover:bg-[#FFD6E0]/60 hover:text-[#451110]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`hidden sm:inline-flex items-center rounded-full px-1.5 py-0.5 font-mono-code text-[9px] font-bold ${
                      active
                        ? 'bg-[#C92A2E] text-white'
                        : 'bg-[#C92A2E]/15 text-[#C92A2E]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: 100% Free Badge (Admin diakses rahasia via /admin atau Ctrl+Shift+A) */}
        <div className="hidden lg:flex items-center gap-1.5 rounded-full bg-[#451110] px-3.5 py-1.5 text-[#FAF0CA] shadow-sm">
          <span className="h-2 w-2 rounded-full bg-[#FFD6E0] animate-pulse" />
          <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider">
            100% GRATIS • TANPA LOGIN
          </span>
        </div>
      </div>
    </header>
  );
}
