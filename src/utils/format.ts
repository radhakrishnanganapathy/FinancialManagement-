import { LangMode } from '../types/app';

export function formatINR(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(abs);
  return amount < 0 ? `-₹${formatted}` : `₹${formatted}`;
}

export function formatCompactINR(amount: number): string {
  if (Math.abs(amount) >= 100000) {
    return `₹${(amount / 100000).toFixed(2).replace(/\.00$/, '')}L`;
  }
  if (Math.abs(amount) >= 1000) {
    return `₹${(amount / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return formatINR(amount);
}

const LABELS: Record<string, { en: string; ta: string }> = {
  appName: { en: 'FAMILY MANAGER', ta: 'குடும்ப மேலாளர் (Family Manager)' },
  overview: { en: 'Overview', ta: 'பொதுப் பார்வை (Overview)' },
  home: { en: 'Home', ta: 'வீடு (Home)' },
  business: { en: 'Business', ta: 'வணிகம் (Business)' },
  farm: { en: 'Farm', ta: 'விவசாயம் (Farm)' },
  outstandingLoans: { en: 'Outstanding loans', ta: 'நிலுவைக் கடன்கள்' },
  upcomingDues: { en: 'Upcoming loan dues', ta: 'வரவிருக்கும் தவணைகள்' },
  incomeReceived: { en: 'Income received', ta: 'பெற்ற வருமானம்' },
  incomeNotReceived: { en: 'Income not received', ta: 'வரவேண்டிய தொகை' },
  expensesPaid: { en: 'Expenses paid', ta: 'செலவுகள்' },
  netCash: { en: 'Net operating cash', ta: 'நிகர பண வரவு' },
  settings: { en: 'Settings', ta: 'அமைப்புகள்' },
};

export function t(key: string, lang: LangMode): string {
  const entry = LABELS[key];
  if (!entry) return key;
  return entry[lang];
}
