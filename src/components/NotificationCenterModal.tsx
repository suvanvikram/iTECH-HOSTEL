import { useEffect, useState } from 'react';
import { Bell, CheckCheck, Settings, X } from 'lucide-react';
import {
  AppNotification,
  ReminderOption,
  formatDateTime,
} from '../types';

interface NotificationCenterModalProps {
  open: boolean;
  notifications: AppNotification[];
  reminderOption: ReminderOption;
  customReminderTime: string;
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onUpdateReminderPref: (option: ReminderOption, customTime: string) => void;
  onTriggerTestReminder: () => void;
}

export function NotificationCenterModal({
  open,
  notifications,
  reminderOption,
  customReminderTime,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onUpdateReminderPref,
  onTriggerTestReminder,
}: NotificationCenterModalProps) {
  const [panelTab, setPanelTab] = useState<'alerts' | 'settings'>('alerts');

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;
  const sorted = [...notifications].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 bg-[#0B142E]/55 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Notification Center"
      onClick={onClose}
    >
      <div
        className="animate-slide-in-right bg-white w-full max-w-md h-full shadow-[0_0_60px_-15px_rgba(8,15,38,0.45)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hero-mesh px-5 py-4 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-white" />
            <h2 className="text-base font-bold text-white">Notifications</h2>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-[#D9384A] text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="btn-press p-2 rounded-xl text-white/85 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-[#F3F5FA] rounded-xl">
            <button
              type="button"
              onClick={() => setPanelTab('alerts')}
              className={`btn-press px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                panelTab === 'alerts'
                  ? 'bg-white text-[#1A2D62] shadow-xs'
                  : 'text-[#647087] hover:text-[#1A2D62]'
              }`}
            >
              Alerts
            </button>
            <button
              type="button"
              onClick={() => setPanelTab('settings')}
              className={`btn-press inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                panelTab === 'settings'
                  ? 'bg-white text-[#1A2D62] shadow-xs'
                  : 'text-[#647087] hover:text-[#1A2D62]'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </button>
          </div>

          {panelTab === 'alerts' && unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="btn-press inline-flex items-center gap-1 text-xs font-semibold text-[#D9384A] hover:text-[#B62839] cursor-pointer whitespace-nowrap"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {panelTab === 'alerts' ? (
            sorted.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-semibold text-[#1A2D62]">No notifications yet</p>
                <p className="text-xs text-[#647087] mt-1">
                  Booking, reminder, refund, and staff collection alerts appear here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 animate-fade-in">
                {sorted.map((ntf) => {
                  const isUrgent =
                    ntf.type === 'deadline' || ntf.type === 'low_balance';
                  return (
                    <li
                      key={ntf.id}
                      className={`px-5 py-4 transition-colors ${
                        ntf.read
                          ? 'bg-white'
                          : isUrgent
                          ? 'bg-red-50/70'
                          : 'bg-[#1A2D62]/[0.04]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-bold ${
                              isUrgent && !ntf.read
                                ? 'text-[#D9384A]'
                                : 'text-[#1A2D62]'
                            }`}
                          >
                            {ntf.title}
                          </p>
                          <p className="text-sm text-[#1B2438]/90 mt-0.5 leading-snug">
                            {ntf.message}
                          </p>
                          <p className="text-xs text-[#647087] mt-1.5 tabular-nums">
                            {formatDateTime(ntf.createdAt)}
                            {!ntf.read && ' · Unread'}
                          </p>
                        </div>
                        {!ntf.read && (
                          <button
                            type="button"
                            onClick={() => onMarkRead(ntf.id)}
                            className="btn-press text-xs font-semibold text-[#D9384A] hover:underline underline-offset-2 shrink-0 cursor-pointer"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )
          ) : (
            <div className="p-5 space-y-6 animate-fade-up">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#1A2D62]">Default Reminder Time</h3>
                <p className="text-xs text-[#647087]">
                  Choose when to show simulated booking reminders before the meal request deadline.
                </p>

                <div className="space-y-2">
                  {(
                    [
                      { id: '1h', label: '1 hour before the deadline' },
                      { id: '30m', label: '30 minutes before the deadline' },
                      { id: 'custom', label: 'Custom time' },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer text-sm ${
                        reminderOption === opt.id
                          ? 'bg-[#1A2D62]/[0.05] border-[#1A2D62]/30 text-[#1A2D62] font-medium'
                          : 'border-slate-200 hover:bg-[#F8FAFC] text-[#1B2438]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="default-reminder-pref"
                        checked={reminderOption === opt.id}
                        onChange={() =>
                          onUpdateReminderPref(opt.id, customReminderTime)
                        }
                        className="accent-[#D9384A] w-4 h-4"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>

                {reminderOption === 'custom' && (
                  <div className="pt-1 animate-fade-in">
                    <label
                      htmlFor="settings-custom-time"
                      className="block text-xs font-medium text-[#1B2438] mb-1"
                    >
                      Custom reminder time
                    </label>
                    <input
                      id="settings-custom-time"
                      type="time"
                      value={customReminderTime}
                      onChange={(e) =>
                        onUpdateReminderPref('custom', e.target.value)
                      }
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8FAFC] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A2D62]/25"
                    />
                  </div>
                )}
              </div>

              <div className="pt-5 border-t border-slate-100 space-y-3">
                <h3 className="text-sm font-bold text-[#1A2D62]">Alert Channels</h3>
                <div className="bg-red-50/90 border border-red-200 rounded-2xl p-4 text-sm font-medium text-[#1B2438]">
                  SMS and WhatsApp alerts will be sent in the full version.
                </div>
                <p className="text-xs text-[#647087] leading-relaxed">
                  This prototype simulates alerts locally inside the browser for token bookings, cancellations, staff collections, low balance, and upcoming deadlines.
                </p>

                <button
                  type="button"
                  onClick={onTriggerTestReminder}
                  className="btn-press w-full px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#D9384A] to-[#B62839] hover:from-[#EF4D5F] hover:to-[#C82E40] rounded-xl cursor-pointer min-h-[44px] shadow-xs"
                >
                  Simulate 9 PM Breakfast Reminder
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
