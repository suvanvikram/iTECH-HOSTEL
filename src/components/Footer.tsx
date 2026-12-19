import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface FooterProps {
  onResetDemoData: () => void;
}

export function Footer({ onResetDemoData }: FooterProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <footer className="bg-white/75 backdrop-blur-sm border-t border-slate-200/80 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-[#647087]">
        <div className="flex items-center gap-2">
          <span className="font-display font-bold text-[#1A2D62]">iTech Hostel</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-xs text-[#647087]">Student &amp; Staff Portal</span>
        </div>

        <div className="flex items-center gap-3">
          {confirming ? (
            <div className="flex items-center gap-3 animate-fade-in">
              <span className="text-xs text-[#1B2438]">Restore sample records?</span>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirming(false);
                }}
                className="btn-press text-xs font-semibold text-[#D9384A] hover:text-[#B62839] underline underline-offset-2 whitespace-nowrap cursor-pointer"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="btn-press text-xs text-[#647087] hover:text-[#1B2438] whitespace-nowrap cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="btn-press inline-flex items-center gap-1.5 text-xs font-medium text-[#647087] hover:text-[#D9384A] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset demo data</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
