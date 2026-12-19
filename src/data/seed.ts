import {
  AppNotification,
  Complaint,
  FoodToken,
  MenuItem,
  VendingMachine,
  WalletTransaction,
} from '../types';

export interface DemoAccount {
  id: string;
  password: string;
  name: string;
  role: 'student' | 'staff';
  hostel: string;
  room: string;
  roomOrDept: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: '715526243105',
    password: '1234',
    name: 'Arjun Nair',
    role: 'student',
    hostel: 'Main Hostel',
    room: 'A206',
    roomOrDept: 'Main Hostel · A206',
  },
  {
    id: '715526243106',
    password: '1234',
    name: 'Priya Menon',
    role: 'student',
    hostel: 'Main Hostel',
    room: 'B312',
    roomOrDept: 'Main Hostel · B312',
  },
  {
    id: 'STAFF01',
    password: '1234',
    name: 'Suresh Kumar',
    role: 'staff',
    hostel: 'Main Hostel',
    room: 'Office',
    roomOrDept: 'Hostel Warden Office',
  },
];

export const TOKEN_MENU_ITEMS: MenuItem[] = [
  {
    id: 'menu-chilli-gobi',
    name: 'Chilli Gobi',
    price: 40,
    categories: ['Lunch', 'Dinner', 'Snacks'],
    availableMeals: ['Lunch', 'Dinner'],
    defaultMeal: 'Dinner',
    subtitle: 'Crispy cauliflower tossed in spicy garlic sauce',
    accentTone: 'amber',
    veg: true,
    imageUrl: '/src/assets/images/dish_chilli_gobi_1797656832773.jpg',
  },
  {
    id: 'menu-chicken-pallipalayam',
    name: 'Chicken Pallipalayam/Chetinad',
    price: 80,
    categories: ['Lunch', 'Dinner'],
    availableMeals: ['Lunch', 'Dinner'],
    defaultMeal: 'Dinner',
    subtitle: 'Kongu-style roasted spice chicken special',
    accentTone: 'rose',
    veg: false,
    imageUrl: '/src/assets/images/dish_chicken_pallipalayam_1797656833300.jpg',
  },
  {
    id: 'menu-mushroom-pallipalayam',
    name: 'Mushroom Pallipalayam',
    price: 40,
    categories: ['Lunch', 'Dinner'],
    availableMeals: ['Lunch', 'Dinner'],
    defaultMeal: 'Dinner',
    subtitle: 'Sauteed mushrooms with red chilli and coconut',
    accentTone: 'emerald',
    veg: true,
    imageUrl: '/src/assets/images/dish_mushroom_pallipalayam_1797656834129.jpg',
  },
  {
    id: 'menu-omelette',
    name: 'Omelette',
    price: 10,
    categories: ['Breakfast', 'Lunch', 'Dinner', 'Snacks'],
    availableMeals: ['Breakfast', 'Lunch', 'Dinner'],
    defaultMeal: 'Breakfast',
    subtitle: 'Fresh farm egg omelette with onion & pepper',
    accentTone: 'amber',
    veg: false,
    imageUrl: '/src/assets/images/dish_omelette_1797656834496.jpg',
  },
  {
    id: 'menu-boiled-egg',
    name: 'Boiled Egg/Egg Kurma',
    price: 10,
    categories: ['Breakfast', 'Lunch', 'Dinner'],
    availableMeals: ['Breakfast', 'Lunch', 'Dinner'],
    defaultMeal: 'Breakfast',
    subtitle: 'Steamed egg or spiced South Indian egg kurma',
    accentTone: 'blue',
    veg: false,
  },
  {
    id: 'menu-mutton-curry',
    name: 'Mutton Curry',
    price: 120,
    categories: ['Lunch', 'Dinner'],
    availableMeals: ['Lunch', 'Dinner'],
    defaultMeal: 'Lunch',
    subtitle: 'Slow-cooked tender mutton in homestyle gravy',
    accentTone: 'rose',
    veg: false,
    imageUrl: '/src/assets/images/dish_mutton_curry_1797656834315.jpg',
  },
  {
    id: 'menu-baby-corn',
    name: 'Baby Corn Manchurian',
    price: 60,
    categories: ['Lunch', 'Dinner', 'Snacks'],
    availableMeals: ['Lunch', 'Dinner'],
    defaultMeal: 'Dinner',
    subtitle: 'Golden fried baby corn in tangy soy glaze',
    accentTone: 'amber',
    veg: true,
  },
  {
    id: 'menu-paneer',
    name: 'Paneer',
    price: 60,
    categories: ['Lunch', 'Dinner'],
    availableMeals: ['Lunch', 'Dinner'],
    defaultMeal: 'Lunch',
    subtitle: 'Rich cottage cheese gravy with warm spices',
    accentTone: 'indigo',
    veg: true,
    imageUrl: '/src/assets/images/dish_paneer_1797656834873.jpg',
  },
  {
    id: 'menu-ice-cream',
    name: 'Ice Cream',
    price: 30,
    categories: ['Snacks', 'Dinner'],
    availableMeals: ['Lunch', 'Dinner'],
    defaultMeal: 'Dinner',
    subtitle: 'Chilled scoop cup (Vanilla / Chocolate)',
    accentTone: 'blue',
    veg: true,
  },
  {
    id: 'menu-milk',
    name: 'Milk',
    price: 15,
    categories: ['Breakfast', 'Dinner', 'Snacks'],
    availableMeals: ['Breakfast', 'Dinner'],
    defaultMeal: 'Breakfast',
    subtitle: 'Fresh boiled hot or cold toned milk glass',
    accentTone: 'slate',
    veg: true,
  },
];

