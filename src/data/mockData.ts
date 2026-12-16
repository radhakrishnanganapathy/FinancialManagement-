import {
  AssetItem,
  BusinessSale,
  CropIssue,
  CultivationCycle,
  EmployeeRow,
  HomeTransaction,
  LandPartition,
  LoanItem,
  ProductStock,
  SavingItem,
  ShopProfile,
} from '../types/app';

export const INITIAL_HOME_TRANSACTIONS: HomeTransaction[] = [
  { id: 'ht1', date: '2026-12-15', kind: 'expense', category: 'Food & groceries', subcategory: 'Vegetables & milk', account: 'Cash', amount: 640, notes: 'Morning market' },
  { id: 'ht2', date: '2026-12-14', kind: 'expense', category: 'Utilities', subcategory: 'EB Bill', account: 'Indian Bank', amount: 1850, notes: 'Bi-monthly home EB' },
  { id: 'ht3', date: '2026-12-12', kind: 'income', category: 'Salary', subcategory: 'Monthly salary', account: 'Indian Bank', amount: 25000, notes: 'December salary' },
  { id: 'ht4', date: '2026-12-10', kind: 'expense', category: 'Health', subcategory: 'Medicine', account: 'Cash', amount: 920, notes: 'Pharmacy' },
  { id: 'ht5', date: '2026-12-08', kind: 'expense', category: 'Transport', subcategory: 'Fuel', account: 'Cash', amount: 1100, notes: 'Two-wheeler petrol' },
  { id: 'ht6', date: '2026-12-05', kind: 'savings', category: 'Savings', subcategory: 'RD Deposit', account: 'Indian Bank → Post Office RD', amount: 5000, notes: 'Monthly RD' },
  { id: 'ht7', date: '2026-12-04', kind: 'loan', category: 'Loan Payment', subcategory: 'HDFC EMI', account: 'Indian Bank', amount: 7850, notes: 'Principal ₹5,400 + Interest ₹2,450' },
  { id: 'ht8', date: '2026-12-03', kind: 'expense', category: 'Family / social', subcategory: 'Festival / gift', account: 'Cash', amount: 2500, notes: 'Relative function' },
];

export const INITIAL_LOANS: LoanItem[] = [
  {
    id: 'l1',
    type: 'Gold Loan',
    lender: 'Indian Bank (Agri Gold)',
    startDate: '2026-02-10',
    originalPrincipal: 180000,
    outstandingPrincipal: 180000,
    rateLabel: '9.0% / yr (11 mo)',
    maturityDate: '2027-01-10',
    nextDueDate: '2027-01-10',
    nextDueAmount: 13500,
    paymentMode: 'Manual',
    goldWeightGrams: 32,
    jewelleryDetails: '24g necklace + 8g bangles',
    status: 'Due Soon',
    interestPaidYtd: 4200,
    notes: '24g necklace + 8g bangles; maturity reminder active',
  },
  {
    id: 'l2',
    type: 'Bank EMI',
    lender: 'HDFC Personal Loan',
    startDate: '2024-06-01',
    originalPrincipal: 250000,
    outstandingPrincipal: 145000,
    rateLabel: '14.5% / yr (Reducing)',
    maturityDate: '2027-06-01',
    nextDueDate: '2026-12-20',
    nextDueAmount: 7850,
    paymentMode: 'Scheduled',
    scheduleDay: 20,
    tenureMonths: 36,
    status: 'Active',
    interestPaidYtd: 18900,
    notes: 'Auto-debit on 20th; lender split overrides estimate',
  },
  {
    id: 'l3',
    type: 'Private Interest-Only',
    lender: 'Selvam Finance',
    startDate: '2025-09-01',
    originalPrincipal: 100000,
    outstandingPrincipal: 75000,
    rateLabel: '2.0% / month (Reducing)',
    nextDueDate: '2027-01-01',
    nextDueAmount: 1500,
    paymentMode: 'Manual',
    interestBasis: 'Reducing',
    status: 'Active',
    interestPaidYtd: 19500,
    notes: '₹25,000 principal repaid in Oct; monthly interest reduced to ₹1,500',
  },
  {
    id: 'l4',
    type: 'Magalir Sangam / SHG',
    lender: 'Thenral Magalir Kuzhu',
    startDate: '2026-04-05',
    originalPrincipal: 50000,
    outstandingPrincipal: 30000,
    rateLabel: '1.0% / month',
    nextDueDate: '2026-12-18',
    nextDueAmount: 2650,
    paymentMode: 'Manual',
    shgGroup: 'Thenral SHG',
    shgSavingsAmount: 350,
    status: 'Due Soon',
    interestPaidYtd: 2400,
    notes: 'Split: ₹2,000 principal + ₹300 interest + ₹350 SHG savings',
  },
  {
    id: 'l5',
    type: 'Thandal',
    lender: 'Murugan Daily Collection',
    startDate: '2026-10-15',
    originalPrincipal: 25000,
    outstandingPrincipal: 12000,
    rateLabel: 'Weekly ₹1,250',
    nextDueDate: '2026-12-14',
    nextDueAmount: 1250,
    paymentMode: 'Manual',
    thandalFrequency: 'Weekly',
    upfrontDeduction: 2500,
    status: 'Overdue (Auction Risk)',
    interestPaidYtd: 2500,
    notes: '1 missed weekly installment (₹2,500 upfront deducted at start)',
  },
  {
    id: 'l6',
    type: 'Interest-Free',
    lender: 'Uncle Kumar',
    startDate: '2026-01-15',
    originalPrincipal: 20000,
    outstandingPrincipal: 8000,
    rateLabel: '0% (Flexible)',
    maturityDate: '2027-03-31',
    nextDueDate: '2027-01-31',
    nextDueAmount: 4000,
    paymentMode: 'Manual',
    status: 'Active',
    interestPaidYtd: 0,
    notes: 'Flexible repayment after Ulundhu harvest',
  },
];

