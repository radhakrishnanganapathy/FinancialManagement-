export type ModuleId = 'overview' | 'home' | 'business' | 'farm';
export type DateRangePreset = 'today' | '7d' | 'month' | 'year' | 'custom';
export type ThemeMode = 'light' | 'dark';
export type LangMode = 'en' | 'ta';

export type HomeTab = 'dashboard' | 'transactions' | 'loans' | 'savings' | 'assets' | 'reports';
export type BusinessTab = 'dashboard' | 'sales' | 'customers' | 'production' | 'employees' | 'expenses' | 'reports';
export type FarmTab = 'dashboard' | 'lands' | 'cultivation' | 'harvest' | 'water' | 'issues' | 'reports';

export interface HomeTransaction {
  id: string;
  date: string;
  kind: 'income' | 'expense' | 'loan' | 'savings';
  category: string;
  subcategory: string;
  account: string;
  amount: number;
  notes?: string;
  voided?: boolean;
}

export type LoanType =
  | 'Gold Loan'
  | 'Bank EMI'
  | 'Private Interest-Only'
  | 'Interest-Free'
  | 'Magalir Sangam / SHG'
  | 'Thandal';

export interface LoanItem {
  id: string;
  type: LoanType;
  lender: string;
  startDate: string;
  originalPrincipal: number;
  outstandingPrincipal: number;
  rateLabel: string;
  maturityDate?: string;
  nextDueDate?: string;
  nextDueAmount: number;
  paymentMode: 'Scheduled' | 'Manual';
  scheduleDay?: number;
  tenureMonths?: number;
  goldWeightGrams?: number;
  jewelleryDetails?: string;
  shgGroup?: string;
  shgSavingsAmount?: number;
  thandalFrequency?: 'Daily' | 'Weekly' | 'Monthly';
  upfrontDeduction?: number;
  interestBasis?: 'Reducing' | 'Original';
  status: 'Active' | 'Due Soon' | 'Overdue (Auction Risk)' | 'Settled';
  interestPaidYtd: number;
  notes: string;
}

export type SavingType =
  | 'Post Office'
  | 'Bank'
  | 'FD'
  | 'RD'
  | 'SIP'
  | 'MF'
  | 'Stocks'
  | 'Gold'
  | 'Chit Fund'
  | 'Sangam'
  | 'PF'
  | 'Other';

export type SavingMode = 'Scheduled' | 'Flexible' | 'Manual';

export interface SavingItem {
  id: string;
  name: string;
  type: SavingType;
  mode: SavingMode;
  amount: number;
  totalSaved: number;
  startDate: string;
  endDate?: string;
  interestRate?: string;
  dueDayOfMonth?: number;
  notes?: string;
}

export type AssetKind = 'Movable' | 'Non-Movable';
export type AssetStatus = 'Free' | 'Loan';

export interface AssetItem {
  id: string;
  name: string;
  kind: AssetKind;
  subType: string;
  currentValue: number;
  purchaseValue?: number;
  purchaseDate?: string;
  status: AssetStatus;
  linkedLoanName?: string;
  notes?: string;
}

export interface ProductStock {
  id: string;
  name: string;
  packSizeGrams: number;
  packedCount: number;
  looseKg: number;
  totalKg: number;
  shopRatePerKg: number;
  retailRatePerKg: number;
}

export interface ShopProfile {
  id: string;
  name: string;
  area: string;
  phone: string;
  lastSupplyDate: string | null;
  daysSinceSupply: number | null;
  pendingBalance: number;
  totalSalesMonth: number;
}

export interface BusinessSale {
  id: string;
  date: string;
  customerType: 'Shop' | 'Local';
  customerName: string;
  itemsSummary: string;
  totalKg: number;
  totalAmount: number;
  receivedAmount: number;
  status: 'Paid' | 'Partial' | 'Unpaid';
}

export interface EmployeeRow {
  id: string;
  name: string;
  payType: 'Daily' | 'Monthly';
  rate: number;
  todayStatus: 'Present' | 'Half-day' | 'Absent' | 'Paid Leave' | 'Holiday';
  overtimeHours: number;
  earnedMonth: number;
  paidMonth: number;
}

export interface LandPartition {
  id: string;
  landName: string;
  ownership: 'Own' | 'Leased-In';
  partitionName: string;
  area: string;
  usage: string;
  status: 'Active Crop' | 'Leased Out' | 'Fallow';
}

export interface CultivationCycle {
  id: string;
  crop: string;
  variety: string;
  location: string;
  area: string;
  type: 'Single-cycle' | 'Multiple harvest' | 'Perennial';
  plantedCountOrSeed: string;
  harvestUnit: string;
  harvestedToDate: string;
  expenses: number;
  revenue: number;
  status: 'Growing' | 'Harvesting' | 'Closed';
}

export interface CropIssue {
  id: string;
  date: string;
  category: string;
  affectedCrops: string;
  severity: 'Low' | 'Medium' | 'High';
  lossSummary: string;
  treatmentCost: number;
  compensationStatus: 'None' | 'Claimed' | 'Approved';
  status: 'Open' | 'Monitoring' | 'Closed';
}