export const STORAGE_KEYS = {
  session: 'itech_hostel_session_v3',
  tokens: 'itech_hostel_tokens_v3',
  deposits: 'itech_hostel_deposits_v3',
  transactions: 'itech_hostel_transactions_v3',
  notifications: 'itech_hostel_notifications_v3',
  machines: 'itech_hostel_machines_v3',
  complaints: 'itech_hostel_complaints_v3',
  reminderPref: 'itech_hostel_reminder_pref_v3',
};

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

export function createInitialDeposits(): Record<string, number> {
  return {
    '715526243105': 0,
    '715526243106': 0,
  };
}

export function createInitialTransactions(): WalletTransaction[] {
  return [
    {
      id: 'tx-init-1',
      studentId: '715526243105',
      label: 'Establishment allotment',
      amount: 55000,
      balanceAfter: 55000,
      createdAt: hoursAgo(120),
    },
    {
      id: 'tx-init-2',
      studentId: '715526243105',
      tokenCode: 'IT-4104',
      label: 'Snacks (Evening · 19-12-2026) cancelled & refunded',
      amount: 30,
      balanceAfter: 55000,
      createdAt: hoursAgo(40),
    },
    {
      id: 'tx-init-3',
      studentId: '715526243105',
      tokenCode: 'IT-4102',
      label: 'Egg Token (Qty 2 · Lunch · 22-12-2026)',
      amount: -20,
      balanceAfter: 54980,
      createdAt: hoursAgo(28),
    },
    {
      id: 'tx-init-4',
      studentId: '715526243105',
      tokenCode: 'IT-4103',
      label: 'Chicken (Qty 1 · Dinner · 22-12-2026)',
      amount: -80,
      balanceAfter: 54900,
      createdAt: hoursAgo(14),
    },
    {
      id: 'tx-init-5',
      studentId: '715526243105',
      tokenCode: 'IT-4101',
      label: 'Mushroom (Qty 1 · Dinner · 24-12-2026)',
      amount: -40,
      balanceAfter: 54860,
      createdAt: hoursAgo(6),
    },
    {
      id: 'tx-init-6',
      studentId: '715526243106',
      label: 'Establishment allotment',
      amount: 55000,
      balanceAfter: 55000,
      createdAt: hoursAgo(120),
    },
    {
      id: 'tx-init-7',
      studentId: '715526243106',
      tokenCode: 'IT-4105',
      label: 'Paneer (Qty 1 · Lunch · 23-12-2026)',
      amount: -60,
      balanceAfter: 54940,
      createdAt: hoursAgo(10),
    },
  ];
}

