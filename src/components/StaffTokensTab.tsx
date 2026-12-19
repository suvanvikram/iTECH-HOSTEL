import { useState } from 'react';
import { CheckCircle2, RotateCcw, Search, X } from 'lucide-react';
import {
  FoodToken,
  TokenStatus,
  formatCurrency,
  formatDisplayDate,
} from '../types';

interface StaffTokensTabProps {
  tokens: FoodToken[];
  onMarkTokenCollected: (tokenId: string) => void;
  onRestoreTokenActive: (tokenId: string) => void;
}

type TokenFilter = 'All' | TokenStatus;

function getStatusTextClass(status: TokenStatus): string {
  if (status === 'Active') return 'text-emerald-700';
  if (status === 'Used') return 'text-slate-500';
  return 'text-[#D9384A]';
}

export function StaffTokensTab({
  tokens,
  onMarkTokenCollected,
  onRestoreTokenActive,
}: StaffTokensTabProps) {
  const [filter, setFilter] = useState<TokenFilter>('All');
  const [query, setQuery] = useState('');

  const counts = {
    All: tokens.length,
    Active: tokens.filter((t) => t.status === 'Active').length,
    Used: tokens.filter((t) => t.status === 'Used').length,
    Cancelled: tokens.filter((t) => t.status === 'Cancelled').length,
  };

  const filtered = tokens
    .filter((token) => {
      if (filter !== 'All' && token.status !== filter) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        token.studentId.toLowerCase().includes(q) ||
        token.studentName.toLowerCase().includes(q) ||
        token.tokenCode.toLowerCase().includes(q) ||
        token.itemName.toLowerCase().includes(q) ||
        token.meal.toLowerCase().includes(q) ||
        formatDisplayDate(token.date).includes(q)
      );
    })
    .sort((a, b) => {
      const rank = { Active: 0, Used: 1, Cancelled: 2 };
      const diff = rank[a.status] - rank[b.status];
      if (diff !== 0) return diff;
      return b.createdAt.localeCompare(a.createdAt);
    });

  return (
    <section className="surface-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-[#1A2D62]">Booked Special-Food Tokens</h2>
          <p className="text-sm text-[#647087] mt-0.5 tabular-nums">
            Showing {filtered.length} of {tokens.length} records
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#647087] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, item, token..."
              className="pl-9 pr-9 py-2 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl text-[#1B2438] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A2D62]/25 focus:border-[#1A2D62] transition-all w-full sm:w-60 min-h-[40px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="btn-press absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#647087] hover:text-[#1A2D62] rounded-md cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#F3F5FA] rounded-xl flex-wrap">
            {(['All', 'Active', 'Used', 'Cancelled'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setFilter(opt)}
                className={`btn-press px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  filter === opt
                    ? 'bg-white text-[#1A2D62] shadow-xs'
                    : 'text-[#647087] hover:text-[#1A2D62]'
                }`}
              >
                {opt} ({counts[opt]})
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-14 text-center">
          <p className="text-sm font-semibold text-[#1A2D62]">No matching tokens found</p>
          <p className="text-sm text-[#647087] mt-1">
            Try switching the filter or clearing your search query.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-5 sm:mx-0">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold text-[#647087]">
                <th className="py-3.5 pl-5 sm:pl-2 pr-4">Token</th>
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Item</th>
                <th className="py-3.5 px-4">Date &amp; Meal</th>
                <th className="py-3.5 px-4">Qty</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 pl-4 pr-5 sm:pr-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((token) => (
                <tr
                  key={token.id}
                  className="hover:bg-[#F6F8FC] transition-colors"
                >
                  <td className="py-3.5 pl-5 sm:pl-2 pr-4 font-mono text-xs font-bold tabular-nums text-[#1A2D62] whitespace-nowrap">
                    {token.tokenCode}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="font-semibold text-[#1B2438]">{token.studentName}</div>
                    <div className="font-mono text-xs tabular-nums text-[#647087]">
                      {token.studentId}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-[#1A2D62]">
                    {token.itemName}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-[#647087] tabular-nums">
                    {formatDisplayDate(token.date)} · {token.meal}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs font-semibold tabular-nums text-[#1B2438]">
                    {token.quantity}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs font-bold tabular-nums text-[#1B2438] whitespace-nowrap">
                    {formatCurrency(token.totalPrice)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className={`text-xs font-semibold ${getStatusTextClass(token.status)}`}>
                      {token.status}
                    </span>
                  </td>
                  <td className="py-3.5 pl-4 pr-5 sm:pr-2 text-right whitespace-nowrap">
                    {token.status === 'Active' && (
                      <button
                        type="button"
                        onClick={() => onMarkTokenCollected(token.id)}
                        className="btn-press inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-[#D9384A] to-[#B62839] hover:from-[#EF4D5F] hover:to-[#C82E40] rounded-xl min-h-[36px] cursor-pointer shadow-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Collected</span>
                      </button>
                    )}
                    {token.status === 'Used' && (
                      <button
                        type="button"
                        onClick={() => onRestoreTokenActive(token.id)}
                        className="btn-press inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#1B2438] bg-white border border-slate-200 rounded-xl hover:bg-slate-50 min-h-[36px] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Undo</span>
                      </button>
                    )}
                    {token.status === 'Cancelled' && (
                      <span className="text-xs text-[#647087]">Refunded</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
