import { AlertTriangle, Bell, CheckCircle2, X, XCircle } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed top-20 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        let surfaceClass = 'bg-[#1A2D62]/96 text-white border-white/15';
        let progressClass = 'bg-white/40';
        let Icon = Bell;

        if (toast.variant === 'success') {
          surfaceClass = 'bg-emerald-700/96 text-white border-emerald-500/40';
          progressClass = 'bg-emerald-200/70';
          Icon = CheckCircle2;
        } else if (toast.variant === 'warning') {
          surfaceClass = 'bg-[#D9384A]/96 text-white border-rose-400/40';
          progressClass = 'bg-rose-100/70';
          Icon = AlertTriangle;
        } else if (toast.variant === 'error') {
          surfaceClass = 'bg-[#C81E2E]/96 text-white border-rose-400/40';
          progressClass = 'bg-rose-100/70';
          Icon = XCircle;
        }

        return (
          <div
            key={toast.id}
            role="status"
            className={`animate-toast-in pointer-events-auto relative overflow-hidden backdrop-blur-md border rounded-2xl px-4 py-3.5 shadow-[0_18px_40px_-14px_rgba(11,20,46,0.45)] flex items-start gap-3 ${surfaceClass}`}
          >
            <Icon className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="text-sm font-medium leading-snug flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="btn-press p-1 rounded-lg hover:bg-white/20 shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <div
              className={`animate-toast-progress absolute bottom-0 inset-x-0 h-[2.5px] ${progressClass}`}
              aria-hidden="true"
            />
          </div>
        );
      })}
    </div>
  );
}
