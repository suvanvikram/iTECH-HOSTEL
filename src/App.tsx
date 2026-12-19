import { useCallback, useEffect, useRef, useState } from 'react';
import {
  STORAGE_KEYS,
  createInitialComplaints,
  createInitialDeposits,
  createInitialMachines,
  createInitialNotifications,
  createInitialTokens,
  createInitialTransactions,
  generateTokenCode,
  loadFromStorage,
  saveToStorage,
} from './data/seed';
import {
  AppNotification,
  CartBookingItem,
  Complaint,
  ComplaintCategory,
  ComplaintStatus,
  ESTABLISHMENT_AMOUNT,
  FoodToken,
  LOW_BALANCE_THRESHOLD,
  MachineStatus,
  NotificationType,
  ReminderOption,
  SessionUser,
  StudentWallet,
  ToastMessage,
  VendingMachine,
  WalletTransaction,
  computeReminderTimeHHMM,
  computeStudentWallet,
  formatCurrency,
  formatDisplayDate,
  getMealDeadline,
  getNextBreakfastDeadline,
  getPriorityForCategory,
} from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { LoginView } from './components/LoginView';
import { StudentDashboard } from './components/StudentDashboard';
import { StaffDashboard } from './components/StaffDashboard';
import { PhotoModal } from './components/PhotoModal';
import { NotificationCenterModal } from './components/NotificationCenterModal';
import { ToastContainer } from './components/ToastContainer';

interface ReminderPreference {
  option: ReminderOption;
  customTime: string;
}

