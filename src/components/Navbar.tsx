import React, { useState } from 'react';
import {
  Award,
  Backpack,
  Compass,
  Grid,
  Home,
  Menu,
  PartyPopper,
  Settings,
  Star,
  Coins,
  X,
} from 'lucide-react';
import { SavedGameState, ViewRoute } from '../types/game';
import { soundEngine } from '../systems/audio';

interface NavbarProps {
  currentRoute: ViewRoute;
  state: SavedGameState;
  onNavigate: (route: ViewRoute) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, state, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { route: ViewRoute; label: string; icon: React.ReactNode }[] = [
    { route: 'dashboard', label: 'Pilih Arena', icon: <Grid className="w-4 h-4" /> },
    { route: 'quests', label: 'Quest', icon: <Compass className="w-4 h-4" /> },
    { route: 'achievements', label: 'Achievements', icon: <Award className="w-4 h-4" /> },
    { route: 'inventory', label: 'Inventory', icon: <Backpack className="w-4 h-4" /> },
    { route: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  // Only expose Birthday Room in nav AFTER all 7 arenas are truly completed
  if (state.birthdayUnlocked) {
    navItems.push({
      route: 'birthday-room',
      label: 'Birthday',
      icon: <PartyPopper className="w-4 h-4 text-[#EF927E]" />,
    });
  }

  const handleGo = (route: ViewRoute) => {
    soundEngine.playNavClick();
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#F7F5F2]/95 backdrop-blur-xs border-b border-[#202A44]/10">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Brand / Home Menu button */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={() => handleGo('opening')}
            title="Kembali ke Layar Awal"
            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-white border border-[#202A44]/15 text-xs font-bold text-[#202A44] hover:bg-[#202A44]/5 cursor-pointer whitespace-nowrap"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Menu</span>
          </button>
          <button
            onClick={() => handleGo('dashboard')}
            className="text-sm sm:text-base font-extrabold tracking-tight text-[#202A44] font-display whitespace-nowrap shrink-0 cursor-pointer"
          >
            DoTouch World
          </button>
        </div>

        {/* Zone 2: Clean single-line nav links */}
        <nav className="hidden md:flex items-center gap-5">
          {navItems.map((item) => {
            const isActive =
              currentRoute === item.route ||
              (item.route === 'dashboard' &&
                (currentRoute === 'arena' ||
                  currentRoute === 'minigame' ||
                  currentRoute === 'play'));
            return (
              <button
                key={item.route}
                onClick={() => handleGo(item.route)}
                className={`text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b-2 ${
                  isActive
                    ? 'text-[#202A44] border-[#202A44]'
                    : 'text-[#777986] border-transparent hover:text-[#202A44]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Player XP & Coins compact counter like video */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2.5 bg-white border border-[#202A44]/15 rounded-xl px-2 sm:px-3 py-1.5 text-xs font-extrabold text-[#202A44] tabular-nums whitespace-nowrap">
            <span className="inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-[#8B78C6] fill-[#DCD6F7]" />
              <span>{state.xp}</span>
            </span>
            <span className="text-[#202A44]/20">|</span>
            <span className="inline-flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-[#D49A2A] fill-[#F2CF7A]" />
              <span>{state.coins}</span>
            </span>
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-1.5 rounded-lg border border-[#202A44]/15 text-[#202A44] hover:bg-[#202A44]/5 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#202A44]/10 bg-[#F7F5F2] px-4 py-3">
          <div className="grid grid-cols-2 gap-1.5">
            {navItems.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  onClick={() => handleGo(item.route)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-left cursor-pointer ${
                    isActive
                      ? 'bg-[#202A44] text-white'
                      : 'bg-white text-[#202A44] border border-[#202A44]/10'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
