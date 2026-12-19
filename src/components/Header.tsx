import { LogOut } from 'lucide-react';
import { SessionUser } from '../types';

interface HeaderProps {
  user: SessionUser | null;
  onSignOut: () => void;
}

export function Header({ user, onSignOut }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-[#132147]/92 backdrop-blur-md text-white border-b border-white/10 shadow-[0_6px_24px_-12px_rgba(17,31,69,0.5)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand mark & single-line wordmark */}
        <div className="flex items-center gap-3 min-w-0 shrink-0 group">
          <div
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#EF4D5F] to-[#B62839] text-white flex items-center justify-center shrink-0 shadow-[0_4px_14px_-2px_rgba(217,56,74,0.55)] transition-transform duration-200 group-hover:rotate-[-6deg] group-hover:scale-105"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5"
            >
              <path d="M12 3L3 8l9 5 9-5-9-5z" />
              <path d="M6 10.5v5.5c0 1.4 2.7 3 6 3s6-1.6 6-3v-5.5" />
              <path d="M21 8v6" />
            </svg>
          </div>
          <span className="font-display font-bold text-lg tracking-tight text-white whitespace-nowrap shrink-0">
            iTech Hostel
          </span>
        </div>

        {/* Zone 3: Identity & primary action */}
        {user ? (
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <div className="hidden sm:flex items-center gap-2 text-sm text-white/80 truncate">
              <span className="font-semibold text-white truncate">{user.name}</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="whitespace-nowrap shrink-0">
                {user.role === 'student' ? 'Student' : 'Staff'}
              </span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="font-mono text-xs tabular-nums text-white/75 whitespace-nowrap shrink-0">
                {user.id}
              </span>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="btn-press inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-white/10 border border-white/18 rounded-xl hover:bg-[#D9384A] hover:border-[#D9384A] hover:shadow-[0_4px_14px_-2px_rgba(217,56,74,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-1 focus-visible:ring-offset-[#132147] whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <span className="text-sm font-medium text-white/75 whitespace-nowrap shrink-0 hidden sm:inline">
            Campus Residence Portal
          </span>
        )}
      </div>
    </header>
  );
}