function getCurrentTimeHHMM(): string {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export default function App() {
  const [user, setUser] = useState<SessionUser | null>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.session);
      return raw ? (JSON.parse(raw) as SessionUser) : null;
    } catch {
      return null;
    }
  });

  const [tokens, setTokens] = useState<FoodToken[]>(() =>
    loadFromStorage(STORAGE_KEYS.tokens, createInitialTokens)
  );
  const [deposits, setDeposits] = useState<Record<string, number>>(() =>
    loadFromStorage(STORAGE_KEYS.deposits, createInitialDeposits)
  );
  const [transactions, setTransactions] = useState<WalletTransaction[]>(() =>
    loadFromStorage(STORAGE_KEYS.transactions, createInitialTransactions)
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadFromStorage(STORAGE_KEYS.notifications, createInitialNotifications)
  );
  const [machines, setMachines] = useState<VendingMachine[]>(() =>
    loadFromStorage(STORAGE_KEYS.machines, createInitialMachines)
  );
  const [complaints, setComplaints] = useState<Complaint[]>(() =>
    loadFromStorage(STORAGE_KEYS.complaints, createInitialComplaints)
  );
  const [reminderPref, setReminderPref] = useState<ReminderPreference>(() =>
    loadFromStorage(STORAGE_KEYS.reminderPref, () => ({
      option: '1h',
      customTime: '20:00',
    }))
  );

  const [notifOpen, setNotifOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [previewPhoto, setPreviewPhoto] = useState<{ src: string; title: string } | null>(
    null
  );
  const deadlineAlertKeyRef = useRef<string>('');

  const addToast = useCallback(
    (message: string, variant: ToastMessage['variant'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushNotification = useCallback(
    (studentId: string, type: NotificationType, title: string, message: string) => {
      const entry: AppNotification = {
        id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentId,
        type,
        title,
        message,
        read: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [entry, ...prev]);
    },
    []
  );

  useEffect(() => {
    if (user) {
      saveToStorage(STORAGE_KEYS.session, user);
    } else {
      try {
        window.localStorage.removeItem(STORAGE_KEYS.session);
      } catch {
        // Ignore storage errors
      }
    }
  }, [user]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.tokens, tokens);
  }, [tokens]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.deposits, deposits);
  }, [deposits]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.transactions, transactions);
  }, [transactions]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.notifications, notifications);
  }, [notifications]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.machines, machines);
  }, [machines]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.complaints, complaints);
  }, [complaints]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.reminderPref, reminderPref);
  }, [reminderPref]);

  // Monitor 1-hour-before-deadline alert and custom booking reminders
  useEffect(() => {
    if (!user || user.role !== 'student') return;

    const checkReminders = () => {
      const now = new Date();
      const currentTime = getCurrentTimeHHMM();

      const nextDeadline = getNextBreakfastDeadline(now);
      const msLeft = nextDeadline.getTime() - now.getTime();
      const dayKey = `${user.id}_${nextDeadline.toISOString().slice(0, 10)}`;

      if (msLeft > 0 && msLeft <= 3600000 && deadlineAlertKeyRef.current !== dayKey) {
        deadlineAlertKeyRef.current = dayKey;
        const msg = 'Reminder: book your breakfast token before 9 PM.';
        pushNotification(user.id, 'deadline', 'Deadline in 1 hour', msg);
        addToast(msg, 'warning');
      }

      const triggeredIds: string[] = [];
      tokens.forEach((t) => {
        if (
          t.studentId === user.id &&
          t.status === 'Active' &&
          !t.reminderTriggered &&
          t.reminderTime === currentTime
        ) {
          triggeredIds.push(t.id);
        }
      });

      if (triggeredIds.length > 0) {
        setTokens((prev) =>
          prev.map((t) =>
            triggeredIds.includes(t.id) ? { ...t, reminderTriggered: true } : t
          )
        );
        const msg = 'Reminder: book your breakfast token before 9 PM.';
        pushNotification(user.id, 'reminder', 'Booking reminder', msg);
        addToast(msg, 'warning');
      }
    };

    checkReminders();
    const intervalId = window.setInterval(checkReminders, 15000);
    return () => window.clearInterval(intervalId);
  }, [user, tokens, pushNotification, addToast]);

  const handleLogin = (loggedInUser: SessionUser) => {
    setUser(loggedInUser);
    setNotifOpen(false);
    addToast(`Signed in as ${loggedInUser.name}`, 'info');
  };

  const handleSignOut = () => {
    setUser(null);
    setNotifOpen(false);
  };

  const handleConfirmBooking = (
    items: CartBookingItem[],
    reminderOption: ReminderOption,
    customReminderTime: string
  ): boolean => {
    if (!user || items.length === 0) return false;

    const currentWallet = computeStudentWallet(
      tokens,
      user.id,
      deposits[user.id] ?? 0
    );
    const totalCost = items.reduce(
      (sum, entry) => sum + entry.unitPrice * entry.quantity,
      0
    );

    if (totalCost > currentWallet.availableToSpend) {
      addToast(
        `Insufficient balance. Available: ${formatCurrency(
          currentWallet.availableToSpend
        )}.`,
        'error'
      );
      return false;
    }

    const nowIso = new Date().toISOString();
    const existingCodes = tokens.map((t) => t.tokenCode);
    const createdTokens: FoodToken[] = [];
    const createdTransactions: WalletTransaction[] = [];
    let runningAvailable = currentWallet.availableToSpend;

    items.forEach((entry, idx) => {
      const tokenCode = generateTokenCode([
        ...existingCodes,
        ...createdTokens.map((t) => t.tokenCode),
      ]);
      const lineTotal = entry.unitPrice * entry.quantity;
      const deadline = getMealDeadline(entry.date, entry.meal);
      const reminderTime = computeReminderTimeHHMM(
        reminderOption,
        customReminderTime,
        deadline
      );

      runningAvailable -= lineTotal;

      createdTokens.push({
        id: `tok-${Date.now()}-${idx}`,
        tokenCode,
        studentId: user.id,
        studentName: user.name,
        itemName: entry.itemName,
        date: entry.date,
        meal: entry.meal,
        quantity: entry.quantity,
        unitPrice: entry.unitPrice,
        totalPrice: lineTotal,
        status: 'Active',
        reminderOption,
        reminderTime,
        reminderTriggered: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      });

      createdTransactions.push({
        id: `tx-${Date.now()}-${idx}`,
        studentId: user.id,
        tokenCode,
        label: `${entry.itemName} (Qty ${entry.quantity} · ${entry.meal} · ${formatDisplayDate(
          entry.date
        )})`,
        amount: -lineTotal,
        balanceAfter: runningAvailable,
        createdAt: nowIso,
      });
    });

    setTokens((prev) => [...createdTokens, ...prev]);
    setTransactions((prev) => [...createdTransactions, ...prev]);

    const summaryText =
      createdTokens.length === 1
        ? `${createdTokens[0].itemName} (${createdTokens[0].tokenCode}) booked for ${formatDisplayDate(
            createdTokens[0].date
          )}.`
        : `${createdTokens.length} tokens booked (${formatCurrency(totalCost)} deducted from Balance).`;

    pushNotification(user.id, 'booked', 'Token booked', summaryText);
    addToast(summaryText, 'success');

    if (runningAvailable < LOW_BALANCE_THRESHOLD) {
      const lowMsg = `Your remaining Balance is low (${formatCurrency(
        runningAvailable
      )} left).`;
      pushNotification(user.id, 'low_balance', 'Balance low', lowMsg);
      addToast(lowMsg, 'warning');
    }

    return true;
  };

  const handleAddDeposit = (amount: number): boolean => {
    if (!user) return false;
    const currentWallet = computeStudentWallet(
      tokens,
      user.id,
      deposits[user.id] ?? 0
    );
    if (currentWallet.balance > 0) {
      addToast(
        'Deposit is only needed after the ₹55,000 Establishment amount is depleted.',
        'error'
      );
      return false;
    }

    const nextTotalDeposit = (deposits[user.id] ?? 0) + amount;
    const nextAvailable = currentWallet.availableToSpend + amount;
    const nowIso = new Date().toISOString();

    setDeposits((prev) => ({ ...prev, [user.id]: nextTotalDeposit }));
    setTransactions((prev) => [
      {
        id: `tx-dep-${Date.now()}`,
        studentId: user.id,
        label: 'Extra token deposit added (post-establishment)',
        amount,
        balanceAfter: nextAvailable,
        createdAt: nowIso,
      },
      ...prev,
    ]);

    const msg = `${formatCurrency(amount)} deposited for additional tokens.`;
    pushNotification(user.id, 'deposit', 'Deposit added', msg);
    addToast(msg, 'success');
    return true;
  };

  const handleCancelToken = (tokenId: string) => {
    if (!user) return;
    const target = tokens.find((t) => t.id === tokenId);
    if (!target || target.status !== 'Active') return;

    const nowIso = new Date().toISOString();
    const currentWallet = computeStudentWallet(
      tokens,
      user.id,
      deposits[user.id] ?? 0
    );
    const nextAvailable = currentWallet.availableToSpend + target.totalPrice;

    setTokens((prev) =>
      prev.map((t) =>
        t.id === tokenId ? { ...t, status: 'Cancelled', updatedAt: nowIso } : t
      )
    );
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        studentId: user.id,
        tokenCode: target.tokenCode,
        label: `${target.itemName} (${target.meal} · ${formatDisplayDate(
          target.date
        )}) cancelled & refunded`,
        amount: target.totalPrice,
        balanceAfter: nextAvailable,
        createdAt: nowIso,
      },
      ...prev,
    ]);

    const msg = `${target.itemName} (${target.tokenCode}) cancelled. ${formatCurrency(
      target.totalPrice
    )} refunded to Balance.`;
    pushNotification(user.id, 'cancelled', 'Token cancelled', msg);
    addToast(msg, 'info');
  };

  const handleCancelAllTokens = () => {
    if (!user) return;
    const activeOnes = tokens.filter(
      (t) => t.studentId === user.id && t.status === 'Active'
    );
    if (activeOnes.length === 0) return;

    const nowIso = new Date().toISOString();
    const totalRefund = activeOnes.reduce((sum, t) => sum + t.totalPrice, 0);
    const activeIds = new Set(activeOnes.map((t) => t.id));
    const currentWallet = computeStudentWallet(
      tokens,
      user.id,
      deposits[user.id] ?? 0
    );
    const nextAvailable = currentWallet.availableToSpend + totalRefund;

    setTokens((prev) =>
      prev.map((t) =>
        activeIds.has(t.id) ? { ...t, status: 'Cancelled', updatedAt: nowIso } : t
      )
    );
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        studentId: user.id,
        label: `Cancelled all ${activeOnes.length} active tokens & refunded`,
        amount: totalRefund,
        balanceAfter: nextAvailable,
        createdAt: nowIso,
      },
      ...prev,
    ]);

    const msg = `Cancelled ${activeOnes.length} active ${
      activeOnes.length === 1 ? 'token' : 'tokens'
    }. ${formatCurrency(totalRefund)} refunded to Balance.`;
    pushNotification(user.id, 'cancelled', 'All tokens cancelled', msg);
    addToast(msg, 'info');
  };

  const handleMarkTokenCollected = (tokenId: string) => {
    const target = tokens.find((t) => t.id === tokenId);
    if (!target || target.status !== 'Active') return;

    const nowIso = new Date().toISOString();
    setTokens((prev) =>
      prev.map((t) =>
        t.id === tokenId ? { ...t, status: 'Used', updatedAt: nowIso } : t
      )
    );

    const msg = `${target.itemName} (${target.tokenCode}) was marked collected by hostel staff.`;
    pushNotification(target.studentId, 'collected', 'Token marked collected', msg);
    addToast(`Token ${target.tokenCode} marked as collected.`, 'success');
  };

  const handleRestoreTokenActive = (tokenId: string) => {
    const target = tokens.find((t) => t.id === tokenId);
    if (!target) return;
    setTokens((prev) =>
      prev.map((t) =>
        t.id === tokenId
          ? { ...t, status: 'Active', updatedAt: new Date().toISOString() }
          : t
      )
    );
    addToast(`Token ${target.tokenCode} restored to Active.`, 'info');
  };

  const handleUpdateMachine = (
    machineId: string,
    status: MachineStatus,
    items: VendingMachine['items']
  ) => {
    setMachines((prev) =>
      prev.map((m) =>
        m.id === machineId
          ? { ...m, status, items, lastUpdated: new Date().toISOString() }
          : m
      )
    );
  };

  const handleSubmitComplaint = (data: {
    title: string;
    description: string;
    category: ComplaintCategory;
    photoDataUrl: string | null;
  }) => {
    if (!user) return;
    const now = new Date().toISOString();
    const newComplaint: Complaint = {
      id: `cmp-${Date.now()}`,
      studentId: user.id,
      studentName: user.name,
      room: user.roomOrDept,
      title: data.title,
      description: data.description,
      category: data.category,
      priority: getPriorityForCategory(data.category),
      status: 'Submitted',
      photoDataUrl: data.photoDataUrl,
      remark: '',
      createdAt: now,
      updatedAt: now,
    };
    setComplaints((prev) => [newComplaint, ...prev]);
    addToast('Complaint submitted to hostel staff.', 'success');
  };

  const handleUpdateComplaint = (
    complaintId: string,
    status: ComplaintStatus,
    remark: string
  ) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? { ...c, status, remark, updatedAt: new Date().toISOString() }
          : c
      )
    );
    addToast(`Complaint status updated to ${status}.`, 'success');
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllNotificationsRead = () => {
    if (!user) return;
    setNotifications((prev) =>
      prev.map((n) => (n.studentId === user.id ? { ...n, read: true } : n))
    );
  };

  const handleTriggerTestReminder = () => {
    if (!user) return;
    const msg = 'Reminder: book your breakfast token before 9 PM.';
    pushNotification(user.id, 'reminder', 'Breakfast token reminder', msg);
    addToast(msg, 'warning');
  };

  const handleResetDemoData = () => {
    setTokens(createInitialTokens());
    setDeposits(createInitialDeposits());
    setTransactions(createInitialTransactions());
    setNotifications(createInitialNotifications());
    setMachines(createInitialMachines());
    setComplaints(createInitialComplaints());
    setReminderPref({ option: '1h', customTime: '20:00' });
    deadlineAlertKeyRef.current = '';
    addToast('Sample demo records restored.', 'info');
  };

  const studentNotifications = user
    ? notifications.filter((n) => n.studentId === user.id)
    : [];
  const unreadNotificationsCount = studentNotifications.filter((n) => !n.read).length;
  const activeWallet: StudentWallet = user
    ? computeStudentWallet(tokens, user.id, deposits[user.id] ?? 0)
    : {
        establishment: ESTABLISHMENT_AMOUNT,
        deposit: 0,
        balance: ESTABLISHMENT_AMOUNT,
        depositBalance: 0,
        tokenBalance: 0,
        availableToSpend: ESTABLISHMENT_AMOUNT,
      };

  return (
    <div className="min-h-screen flex flex-col text-[#1B2438]">
      <Header user={user} onSignOut={handleSignOut} />

      <main className="flex-1">
        {!user && (
          <div key="view-login" className="animate-fade-in">
            <LoginView onLogin={handleLogin} />
          </div>
        )}

        {user?.role === 'student' && (
          <div key={`view-student-${user.id}`} className="animate-fade-in">
            <StudentDashboard
              user={user}
              wallet={activeWallet}
              tokens={tokens}
              transactions={transactions}
              machines={machines}
              complaints={complaints}
              unreadNotificationsCount={unreadNotificationsCount}
              defaultReminderOption={reminderPref.option}
              defaultCustomReminderTime={reminderPref.customTime}
              onOpenNotifications={() => setNotifOpen(true)}
              onConfirmBooking={handleConfirmBooking}
              onAddDeposit={handleAddDeposit}
              onCancelToken={handleCancelToken}
              onCancelAllTokens={handleCancelAllTokens}
              onNotifyError={(msg) => addToast(msg, 'error')}
              onSubmitComplaint={handleSubmitComplaint}
              onViewPhoto={(src, title) => setPreviewPhoto({ src, title })}
            />
          </div>
        )}

        {user?.role === 'staff' && (
          <div key={`view-staff-${user.id}`} className="animate-fade-in">
            <StaffDashboard
              user={user}
              tokens={tokens}
              machines={machines}
              complaints={complaints}
              onMarkTokenCollected={handleMarkTokenCollected}
              onRestoreTokenActive={handleRestoreTokenActive}
              onUpdateMachine={handleUpdateMachine}
              onUpdateComplaint={handleUpdateComplaint}
              onViewPhoto={(src, title) => setPreviewPhoto({ src, title })}
            />
          </div>
        )}
      </main>

      <Footer onResetDemoData={handleResetDemoData} />

      {user?.role === 'student' && (
        <NotificationCenterModal
          open={notifOpen}
          notifications={studentNotifications}
          reminderOption={reminderPref.option}
          customReminderTime={reminderPref.customTime}
          onClose={() => setNotifOpen(false)}
          onMarkRead={handleMarkNotificationRead}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onUpdateReminderPref={(option, customTime) =>
            setReminderPref({ option, customTime })
          }
          onTriggerTestReminder={handleTriggerTestReminder}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <PhotoModal
        src={previewPhoto?.src ?? null}
        title={previewPhoto?.title ?? ''}
        onClose={() => setPreviewPhoto(null)}
      />
    </div>
  );
}
