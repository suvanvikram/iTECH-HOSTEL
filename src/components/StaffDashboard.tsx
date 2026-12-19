import { useState } from 'react';
import {
  ClipboardList,
  MessageSquareWarning,
  PackageCheck,
} from 'lucide-react';
import {
  Complaint,
  ComplaintStatus,
  FoodToken,
  MachineStatus,
  SessionUser,
  VendingMachine,
} from '../types';
import { StaffTokensTab } from './StaffTokensTab';
import { StaffStockTab } from './StaffStockTab';
import { StaffComplaintsTab } from './StaffComplaintsTab';

type StaffTab = 'tokens' | 'stock' | 'complaints';

interface StaffDashboardProps {
  user: SessionUser;
  tokens: FoodToken[];
  machines: VendingMachine[];
  complaints: Complaint[];
  onMarkTokenCollected: (tokenId: string) => void;
  onRestoreTokenActive: (tokenId: string) => void;
  onUpdateMachine: (
    machineId: string,
    status: MachineStatus,
    items: VendingMachine['items']
  ) => void;
  onUpdateComplaint: (
    complaintId: string,
    status: ComplaintStatus,
    remark: string
  ) => void;
  onViewPhoto: (src: string, title: string) => void;
}

const TABS: {
  id: StaffTab;
  label: string;
  shortLabel: string;
  icon: typeof ClipboardList;
}[] = [
  { id: 'tokens', label: 'Token List', shortLabel: 'Tokens', icon: ClipboardList },
  { id: 'stock', label: 'Stock Updates', shortLabel: 'Stock', icon: PackageCheck },
  {
    id: 'complaints',
    label: 'Complaints',
    shortLabel: 'Complaints',
    icon: MessageSquareWarning,
  },
];

export function StaffDashboard({
  user,
  tokens,
  machines,
  complaints,
  onMarkTokenCollected,
  onRestoreTokenActive,
  onUpdateMachine,
  onUpdateComplaint,
  onViewPhoto,
}: StaffDashboardProps) {
  const [activeTab, setActiveTab] = useState<StaffTab>('tokens');

  const activeTokens = tokens.filter((t) => t.status === 'Active').length;
  const openComplaints = complaints.filter(
    (c) => c.status !== 'Resolved' && c.status !== 'Rejected'
  ).length;
  const workingMachines = machines.filter((m) => m.status === 'Working').length;

  return (
    <div>
      {/* Atmospheric indigo hero band */}
      <section className="hero-mesh relative overflow-hidden text-white">
        <div className="absolute inset-0 hero-grid-pattern opacity-50 pointer-events-none" aria-hidden="true" />
        <div
          className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#D9384A]/25 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-7 pb-8 sm:pt-9 sm:pb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="animate-fade-up">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white headline-balance">
              Operations Dashboard
            </h1>
            <p className="text-sm text-white/75 mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>{user.name}</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span>{user.roomOrDept}</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span className="font-mono text-xs tabular-nums">{user.id}</span>
            </p>
          </div>

          <nav
            aria-label="Staff portal tabs"
            className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-white/12 backdrop-blur-md border border-white/18 self-start sm:self-auto max-w-full"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`btn-press inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-sm font-semibold rounded-xl whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isActive
                      ? 'bg-white text-[#1A2D62] shadow-[0_6px_18px_-6px_rgba(0,0,0,0.35)]'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-4 sm:-mt-5 pb-10 relative z-10">
        {/* Interactive overview KPI strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('tokens')}
            className={`surface-card card-interactive text-left rounded-2xl px-5 py-4 flex items-center justify-between gap-4 cursor-pointer ${
              activeTab === 'tokens' ? 'ring-2 ring-[#1A2D62]/25' : ''
            }`}
          >
            <div>
              <span className="text-xs font-medium text-[#647087] block">Active tokens</span>
              <span className="text-xs text-[#647087]/80 mt-0.5 block">Pending collection</span>
            </div>
            <span className="font-mono font-bold text-2xl text-[#1A2D62] tabular-nums">
              {activeTokens}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('stock')}
            className={`surface-card card-interactive text-left rounded-2xl px-5 py-4 flex items-center justify-between gap-4 cursor-pointer ${
              activeTab === 'stock' ? 'ring-2 ring-[#1A2D62]/25' : ''
            }`}
          >
            <div>
              <span className="text-xs font-medium text-[#647087] block">Machines working</span>
              <span className="text-xs text-[#647087]/80 mt-0.5 block">Vending availability</span>
            </div>
            <span className="font-mono font-bold text-2xl text-[#1A2D62] tabular-nums">
              {workingMachines}
              <span className="text-sm font-medium text-[#647087]"> / {machines.length}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('complaints')}
            className={`surface-card card-interactive text-left rounded-2xl px-5 py-4 flex items-center justify-between gap-4 cursor-pointer ${
              activeTab === 'complaints' ? 'ring-2 ring-[#D9384A]/25' : ''
            }`}
          >
            <div>
              <span className="text-xs font-medium text-[#647087] block">Open complaints</span>
              <span className="text-xs text-[#647087]/80 mt-0.5 block">Awaiting resolution</span>
            </div>
            <span className="font-mono font-bold text-2xl text-[#D9384A] tabular-nums">
              {openComplaints}
            </span>
          </button>
        </div>

        <div key={activeTab} className="animate-fade-up">
          {activeTab === 'tokens' && (
            <StaffTokensTab
              tokens={tokens}
              onMarkTokenCollected={onMarkTokenCollected}
              onRestoreTokenActive={onRestoreTokenActive}
            />
          )}

          {activeTab === 'stock' && (
            <StaffStockTab machines={machines} onUpdateMachine={onUpdateMachine} />
          )}

          {activeTab === 'complaints' && (
            <StaffComplaintsTab
              complaints={complaints}
              onUpdateComplaint={onUpdateComplaint}
              onViewPhoto={onViewPhoto}
            />
          )}
        </div>
      </div>
    </div>
  );
}
