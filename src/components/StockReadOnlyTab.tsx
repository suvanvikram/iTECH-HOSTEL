import type { CSSProperties } from 'react';
import { AlertTriangle, CheckCircle2, MapPin, Package, Wrench } from 'lucide-react';
import { MachineStatus, VendingMachine, formatDateTime } from '../types';

interface StockReadOnlyTabProps {
  machines: VendingMachine[];
}

function getStatusMeta(status: MachineStatus) {
  if (status === 'Working') {
    return {
      textClass: 'text-emerald-700',
      barClass: 'bg-gradient-to-r from-[#1A2D62] to-[#3B5BC2]',
      iconBg: 'bg-emerald-50 text-emerald-700',
      accentTop: 'from-emerald-500/80 to-teal-400/60',
      Icon: CheckCircle2,
    };
  }
  if (status === 'Out of stock') {
    return {
      textClass: 'text-amber-700',
      barClass: 'bg-gradient-to-r from-amber-500 to-orange-400',
      iconBg: 'bg-amber-50 text-amber-700',
      accentTop: 'from-amber-400/80 to-orange-400/60',
      Icon: AlertTriangle,
    };
  }
  return {
    textClass: 'text-[#D9384A]',
    barClass: 'bg-gradient-to-r from-[#E03A3E] to-[#FF6B6B]',
    iconBg: 'bg-red-50 text-[#D9384A]',
    accentTop: 'from-[#E03A3E]/80 to-rose-400/60',
    Icon: Wrench,
  };
}

export function StockReadOnlyTab({ machines }: StockReadOnlyTabProps) {
  const workingCount = machines.filter((m) => m.status === 'Working').length;
  const totalUnitsAll = machines.reduce(
    (sum, m) => sum + m.items.reduce((s, item) => s + item.count, 0),
    0
  );
  const totalCapAll = machines.reduce(
    (sum, m) => sum + m.items.reduce((s, item) => s + item.maxCapacity, 0),
    0
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Compact campus stock summary card */}
      <section className="surface-card rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#1A2D62]">
            Vending Machine Stock
          </h2>
          <p className="text-sm text-[#647087] mt-0.5">
            Live availability across all {machines.length} hostel vending machines. Updated by hostel staff.
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0 border-t sm:border-t-0 pt-4 sm:pt-0 border-slate-100">
          <div>
            <p className="text-xs text-[#647087]">Working</p>
            <p className="font-mono text-xl font-bold tabular-nums text-[#1A2D62]">
              {workingCount} / {machines.length}
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
          <div>
            <p className="text-xs text-[#647087]">Total units</p>
            <p className="font-mono text-xl font-bold tabular-nums text-[#D9384A]">
              {totalUnitsAll}
              <span className="text-xs font-medium text-[#647087]"> / {totalCapAll}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Machine Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch">
        {machines.map((machine, idx) => {
          const totalUnits = machine.items.reduce((sum, item) => sum + item.count, 0);
          const totalCap = machine.items.reduce((sum, item) => sum + item.maxCapacity, 0);
          const overallPct = totalCap > 0 ? Math.min(100, Math.round((totalUnits / totalCap) * 100)) : 0;
          const meta = getStatusMeta(machine.status);
          const StatusIcon = meta.Icon;

          return (
            <article
              key={machine.id}
              style={{ '--stagger': idx } as CSSProperties}
              className="stagger-item surface-card card-interactive rounded-3xl overflow-hidden flex flex-col"
            >
              {/* Subtle top state bar */}
              <div className={`h-1.5 bg-gradient-to-r ${meta.accentTop}`} aria-hidden="true" />

              <div className="p-5 sm:p-6 flex flex-col flex-1">
                <div className="pb-4 border-b border-slate-100">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#1A2D62]">{machine.name}</h3>
                      <p className="text-xs text-[#647087] mt-1 inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-[#647087]" />
                        <span className="truncate">{machine.location}</span>
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${meta.textClass}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{machine.status}</span>
                    </span>
                  </div>

                  {/* Overall fill gauge */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-[#647087] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Package className="w-3.5 h-3.5" />
                        <span>{totalUnits} units available</span>
                      </span>
                      <span className="font-mono font-semibold text-[#1A2D62]">{overallPct}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${meta.barClass}`}
                        style={{ width: `${overallPct}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#647087] tabular-nums pt-0.5">
                      Updated {formatDateTime(machine.lastUpdated)}
                    </p>
                  </div>
                </div>

                <ul className="divide-y divide-slate-100 mt-2 flex-1">
                  {machine.items.map((item) => {
                    const pct =
                      item.maxCapacity > 0
                        ? Math.min(100, Math.round((item.count / item.maxCapacity) * 100))
                        : 0;
                    return (
                      <li key={item.id} className="py-3">
                        <div className="flex items-baseline justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#1B2438] truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-[#647087] tabular-nums">
                              {item.category} · ₹{item.price}
                            </p>
                          </div>
                          <span
                            className={`font-mono text-sm font-bold tabular-nums whitespace-nowrap shrink-0 ${
                              item.count === 0 ? 'text-[#D9384A]' : 'text-[#1A2D62]'
                            }`}
                          >
                            {item.count}
                            <span className="text-[11px] font-normal text-[#647087]">
                              /{item.maxCapacity}
                            </span>
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                              item.count === 0 ? 'bg-[#D9384A]/65' : meta.barClass
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
