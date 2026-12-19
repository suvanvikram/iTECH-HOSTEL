import { useState } from 'react';
import { MessageSquareWarning, PackageCheck, Utensils } from 'lucide-react';
import {
  CartBookingItem,
  Complaint,
  ComplaintCategory,
  FoodToken,
  ReminderOption,
  SessionUser,
  StudentWallet,
  VendingMachine,
  WalletTransaction,
} from '../types';
import { StudentTokensTab } from './StudentTokensTab';
import { StockReadOnlyTab } from './StockReadOnlyTab';
import { StudentComplaintsTab } from './StudentComplaintsTab';

type StudentTab = 'tokens' | 'stock' | 'complaints';

interface StudentDashboardProps {
  user: SessionUser;
  wallet: StudentWallet;
  tokens: FoodToken[];
  transactions: WalletTransaction[];
  machines: VendingMachine[];
  complaints: Complaint[];
  unreadNotificationsCount: number;
  defaultReminderOption: ReminderOption;
  defaultCustomReminderTime: string;
  onOpenNotifications: () => void;
  onConfirmBooking: (
    items: CartBookingItem[],
    reminderOption: ReminderOption,
    customReminderTime: string
  ) => boolean;
  onAddDeposit: (amount: number) => boolean;
  onCancelToken: (tokenId: string) => void;
  onCancelAllTokens: () => void;
  onNotifyError: (message: string) => void;
  onSubmitComplaint: (data: {
    title: string;
    description: string;
    category: ComplaintCategory;
    photoDataUrl: string | null;
  }) => void;
  onViewPhoto: (src: string, title: string) => void;
}

const TABS: { id: StudentTab; label: string; icon: typeof Utensils }[] = [
  { id: 'tokens', label: 'Tokens', icon: Utensils },
  { id: 'stock', label: 'Stock', icon: PackageCheck },
  { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning },
];

export function StudentDashboard({
  user,
  wallet,
  tokens,
  transactions,
  machines,
  complaints,
  unreadNotificationsCount,
  defaultReminderOption,
  defaultCustomReminderTime,
  onOpenNotifications,
  onConfirmBooking,
  onAddDeposit,
  onCancelToken,
  onCancelAllTokens,
  onNotifyError,
  onSubmitComplaint,
  onViewPhoto,
}: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<StudentTab>('tokens');

  const studentTokens = tokens.filter((t) => t.studentId === user.id);
  const studentTransactions = transactions.filter((tx) => tx.studentId === user.id);
  const studentComplaints = complaints.filter((c) => c.studentId === user.id);
  const firstName = user.name.split(' ')[0];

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
              Welcome back, {firstName}
            </h1>
            <p className="text-sm text-white/75 mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>Student Portal</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span>{user.hostel}</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span>Room {user.room}</span>
            </p>
          </div>

          {/* Segmented portal tab navigation */}
          <nav
            aria-label="Student portal tabs"
            className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-white/12 backdrop-blur-md border border-white/18 self-start sm:self-auto overflow-x-auto max-w-full"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`btn-press inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isActive
                      ? 'bg-white text-[#1A2D62] shadow-[0_6px_18px_-6px_rgba(0,0,0,0.35)]'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-4 sm:-mt-5 pb-10 relative z-10">
        <div key={activeTab} className="animate-fade-up">
          {activeTab === 'tokens' && (
            <StudentTokensTab
              user={user}
              wallet={wallet}
              tokens={studentTokens}
              transactions={studentTransactions}
              unreadCount={unreadNotificationsCount}
              defaultReminderOption={defaultReminderOption}
              defaultCustomReminderTime={defaultCustomReminderTime}
              onOpenNotifications={onOpenNotifications}
              onConfirmBooking={onConfirmBooking}
              onAddDeposit={onAddDeposit}
              onCancelToken={onCancelToken}
              onCancelAllTokens={onCancelAllTokens}
              onNotifyError={onNotifyError}
            />
          )}

          {activeTab === 'stock' && <StockReadOnlyTab machines={machines} />}

          {activeTab === 'complaints' && (
            <StudentComplaintsTab
              complaints={studentComplaints}
              onSubmitComplaint={onSubmitComplaint}
              onViewPhoto={onViewPhoto}
            />
          )}
        </div>
      </div>
    </div>
  );
}
