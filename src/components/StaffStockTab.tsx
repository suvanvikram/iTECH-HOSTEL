import { CSSProperties, useState } from 'react';
import { Check, MapPin, Minus, Plus } from 'lucide-react';
import {
  MACHINE_STATUSES,
  MachineStatus,
  VendingMachine,
  formatDateTime,
} from '../types';

interface StaffStockTabProps {
  machines: VendingMachine[];
  onUpdateMachine: (
    machineId: string,
    status: MachineStatus,
    items: VendingMachine['items']
  ) => void;
}

function getStatusAccent(status: MachineStatus) {
  if (status === 'Working') {
    return {
      text: 'text-emerald-700',
      top: 'from-emerald-500/80 to-teal-400/60',
      bar: 'bg-gradient-to-r from-[#1A2D62] to-[#3B5BC2]',
    };
  }
  if (status === 'Out of stock') {
    return {
      text: 'text-amber-700',
      top: 'from-amber-400/80 to-orange-400/60',
      bar: 'bg-gradient-to-r from-amber-500 to-orange-400',
    };
  }
  return {
    text: 'text-[#D9384A]',
    top: 'from-[#E03A3E]/80 to-rose-400/60',
    bar: 'bg-gradient-to-r from-[#E03A3E] to-[#FF6B6B]',
  };
}

export function StaffStockTab({ machines, onUpdateMachine }: StaffStockTabProps) {
  const [savedId, setSavedId] = useState<string | null>(null);

  const showSavedFeedback = (machineId: string) => {
    setSavedId(machineId);
    window.setTimeout(() => {
      setSavedId((curr) => (curr === machineId ? null : curr));
    }, 1800);
  };

  const handleStatusChange = (machine: VendingMachine, status: MachineStatus) => {
    onUpdateMachine(machine.id, status, machine.items);
    showSavedFeedback(machine.id);
  };

  const handleItemCountChange = (
    machine: VendingMachine,
    itemId: string,
    nextRaw: number
  ) => {
    const clamped = Number.isNaN(nextRaw) ? 0 : Math.max(0, Math.min(99, Math.round(nextRaw)));
    const nextItems = machine.items.map((item) =>
      item.id === itemId ? { ...item, count: clamped } : item
    );
    onUpdateMachine(machine.id, machine.status, nextItems);
    showSavedFeedback(machine.id);
  };

  return (
    <div className="space-y-5">
      <div className="px-1">
        <h2 className="text-lg font-bold text-[#1A2D62]">Vending Machine Stock Updates</h2>
        <p className="text-sm text-[#647087] mt-0.5">
          Adjust item counts and machine status. Changes save immediately and reflect in Student Mode.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
        {machines.map((machine, idx) => {
          const totalUnits = machine.items.reduce((sum, item) => sum + item.count, 0);
          const totalCap = machine.items.reduce((sum, item) => sum + item.maxCapacity, 0);
          const overallPct =
            totalCap > 0 ? Math.min(100, Math.round((totalUnits / totalCap) * 100)) : 0;
          const accent = getStatusAccent(machine.status);

          return (
            <section
              key={machine.id}
              style={{ '--stagger': idx } as CSSProperties}
              className="stagger-item surface-card rounded-3xl overflow-hidden flex flex-col"
            >
              <div className={`h-1.5 bg-gradient-to-r ${accent.top}`} aria-hidden="true" />

              <div className="p-5 sm:p-6 flex flex-col flex-1">
                <div className="pb-4 border-b border-slate-100 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#1A2D62]">{machine.name}</h3>
                      <p className="text-xs text-[#647087] mt-1 inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{machine.location}</span>
                      </p>
                    </div>
                    {savedId === machine.id ? (
                      <span className="animate-pop inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        Saved
                      </span>
                    ) : (
                      <span
                        className={`text-xs font-semibold whitespace-nowrap shrink-0 ${accent.text}`}
                      >
                        {machine.status}
                      </span>
                    )}
                  </div>

                  {/* Quick segmented status switcher */}
                  <div className="grid grid-cols-3 gap-1 p-1 bg-[#F3F5FA] rounded-xl">
                    {MACHINE_STATUSES.map((status) => {
                      const active = machine.status === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() => handleStatusChange(machine, status)}
                          className={`btn-press px-1.5 py-1.5 text-[11px] font-semibold rounded-lg whitespace-nowrap cursor-pointer min-h-[32px] ${
                            active
                              ? 'bg-white text-[#1A2D62] shadow-xs'
                              : 'text-[#647087] hover:text-[#1A2D62]'
                          }`}
                        >
                          {status === 'Not working' ? 'Offline' : status === 'Out of stock' ? 'Empty' : 'Working'}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-[#647087] tabular-nums">
                      <span>{totalUnits} total units</span>
                      <span className="font-mono font-semibold text-[#1A2D62]">{overallPct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${accent.bar}`}
                        style={{ width: `${overallPct}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#647087] tabular-nums">
                      Updated {formatDateTime(machine.lastUpdated)}
                    </p>
                  </div>
                </div>

                <ul className="divide-y divide-slate-100 mt-2 flex-1">
                  {machine.items.map((item) => (
                    <li
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1B2438] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#647087] tabular-nums">
                          Max {item.maxCapacity} · ₹{item.price}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            handleItemCountChange(machine, item.id, item.count - 1)
                          }
                          aria-label={`Decrease ${item.name} count`}
                          disabled={item.count <= 0}
                          className="btn-press w-8 h-8 rounded-lg border border-slate-200 bg-[#F8FAFC] text-[#1B2438] hover:bg-white hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>

                        <input
                          type="number"
                          min={0}
                          max={99}
                          value={item.count}
                          aria-label={`${item.name} stock count`}
                          onChange={(e) =>
                            handleItemCountChange(
                              machine,
                              item.id,
                              parseInt(e.target.value, 10)
                            )
                          }
                          className="w-12 h-8 text-center font-mono text-sm font-bold tabular-nums bg-white border border-slate-200 rounded-lg text-[#1A2D62] focus:outline-none focus:ring-2 focus:ring-[#1A2D62]/25 focus:border-[#1A2D62]"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            handleItemCountChange(machine, item.id, item.count + 1)
                          }
                          aria-label={`Increase ${item.name} count`}
                          className="btn-press w-8 h-8 rounded-lg border border-slate-200 bg-[#F8FAFC] text-[#1B2438] hover:bg-white hover:border-slate-300 flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