export const INITIAL_SAVINGS: SavingItem[] = [
  {
    id: 'sav1',
    name: 'Post Office RD',
    type: 'RD',
    mode: 'Scheduled',
    amount: 5000,
    totalSaved: 45000,
    startDate: '2026-04-05',
    interestRate: '6.7%',
    dueDayOfMonth: 5,
    notes: 'Auto-saved on 5th of every month',
  },
  {
    id: 'sav2',
    name: 'Indian Bank FD',
    type: 'FD',
    mode: 'Flexible',
    amount: 50000,
    totalSaved: 50000,
    startDate: '2026-08-15',
    endDate: '2027-08-15',
    interestRate: '7.1%',
    notes: '1-year fixed deposit',
  },
  {
    id: 'sav3',
    name: 'Monthly Chit Fund',
    type: 'Chit Fund',
    mode: 'Manual',
    amount: 2500,
    totalSaved: 30000,
    startDate: '2026-01-10',
    notes: '12/20 installments paid',
  },
  {
    id: 'sav4',
    name: 'Thenral Sangam Savings',
    type: 'Sangam',
    mode: 'Manual',
    amount: 350,
    totalSaved: 17500,
    startDate: '2025-06-01',
    notes: 'Monthly SHG thrift deposit',
  },
];

export const INITIAL_ASSETS: AssetItem[] = [
  {
    id: 'a1',
    name: 'Gold Necklace & Bangles (32g)',
    kind: 'Movable',
    subType: 'Gold / Jewellery',
    currentValue: 235000,
    purchaseValue: 185000,
    purchaseDate: '2023-05-12',
    status: 'Loan',
    linkedLoanName: 'Indian Bank (Agri Gold)',
    notes: '24g necklace + 8g bangles pledged',
  },
  {
    id: 'a2',
    name: 'Two-Wheeler (Honda Shine)',
    kind: 'Movable',
    subType: 'Vehicle',
    currentValue: 62000,
    purchaseValue: 94000,
    purchaseDate: '2022-03-20',
    status: 'Free',
    notes: 'TN-45-AB-1234',
  },
  {
    id: 'a3',
    name: 'Family House (Main Street)',
    kind: 'Non-Movable',
    subType: 'House / Building',
    currentValue: 2800000,
    purchaseValue: 1650000,
    purchaseDate: '2016-08-10',
    status: 'Free',
    notes: '1,200 sq.ft residential',
  },
  {
    id: 'a4',
    name: 'Own Agricultural Land (4.7 acre)',
    kind: 'Non-Movable',
    subType: 'Land / Plot',
    currentValue: 3500000,
    purchaseDate: '2012-04-01',
    status: 'Free',
    notes: 'Partitions A, B, C + 48 coconut trees',
  },
];

