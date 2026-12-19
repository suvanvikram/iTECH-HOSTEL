import { useEffect } from 'react';
import { X } from 'lucide-react';

interface PhotoModalProps {
  src: string | null;
  title: string;
  onClose: () => void;
}

export function PhotoModal({ src, title, onClose }: PhotoModalProps) {
  useEffect(() => {
    if (!src) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 bg-[#0B142E]/78 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Photo attachment for ${title}`}
      onClick={onClose}
    >
      <div
        className="animate-scale-in bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-[0_32px_80px_-20px_rgba(0,0,0,0.65)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-bold text-[#1A2D62] truncate">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo preview"
            className="btn-press p-1.5 rounded-xl text-[#647087] hover:bg-slate-100 hover:text-[#1A2D62] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A2D62] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 bg-[#F3F5FA] flex items-center justify-center">
          <img
            src={src}
            alt={`Attachment for complaint: ${title}`}
            className="max-h-[72vh] w-auto rounded-2xl object-contain shadow-sm"
          />
        </div>
      </div>
    </div>
  );
}
