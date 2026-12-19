import { CSSProperties, FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import { TOKEN_MENU_ITEMS } from '../data/seed';
import {
  CartBookingItem,
  FoodToken,
  LOW_BALANCE_THRESHOLD,
  MealType,
  MenuFilter,
  MenuItem,
  ReminderOption,
  SessionUser,
  StudentWallet,
  TokenStatus,
  WalletTransaction,
  formatCountdownMs,
  formatCurrency,
  formatDateTime,
  formatDisplayDate,
  getMealStartTime,
  getNextBreakfastDeadline,
  getTomorrowDateString,
  isMealDeadlinePassed,
} from '../types';
import { DishVisual } from './DishVisual';
import { QrCodeModal } from './QrCodeModal';
import { ConfirmDialog } from './ConfirmDialog';

type TokenSubTab = 'book' | 'my' | 'history';

const MENU_FILTERS: MenuFilter[] = [
  'All',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
];

interface StudentTokensTabProps {
  user: SessionUser;
  wallet: StudentWallet;
  tokens: FoodToken[];
  transactions: WalletTransaction[];
  unreadCount: number;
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
}

function getStatusTextClass(status: TokenStatus): string {
  if (status === 'Active') {
    return 'text-emerald-700';
  }
  if (status === 'Used') {
    return 'text-slate-500';
  }
  return 'text-[#D9384A]';
}

interface ItemSelection {
  date: string;
  meal: 'Breakfast' | 'Lunch' | 'Dinner';
  quantity: number;
}

export function StudentTokensTab({
  user,
  wallet,
  tokens,
  transactions,
  unreadCount,
  defaultReminderOption,
  defaultCustomReminderTime,
  onOpenNotifications,
  onConfirmBooking,
  onAddDeposit,
  onCancelToken,
  onCancelAllTokens,
  onNotifyError,
}: StudentTokensTabProps) {
  const [subTab, setSubTab] = useState<TokenSubTab>('book');
  const [filter, setFilter] = useState<MenuFilter>('All');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selections, setSelections] = useState<Record<string, ItemSelection>>(() => {
    const tomorrow = getTomorrowDateString();
    const initial: Record<string, ItemSelection> = {};
    TOKEN_MENU_ITEMS.forEach((item) => {
      initial[item.id] = {
        date: tomorrow,
        meal: item.defaultMeal,
        quantity: 1,
      };
    });
    return initial;
  });
  const [cart, setCart] = useState<CartBookingItem[]>([]);
  const [reminderOption, setReminderOption] =
    useState<ReminderOption>(defaultReminderOption);
  const [customTime, setCustomTime] = useState<string>(defaultCustomReminderTime);
  const [cardError, setCardError] = useState<{ itemId: string; text: string } | null>(
    null
  );
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [qrToken, setQrToken] = useState<FoodToken | null>(null);
  const [cancelAllOpen, setCancelAllOpen] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [depositInput, setDepositInput] = useState('500');
  const [depositError, setDepositError] = useState<string | null>(null);
  const [barVisible, setBarVisible] = useState(true);
  const [mobileCartExpanded, setMobileCartExpanded] = useState(false);
  const lastScrollYRef = useRef(0);
  const scrollIdleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setReminderOption(defaultReminderOption);
  }, [defaultReminderOption]);

  useEffect(() => {
    setCustomTime(defaultCustomReminderTime);
  }, [defaultCustomReminderTime]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (cart.length === 0) {
      setMobileCartExpanded(false);
      setBarVisible(true);
    } else {
      setBarVisible(true);
    }
  }, [cart.length]);

  useEffect(() => {
    if (subTab !== 'book' || cart.length === 0) return;

    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;
      const nearTop = currentY < 60;
      const nearBottom =
        window.innerHeight + currentY >=
        document.documentElement.scrollHeight - 40;

      if (nearTop || nearBottom || mobileCartExpanded) {
        setBarVisible(true);
      } else if (delta > 8) {
        setBarVisible(false);
      } else if (delta < -6) {
        setBarVisible(true);
      }

      lastScrollYRef.current = currentY;

      if (scrollIdleTimerRef.current !== null) {
        window.clearTimeout(scrollIdleTimerRef.current);
      }
      scrollIdleTimerRef.current = window.setTimeout(() => {
        setBarVisible(true);
      }, 320);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollIdleTimerRef.current !== null) {
        window.clearTimeout(scrollIdleTimerRef.current);
      }
    };
  }, [subTab, cart.length, mobileCartExpanded]);

  const nowDate = new Date(nowMs);
  const breakfastDeadline = getNextBreakfastDeadline(nowDate);
  const msToBreakfastDeadline = Math.max(0, breakfastDeadline.getTime() - nowMs);
  const isDeadlineUrgent = msToBreakfastDeadline > 0 && msToBreakfastDeadline < 3600000;

  const filteredMenu = TOKEN_MENU_ITEMS.filter((item) => {
    if (filter === 'All') return true;
    return item.categories.includes(filter);
  });

  const cartTotal = cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0);
  const cartQty = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const balanceAfterCart = Math.max(0, wallet.balance - cartTotal);
  const projectedTokenBalance = wallet.tokenBalance + cartTotal;
  const availableAfterCart = wallet.availableToSpend - cartTotal;

  const activeTokens = tokens
    .filter((t) => t.status === 'Active')
    .sort((a, b) => a.date.localeCompare(b.date));
  const activeRefundTotal = activeTokens.reduce((sum, t) => sum + t.totalPrice, 0);

  const historyTokens = tokens
    .filter((t) => t.status === 'Used' || t.status === 'Cancelled')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const sortedTransactions = [...transactions].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  const getSelection = (item: MenuItem): ItemSelection =>
    selections[item.id] ?? {
      date: getTomorrowDateString(),
      meal: item.defaultMeal,
      quantity: 1,
    };

  const updateSelection = (item: MenuItem, patch: Partial<ItemSelection>) => {
    setCardError((curr) => (curr?.itemId === item.id ? null : curr));
    setSelections((prev) => ({
      ...prev,
      [item.id]: { ...getSelection(item), ...patch },
    }));
  };

  const handleBuyItem = (item: MenuItem) => {
    const sel = getSelection(item);
    setCardError(null);

    if (isMealDeadlinePassed(sel.date, sel.meal, nowDate)) {
      const msg = 'Deadline passed for the selected date and meal.';
      setCardError({ itemId: item.id, text: msg });
      onNotifyError(msg);
      return;
    }

    const cartKey = `${item.id}_${sel.date}_${sel.meal}`;
    const existing = cart.find((c) => c.cartKey === cartKey);
    const nextQty = Math.min(2, sel.quantity);

    const existingContribution = existing ? existing.unitPrice * existing.quantity : 0;
    const projectedTotal = cartTotal - existingContribution + item.price * nextQty;

    if (projectedTotal > wallet.availableToSpend) {
      const msg = `Insufficient balance. Available: ${formatCurrency(
        wallet.availableToSpend
      )}. ${
        wallet.balance === 0
          ? 'Please add a deposit to continue booking.'
          : ''
      }`.trim();
      setCardError({ itemId: item.id, text: msg });
      onNotifyError(msg);
      return;
    }

    setCart((prev) => {
      if (existing) {
        return prev.map((c) =>
          c.cartKey === cartKey ? { ...c, quantity: nextQty } : c
        );
      }
      return [
        ...prev,
        {
          cartKey,
          itemId: item.id,
          itemName: item.name,
          unitPrice: item.price,
          date: sel.date,
          meal: sel.meal as MealType,
          quantity: nextQty,
        },
      ];
    });

    setJustAddedId(item.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === item.id ? null : curr));
    }, 650);
  };

  const handleRemoveCartItem = (cartKey: string) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  };

  const handleConfirm = () => {
    if (cart.length === 0) return;
    if (cartTotal > wallet.availableToSpend) {
      onNotifyError(
        `Insufficient balance (${formatCurrency(wallet.availableToSpend)} available).`
      );
      return;
    }
    const passedItem = cart.find((c) =>
      isMealDeadlinePassed(c.date, c.meal, nowDate)
    );
    if (passedItem) {
      onNotifyError(`Deadline passed for ${passedItem.itemName} (${passedItem.meal}).`);
      return;
    }

    const ok = onConfirmBooking(cart, reminderOption, customTime);
    if (ok) {
      setCart([]);
      setSubTab('my');
    }
  };

  const handleDepositSubmit = (e: FormEvent) => {
    e.preventDefault();
    setDepositError(null);
    const amount = Number(depositInput);
    if (Number.isNaN(amount) || amount <= 0) {
      setDepositError('Enter a valid amount greater than ₹0.');
      return;
    }
    if (wallet.balance > 0) {
      setDepositError(
        'Deposits are only added after the ₹55,000 Establishment amount is depleted.'
      );
      return;
    }
    const ok = onAddDeposit(Math.round(amount));
    if (ok) {
      setDepositOpen(false);
      setDepositInput('500');
    }
  };

  const isLowBalance = wallet.availableToSpend < LOW_BALANCE_THRESHOLD;
  const estRemainingPct = Math.max(
    0,
    Math.min(100, Math.round((wallet.balance / wallet.establishment) * 100))
  );

  return (
    <div
      className={`space-y-5 sm:space-y-6 ${
        subTab === 'book' && cart.length > 0 ? 'pb-28 md:pb-32' : 'pb-6'
      }`}
    >
      {/* Wallet Overview Card (single elevation with hairline inner dividers) */}
      <section className="surface-card rounded-3xl p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#1A2D62]">
              {user.name}
            </h2>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm text-[#647087] mt-1">
              <span className="font-mono text-xs tabular-nums text-[#1B2438] font-medium">
                {user.id}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>{user.hostel}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="font-medium text-[#1B2438]">Room {user.room}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Open notifications (${unreadCount} unread)`}
            className="btn-press group relative inline-flex items-center justify-center w-11 h-11 rounded-2xl border border-slate-200 bg-[#F6F8FC] text-[#1A2D62] hover:bg-[#1A2D62] hover:border-[#1A2D62] hover:text-white shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A2D62]"
          >
            <Bell className={`w-5 h-5 ${unreadCount > 0 ? 'animate-bell-swing' : ''}`} />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 rounded-full bg-[#D9384A] text-white text-[11px] font-bold flex items-center justify-center tabular-nums shadow-sm ring-2 ring-white">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* 4-column balance strip separated by clean hairlines */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-5 lg:gap-y-0 gap-x-4 lg:gap-x-0 pt-5 lg:divide-x divide-slate-100">
          <div className="lg:pr-6">
            <p className="text-xs font-medium text-[#647087]">Establishment</p>
            <p className="text-lg sm:text-2xl font-bold font-mono tabular-nums text-[#1A2D62] mt-1 tracking-tight">
              {formatCurrency(wallet.establishment)}
            </p>
            <p className="text-xs text-[#647087] mt-1">Allotted amount</p>
          </div>

          <div className="lg:px-6">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#647087]">Deposit</p>
              {wallet.balance === 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setDepositError(null);
                    setDepositOpen(true);
                  }}
                  className="btn-press text-xs font-semibold text-[#D9384A] hover:underline underline-offset-2 cursor-pointer"
                >
                  Add
                </button>
              )}
            </div>
            <p className="text-lg sm:text-2xl font-bold font-mono tabular-nums text-[#1A2D62] mt-1 tracking-tight">
              {formatCurrency(wallet.deposit)}
            </p>
            <p className="text-xs text-[#647087] mt-1 tabular-nums">
              {wallet.balance === 0
                ? `${formatCurrency(wallet.depositBalance)} available`
                : 'After establishment depletes'}
            </p>
          </div>

          <div className="lg:px-6">
            <p
              className={`text-xs font-medium ${
                isLowBalance ? 'text-[#D9384A]' : 'text-[#647087]'
              }`}
            >
              Balance
            </p>
            <p
              className={`text-lg sm:text-2xl font-bold font-mono tabular-nums mt-1 tracking-tight ${
                isLowBalance ? 'text-[#D9384A]' : 'text-[#1A2D62]'
              }`}
            >
              {formatCurrency(wallet.balance)}
            </p>
            <p
              className={`text-xs mt-1 ${
                isLowBalance ? 'text-[#D9384A]' : 'text-[#647087]'
              }`}
            >
              {wallet.balance === 0
                ? 'Establishment depleted'
                : 'Remaining from establishment'}
            </p>
          </div>

          <div className="lg:pl-6">
            <p className="text-xs font-medium text-[#1A2D62]">Token Balance</p>
            <p className="text-lg sm:text-2xl font-bold font-mono tabular-nums text-[#D9384A] mt-1 tracking-tight">
              {formatCurrency(wallet.tokenBalance)}
            </p>
            <p className="text-xs text-[#647087] mt-1 tabular-nums">
              {activeTokens.length} active{' '}
              {activeTokens.length === 1 ? 'token' : 'tokens'}
            </p>
          </div>
        </div>

        {/* Subtle Establishment remaining bar */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <span className="text-xs text-[#647087] whitespace-nowrap tabular-nums">
            Establishment remaining · {estRemainingPct}%
          </span>
          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isLowBalance
                  ? 'bg-gradient-to-r from-[#E03A3E] to-[#FF6B6B]'
                  : 'bg-gradient-to-r from-[#1A2D62] to-[#3B5BC2]'
              }`}
              style={{ width: `${estRemainingPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Sub-tabs: Book Token | My Tokens | History */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Token section sub-tabs"
          className="inline-flex items-center gap-1 p-1.5 bg-white border border-slate-200/90 rounded-2xl shadow-[0_2px_10px_-4px_rgba(26,45,98,0.08)] self-start overflow-x-auto max-w-full"
        >
          {(
            [
              { id: 'book', label: 'Book Token' },
              { id: 'my', label: `My Tokens (${tokens.length})` },
              { id: 'history', label: 'History' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={subTab === tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`btn-press px-4 py-2 text-sm font-semibold rounded-xl whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A2D62] ${
                subTab === tab.id
                  ? 'bg-[#1A2D62] text-white shadow-[0_4px_12px_-3px_rgba(26,45,98,0.45)]'
                  : 'text-[#647087] hover:text-[#1A2D62] hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* SUB-TAB 1: BOOK TOKEN */}
      {subTab === 'book' && (
        <div key="subtab-book" className="space-y-5 animate-fade-up">
          {/* Deadline banner */}
          <div
            role="status"
            className={`rounded-2xl border px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
              isDeadlineUrgent
                ? 'bg-gradient-to-r from-[#D9384A] to-[#B62839] border-[#B62839] text-white shadow-[0_12px_28px_-12px_rgba(217,56,74,0.55)]'
                : 'bg-gradient-to-r from-[#FFF5F5] to-[#FFFFFF] border-red-200/80 text-[#1B2438] shadow-[0_4px_18px_-10px_rgba(217,56,74,0.2)]'
            }`}
          >
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isDeadlineUrgent
                    ? 'bg-white/20 text-white'
                    : 'bg-red-100/80 text-[#D9384A]'
                }`}
              >
                {isDeadlineUrgent ? (
                  <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p
                  className={`text-sm font-bold leading-snug ${
                    isDeadlineUrgent ? 'text-white' : 'text-[#C81E2E]'
                  }`}
                >
                  Egg token breakfast request by 9 PM
                </p>
                <p
                  className={`text-xs mt-0.5 leading-snug ${
                    isDeadlineUrgent ? 'text-white/90' : 'text-[#647087]'
                  }`}
                >
                  {isDeadlineUrgent
                    ? 'Under 1 hour remaining before the 9 PM breakfast cutoff.'
                    : 'Lunch requests close at 9 AM · Dinner requests close at 3 PM.'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pl-12 sm:pl-0">
              <span
                className={`text-xs font-medium ${
                  isDeadlineUrgent ? 'text-white/85' : 'text-[#647087]'
                }`}
              >
                Closes in
              </span>
              <span
                className={`font-mono text-base sm:text-lg font-bold tabular-nums px-3 py-1 rounded-xl border ${
                  isDeadlineUrgent
                    ? 'bg-white/18 border-white/28 text-white'
                    : 'bg-white border-red-200 text-[#D9384A]'
                }`}
              >
                {formatCountdownMs(msToBreakfastDeadline)}
              </span>
            </div>
          </div>

          {/* Interactive Meal Filter Bar */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
            {MENU_FILTERS.map((chip) => {
              const active = filter === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setFilter(chip)}
                  className={`btn-press px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9384A] ${
                    active
                      ? 'bg-[#D9384A] border-[#D9384A] text-white shadow-[0_6px_16px_-6px_rgba(217,56,74,0.55)]'
                      : 'bg-white border-slate-200/90 text-[#1B2438] hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>

          {/* Menu items grid */}
          <div
            key={filter}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
          >
            {filteredMenu.map((item, idx) => {
              const sel = getSelection(item);
              const passed = isMealDeadlinePassed(sel.date, sel.meal, nowDate);
              const cartKey = `${item.id}_${sel.date}_${sel.meal}`;
              const inCart = cart.find((c) => c.cartKey === cartKey);
              const itemErr = cardError?.itemId === item.id ? cardError.text : null;
              const isJustAdded = justAddedId === item.id;

              return (
                <article
                  key={item.id}
                  style={{ '--stagger': Math.min(idx, 9) } as CSSProperties}
                  className="stagger-item group surface-card card-interactive rounded-2xl overflow-hidden grid grid-cols-[88px_1fr] gap-x-3.5 gap-y-3 p-3.5 sm:p-0 sm:gap-0 sm:flex sm:flex-col"
                >
                  {/* Dish visual */}
                  <div className="col-start-1 row-start-1 w-[88px] h-[88px] rounded-xl sm:rounded-none sm:w-full sm:h-auto sm:aspect-[4/3] border border-slate-100 sm:border-0 sm:border-b sm:border-slate-100 relative overflow-hidden bg-slate-100">
                    <DishVisual item={item} />
                    <span
                      title={item.veg ? 'Vegetarian' : 'Non-vegetarian'}
                      aria-label={item.veg ? 'Vegetarian' : 'Non-vegetarian'}
                      className={`absolute top-1.5 left-1.5 sm:top-3 sm:left-3 w-4 h-4 rounded-xs border flex items-center justify-center bg-white/95 shadow-xs ${
                        item.veg ? 'border-emerald-600' : 'border-rose-600'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          item.veg ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      />
                    </span>
                    {passed && (
                      <div className="hidden sm:flex absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-3.5 pt-6 pb-2.5">
                        <span className="text-xs font-semibold text-white">
                          Deadline passed
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Title, subtitle & price */}
                  <div className="col-start-2 row-start-1 self-center min-w-0 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-2.5 sm:px-4 sm:pt-4">
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-[15px] font-bold text-[#1A2D62] leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#647087] mt-0.5 leading-snug line-clamp-2">
                        {item.subtitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 sm:block shrink-0 mt-0.5 sm:mt-0">
                      <span className="font-mono text-sm sm:text-base font-bold text-[#D9384A] tabular-nums whitespace-nowrap">
                        {formatCurrency(item.price)}
                      </span>
                      {passed && (
                        <span className="sm:hidden text-[11px] font-semibold text-[#D9384A] whitespace-nowrap">
                          · Closed
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="col-span-2 sm:px-4 sm:pb-4 sm:pt-3.5 sm:mt-auto space-y-2.5 pt-3 border-t border-slate-100 sm:border-t-0">
                    {/* Date picker */}
                    <div className="flex items-center gap-2 sm:block">
                      <label
                        htmlFor={`date-${item.id}`}
                        className="text-xs font-medium text-[#647087] sm:block sm:mb-1 w-10 sm:w-auto shrink-0"
                      >
                        Date
                      </label>
                      <input
                        id={`date-${item.id}`}
                        type="date"
                        value={sel.date}
                        onChange={(e) => updateSelection(item, { date: e.target.value })}
                        className="flex-1 sm:w-full px-3 py-1.5 text-xs font-mono tabular-nums bg-[#F8FAFC] border border-slate-200 rounded-xl text-[#1B2438] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A2D62]/25 focus:border-[#1A2D62] transition-all min-h-[34px] sm:min-h-[36px]"
                      />
                    </div>

                    {/* Meal segmented selector */}
                    <div className="flex items-center gap-2 sm:block">
                      <span className="text-xs font-medium text-[#647087] sm:block sm:mb-1 w-10 sm:w-auto shrink-0">
                        Meal
                      </span>
                      <div className="flex-1 grid grid-cols-3 gap-1 p-1 bg-[#F3F5FA] rounded-xl">
                        {(['Breakfast', 'Lunch', 'Dinner'] as const).map((mealOpt) => {
                          const selected = sel.meal === mealOpt;
                          return (
                            <button
                              key={mealOpt}
                              type="button"
                              onClick={() => updateSelection(item, { meal: mealOpt })}
                              className={`btn-press px-1.5 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer min-h-[30px] ${
                                selected
                                  ? 'bg-[#1A2D62] text-white shadow-xs'
                                  : 'text-[#647087] hover:text-[#1A2D62]'
                              }`}
                            >
                              {mealOpt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quantity stepper + Buy CTA */}
                    <div className="flex items-center justify-between gap-2.5 pt-0.5">
                      <div className="inline-flex items-center gap-1 border border-slate-200 rounded-xl p-1 bg-[#F8FAFC]">
                        <button
                          type="button"
                          onClick={() =>
                            updateSelection(item, {
                              quantity: Math.max(1, sel.quantity - 1),
                            })
                          }
                          disabled={sel.quantity <= 1}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="btn-press w-7 h-7 rounded-lg bg-white border border-slate-200/90 flex items-center justify-center text-[#1B2438] hover:border-slate-300 disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span
                          key={sel.quantity}
                          className="animate-pop w-6 sm:w-7 text-center font-mono text-xs sm:text-sm font-bold tabular-nums text-[#1A2D62]"
                        >
                          {sel.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateSelection(item, {
                              quantity: Math.min(2, sel.quantity + 1),
                            })
                          }
                          disabled={sel.quantity >= 2}
                          aria-label={`Increase ${item.name} quantity`}
                          className="btn-press w-7 h-7 rounded-lg bg-white border border-slate-200/90 flex items-center justify-center text-[#1B2438] hover:border-slate-300 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleBuyItem(item)}
                        disabled={passed}
                        className={`btn-press flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap min-h-[38px] cursor-pointer ${
                          isJustAdded ? 'animate-pop' : ''
                        } ${
                          passed
                            ? 'bg-slate-100 text-[#647087] border border-slate-200 cursor-not-allowed'
                            : inCart
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-[0_6px_14px_-6px_rgba(5,150,105,0.55)]'
                            : 'bg-gradient-to-r from-[#D9384A] to-[#C0283B] text-white hover:from-[#EF4D5F] hover:to-[#D9384A] shadow-[0_6px_14px_-6px_rgba(217,56,74,0.5)]'
                        }`}
                      >
                        {inCart && !passed && <Check className="w-3.5 h-3.5 shrink-0" />}
                        <span>
                          {passed
                            ? 'Deadline passed'
                            : inCart
                            ? `Added · ${formatCurrency(item.price * sel.quantity)}`
                            : `Buy · ${formatCurrency(item.price * sel.quantity)}`}
                        </span>
                      </button>
                    </div>

                    {itemErr && (
                      <p className="animate-shake text-xs font-medium text-[#C81E2E] bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                        {itemErr}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: MY TOKENS */}
      {subTab === 'my' && (
        <div key="subtab-my" className="space-y-5 animate-fade-up">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-[#1A2D62]">My Tokens</h3>
              <p className="text-sm text-[#647087] mt-0.5 tabular-nums">
                {activeTokens.length} active ({formatCurrency(wallet.tokenBalance)})
                <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                {tokens.length} total tokens
              </p>
            </div>

            {activeTokens.length > 0 && (
              <button
                type="button"
                onClick={() => setCancelAllOpen(true)}
                className="btn-press inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#D9384A] bg-white border border-red-200 rounded-xl hover:bg-red-50 self-start sm:self-auto min-h-[40px] cursor-pointer shadow-xs"
              >
                <Trash2 className="w-4 h-4" />
                <span>Cancel All</span>
              </button>
            )}
          </div>

          {tokens.length === 0 ? (
            <div className="surface-card rounded-3xl py-14 px-6 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#1A2D62]/8 text-[#1A2D62] flex items-center justify-center mb-4">
                <Ticket className="w-7 h-7" />
              </div>
              <p className="text-base font-bold text-[#1A2D62]">No tokens booked yet</p>
              <p className="text-sm text-[#647087] mt-1 max-w-sm mx-auto">
                Pick your favorite special dish from the menu to generate an instant QR meal pass.
              </p>
              <button
                type="button"
                onClick={() => setSubTab('book')}
                className="btn-press mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#D9384A] hover:bg-[#B62839] rounded-xl cursor-pointer shadow-sm"
              >
                <span>Browse Menu</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[...tokens]
                .sort((a, b) => {
                  const rank = { Active: 0, Used: 1, Cancelled: 2 };
                  const diff = rank[a.status] - rank[b.status];
                  if (diff !== 0) return diff;
                  return b.date.localeCompare(a.date);
                })
                .map((token, idx) => {
                  const mealStartMs = getMealStartTime(token.date, token.meal).getTime();
                  const remainingMs = mealStartMs - nowMs;

                  return (
                    <article
                      key={token.id}
                      style={{ '--stagger': Math.min(idx, 7) } as CSSProperties}
                      className={`stagger-item surface-card card-interactive rounded-2xl p-5 flex flex-col gap-4 overflow-hidden ${
                        token.status === 'Cancelled' ? 'opacity-80' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="text-base font-bold text-[#1A2D62] truncate">
                            {token.itemName}
                          </h4>
                          <p className="text-xs font-mono tabular-nums text-[#647087] mt-0.5">
                            {token.tokenCode}
                            <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                            {formatCurrency(token.totalPrice)}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold whitespace-nowrap shrink-0 ${getStatusTextClass(
                            token.status
                          )}`}
                        >
                          {token.status}
                        </span>
                      </div>

                      <div className="ticket-divider pt-4 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-[#647087] block">Date</span>
                          <span className="font-mono font-semibold tabular-nums text-[#1B2438] mt-0.5 block">
                            {formatDisplayDate(token.date)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#647087] block">Meal</span>
                          <span className="font-semibold text-[#1B2438] mt-0.5 block">
                            {token.meal}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#647087] block">Qty</span>
                          <span className="font-mono font-semibold tabular-nums text-[#1B2438] mt-0.5 block">
                            {token.quantity}
                          </span>
                        </div>
                      </div>

                      {token.status === 'Active' && (
                        <div className="flex items-center justify-between gap-2 text-xs bg-[#F3F5FA] rounded-xl px-3.5 py-2.5 text-[#1A2D62]">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Clock className="w-3.5 h-3.5 text-[#1A2D62]" />
                            <span>
                              {remainingMs > 0 ? 'Time until meal' : 'Meal time started'}
                            </span>
                          </span>
                          <span className="font-mono font-bold tabular-nums">
                            {remainingMs > 0
                              ? formatCountdownMs(remainingMs)
                              : 'Ready now'}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-2.5 mt-auto pt-1">
                        <button
                          type="button"
                          onClick={() => setQrToken(token)}
                          className="btn-press flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1A2D62] hover:bg-[#26418B] rounded-xl min-h-[40px] cursor-pointer shadow-xs"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>View QR</span>
                        </button>

                        {token.status === 'Active' && (
                          <button
                            type="button"
                            onClick={() => onCancelToken(token.id)}
                            className="btn-press flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#D9384A] bg-white border border-red-200 rounded-xl hover:bg-red-50 min-h-[40px] cursor-pointer"
                          >
                            <span>Cancel Token</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: HISTORY */}
      {subTab === 'history' && (
        <div
          key="subtab-history"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-up"
        >
          <section className="lg:col-span-6 surface-card rounded-3xl p-5 sm:p-6">
            <h3 className="text-lg font-bold text-[#1A2D62] mb-1">Past Tokens</h3>
            <p className="text-sm text-[#647087] mb-4">
              Used and cancelled special-food tokens.
            </p>

            {historyTokens.length === 0 ? (
              <p className="text-sm text-[#647087] py-10 text-center border border-dashed border-slate-200 rounded-2xl">
                No used or cancelled tokens yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {historyTokens.map((token) => (
                  <div
                    key={token.id}
                    className="py-3.5 px-2 -mx-2 rounded-xl hover:bg-[#F8FAFC] transition-colors flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1B2438]">
                        {token.itemName}
                      </p>
                      <p className="text-xs text-[#647087] mt-0.5 tabular-nums">
                        {token.tokenCode} · {formatDisplayDate(token.date)} · {token.meal} · Qty{' '}
                        {token.quantity}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-0.5 shrink-0">
                      <span
                        className={`text-xs font-semibold ${getStatusTextClass(
                          token.status
                        )}`}
                      >
                        {token.status}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#647087]">
                        {formatCurrency(token.totalPrice)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="lg:col-span-6 surface-card rounded-3xl p-5 sm:p-6">
            <h3 className="text-lg font-bold text-[#1A2D62] mb-1">
              Establishment &amp; Token Ledger
            </h3>
            <p className="text-sm text-[#647087] mb-4 tabular-nums">
              Balance: {formatCurrency(wallet.balance)} · Token Balance:{' '}
              {formatCurrency(wallet.tokenBalance)}
            </p>

            {sortedTransactions.length === 0 ? (
              <p className="text-sm text-[#647087] py-10 text-center border border-dashed border-slate-200 rounded-2xl">
                No balance transactions recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {sortedTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="py-3.5 px-2 -mx-2 rounded-xl hover:bg-[#F8FAFC] transition-colors flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#1B2438]">{tx.label}</p>
                      <p className="text-xs text-[#647087] mt-0.5 tabular-nums">
                        {formatDateTime(tx.createdAt)} · Bal{' '}
                        {formatCurrency(tx.balanceAfter)}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-sm font-bold tabular-nums whitespace-nowrap shrink-0 ${
                        tx.amount >= 0 ? 'text-emerald-600' : 'text-[#D9384A]'
                      }`}
                    >
                      {tx.amount >= 0 ? '+' : ''}
                      {formatCurrency(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Floating Glass Cart Dock */}
      {subTab === 'book' && cart.length > 0 && (
        <div
          className={`fixed bottom-0 inset-x-0 z-30 bg-white/94 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-10px_30px_-10px_rgba(26,45,98,0.16)] transition-[transform,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
            barVisible
              ? 'translate-y-0 opacity-100'
              : 'translate-y-full opacity-0 pointer-events-none md:translate-y-0 md:opacity-100 md:pointer-events-auto'
          }`}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] md:py-3.5">
            {/* Cart items strip */}
            <div
              className={`${
                mobileCartExpanded ? 'flex' : 'hidden md:flex'
              } items-center gap-2 overflow-x-auto pb-2.5 mb-2.5 border-b border-slate-100`}
            >
              {cart.map((entry) => (
                <span
                  key={entry.cartKey}
                  className="animate-pop inline-flex items-center gap-2 px-3 py-1 text-xs font-semibold bg-[#1A2D62]/6 text-[#1A2D62] border border-[#1A2D62]/15 rounded-xl whitespace-nowrap shrink-0"
                >
                  <span>
                    {entry.itemName} ×{entry.quantity} ({entry.meal})
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCartItem(entry.cartKey)}
                    aria-label={`Remove ${entry.itemName}`}
                    className="text-[#1A2D62]/70 hover:text-[#D9384A] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            {/* Mobile expandable balance & reminder row */}
            {mobileCartExpanded && (
              <div className="md:hidden space-y-2 pb-2.5 mb-2.5 border-b border-slate-100 animate-fade-in">
                <p
                  className={`text-xs font-medium tabular-nums ${
                    availableAfterCart < 0 ? 'text-[#D9384A]' : 'text-[#647087]'
                  }`}
                >
                  Balance left: {formatCurrency(balanceAfterCart)} · Token Balance:{' '}
                  {formatCurrency(projectedTokenBalance)}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="mobile-sticky-reminder"
                    className="text-xs text-[#647087] whitespace-nowrap"
                  >
                    Remind:
                  </label>
                  <select
                    id="mobile-sticky-reminder"
                    value={reminderOption}
                    onChange={(e) =>
                      setReminderOption(e.target.value as ReminderOption)
                    }
                    className="flex-1 min-w-[140px] px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-xl text-[#1B2438] focus:outline-none focus:ring-2 focus:ring-[#1A2D62] min-h-[36px]"
                  >
                    <option value="1h">1 hr before deadline</option>
                    <option value="30m">30 min before deadline</option>
                    <option value="custom">Custom time</option>
                  </select>
                  {reminderOption === 'custom' && (
                    <input
                      type="time"
                      aria-label="Custom reminder time"
                      value={customTime}
                      onChange={(e) => setCustomTime(e.target.value)}
                      className="px-2 py-1.5 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-xl text-[#1B2438] min-h-[36px]"
                    />
                  )}
                </div>
              </div>
            )}

            {/* Main action row */}
            <div className="flex items-center justify-between gap-3">
              {/* Mobile compact clickable summary */}
              <button
                type="button"
                onClick={() => setMobileCartExpanded((prev) => !prev)}
                aria-expanded={mobileCartExpanded}
                aria-label="Toggle booking summary details"
                className="md:hidden flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-[#1A2D62]/8 text-[#1A2D62] flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-sm leading-tight">
                    <span className="font-semibold text-[#1B2438] tabular-nums whitespace-nowrap">
                      {cartQty} {cartQty === 1 ? 'token' : 'tokens'}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="font-mono font-bold text-[#1A2D62] tabular-nums whitespace-nowrap">
                      {formatCurrency(cartTotal)}
                    </span>
                    {mobileCartExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5 text-[#647087] shrink-0" />
                    ) : (
                      <ChevronUp className="w-3.5 h-3.5 text-[#647087] shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-[#647087] truncate mt-0.5 tabular-nums">
                    {mobileCartExpanded
                      ? 'Hide details'
                      : `Bal left ${formatCurrency(balanceAfterCart)} · Details`}
                  </p>
                </div>
              </button>

              {/* Desktop full summary */}
              <div className="hidden md:flex flex-wrap items-center gap-3 text-sm">
                <div className="inline-flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#1A2D62]/8 text-[#1A2D62] flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <span className="font-semibold text-[#1B2438] tabular-nums">
                    {cartQty} {cartQty === 1 ? 'token' : 'tokens'}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="font-mono font-bold text-base text-[#1A2D62] tabular-nums">
                    Total {formatCurrency(cartTotal)}
                  </span>
                </div>

                <span className="text-slate-300">|</span>

                <span
                  className={`text-xs font-medium tabular-nums ${
                    availableAfterCart < 0 ? 'text-[#D9384A]' : 'text-[#647087]'
                  }`}
                >
                  Balance left: {formatCurrency(balanceAfterCart)} · Token Balance:{' '}
                  {formatCurrency(projectedTokenBalance)}
                </span>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div className="hidden md:flex items-center gap-1.5">
                  <label
                    htmlFor="sticky-reminder"
                    className="text-xs text-[#647087] whitespace-nowrap"
                  >
                    Remind:
                  </label>
                  <select
                    id="sticky-reminder"
                    value={reminderOption}
                    onChange={(e) =>
                      setReminderOption(e.target.value as ReminderOption)
                    }
                    className="px-3 py-1.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl text-[#1B2438] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A2D62] min-h-[40px]"
                  >
                    <option value="1h">1 hr before deadline</option>
                    <option value="30m">30 min before deadline</option>
                    <option value="custom">Custom time</option>
                  </select>
                  {reminderOption === 'custom' && (
                    <input
                      type="time"
                      aria-label="Custom reminder time"
                      value={customTime}
                      onChange={(e) => setCustomTime(e.target.value)}
                      className="px-2.5 py-1.5 text-xs font-mono tabular-nums bg-[#F8FAFC] border border-slate-200 rounded-xl text-[#1B2438] min-h-[40px]"
                    />
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={cart.length === 0 || cartTotal > wallet.availableToSpend}
                  className="btn-press inline-flex items-center gap-1.5 px-4 md:px-5 py-2.5 text-xs md:text-sm font-semibold text-white bg-gradient-to-r from-[#D9384A] to-[#B62839] hover:from-[#EF4D5F] hover:to-[#C82E40] disabled:bg-slate-200 disabled:from-slate-200 disabled:to-slate-200 disabled:text-[#647087] disabled:cursor-not-allowed rounded-xl whitespace-nowrap min-h-[40px] md:min-h-[42px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(217,56,74,0.55)]"
                >
                  <span>Confirm Booking</span>
                  <ArrowRight className="w-4 h-4 hidden sm:inline" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Deposit modal */}
      {depositOpen && (
        <div
          className="animate-fade-in fixed inset-0 z-50 bg-[#0B142E]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add Token Deposit"
          onClick={() => setDepositOpen(false)}
        >
          <div
            className="animate-scale-in bg-white rounded-3xl max-w-sm w-full border border-slate-200/80 shadow-[0_30px_70px_-20px_rgba(11,20,46,0.45)] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-lg font-bold text-[#1A2D62]">Add Token Deposit</h3>
              <button
                type="button"
                onClick={() => setDepositOpen(false)}
                aria-label="Close deposit dialog"
                className="btn-press p-1.5 rounded-xl text-[#647087] hover:bg-slate-100 hover:text-[#1B2438] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#647087] mt-1.5 leading-relaxed">
              Your ₹55,000 Establishment amount is depleted. Add a deposit to continue booking meal tokens.
            </p>
            <form onSubmit={handleDepositSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="deposit-amount"
                  className="block text-xs font-medium text-[#1B2438] mb-1.5"
                >
                  Deposit amount (₹)
                </label>
                <input
                  id="deposit-amount"
                  type="number"
                  min={1}
                  value={depositInput}
                  onChange={(e) => setDepositInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8FAFC] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A2D62]/25 focus:border-[#1A2D62] min-h-[44px]"
                />
              </div>
              {depositError && (
                <p className="animate-shake text-xs font-medium text-[#C81E2E] bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {depositError}
                </p>
              )}
              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setDepositOpen(false)}
                  className="btn-press px-4 py-2 text-sm font-medium text-[#1B2438] bg-white border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer min-h-[40px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-press px-4 py-2 text-sm font-semibold text-white bg-[#D9384A] hover:bg-[#B62839] rounded-xl cursor-pointer min-h-[40px]"
                >
                  Confirm Deposit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <QrCodeModal
        token={qrToken}
        user={user}
        onClose={() => setQrToken(null)}
      />

      <ConfirmDialog
        open={cancelAllOpen}
        title="Cancel all active tokens?"
        description={`This will cancel ${activeTokens.length} active ${
          activeTokens.length === 1 ? 'token' : 'tokens'
        } and restore ${formatCurrency(activeRefundTotal)} back to your Balance.`}
        confirmLabel={`Cancel All & Refund ${formatCurrency(activeRefundTotal)}`}
        onConfirm={() => {
          onCancelAllTokens();
          setCancelAllOpen(false);
        }}
        onCancel={() => setCancelAllOpen(false)}
      />
    </div>
  );
}
