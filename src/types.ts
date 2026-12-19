export type UserRole = 'student' | 'staff';

export interface SessionUser {
  id: string;
  name: string;
  role: UserRole;
  hostel: string;
  room: string;
  roomOrDept: string;
}

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Evening';

export type MenuFilter = 'All' | 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';

export type TokenStatus = 'Active' | 'Used' | 'Cancelled';

export type ReminderOption = '1h' | '30m' | 'custom';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  categories: Exclude<MenuFilter, 'All'>[];
  availableMeals: ('Breakfast' | 'Lunch' | 'Dinner')[];
  defaultMeal: 'Breakfast' | 'Lunch' | 'Dinner';
  subtitle: string;
  accentTone: 'blue' | 'amber' | 'emerald' | 'rose' | 'indigo' | 'slate';
  veg: boolean;
  imageUrl?: string;
}

export interface CartBookingItem {
  cartKey: string;
  itemId: string;
  itemName: string;
  unitPrice: number;
  date: string; // YYYY-MM-DD
  meal: MealType;
  quantity: number;
}

export interface FoodToken {
  id: string;
  tokenCode: string;
  studentId: string;
  studentName: string;
  itemName: string;
  date: string; // YYYY-MM-DD
  meal: MealType;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: TokenStatus;
  reminderOption: ReminderOption;
  reminderTime: string; // HH:MM (24-hour)
  reminderTriggered: boolean;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface StudentWallet {
  establishment: number;
  deposit: number;
  balance: number; // remaining from Establishment after booking non-cancelled tokens
  depositBalance: number; // remaining from Deposit after Establishment is depleted
  tokenBalance: number; // total value of Active (remaining booked) tokens
  availableToSpend: number; // balance + depositBalance
}

export interface WalletTransaction {
  id: string;
  studentId: string;
  tokenCode?: string;
  label: string;
  amount: number; // negative for debit, positive for credit/refund
  balanceAfter: number;
  createdAt: string;
}

export type NotificationType =
  | 'booked'
  | 'cancelled'
  | 'deadline'
  | 'collected'
  | 'low_balance'
  | 'reminder'
  | 'deposit';

export interface AppNotification {
  id: string;
  studentId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  variant: 'info' | 'success' | 'warning' | 'error';
  message: string;
}

export type MachineStatus = 'Working' | 'Not working' | 'Out of stock';

export interface VendingItem {
  id: string;
  name: string;
  category: string;
  price: number;
  count: number;
  maxCapacity: number;
}

export interface VendingMachine {
  id: string;
  name: string;
  location: string;
  status: MachineStatus;
  lastUpdated: string; // ISO string
  items: VendingItem[];
}

export type ComplaintCategory =
  | 'Plumbing'
  | 'Electrical'
  | 'Cleanliness'
  | 'Food'
  | 'Other';

export type ComplaintPriority = 'High' | 'Medium' | 'Low';

export type ComplaintStatus =
  | 'Submitted'
  | 'Under review'
  | 'In progress'
  | 'Resolved'
  | 'Rejected';

export interface Complaint {
  id: string;
  studentId: string;
  studentName: string;
  room: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  photoDataUrl: string | null;
  remark: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export const ESTABLISHMENT_AMOUNT = 55000;
export const LOW_BALANCE_THRESHOLD = 500;

export function computeStudentWallet(
  allTokens: FoodToken[],
  studentId: string,
  totalDeposited: number
): StudentWallet {
  const studentTokens = allTokens.filter((t) => t.studentId === studentId);
  const nonCancelledSpent = studentTokens
    .filter((t) => t.status === 'Active' || t.status === 'Used')
    .reduce((sum, t) => sum + t.totalPrice, 0);
  const tokenBalance = studentTokens
    .filter((t) => t.status === 'Active')
    .reduce((sum, t) => sum + t.totalPrice, 0);

  const balance = Math.max(0, ESTABLISHMENT_AMOUNT - nonCancelledSpent);
  const spentFromDeposit = Math.max(0, nonCancelledSpent - ESTABLISHMENT_AMOUNT);
  const deposit = Math.max(0, totalDeposited);
  const depositBalance = Math.max(0, deposit - spentFromDeposit);

  return {
    establishment: ESTABLISHMENT_AMOUNT,
    deposit,
    balance,
    depositBalance,
    tokenBalance,
    availableToSpend: balance + depositBalance,
  };
}

export const MACHINE_STATUSES: MachineStatus[] = [
  'Working',
  'Not working',
  'Out of stock',
];

export const COMPLAINT_CATEGORIES: ComplaintCategory[] = [
  'Plumbing',
  'Electrical',
  'Cleanliness',
  'Food',
  'Other',
];

export const COMPLAINT_STATUSES: ComplaintStatus[] = [
  'Submitted',
  'Under review',
  'In progress',
  'Resolved',
  'Rejected',
];

export function getPriorityForCategory(
  category: ComplaintCategory
): ComplaintPriority {
  if (category === 'Electrical' || category === 'Plumbing') {
    return 'High';
  }
  if (category === 'Food') {
    return 'Medium';
  }
  return 'Low';
}

export function getPriorityRank(priority: ComplaintPriority): number {
  if (priority === 'High') return 0;
  if (priority === 'Medium') return 1;
  return 2;
}

export function toDateInputString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTomorrowDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toDateInputString(d);
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return dateStr;
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatTime12Hour(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getNextBreakfastDeadline(now: Date = new Date()): Date {
  const deadline = new Date(now);
  deadline.setHours(21, 0, 0, 0);
  if (now.getTime() >= deadline.getTime()) {
    deadline.setDate(deadline.getDate() + 1);
  }
  return deadline;
}

export function getMealDeadline(dateStr: string, meal: MealType): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const deadline = new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
  if (meal === 'Breakfast') {
    // Breakfast requests close at 9 PM the previous evening
    deadline.setDate(deadline.getDate() - 1);
    deadline.setHours(21, 0, 0, 0);
  } else if (meal === 'Lunch') {
    deadline.setHours(9, 0, 0, 0);
  } else if (meal === 'Dinner') {
    deadline.setHours(15, 0, 0, 0);
  } else {
    deadline.setHours(16, 0, 0, 0);
  }
  return deadline;
}

export function getMealStartTime(dateStr: string, meal: MealType): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const start = new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
  if (meal === 'Breakfast') {
    start.setHours(7, 30, 0, 0);
  } else if (meal === 'Lunch') {
    start.setHours(12, 30, 0, 0);
  } else if (meal === 'Evening') {
    start.setHours(17, 0, 0, 0);
  } else {
    start.setHours(19, 30, 0, 0);
  }
  return start;
}

export function isMealDeadlinePassed(
  dateStr: string,
  meal: MealType,
  now: Date = new Date()
): boolean {
  if (!dateStr) return false;
  return now.getTime() >= getMealDeadline(dateStr, meal).getTime();
}

export function formatCountdownMs(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  if (days > 0) {
    return `${days}d ${hh}h ${mm}m ${ss}s`;
  }
  return `${hh}:${mm}:${ss}`;
}

export function computeReminderTimeHHMM(
  option: ReminderOption,
  customTime: string,
  deadline: Date
): string {
  if (option === 'custom' && customTime) {
    return customTime;
  }
  const offsetMinutes = option === '30m' ? 30 : 60;
  const rem = new Date(deadline.getTime() - offsetMinutes * 60 * 1000);
  const h = String(rem.getHours()).padStart(2, '0');
  const m = String(rem.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}
