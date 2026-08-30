import React from 'react';
import { Home, Calendar, ShieldCheck } from 'lucide-react';
import { ActivePage } from '../types';
import { KapibarianLogo } from './KapibarianLogo';

interface HeaderProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
}

export const Header: React.FC<HeaderProps> = ({ activePage, onNavigate }) => {
  return (
    <header className="sticky top-0 z-40 w-full px-2 sm:px-4 py-2 sm:py-3 transition-all duration-300">
      <div className="max-w-6xl mx-auto rounded-2xl sm:rounded-3xl bg-white/75 sm:bg-white/60 backdrop-blur-xl border border-white/90 shadow-md sm:shadow-lg shadow-orange-950/5 px-2.5 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-1.5 sm:gap-4 overflow-hidden">
        
        {/* Brand / Logo */}
        <div 
          onClick={() => onNavigate('landing')} 
          className="flex items-center gap-2 sm:gap-3 cursor-pointer group shrink min-w-0"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center shadow-xs group-hover:scale-105 transition-all duration-300 p-0.5 shrink-0">
            <KapibarianLogo className="w-7 h-7 sm:w-9 sm:h-9" />
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="font-bold sm:font-black text-slate-900 text-xs sm:text-base tracking-tight group-hover:text-orange-600 transition-colors truncate">
                <span className="inline sm:hidden">Kapibarian</span>
                <span className="hidden sm:inline">Kapibarian Supervision</span>
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-900 border border-amber-400/40 hidden md:inline-block">
                S19 Portal
              </span>
            </div>
            <span className="text-[9.5px] sm:text-[11px] text-slate-500 leading-tight truncate max-w-[110px] xs:max-w-[170px] sm:max-w-none">
              <span className="inline sm:hidden">นิเทศ RL & CT • สพป.สุโขทัย 2</span>
              <span className="hidden sm:inline">ระบบนิเทศ ติดตาม RL & CT • สพป.สุโขทัย เขต 2</span>
            </span>
          </div>
        </div>

        {/* Top 3 Navigation Buttons - Balanced Segmented Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 bg-slate-100/80 sm:bg-transparent p-0.5 sm:p-0 rounded-xl sm:rounded-none border border-slate-200/60 sm:border-0">
          {/* 1. หน้าแรก */}
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg sm:rounded-2xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap select-none ${
              activePage === 'landing'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm sm:shadow-md shadow-orange-500/25 scale-[1.02]'
                : 'text-slate-700 hover:bg-white/80 hover:text-slate-900'
            }`}
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span>หน้าแรก</span>
          </button>

          {/* 2. ลงเวลา */}
          <button
            type="button"
            onClick={() => onNavigate('form')}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg sm:rounded-2xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap select-none ${
              activePage === 'form'
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm sm:shadow-md shadow-orange-500/25 scale-[1.02]'
                : 'text-orange-800 sm:text-orange-700 hover:bg-white/80 hover:text-orange-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>ลงเวลา</span>
          </button>

          {/* 3. ระบบแอดมิน */}
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg sm:rounded-2xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap select-none ${
              activePage === 'admin'
                ? 'bg-gradient-to-r from-slate-800 to-slate-900 text-white shadow-sm sm:shadow-md shadow-slate-900/25 scale-[1.02]'
                : 'text-slate-700 hover:bg-white/80 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${activePage === 'admin' ? 'text-amber-400' : 'text-amber-600'}`} />
            <span>
              <span className="hidden sm:inline">ระบบ</span>แอดมิน
            </span>
          </button>
        </div>

      </div>
    </header>
  );
};