export const INITIAL_STOCK: ProductStock[] = [
  { id: 'p1', name: 'Murukku', packSizeGrams: 200, packedCount: 120, looseKg: 0.0, totalKg: 24.0, shopRatePerKg: 260, retailRatePerKg: 300 },
  { id: 'p2', name: 'Mixture', packSizeGrams: 200, packedCount: 60, looseKg: 0.0, totalKg: 12.0, shopRatePerKg: 240, retailRatePerKg: 280 },
  { id: 'p3', name: 'Thattai', packSizeGrams: 200, packedCount: 42, looseKg: 0.1, totalKg: 8.5, shopRatePerKg: 250, retailRatePerKg: 290 },
  { id: 'p4', name: 'Ribbon Pakoda', packSizeGrams: 200, packedCount: 30, looseKg: 0.0, totalKg: 6.0, shopRatePerKg: 250, retailRatePerKg: 290 },
];

export const INITIAL_SHOPS: ShopProfile[] = [
  { id: 's1', name: 'Sri Murugan Stores', area: 'Main Bazaar', phone: '98421 11201', lastSupplyDate: '2026-12-15', daysSinceSupply: 0, pendingBalance: 3200, totalSalesMonth: 11400 },
  { id: 's2', name: 'Lakshmi Supermart', area: 'Bus Stand', phone: '98421 22410', lastSupplyDate: '2026-12-14', daysSinceSupply: 1, pendingBalance: 4800, totalSalesMonth: 9600 },
  { id: 's3', name: 'Kaveri Mart', area: 'Gandhi Road', phone: '98421 33509', lastSupplyDate: '2026-12-13', daysSinceSupply: 2, pendingBalance: 0, totalSalesMonth: 7800 },
  { id: 's4', name: 'Balaji Provision', area: 'Temple Street', phone: '98421 44612', lastSupplyDate: '2026-12-12', daysSinceSupply: 3, pendingBalance: 2500, totalSalesMonth: 6200 },
  { id: 's5', name: 'Annapoorna Bakery', area: 'Railway Colony', phone: '98421 55720', lastSupplyDate: '2026-12-11', daysSinceSupply: 4, pendingBalance: 1500, totalSalesMonth: 5400 },
  { id: 's6', name: 'Anbu Stores', area: 'East Market', phone: '98421 66831', lastSupplyDate: '2026-12-08', daysSinceSupply: 7, pendingBalance: 3600, totalSalesMonth: 3600 },
  { id: 's7', name: 'Meenakshi Traders', area: 'Bypass Road', phone: '98421 77942', lastSupplyDate: '2026-12-06', daysSinceSupply: 9, pendingBalance: 2400, totalSalesMonth: 2400 },
  { id: 's8', name: 'Valli Provisional (New)', area: 'North Colony', phone: '98421 88055', lastSupplyDate: null, daysSinceSupply: null, pendingBalance: 0, totalSalesMonth: 0 },
];

export const INITIAL_SALES: BusinessSale[] = [
  { id: 'bs1', date: '2026-12-15', customerType: 'Shop', customerName: 'Sri Murugan Stores', itemsSummary: 'Murukku 40×200g, Mixture 25×200g', totalKg: 13.0, totalAmount: 3280, receivedAmount: 2000, status: 'Partial' },
  { id: 'bs2', date: '2026-12-14', customerType: 'Shop', customerName: 'Lakshmi Supermart', itemsSummary: 'Murukku 30×200g, Thattai 20×200g', totalKg: 10.0, totalAmount: 2560, receivedAmount: 0, status: 'Unpaid' },
  { id: 'bs3', date: '2026-12-14', customerType: 'Local', customerName: 'Walk-in (Cash)', itemsSummary: 'Mixture 1.5 kg, Murukku 1 kg', totalKg: 2.5, totalAmount: 720, receivedAmount: 720, status: 'Paid' },
  { id: 'bs4', date: '2026-12-13', customerType: 'Shop', customerName: 'Kaveri Mart', itemsSummary: 'Ribbon Pakoda 25×200g, Murukku 25×200g', totalKg: 10.0, totalAmount: 2550, receivedAmount: 2550, status: 'Paid' },
  { id: 'bs5', date: '2026-12-12', customerType: 'Shop', customerName: 'Balaji Provision', itemsSummary: 'Thattai 30×200g, Mixture 20×200g', totalKg: 10.0, totalAmount: 2460, receivedAmount: 1500, status: 'Partial' },
];

export const INITIAL_EMPLOYEES: EmployeeRow[] = [
  { id: 'e1', name: 'Kavitha', payType: 'Daily', rate: 450, todayStatus: 'Present', overtimeHours: 1, earnedMonth: 6900, paidMonth: 4500 },
  { id: 'e2', name: 'Malarvizhi', payType: 'Daily', rate: 420, todayStatus: 'Present', overtimeHours: 0, earnedMonth: 5880, paidMonth: 4000 },
  { id: 'e3', name: 'Senthil', payType: 'Monthly', rate: 14000, todayStatus: 'Half-day', overtimeHours: 0, earnedMonth: 6766, paidMonth: 5000 },
  { id: 'e4', name: 'Devi', payType: 'Daily', rate: 400, todayStatus: 'Absent', overtimeHours: 0, earnedMonth: 4800, paidMonth: 4800 },
];

