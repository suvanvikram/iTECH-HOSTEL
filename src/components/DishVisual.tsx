import { useState } from 'react';
import { MenuItem } from '../types';

interface DishVisualProps {
  item: MenuItem;
  className?: string;
}

function IllustratedDishFallback({ item }: { item: MenuItem }) {
  if (item.id === 'menu-boiled-egg') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-amber-50 via-orange-50/80 to-yellow-100/70 flex items-center justify-center relative overflow-hidden">
        <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-amber-200/35 blur-xl" aria-hidden="true" />
        <div className="absolute -left-4 -bottom-4 w-24 h-24 rounded-full bg-orange-200/30 blur-xl" aria-hidden="true" />
        <svg viewBox="0 0 180 120" className="w-full h-full max-w-[168px] max-h-[112px] p-1 relative z-10 drop-shadow-sm transition-transform duration-300 group-hover:scale-105" aria-hidden="true">
          <ellipse cx="90" cy="86" rx="64" ry="17" fill="#94a3b8" opacity="0.24" />
          <ellipse cx="90" cy="75" rx="61" ry="22" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
          <ellipse cx="90" cy="74" rx="51" ry="16" fill="#f8fafc" />
          <ellipse cx="69" cy="64" rx="19" ry="14.5" transform="rotate(-14 69 64)" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
          <circle cx="70" cy="65" r="8" fill="#f59e0b" />
          <circle cx="67.5" cy="62.5" r="2.2" fill="#fde68a" opacity="0.85" />
          <ellipse cx="111" cy="66" rx="19" ry="14.5" transform="rotate(14 111 66)" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
          <circle cx="110" cy="66" r="8" fill="#fbbf24" />
          <circle cx="107.5" cy="63.5" r="2.2" fill="#fef3c7" opacity="0.85" />
          <circle cx="90" cy="54" r="3" fill="#16a34a" opacity="0.85" />
          <circle cx="84" cy="78" r="2.2" fill="#15803d" opacity="0.75" />
          <circle cx="96" cy="77" r="1.8" fill="#dc2626" opacity="0.7" />
        </svg>
      </div>
    );
  }

  if (item.id === 'menu-baby-corn') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-rose-50 via-orange-50 to-amber-100/80 flex items-center justify-center relative overflow-hidden">
        <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-orange-300/25 blur-xl" aria-hidden="true" />
        <div className="absolute -left-5 -bottom-5 w-28 h-28 rounded-full bg-rose-200/30 blur-xl" aria-hidden="true" />
        <svg viewBox="0 0 180 120" className="w-full h-full max-w-[168px] max-h-[112px] p-1 relative z-10 drop-shadow-sm transition-transform duration-300 group-hover:scale-105" aria-hidden="true">
          <ellipse cx="90" cy="90" rx="58" ry="13" fill="#7c2d12" opacity="0.16" />
          <path d="M36 62 C36 94, 144 94, 144 62 Z" fill="#1a2d62" />
          <ellipse cx="90" cy="62" rx="54" ry="12" fill="#fff7ed" stroke="#fed7aa" strokeWidth="1.5" />
          <rect x="54" y="48" width="30" height="12.5" rx="6" transform="rotate(-24 69 54)" fill="#ea580c" />
          <rect x="78" y="43" width="31" height="12.5" rx="6" transform="rotate(16 93 49)" fill="#f97316" />
          <rect x="92" y="54" width="29" height="12" rx="6" transform="rotate(-12 106 60)" fill="#c2410c" />
          <rect x="63" y="56" width="27" height="11.5" rx="5.5" transform="rotate(12 76 61)" fill="#fb923c" />
          <circle cx="76" cy="43" r="3" fill="#16a34a" />
          <circle cx="104" cy="44" r="2.6" fill="#15803d" />
          <circle cx="88" cy="52" r="2.5" fill="#16a34a" />
          <circle cx="108" cy="53" r="1.8" fill="#fef3c7" opacity="0.85" />
          <circle cx="72" cy="58" r="1.6" fill="#fef3c7" opacity="0.8" />
        </svg>
      </div>
    );
  }

  if (item.id === 'menu-ice-cream') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-sky-50 via-indigo-50/70 to-pink-50/80 flex items-center justify-center relative overflow-hidden">
        <div className="absolute -right-6 -top-4 w-28 h-28 rounded-full bg-sky-200/40 blur-xl" aria-hidden="true" />
        <div className="absolute -left-6 -bottom-4 w-28 h-28 rounded-full bg-pink-200/35 blur-xl" aria-hidden="true" />
        <svg viewBox="0 0 180 120" className="w-full h-full max-w-[168px] max-h-[112px] p-1 relative z-10 drop-shadow-sm transition-transform duration-300 group-hover:scale-105" aria-hidden="true">
          <ellipse cx="90" cy="95" rx="42" ry="10" fill="#1e3a8a" opacity="0.16" />
          <path d="M62 60 L118 60 L108 93 L72 93 Z" fill="#1a2d62" />
          <path d="M68 64 L112 64 L109 73 L71 73 Z" fill="#26418b" />
          <rect x="58" y="55" width="64" height="7" rx="3.5" fill="#111f45" />
          <circle cx="78" cy="49" r="16.5" fill="#fef3c7" stroke="#fde68a" strokeWidth="1.5" />
          <circle cx="102" cy="49" r="16.5" fill="#6b3410" />
          <circle cx="90" cy="36" r="14.5" fill="#fffbeb" stroke="#e2e8f0" strokeWidth="1.5" />
          <path d="M80 30 Q90 25 100 30" stroke="#f9a8d4" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="90" cy="21" r="4.5" fill="#d9384a" />
          <circle cx="88.5" cy="19.5" r="1.4" fill="#fecdd3" />
        </svg>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-slate-100 via-sky-50 to-indigo-50/80 flex items-center justify-center relative overflow-hidden">
      <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-sky-200/35 blur-xl" aria-hidden="true" />
      <div className="absolute -left-5 -bottom-5 w-24 h-24 rounded-full bg-indigo-200/25 blur-xl" aria-hidden="true" />
      <svg viewBox="0 0 180 120" className="w-full h-full max-w-[168px] max-h-[112px] p-1 relative z-10 drop-shadow-sm transition-transform duration-300 group-hover:scale-105" aria-hidden="true">
        <ellipse cx="90" cy="96" rx="36" ry="9" fill="#334155" opacity="0.16" />
        <path d="M67 24 L113 24 L106 94 L74 94 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2.5" />
        <path d="M71 42 L109 42 L104 90 L76 90 Z" fill="#f8fafc" />
        <ellipse cx="90" cy="42" rx="19" ry="4.5" fill="#e2e8f0" />
        <ellipse cx="90" cy="24" rx="23" ry="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
        <path d="M74 28 L80 28 L82 88 L77 88 Z" fill="#dbeafe" opacity="0.7" />
        <path d="M100 32 L103 32 L100 84 L97 84 Z" fill="#e0f2fe" opacity="0.5" />
      </svg>
    </div>
  );
}

export function DishVisual({ item, className = '' }: DishVisualProps) {
  const [failed, setFailed] = useState(false);

  if (item.imageUrl && !failed) {
    return (
      <img
        src={item.imageUrl}
        alt={item.name}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${className}`}
      />
    );
  }

  return <IllustratedDishFallback item={item} />;
}