export function createInitialTokens(): FoodToken[] {
  return [
    {
      id: 'tok-4101',
      tokenCode: 'IT-4101',
      studentId: '715526243105',
      studentName: 'Arjun Nair',
      itemName: 'Mushroom',
      date: '2026-12-24',
      meal: 'Dinner',
      quantity: 1,
      unitPrice: 40,
      totalPrice: 40,
      status: 'Active',
      reminderOption: '1h',
      reminderTime: '14:00',
      reminderTriggered: false,
      createdAt: hoursAgo(6),
      updatedAt: hoursAgo(6),
    },
    {
      id: 'tok-4102',
      tokenCode: 'IT-4102',
      studentId: '715526243105',
      studentName: 'Arjun Nair',
      itemName: 'Egg Token',
      date: '2026-12-22',
      meal: 'Lunch',
      quantity: 2,
      unitPrice: 10,
      totalPrice: 20,
      status: 'Used',
      reminderOption: '30m',
      reminderTime: '08:30',
      reminderTriggered: true,
      createdAt: hoursAgo(28),
      updatedAt: hoursAgo(8),
    },
    {
      id: 'tok-4103',
      tokenCode: 'IT-4103',
      studentId: '715526243105',
      studentName: 'Arjun Nair',
      itemName: 'Chicken',
      date: '2026-12-22',
      meal: 'Dinner',
      quantity: 1,
      unitPrice: 80,
      totalPrice: 80,
      status: 'Active',
      reminderOption: '1h',
      reminderTime: '14:00',
      reminderTriggered: false,
      createdAt: hoursAgo(14),
      updatedAt: hoursAgo(14),
    },
    {
      id: 'tok-4104',
      tokenCode: 'IT-4104',
      studentId: '715526243105',
      studentName: 'Arjun Nair',
      itemName: 'Snacks',
      date: '2026-12-19',
      meal: 'Evening',
      quantity: 1,
      unitPrice: 30,
      totalPrice: 30,
      status: 'Cancelled',
      reminderOption: '30m',
      reminderTime: '15:30',
      reminderTriggered: true,
      createdAt: hoursAgo(50),
      updatedAt: hoursAgo(40),
    },
    {
      id: 'tok-4105',
      tokenCode: 'IT-4105',
      studentId: '715526243106',
      studentName: 'Priya Menon',
      itemName: 'Paneer',
      date: '2026-12-23',
      meal: 'Lunch',
      quantity: 1,
      unitPrice: 60,
      totalPrice: 60,
      status: 'Active',
      reminderOption: '1h',
      reminderTime: '08:00',
      reminderTriggered: false,
      createdAt: hoursAgo(10),
      updatedAt: hoursAgo(10),
    },
  ];
}

export function createInitialNotifications(): AppNotification[] {
  return [
    {
      id: 'ntf-1',
      studentId: '715526243105',
      type: 'booked',
      title: 'Token booked',
      message: 'Mushroom (Qty 1, Dinner) confirmed for 24-12-2026. Token IT-4101.',
      read: false,
      createdAt: hoursAgo(6),
    },
    {
      id: 'ntf-2',
      studentId: '715526243105',
      type: 'collected',
      title: 'Token collected',
      message: 'Egg Token (IT-4102, Qty 2) was marked collected by hostel staff.',
      read: false,
      createdAt: hoursAgo(8),
    },
    {
      id: 'ntf-3',
      studentId: '715526243105',
      type: 'cancelled',
      title: 'Token cancelled & refunded',
      message: 'Snacks (IT-4104, 19-12-2026) cancelled. ₹30 refunded to Token Balance.',
      read: true,
      createdAt: hoursAgo(40),
    },
    {
      id: 'ntf-4',
      studentId: '715526243106',
      type: 'booked',
      title: 'Token booked',
      message: 'Paneer (Qty 1, Lunch) confirmed for 23-12-2026. Token IT-4105.',
      read: false,
      createdAt: hoursAgo(10),
    },
  ];
}

