import { CSSProperties, FormEvent, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
  Utensils,
  Wrench,
} from 'lucide-react';
import { DEMO_ACCOUNTS } from '../data/seed';
import { SessionUser, UserRole } from '../types';

interface LoginViewProps {
  onLogin: (user: SessionUser) => void;
}

const PREVIEW_DISHES = [
  {
    src: '/src/assets/images/dish_chicken_pallipalayam_1797656833300.jpg',
    label: 'Chicken Pallipalayam',
    price: '₹80',
  },
  {
    src: '/src/assets/images/dish_paneer_1797656834873.jpg',
    label: 'Paneer Special',
    price: '₹60',
  },
  {
    src: '/src/assets/images/dish_chilli_gobi_1797656832773.jpg',
    label: 'Chilli Gobi',
    price: '₹40',
  },
];

export function LoginView({ onLogin }: LoginViewProps) {
  const [selectedMode, setSelectedMode] = useState<UserRole>('student');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState(0);

  const triggerError = (msg: string) => {
    setError(msg);
    setErrorKey((prev) => prev + 1);
  };

  const handleModeSwitch = (mode: UserRole) => {
    setSelectedMode(mode);
    setUserId('');
    setPassword('');
    setError(null);
  };

  const fillDemoAccount = (mode: UserRole, id: string, pwd: string) => {
    setSelectedMode(mode);
    setUserId(id);
    setPassword(pwd);
    setError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedId = userId.trim();

    if (selectedMode === 'student') {
      if (!/^\d{12}$/.test(trimmedId)) {
        triggerError('College ID must be exactly 12 digits.');
        return;
      }

      const student = DEMO_ACCOUNTS.find(
        (acc) => acc.role === 'student' && acc.id === trimmedId
      );

      if (!student) {
        triggerError('Not a registered hostel student');
        return;
      }

      if (password !== student.password) {
        triggerError('Invalid credentials');
        return;
      }

      onLogin({
        id: student.id,
        name: student.name,
        role: student.role,
        hostel: student.hostel,
        room: student.room,
        roomOrDept: student.roomOrDept,
      });
      return;
    }

    const staff = DEMO_ACCOUNTS.find(
      (acc) => acc.role === 'staff' && acc.id.toUpperCase() === trimmedId.toUpperCase()
    );

    if (!staff || password !== staff.password) {
      triggerError('Invalid credentials');
      return;
    }

    onLogin({
      id: staff.id,
      name: staff.name,
      role: staff.role,
      hostel: staff.hostel,
      room: staff.room,
      roomOrDept: staff.roomOrDept,
    });
  };

  const idLength = userId.trim().length;
  const idProgress = Math.min(100, (idLength / 12) * 100);

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      {/* Luminous Split Showcase */}
      <section className="hero-mesh relative overflow-hidden text-white flex-1 flex items-center">
        <div className="absolute inset-0 hero-grid-pattern opacity-60 pointer-events-none" aria-hidden="true" />
        <div
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#4F6CD2]/25 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-28 right-10 w-[28rem] h-[28rem] rounded-full bg-[#D9384A]/22 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Showcase Column */}
            <div className="lg:col-span-6 space-y-8 animate-fade-up">
              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08] headline-balance">
                  Campus living, effortlessly organized.
                </h1>
                <p className="text-base sm:text-lg text-white/80 max-w-lg leading-relaxed">
                  Book special-food QR tokens before cutoff, monitor vending machine stock in real time, and track hostel maintenance requests from one place.
                </p>
              </div>

              {/* Clean unboxed feature highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2 border-t border-white/15">
                <div className="space-y-1.5">
                  <Utensils className="w-4 h-4 text-[#FF8A95]" />
                  <p className="text-sm font-semibold text-white">QR Meal Tokens</p>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Book specials directly from your establishment wallet.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Clock className="w-4 h-4 text-[#FF8A95]" />
                  <p className="text-sm font-semibold text-white">Live Stock View</p>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Check all 3 hostel vending machines before you walk down.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Wrench className="w-4 h-4 text-[#FF8A95]" />
                  <p className="text-sm font-semibold text-white">Fast Maintenance</p>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Report issues with photos and follow staff remarks.
                  </p>
                </div>
              </div>

              {/* Appetizing Food Preview Trio */}
              <div className="hidden sm:grid grid-cols-3 gap-3.5 pt-2">
                {PREVIEW_DISHES.map((dish, idx) => (
                  <div
                    key={dish.label}
                    style={{ '--stagger': idx + 2 } as CSSProperties}
                    className={`stagger-item group relative rounded-2xl overflow-hidden border border-white/18 bg-white/10 backdrop-blur-sm shadow-[0_18px_36px_-18px_rgba(0,0,0,0.5)] ${
                      idx === 1 ? 'animate-float' : idx === 2 ? 'animate-float-delayed' : ''
                    }`}
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#1A2D62]">
                      <img
                        src={dish.src}
                        alt={dish.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3 pt-6 pb-2.5">
                      <p className="text-xs font-semibold text-white truncate">{dish.label}</p>
                      <p className="text-[11px] font-mono tabular-nums text-white/85">{dish.price}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Interactive Sign-In Column */}
            <div
              className="lg:col-span-6 lg:pl-6 animate-fade-up"
              style={{ animationDelay: '90ms' }}
            >
              <div className="bg-white text-[#1B2438] rounded-3xl p-6 sm:p-8 shadow-[0_30px_70px_-20px_rgba(8,15,38,0.55)] border border-white/60">
                <div className="space-y-1 mb-6">
                  <h2 className="text-2xl font-bold tracking-tight text-[#1A2D62]">
                    {selectedMode === 'student' ? 'Student Sign In' : 'Staff Sign In'}
                  </h2>
                  <p className="text-sm text-[#647087]">
                    {selectedMode === 'student'
                      ? 'Enter your 12-digit College ID and password to continue.'
                      : 'Enter your staff ID and password to manage hostel operations.'}
                  </p>
                </div>

                {/* Segmented Mode Toggle */}
                <div
                  role="tablist"
                  aria-label="Access mode"
                  className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#F1F4FA] rounded-2xl mb-6"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedMode === 'student'}
                    onClick={() => handleModeSwitch('student')}
                    className={`btn-press flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl whitespace-nowrap min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A2D62] ${
                      selectedMode === 'student'
                        ? 'bg-white text-[#1A2D62] shadow-[0_2px_10px_-2px_rgba(26,45,98,0.16)]'
                        : 'text-[#647087] hover:text-[#1A2D62]'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 shrink-0" />
                    <span>Student Mode</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedMode === 'staff'}
                    onClick={() => handleModeSwitch('staff')}
                    className={`btn-press flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl whitespace-nowrap min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A2D62] ${
                      selectedMode === 'staff'
                        ? 'bg-white text-[#1A2D62] shadow-[0_2px_10px_-2px_rgba(26,45,98,0.16)]'
                        : 'text-[#647087] hover:text-[#1A2D62]'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Staff Mode</span>
                  </button>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="login-id"
                        className="block text-sm font-medium text-[#1B2438]"
                      >
                        {selectedMode === 'student' ? 'College ID (12 digits)' : 'Staff ID'}
                      </label>
                      {selectedMode === 'student' && (
                        <span
                          className={`text-xs font-mono tabular-nums transition-colors ${
                            idLength === 12 ? 'text-emerald-600 font-semibold' : 'text-[#647087]'
                          }`}
                        >
                          {idLength} / 12
                        </span>
                      )}
                    </div>
                    <input
                      id="login-id"
                      type="text"
                      inputMode={selectedMode === 'student' ? 'numeric' : 'text'}
                      autoComplete="username"
                      maxLength={selectedMode === 'student' ? 12 : 20}
                      value={userId}
                      onChange={(e) => {
                        setUserId(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder={selectedMode === 'student' ? '715526243105' : 'STAFF01'}
                      className="w-full px-4 py-3 text-sm font-mono tabular-nums bg-[#F8FAFC] border border-slate-200 rounded-xl text-[#1B2438] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A2D62]/25 focus:border-[#1A2D62] transition-all min-h-[46px]"
                    />
                    {selectedMode === 'student' && (
                      <div className="h-1 w-full bg-slate-100 rounded-full mt-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-200 ${
                            idLength === 12 ? 'bg-emerald-500' : 'bg-[#1A2D62]/65'
                          }`}
                          style={{ width: `${idProgress}%` }}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-sm font-medium text-[#1B2438] mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="Enter password"
                        className="w-full pl-4 pr-12 py-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl text-[#1B2438] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A2D62]/25 focus:border-[#1A2D62] transition-all min-h-[46px]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="btn-press absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#647087] hover:text-[#1A2D62] hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div
                      key={errorKey}
                      role="alert"
                      className="animate-shake px-4 py-3 text-sm font-medium text-[#C81E2E] bg-red-50 border border-red-200 rounded-xl"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn-press group w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#D9384A] to-[#B62839] hover:from-[#EF4D5F] hover:to-[#C82E40] rounded-xl shadow-[0_10px_24px_-8px_rgba(217,56,74,0.6)] hover:shadow-[0_14px_28px_-8px_rgba(217,56,74,0.72)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9384A] focus-visible:ring-offset-2 min-h-[48px] cursor-pointer"
                  >
                    <span>{selectedMode === 'student' ? 'Sign In as Student' : 'Sign In as Staff'}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </form>

                {/* Demo Accounts Quick Fill */}
                <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5">
                  <p className="text-xs font-semibold text-[#647087]">Quick demo access</p>
                  <div className="divide-y divide-slate-100">
                    {DEMO_ACCOUNTS.map((acc) => {
                      const isSelected = userId === acc.id && selectedMode === acc.role;
                      return (
                        <div
                          key={acc.id}
                          className={`flex items-center justify-between gap-3 py-2.5 px-2 -mx-2 rounded-xl transition-colors ${
                            isSelected ? 'bg-[#1A2D62]/[0.05]' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0 text-sm">
                            <span className="font-semibold text-[#1B2438]">
                              {acc.name}
                            </span>
                            <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                            <span className="text-xs text-[#647087]">
                              {acc.role === 'student' ? 'Student' : 'Staff'}
                            </span>
                            <div className="text-xs font-mono tabular-nums text-[#647087] mt-0.5">
                              {acc.id} / {acc.password}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => fillDemoAccount(acc.role, acc.id, acc.password)}
                            className={`btn-press px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                              isSelected
                                ? 'bg-[#1A2D62] text-white'
                                : 'text-[#D9384A] bg-red-50 hover:bg-[#D9384A] hover:text-white'
                            }`}
                          >
                            {isSelected ? 'Filled' : 'Use'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