export const INITIAL_LANDS: LandPartition[] = [
  { id: 'lp1', landName: 'Own Land (North)', ownership: 'Own', partitionName: 'Partition A (1.5 acre)', area: '1.5 acre', usage: 'Leased Out to Muthu (₹18,000/yr)', status: 'Leased Out' },
  { id: 'lp2', landName: 'Own Land (North)', ownership: 'Own', partitionName: 'Partition B (2.0 acre)', area: '2.0 acre', usage: 'Banana (Poovan) — Cycle #2', status: 'Active Crop' },
  { id: 'lp3', landName: 'Own Land (North)', ownership: 'Own', partitionName: 'Partition C (1.2 acre)', area: '1.2 acre', usage: 'Ulundhu (Black Gram)', status: 'Active Crop' },
  { id: 'lp4', landName: 'Own Land (North)', ownership: 'Own', partitionName: 'Boundary Trees', area: '48 trees', usage: 'Coconut (42 productive)', status: 'Active Crop' },
  { id: 'lp5', landName: 'Leased-In (Perumal)', ownership: 'Leased-In', partitionName: 'Full Plot (1.8 acre)', area: '1.8 acre', usage: 'Paddy (ADT-43) — Lease ends Mar 2027', status: 'Active Crop' },
];

export const INITIAL_CYCLES: CultivationCycle[] = [
  {
    id: 'c1',
    crop: 'Banana',
    variety: 'Poovan (Ratoon)',
    location: 'Own Land • Partition B',
    area: '2.0 acre',
    type: 'Multiple harvest',
    plantedCountOrSeed: '1,180 plants (20 lost)',
    harvestUnit: 'Thar (bunch)',
    harvestedToDate: '142 thars',
    expenses: 24500,
    revenue: 42600,
    status: 'Harvesting',
  },
  {
    id: 'c2',
    crop: 'Ulundhu',
    variety: 'VBN-8',
    location: 'Own Land • Partition C',
    area: '1.2 acre',
    type: 'Single-cycle',
    plantedCountOrSeed: '12 kg seed',
    harvestUnit: 'kg',
    harvestedToDate: '0 kg (Est. Jan)',
    expenses: 6800,
    revenue: 0,
    status: 'Growing',
  },
  {
    id: 'c3',
    crop: 'Coconut',
    variety: 'Tall Hybrid',
    location: 'Own Land • Boundary',
    area: '48 trees',
    type: 'Perennial',
    plantedCountOrSeed: '42 productive / 48 total',
    harvestUnit: 'Count',
    harvestedToDate: '1,240 nuts',
    expenses: 3200,
    revenue: 18600,
    status: 'Harvesting',
  },
];

export const INITIAL_ISSUES: CropIssue[] = [
  {
    id: 'ci1',
    date: '2026-12-10',
    category: 'Wind / Cyclone',
    affectedCrops: 'Banana (Partition B)',
    severity: 'Medium',
    lossSummary: '20 plants fallen (confirmed loss)',
    treatmentCost: 1400,
    compensationStatus: 'Claimed',
    status: 'Monitoring',
  },
  {
    id: 'ci2',
    date: '2026-12-04',
    category: 'Pest Attack',
    affectedCrops: 'Ulundhu (Partition C)',
    severity: 'Low',
    lossSummary: 'Leaf spot on 10% area; sprayed neem + pesticide',
    treatmentCost: 950,
    compensationStatus: 'None',
    status: 'Closed',
  },
];

// 31 days for December: days 1..15 have sales, days 16..31 are future (null)
export const DECEMBER_SALES_TREND: Array<{
  day: number;
  label: string;
  kg: number | null;
  amount: number | null;
}> = Array.from({ length: 31 }, (_, idx) => {
  const day = idx + 1;
  if (day > 15) {
    return { day, label: `${day} Dec`, kg: null, amount: null };
  }
  const sampleKg = [11, 14, 0, 16, 12.5, 9, 18, 15, 0, 13.5, 17, 12.5, 10, 12.5, 13];
  const kg = sampleKg[idx] ?? 10;
  return {
    day,
    label: `${day} Dec`,
    kg,
    amount: Math.round(kg * 256),
  };
});