export function createInitialMachines(): VendingMachine[] {
  return [
    {
      id: 'vm-1',
      name: 'Vending Machine 1',
      location: 'Block A · Ground Floor Lobby',
      status: 'Working',
      lastUpdated: hoursAgo(2),
      items: [
        { id: 'vm1-i1', name: 'Bottled Water (500 ml)', category: 'Beverage', price: 20, count: 14, maxCapacity: 20 },
        { id: 'vm1-i2', name: 'Cold Coffee Can', category: 'Beverage', price: 45, count: 8, maxCapacity: 12 },
        { id: 'vm1-i3', name: 'Masala Potato Chips', category: 'Snack', price: 20, count: 11, maxCapacity: 16 },
        { id: 'vm1-i4', name: 'Oatmeal Cookies', category: 'Snack', price: 30, count: 6, maxCapacity: 12 },
        { id: 'vm1-i5', name: 'Roasted Peanut Bar', category: 'Energy', price: 25, count: 9, maxCapacity: 12 },
      ],
    },
    {
      id: 'vm-2',
      name: 'Vending Machine 2',
      location: 'Block B · Reading Hall',
      status: 'Out of stock',
      lastUpdated: hoursAgo(5),
      items: [
        { id: 'vm2-i1', name: 'Bottled Water (500 ml)', category: 'Beverage', price: 20, count: 0, maxCapacity: 20 },
        { id: 'vm2-i2', name: 'Lemon Soda', category: 'Beverage', price: 30, count: 0, maxCapacity: 12 },
        { id: 'vm2-i3', name: 'Salted Trail Mix', category: 'Snack', price: 40, count: 0, maxCapacity: 12 },
        { id: 'vm2-i4', name: 'Cup Noodles (Veg)', category: 'Meal', price: 50, count: 0, maxCapacity: 10 },
        { id: 'vm2-i5', name: 'Dark Chocolate Bar', category: 'Snack', price: 35, count: 0, maxCapacity: 12 },
      ],
    },
    {
      id: 'vm-3',
      name: 'Vending Machine 3',
      location: 'Mess Annex · East Entrance',
      status: 'Not working',
      lastUpdated: hoursAgo(9),
      items: [
        { id: 'vm3-i1', name: 'Flavored Milk (Badam)', category: 'Beverage', price: 30, count: 5, maxCapacity: 12 },
        { id: 'vm3-i2', name: 'Orange Juice Pack', category: 'Beverage', price: 25, count: 7, maxCapacity: 14 },
        { id: 'vm3-i3', name: 'Whole Wheat Biscuits', category: 'Snack', price: 20, count: 10, maxCapacity: 15 },
        { id: 'vm3-i4', name: 'Protein Bar', category: 'Energy', price: 60, count: 4, maxCapacity: 10 },
        { id: 'vm3-i5', name: 'Electrolyte Drink', category: 'Beverage', price: 35, count: 3, maxCapacity: 12 },
      ],
    },
  ];
}

export function createInitialComplaints(): Complaint[] {
  return [
    {
      id: 'cmp-201',
      studentId: '715526243105',
      studentName: 'Arjun Nair',
      room: 'Main Hostel · A206',
      title: 'Flickering ceiling tube light',
      description: 'The main tube light above the study desk has been flickering continuously since last evening and switches off every few minutes.',
      category: 'Electrical',
      priority: 'High',
      status: 'In progress',
      photoDataUrl: null,
      remark: 'Electrician scheduled to replace the starter and tube today.',
      createdAt: hoursAgo(14),
      updatedAt: hoursAgo(3),
    },
    {
      id: 'cmp-202',
      studentId: '715526243106',
      studentName: 'Priya Menon',
      room: 'Main Hostel · B312',
      title: 'Leaking washroom tap on 3rd floor',
      description: 'The cold-water tap near the east washbasin does not shut completely and water keeps dripping onto the floor.',
      category: 'Plumbing',
      priority: 'High',
      status: 'Under review',
      photoDataUrl: null,
      remark: 'Plumber assigned for morning inspection.',
      createdAt: hoursAgo(22),
      updatedAt: hoursAgo(8),
    },
    {
      id: 'cmp-203',
      studentId: '715526243105',
      studentName: 'Arjun Nair',
      room: 'Main Hostel · A206',
      title: 'Cold sambar served during dinner',
      description: 'Dinner sambar was lukewarm by 8:15 PM on Tuesday. Please keep the warmer switched on for the late batch.',
      category: 'Food',
      priority: 'Medium',
      status: 'Submitted',
      photoDataUrl: null,
      remark: '',
      createdAt: hoursAgo(30),
      updatedAt: hoursAgo(30),
    },
    {
      id: 'cmp-204',
      studentId: '715526243106',
      studentName: 'Priya Menon',
      room: 'Main Hostel · B312',
      title: 'Corridor sweeping missed on wing B',
      description: 'The staircase landing between the 2nd and 3rd floors has dust and fallen leaves near the notice board.',
      category: 'Cleanliness',
      priority: 'Low',
      status: 'Resolved',
      photoDataUrl: null,
      remark: 'Housekeeping cleaned the wing B corridor and landing.',
      createdAt: hoursAgo(52),
      updatedAt: hoursAgo(26),
    },
  ];
}

export function loadFromStorage<T>(key: string, fallback: () => T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      const initial = fallback();
      window.localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function generateTokenCode(existingCodes: string[]): string {
  const used = new Set(existingCodes);
  for (let i = 0; i < 30; i += 1) {
    const num = Math.floor(4200 + Math.random() * 5700);
    const code = `IT-${num}`;
    if (!used.has(code)) return code;
  }
  return `IT-${Date.now().toString().slice(-4)}`;
}

export function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxWidth = 800;
        const maxHeight = 600;
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
