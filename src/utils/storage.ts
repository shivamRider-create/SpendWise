import type { Expense, ExpenseCategory, PaymentMethod } from '../types/expense';

const STORAGE_KEY = 'spendwise_expenses_v1';

function buildDateOffset(monthsAgo: number, day: number): string {
  const now = new Date();
  const targetMonth = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const maxDayInMonth = new Date(
    targetMonth.getFullYear(),
    targetMonth.getMonth() + 1,
    0
  ).getDate();

  // For current month, keep sample dates on or before today so they feel realistic
  const capDay =
    monthsAgo === 0 ? Math.min(now.getDate(), maxDayInMonth) : maxDayInMonth;
  const safeDay = Math.max(1, Math.min(day, capDay));

  const y = targetMonth.getFullYear();
  const m = String(targetMonth.getMonth() + 1).padStart(2, '0');
  const d = String(safeDay).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface SampleSeed {
  title: string;
  amount: number;
  category: ExpenseCategory;
  monthsAgo: number;
  day: number;
  paymentMethod: PaymentMethod;
  description: string;
}

const SAMPLE_SEEDS: SampleSeed[] = [
  // Current month
  {
    title: 'BigBasket Weekly Groceries',
    amount: 2480,
    category: 'Food',
    monthsAgo: 0,
    day: 3,
    paymentMethod: 'UPI',
    description: 'Fresh produce, dairy, oats, and pantry staples for the week.',
  },
  {
    title: 'Metro Smart Card Recharge',
    amount: 800,
    category: 'Transport',
    monthsAgo: 0,
    day: 2,
    paymentMethod: 'UPI',
    description: 'Monthly metro commute balance top-up.',
  },
  {
    title: 'System Design Book & Notes',
    amount: 1450,
    category: 'Education',
    monthsAgo: 0,
    day: 1,
    paymentMethod: 'Credit Card',
    description: 'Technical reference paperback and hardcover study notebook.',
  },
  {
    title: 'Third Wave Coffee & Lunch',
    amount: 640,
    category: 'Food',
    monthsAgo: 0,
    day: 4,
    paymentMethod: 'UPI',
    description: 'Working lunch and cold brew with colleagues.',
  },
  // 1 month ago
  {
    title: 'Apollo Pharmacy Wellness Order',
    amount: 1290,
    category: 'Health',
    monthsAgo: 1,
    day: 24,
    paymentMethod: 'Debit Card',
    description: 'Multivitamins, first-aid supplies, and prescription refill.',
  },
  {
    title: 'PVR IMAX Weekend Screening',
    amount: 1120,
    category: 'Entertainment',
    monthsAgo: 1,
    day: 19,
    paymentMethod: 'Credit Card',
    description: 'Two IMAX tickets and refreshments.',
  },
  {
    title: 'Uniqlo Linen Shirt & Essentials',
    amount: 3490,
    category: 'Shopping',
    monthsAgo: 1,
    day: 14,
    paymentMethod: 'Credit Card',
    description: 'Workwear casual shirt and socks pack.',
  },
  {
    title: 'Uber Intercity Airport Cab',
    amount: 1380,
    category: 'Transport',
    monthsAgo: 1,
    day: 9,
    paymentMethod: 'UPI',
    description: 'Morning cab ride to Terminal 2.',
  },
  {
    title: 'ACT Fibernet Broadband Bill',
    amount: 1179,
    category: 'Others',
    monthsAgo: 1,
    day: 5,
    paymentMethod: 'Net Banking',
    description: 'Monthly 300 Mbps fiber internet plan.',
  },
  // 2 months ago
  {
    title: 'Coursera Annual Lab Subscription',
    amount: 3999,
    category: 'Education',
    monthsAgo: 2,
    day: 22,
    paymentMethod: 'Credit Card',
    description: 'Cloud architecture and TypeScript engineering specialization.',
  },
  {
    title: 'Swiggy Family Dinner',
    amount: 1860,
    category: 'Food',
    monthsAgo: 2,
    day: 16,
    paymentMethod: 'UPI',
    description: 'Weekend North Indian dinner delivery.',
  },
  {
    title: 'Cult.fit Quarterly Renewal',
    amount: 4500,
    category: 'Health',
    monthsAgo: 2,
    day: 8,
    paymentMethod: 'Credit Card',
    description: 'Gym and group fitness studio membership renewal.',
  },
  // 3 months ago
  {
    title: 'Decathlon Running Shoes',
    amount: 2999,
    category: 'Shopping',
    monthsAgo: 3,
    day: 21,
    paymentMethod: 'Debit Card',
    description: 'Kalenji cushioned road running footwear.',
  },
  {
    title: 'IndianOil Fuel Refill',
    amount: 2200,
    category: 'Transport',
    monthsAgo: 3,
    day: 12,
    paymentMethod: 'UPI',
    description: 'Full tank petrol refill for weekend highway drive.',
  },
  {
    title: 'Spotify & Streaming Bundle',
    amount: 799,
    category: 'Entertainment',
    monthsAgo: 3,
    day: 4,
    paymentMethod: 'Credit Card',
    description: 'Monthly music and streaming video subscriptions.',
  },
  // 4 months ago
  {
    title: 'Annual Dental Cleaning',
    amount: 2100,
    category: 'Health',
    monthsAgo: 4,
    day: 18,
    paymentMethod: 'Cash',
    description: 'Routine dental scaling and consultation.',
  },
  {
    title: 'Zomato Office Team Snacks',
    amount: 1420,
    category: 'Food',
    monthsAgo: 4,
    day: 11,
    paymentMethod: 'UPI',
    description: 'Evening snacks and tea for sprint review.',
  },
  {
    title: 'Electricity Utility Bill',
    amount: 2650,
    category: 'Others',
    monthsAgo: 4,
    day: 6,
    paymentMethod: 'Net Banking',
    description: 'BESCOM monthly residential electricity payment.',
  },
  // 5 months ago
  {
    title: 'Mechanical Keyboard Keycaps',
    amount: 2350,
    category: 'Shopping',
    monthsAgo: 5,
    day: 25,
    paymentMethod: 'Credit Card',
    description: 'PBT double-shot keycap set for home desk setup.',
  },
  {
    title: 'Stand-up Comedy Live Show',
    amount: 1598,
    category: 'Entertainment',
    monthsAgo: 5,
    day: 15,
    paymentMethod: 'UPI',
    description: 'Two front-row auditorium passes.',
  },
  {
    title: 'Udemy Rust & Systems Course',
    amount: 649,
    category: 'Education',
    monthsAgo: 5,
    day: 7,
    paymentMethod: 'Debit Card',
    description: 'Self-paced systems programming video course.',
  },
];

export function generateSampleExpenses(): Expense[] {
  const nowIso = new Date().toISOString();
  return SAMPLE_SEEDS.map((seed, index) => ({
    id: `exp_seed_${index + 1}_${Math.random().toString(36).slice(2, 7)}`,
    title: seed.title,
    amount: seed.amount,
    category: seed.category,
    date: buildDateOffset(seed.monthsAgo, seed.day),
    paymentMethod: seed.paymentMethod,
    description: seed.description,
    createdAt: nowIso,
    updatedAt: nowIso,
  })).sort((a, b) => b.date.localeCompare(a.date));
}

export function loadExpenses(): Expense[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = generateSampleExpenses();
      saveExpenses(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is Expense =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.amount === 'number' &&
        typeof item.date === 'string'
    );
  } catch {
    return generateSampleExpenses();
  }
}

export function saveExpenses(expenses: Expense[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    return true;
  } catch {
    return false;
  }
}

export function resetToSampleExpenses(): Expense[] {
  const seeded = generateSampleExpenses();
  saveExpenses(seeded);
  return seeded;
}
