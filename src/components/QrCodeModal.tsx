import { useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X } from 'lucide-react';
import {
  FoodToken,
  SessionUser,
  TokenStatus,
  formatCurrency,
  formatDisplayDate,
} from '../types';

interface QrCodeModalProps {
  token: FoodToken | null;
  user: SessionUser;
  onClose: () => void;
}

function getStatusTextClass(status: TokenStatus): string {
  if (status === 'Active') return 'text-emerald-700';
  if (status === 'Used') return 'text-slate-500';
  return 'text-[#D9384A]';
}

export function QrCodeModal({ token, user, onClose }: QrCodeModalProps) {
  useEffect(() => {
    if (!token) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [token, onClose]);

  if (!token) return null;

  const qrPayload = JSON.stringify({
    code: token.tokenCode,
    studentId: token.studentId,
    item: token.itemName,
    date: token.date,
    meal: token.meal,
    qty: token.quantity,
    status: token.status,
  });

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 bg-[#0B142E]/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`QR Code for token ${token.tokenCode}`}
      onClick={onClose}
    >
      <div
        className="animate-scale-in bg-white rounded-3xl max-w-md w-full shadow-[0_32px_80px_-20px_rgba(8,15,38,0.65)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hero-mesh flex items-center justify-between gap-4 px-6 py-5 text-white">
          <div>
            <h3 className="text-base font-bold text-white">Meal Token Pass</h3>
            <p className="text-xs text-white/80 font-mono tabular-nums mt-0.5">
              {token.tokenCode}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR modal"
            className="btn-press p-2 rounded-xl text-white/85 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col items-center">
          {/* Viewfinder corner frame around QR code */}
          <div className="relative p-5 bg-[#F8FAFC] rounded-2xl border border-slate-100">
            <span className="absolute top-2.5 left-2.5 w-4 h-4 border-t-2 border-l-2 border-[#D9384A] rounded-tl-md" aria-hidden="true" />
            <span className="absolute top-2.5 right-2.5 w-4 h-4 border-t-2 border-r-2 border-[#D9384A] rounded-tr-md" aria-hidden="true" />
            <span className="absolute bottom-2.5 left-2.5 w-4 h-4 border-b-2 border-l-2 border-[#D9384A] rounded-bl-md" aria-hidden="true" />
            <span className="absolute bottom-2.5 right-2.5 w-4 h-4 border-b-2 border-r-2 border-[#D9384A] rounded-br-md" aria-hidden="true" />
            <div className="bg-white p-2.5 rounded-xl shadow-xs">
              <QRCodeSVG
                value={qrPayload}
                size={196}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#1A2D62"
              />
            </div>
          </div>

          <div className="w-full mt-6 space-y-4">
            <div className="ticket-divider ticket-divider-modal pt-4 flex items-center justify-between gap-3">
              <h4 className="text-lg font-bold text-[#1A2D62]">{token.itemName}</h4>
              <span
                className={`text-xs font-semibold whitespace-nowrap ${getStatusTextClass(
                  token.status
                )}`}
              >
                {token.status}
              </span>
            </div>

            <dl className="divide-y divide-slate-100 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#647087]">Student</dt>
                <dd className="font-semibold text-[#1B2438] text-right">
                  {user.name}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#647087]">College ID</dt>
                <dd className="font-mono text-xs tabular-nums text-[#1B2438]">
                  {token.studentId}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#647087]">Hostel / Room</dt>
                <dd className="text-[#1B2438]">
                  {user.hostel} · {user.room}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#647087]">Date &amp; Meal</dt>
                <dd className="text-[#1B2438] tabular-nums">
                  {formatDisplayDate(token.date)} · {token.meal}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#647087]">Quantity</dt>
                <dd className="font-mono font-semibold tabular-nums text-[#1B2438]">
                  {token.quantity}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#647087]">Total Amount</dt>
                <dd className="font-mono font-bold tabular-nums text-[#D9384A]">
                  {formatCurrency(token.totalPrice)}
                </dd>
              </div>
            </dl>

            <p className="text-xs text-[#647087] text-center pt-1">
              Show this pass at the Main Hostel dining counter to collect your meal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
