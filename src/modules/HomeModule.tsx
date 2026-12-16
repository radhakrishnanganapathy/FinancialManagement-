import React, { useState } from 'react';
import {
  Download,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  AssetItem,
  AssetKind,
  AssetStatus,
  HomeTab,
  HomeTransaction,
  LoanItem,
  LoanType,
  SavingItem,
  SavingMode,
  SavingType,
} from '../types/app';
import { formatINR } from '../utils/format';

interface HomeModuleProps {
  activeTab: HomeTab;
  onChangeTab: (tab: HomeTab) => void;
  transactions: HomeTransaction[];
  onAddTransaction: (tx: Omit<HomeTransaction, 'id'>) => void;
  onUpdateTransaction: (tx: HomeTransaction) => void;
  onDeleteTransaction: (id: string) => void;
  loans: LoanItem[];
  onAddLoan: (loan: Omit<LoanItem, 'id'>) => void;
  onUpdateLoan: (loan: LoanItem) => void;
  onDeleteLoan: (loanId: string) => void;
  onPayLoanManual: (loanId: string) => void;
  onRecordLoanPayment: (loanId: string, principalPaid: number, interestPaid: number) => void;
  savings: SavingItem[];
  onAddSaving: (saving: Omit<SavingItem, 'id'>) => void;
  onUpdateSaving: (saving: SavingItem) => void;
  onDeleteSaving: (savingId: string) => void;
  onPaySavingManual: (savingId: string) => void;
  assets: AssetItem[];
  onAddAsset: (asset: Omit<AssetItem, 'id'>) => void;
  onUpdateAsset: (asset: AssetItem) => void;
  onDeleteAsset: (assetId: string) => void;
  globalSearch: string;
}

const INITIAL_SUBCATEGORIES: Record<string, string[]> = {
  // Expense categories from 01_Project_Requirements.docx
  'Food & groceries': ['Milk', 'Groceries', 'Vegetables', 'Fruits', 'Meat / Fish / Eggs'],
  Utilities: ['EB', 'Mobile', 'Internet', 'DTH', 'Gas', 'Water'],
  Transport: ['Fuel', 'Bus', 'Taxi', 'Vehicle repair / purchase', 'Toll'],
  'Personal care': ['Soap', 'Shampoo', 'Powder', 'Toothpaste', 'Haircut'],
  'Household essentials': ['Cleaners', 'Detergent', 'Plastic items'],
  'Home & kitchen': ['Vessels', 'Appliances', 'Furniture', 'Accessories'],
  Health: ['Medicine', 'Doctor', 'Hospital', 'Tests'],
  'Dining & entertainment': ['Hotels', 'Snacks', 'Cinema', 'Subscriptions'],
  Maintenance: ['Electrical', 'Plumbing', 'Painting', 'Carpentry', 'Appliance repair'],
  Clothing: ['Clothes', 'Footwear', 'Tailoring'],
  'Family / social': ['Festivals', 'Functions', 'Gifts', 'Donations', 'Support'],
  Insurance: ['Life', 'Health', 'Vehicle'],
  Travel: ['Tickets', 'Lodging', 'Food', 'Tours'],
  'Emergency & miscellaneous': ['Emergency', 'Miscellaneous'],
  // Income categories
  Salary: ['Monthly salary', 'Arrears'],
  Bonus: ['Festival bonus', 'Performance bonus'],
  Freelance: ['Consulting', 'Part-time work'],
  Rental: ['House rent', 'Shop rent'],
  Interest: ['Bank interest', 'FD / RD interest'],
  Gifts: ['Family gift', 'Function moi / gift'],
  'Other income': ['Refund', 'Miscellaneous'],
  // Transfer categories
  Savings: ['RD Deposit', 'FD Deposit', 'Gold Savings', 'Chit Fund', 'SHG Savings'],
  'Account Transfer': ['Cash to Bank', 'Bank to Cash'],
  'Business / Farm Withdrawal': ['Business withdrawal', 'Farm withdrawal'],
};

const EXPENSE_CATEGORIES = [
  'Food & groceries',
  'Utilities',
  'Transport',
  'Personal care',
  'Household essentials',
  'Home & kitchen',
  'Health',
  'Dining & entertainment',
  'Maintenance',
  'Clothing',
  'Family / social',
  'Insurance',
  'Travel',
  'Loan',
  'Savings',
  'Emergency & miscellaneous',
];

const INCOME_CATEGORIES = ['Salary', 'Bonus', 'Freelance', 'Rental', 'Interest', 'Gifts', 'Other income'];

export const HomeModule: React.FC<HomeModuleProps> = ({
  activeTab,
  onChangeTab,
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  loans,
  onAddLoan,
  onUpdateLoan,
  onDeleteLoan,
  onPayLoanManual,
  onRecordLoanPayment,
  savings,
  onAddSaving,
  onUpdateSaving,
  onDeleteSaving,
  onPaySavingManual,
  assets,
  onAddAsset,
  onUpdateAsset,
  onDeleteAsset,
  globalSearch,
}) => {
  const [txFilter, setTxFilter] = useState<'all' | 'income' | 'expense' | 'loan' | 'savings'>('all');
  const [txSearch, setTxSearch] = useState('');
  const [showTxModal, setShowTxModal] = useState<'income' | 'expense' | null>(null);
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [showOptionalTx, setShowOptionalTx] = useState(false);

  // Category -> Subcategory store (persists newly added subcategories under each category)
  const [subcategoriesMap, setSubcategoriesMap] = useState<Record<string, string[]>>(INITIAL_SUBCATEGORIES);

  // Add Tx form state
  const [txDate, setTxDate] = useState('2026-12-15');
  const [txCategory, setTxCategory] = useState('Food & groceries');
  const [txSub, setTxSub] = useState('Milk');
  const [newSubInput, setNewSubInput] = useState('');
  const [addingNewSub, setAddingNewSub] = useState(false);
  const [txAmount, setTxAmount] = useState('');
  const [txAccount, setTxAccount] = useState('Cash');
  const [txNotes, setTxNotes] = useState('');

  // Loan detail & payment state
  const [selectedLoan, setSelectedLoan] = useState<LoanItem | null>(null);
  const [payPrincipal, setPayPrincipal] = useState('');
  const [payInterest, setPayInterest] = useState('');
  const [showAddLoan, setShowAddLoan] = useState(false);
  const [editingLoanId, setEditingLoanId] = useState<string | null>(null);
  const [newLoanType, setNewLoanType] = useState<LoanType>('Gold Loan');
  const [newLoanLender, setNewLoanLender] = useState('');
  const [newLoanPrincipal, setNewLoanPrincipal] = useState('');
  const [newLoanEmi, setNewLoanEmi] = useState('');
  const [newLoanRate, setNewLoanRate] = useState('');
  const [newLoanStartDate, setNewLoanStartDate] = useState('2026-12-16');
  const [newLoanPayMode, setNewLoanPayMode] = useState<'Scheduled' | 'Manual'>('Manual');
  const [newLoanScheduleDay, setNewLoanScheduleDay] = useState('5');
  // Type-specific fields
  const [newGoldWeight, setNewGoldWeight] = useState('');
  const [newJewellery, setNewJewellery] = useState('');
  const [newTenureMonths, setNewTenureMonths] = useState('12');
  const [newInterestBasis, setNewInterestBasis] = useState<'Reducing' | 'Original'>('Reducing');
  const [newShgGroup, setNewShgGroup] = useState('');
  const [newShgSavings, setNewShgSavings] = useState('');
  const [newThandalFreq, setNewThandalFreq] = useState<'Daily' | 'Weekly' | 'Monthly'>('Weekly');
  const [newUpfrontDed, setNewUpfrontDed] = useState('');
  const [paidManualIds, setPaidManualIds] = useState<Record<string, boolean>>({});
  const [paidSavingIds, setPaidSavingIds] = useState<Record<string, boolean>>({});
  const [loanFilter, setLoanFilter] = useState<'all' | 'active' | 'closed'>('all');

  // Savings CRUD state
  const [showSavingModal, setShowSavingModal] = useState(false);
  const [editingSavingId, setEditingSavingId] = useState<string | null>(null);
  const [savName, setSavName] = useState('');
  const [savType, setSavType] = useState<SavingType>('Post Office');
  const [savMode, setSavMode] = useState<SavingMode>('Scheduled');
  const [savAmount, setSavAmount] = useState('');
  const [savStartDate, setSavStartDate] = useState('2026-12-16');
  const [savEndDate, setSavEndDate] = useState('');
  const [savInterest, setSavInterest] = useState('');
  const [savDueDay, setSavDueDay] = useState('5');
  const [savNotes, setSavNotes] = useState('');

  // Assets CRUD state
  const [assetFilter, setAssetFilter] = useState<'all' | AssetKind>('all');
  const [showAssetModal, setShowAssetModal] = useState(false);
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [astName, setAstName] = useState('');
  const [astKind, setAstKind] = useState<AssetKind>('Movable');
  const [astSubType, setAstSubType] = useState('Gold / Jewellery');
  const [astCurrentVal, setAstCurrentVal] = useState('');
  const [astPurchaseVal, setAstPurchaseVal] = useState('');
  const [astPurchaseDate, setAstPurchaseDate] = useState('');
  const [astStatus, setAstStatus] = useState<AssetStatus>('Free');
  const [astLinkedLoan, setAstLinkedLoan] = useState('');
  const [astNotes, setAstNotes] = useState('');

  const activeTxs = transactions.filter((t) => !t.voided);
  const totalIncome = activeTxs.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = activeTxs.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const totalLoanOut = loans.reduce((s, l) => s + l.outstandingPrincipal, 0);

  const combinedSearch = (txSearch || globalSearch).toLowerCase();
  const filteredTxs = transactions.filter((t) => {
    if (txFilter !== 'all' && t.kind !== txFilter) return false;
    if (combinedSearch) {
      const hay = `${t.category} ${t.subcategory} ${t.notes ?? ''} ${t.account}`.toLowerCase();
      if (!hay.includes(combinedSearch)) return false;
    }
    return true;
  });

  const getCategoriesForKind = (kind: 'income' | 'expense') =>
    kind === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const getSubcategoriesForCategory = (cat: string): string[] => {
    const custom = subcategoriesMap[cat] ?? [];
    if (cat === 'Loan') {
      const loanNames = loans.map((l) => l.lender);
      return Array.from(new Set([...loanNames, ...custom]));
    }
    if (cat === 'Savings') {
      const savingNames = savings.map((s) => s.name);
      return Array.from(new Set([...savingNames, ...custom]));
    }
    return custom;
  };

  const handleOpenTx = (kind: 'income' | 'expense') => {
    const defaultCat = getCategoriesForKind(kind)[0];
    const firstSub = subcategoriesMap[defaultCat]?.[0] ?? '';
    setEditingTxId(null);
    setShowTxModal(kind);
    setTxDate('2026-12-16');
    setTxCategory(defaultCat);
    setTxSub(firstSub);
    setAddingNewSub(false);
    setNewSubInput('');
    setTxAmount('');
    setTxAccount('Cash');
    setTxNotes('');
    setShowOptionalTx(false);
  };

  const handleEditTx = (tx: HomeTransaction) => {
    const mode: 'income' | 'expense' = tx.kind === 'income' ? 'income' : 'expense';
    setEditingTxId(tx.id);
    setShowTxModal(mode);
    setTxDate(tx.date);
    setTxCategory(tx.category);
    setTxSub(tx.subcategory);
    setAddingNewSub(false);
    setNewSubInput('');
    setTxAmount(String(tx.amount));
    setTxAccount(tx.account);
    setTxNotes(tx.notes ?? '');
    setShowOptionalTx(Boolean(tx.notes || tx.account !== 'Cash'));
  };

  const handleSwitchTxKind = (nextKind: 'income' | 'expense') => {
    const defaultCat = getCategoriesForKind(nextKind)[0];
    const firstSub = subcategoriesMap[defaultCat]?.[0] ?? '';
    setShowTxModal(nextKind);
    setTxCategory(defaultCat);
    setTxSub(firstSub);
    setAddingNewSub(false);
    setNewSubInput('');
  };

  const handleCategoryChange = (cat: string) => {
    setTxCategory(cat);
    const firstSub = getSubcategoriesForCategory(cat)[0] ?? '';
    setTxSub(firstSub);
    setAddingNewSub(false);
    setNewSubInput('');
  };

  const handleAddNewSubcategory = () => {
    const trimmed = newSubInput.trim();
    if (!trimmed) return;
    setSubcategoriesMap((prev) => {
      const existing = prev[txCategory] ?? [];
      if (existing.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        [txCategory]: [...existing, trimmed],
      };
    });
    setTxSub(trimmed);
    setNewSubInput('');
    setAddingNewSub(false);
  };

  const handleSaveTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showTxModal || !txAmount || Number(txAmount) <= 0) return;
    let finalSub = txSub;
    if (addingNewSub && newSubInput.trim()) {
      const trimmed = newSubInput.trim();
      setSubcategoriesMap((prev) => {
        const existing = prev[txCategory] ?? [];
        if (existing.some((s) => s.toLowerCase() === trimmed.toLowerCase())) return prev;
        return { ...prev, [txCategory]: [...existing, trimmed] };
      });
      finalSub = trimmed;
    }
    const resolvedKind: HomeTransaction['kind'] =
      showTxModal === 'expense' && txCategory === 'Loan'
        ? 'loan'
        : showTxModal === 'expense' && txCategory === 'Savings'
          ? 'savings'
          : showTxModal;
    const amt = Math.round(Number(txAmount));

    if (editingTxId) {
      onUpdateTransaction({
        id: editingTxId,
        date: txDate,
        kind: resolvedKind,
        category: txCategory,
        subcategory: finalSub || txCategory,
        account: txAccount,
        amount: amt,
        notes: txNotes || undefined,
      });
    } else {
      onAddTransaction({
        date: txDate,
        kind: resolvedKind,
        category: txCategory,
        subcategory: finalSub || txCategory,
        account: txAccount,
        amount: amt,
        notes: txNotes || undefined,
      });
      if (resolvedKind === 'savings') {
        const matchedSav = savings.find((s) => s.name === finalSub);
        if (matchedSav) {
          onUpdateSaving({ ...matchedSav, totalSaved: matchedSav.totalSaved + amt });
        }
      }
    }
    setEditingTxId(null);
    setShowTxModal(null);
  };

  const openCreateLoan = () => {
    setEditingLoanId(null);
    setNewLoanType('Gold Loan');
    setNewLoanLender('');
    setNewLoanPrincipal('');
    setNewLoanEmi('');
    setNewLoanRate('');
    setNewLoanStartDate('2026-12-16');
    setNewLoanPayMode('Manual');
    setNewLoanScheduleDay('5');
    setNewGoldWeight('');
    setNewJewellery('');
    setNewTenureMonths('12');
    setNewInterestBasis('Reducing');
    setNewShgGroup('');
    setNewShgSavings('');
    setNewThandalFreq('Weekly');
    setNewUpfrontDed('');
    setShowAddLoan(true);
  };

  const openEditLoan = (loan: LoanItem) => {
    setEditingLoanId(loan.id);
    setNewLoanType(loan.type);
    setNewLoanLender(loan.lender);
    setNewLoanPrincipal(String(loan.originalPrincipal));
    setNewLoanEmi(String(loan.nextDueAmount));
    setNewLoanRate(loan.rateLabel);
    setNewLoanStartDate(loan.startDate);
    setNewLoanPayMode(loan.paymentMode);
    setNewLoanScheduleDay(String(loan.scheduleDay ?? 5));
    setNewGoldWeight(loan.goldWeightGrams ? String(loan.goldWeightGrams) : '');
    setNewJewellery(loan.jewelleryDetails ?? '');
    setNewTenureMonths(loan.tenureMonths ? String(loan.tenureMonths) : '12');
    setNewInterestBasis(loan.interestBasis ?? 'Reducing');
    setNewShgGroup(loan.shgGroup ?? '');
    setNewShgSavings(loan.shgSavingsAmount ? String(loan.shgSavingsAmount) : '');
    setNewThandalFreq(loan.thandalFrequency ?? 'Weekly');
    setNewUpfrontDed(loan.upfrontDeduction ? String(loan.upfrontDeduction) : '');
    setSelectedLoan(null);
    setShowAddLoan(true);
  };

  const handleSaveLoan = (e: React.FormEvent) => {
    e.preventDefault();
    const p = Math.round(Number(newLoanPrincipal) || 0);
    const emiAmt = Math.round(Number(newLoanEmi) || 0);
    if (!newLoanLender.trim() || p <= 0) return;

    const existing = editingLoanId ? loans.find((l) => l.id === editingLoanId) : null;
    const dayNum = Math.min(28, Math.max(1, Math.round(Number(newLoanScheduleDay) || 5)));

    const payload: Omit<LoanItem, 'id'> = {
      type: newLoanType,
      lender: newLoanLender.trim(),
      startDate: newLoanStartDate,
      originalPrincipal: p,
      outstandingPrincipal: existing ? existing.outstandingPrincipal : p,
      rateLabel: newLoanRate.trim() || 'Custom',
      nextDueDate:
        newLoanPayMode === 'Scheduled'
          ? `2027-01-${String(dayNum).padStart(2, '0')}`
          : existing?.nextDueDate ?? '2027-01-15',
      nextDueAmount: emiAmt > 0 ? emiAmt : Math.round(p * 0.05),
      paymentMode: newLoanPayMode,
      scheduleDay: newLoanPayMode === 'Scheduled' ? dayNum : undefined,
      tenureMonths: newLoanType === 'Bank EMI' || newLoanType === 'Gold Loan' ? Number(newTenureMonths) || 12 : undefined,
      goldWeightGrams: newLoanType === 'Gold Loan' && newGoldWeight ? Number(newGoldWeight) : undefined,
      jewelleryDetails: newLoanType === 'Gold Loan' && newJewellery ? newJewellery : undefined,
      interestBasis: newLoanType === 'Private Interest-Only' ? newInterestBasis : undefined,
      shgGroup: newLoanType === 'Magalir Sangam / SHG' && newShgGroup ? newShgGroup : undefined,
      shgSavingsAmount: newLoanType === 'Magalir Sangam / SHG' && newShgSavings ? Number(newShgSavings) : undefined,
      thandalFrequency: newLoanType === 'Thandal' ? newThandalFreq : undefined,
      upfrontDeduction: newLoanType === 'Thandal' && newUpfrontDed ? Number(newUpfrontDed) : undefined,
      status: existing?.status ?? 'Active',
      interestPaidYtd: existing?.interestPaidYtd ?? 0,
      notes:
        newLoanPayMode === 'Scheduled'
          ? `Auto-deducts ${formatINR(emiAmt)} on day ${dayNum} every month`
          : `${newLoanType} (Manual Pay)`,
    };

    if (existing) {
      onUpdateLoan({ ...payload, id: existing.id });
    } else {
      onAddLoan(payload);
    }
    setShowAddLoan(false);
    setEditingLoanId(null);
  };

  const openCreateSaving = () => {
    setEditingSavingId(null);
    setSavName('');
    setSavType('Post Office');
    setSavMode('Scheduled');
    setSavAmount('');
    setSavStartDate('2026-12-16');
    setSavEndDate('');
    setSavInterest('');
    setSavDueDay('5');
    setSavNotes('');
    setShowSavingModal(true);
  };

  const openEditSaving = (sav: SavingItem) => {
    setEditingSavingId(sav.id);
    setSavName(sav.name);
    setSavType(sav.type);
    setSavMode(sav.mode);
    setSavAmount(String(sav.amount));
    setSavStartDate(sav.startDate);
    setSavEndDate(sav.endDate ?? '');
    setSavInterest(sav.interestRate ?? '');
    setSavDueDay(String(sav.dueDayOfMonth ?? 5));
    setSavNotes(sav.notes ?? '');
    setShowSavingModal(true);
  };

  const handleSaveSaving = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(savAmount) || 0);
    if (amt <= 0) return;
    const existing = editingSavingId ? savings.find((s) => s.id === editingSavingId) : null;
    const dayNum = Math.min(28, Math.max(1, Math.round(Number(savDueDay) || 5)));

    const payload: Omit<SavingItem, 'id'> = {
      name: savName.trim() || `${savType} Saving`,
      type: savType,
      mode: savMode,
      amount: amt,
      totalSaved: existing ? existing.totalSaved : amt,
      startDate: savStartDate,
      endDate: savMode !== 'Flexible' && savEndDate ? savEndDate : undefined,
      interestRate: savMode !== 'Flexible' && savInterest.trim() ? savInterest.trim() : undefined,
      dueDayOfMonth: savMode === 'Scheduled' ? dayNum : undefined,
      notes: savMode !== 'Flexible' && savNotes.trim() ? savNotes.trim() : undefined,
    };

    if (existing) {
      onUpdateSaving({ ...payload, id: existing.id });
    } else {
      onAddSaving(payload);
    }
    setShowSavingModal(false);
    setEditingSavingId(null);
  };

  const MOVABLE_SUBTYPES = ['Gold / Jewellery', 'Vehicle', 'Machinery / Equipment', 'Appliances', 'Other'];
  const NON_MOVABLE_SUBTYPES = ['House / Building', 'Land / Plot', 'Shop / Shed', 'Other'];

  const openCreateAsset = () => {
    setEditingAssetId(null);
    setAstName('');
    setAstKind('Movable');
    setAstSubType('Gold / Jewellery');
    setAstCurrentVal('');
    setAstPurchaseVal('');
    setAstPurchaseDate('');
    setAstStatus('Free');
    setAstLinkedLoan(loans[0]?.lender ?? '');
    setAstNotes('');
    setShowAssetModal(true);
  };

  const openEditAsset = (ast: AssetItem) => {
    setEditingAssetId(ast.id);
    setAstName(ast.name);
    setAstKind(ast.kind);
    setAstSubType(ast.subType);
    setAstCurrentVal(String(ast.currentValue));
    setAstPurchaseVal(ast.purchaseValue ? String(ast.purchaseValue) : '');
    setAstPurchaseDate(ast.purchaseDate ?? '');
    setAstStatus(ast.status);
    setAstLinkedLoan(ast.linkedLoanName ?? loans[0]?.lender ?? '');
    setAstNotes(ast.notes ?? '');
    setShowAssetModal(true);
  };

  const handleSaveAsset = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Math.round(Number(astCurrentVal) || 0);
    if (!astName.trim() || val <= 0) return;
    const payload: Omit<AssetItem, 'id'> = {
      name: astName.trim(),
      kind: astKind,
      subType: astSubType,
      currentValue: val,
      purchaseValue: astPurchaseVal ? Math.round(Number(astPurchaseVal)) : undefined,
      purchaseDate: astPurchaseDate || undefined,
      status: astStatus,
      linkedLoanName: astStatus === 'Loan' && astLinkedLoan ? astLinkedLoan : undefined,
      notes: astNotes.trim() || undefined,
    };
    if (editingAssetId) {
      onUpdateAsset({ ...payload, id: editingAssetId });
    } else {
      onAddAsset(payload);
    }
    setShowAssetModal(false);
    setEditingAssetId(null);
  };

  return (
    <div>
      {activeTab === 'dashboard' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
            <button className="btn btn-primary btn-sm" onClick={() => handleOpenTx('expense')}>
              <Plus size={15} /> Add Inc / Exp
            </button>
          </div>
          <div className="kpi-grid">
            <div className="kpi-card" onClick={() => onChangeTab('transactions')}>
              <div className="kpi-label">Home Income</div>
              <div className="kpi-value text-income">{formatINR(totalIncome)}</div>
              <div className="kpi-sub">Salary &amp; household receipts</div>
            </div>
            <div className="kpi-card" onClick={() => onChangeTab('transactions')}>
              <div className="kpi-label">Home Expenses</div>
              <div className="kpi-value text-expense">{formatINR(totalExpense)}</div>
              <div className="kpi-sub">Consumption expenses only</div>
            </div>
            <div className="kpi-card" onClick={() => onChangeTab('savings')}>
              <div className="kpi-label">Savings &amp; SHG</div>
              <div className="kpi-value">{formatINR(savings.reduce((s, x) => s + x.totalSaved, 0))}</div>
              <div className="kpi-sub">{savings.length} active savings</div>
            </div>
            <div className="kpi-card" onClick={() => onChangeTab('loans')}>
              <div className="kpi-label">Loan Outstanding</div>
              <div className="kpi-value text-pending">{formatINR(totalLoanOut)}</div>
              <div className="kpi-sub">{loans.filter((l) => l.status !== 'Settled').length} active loans</div>
            </div>
          </div>

          {/* Manual Loan Dues (Click Pay to add to Home Expenses under Category: Loan) */}
          {loans.some((l) => l.paymentMode === 'Manual' && l.status !== 'Settled') && (
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header">
                <h3 className="card-title">Manual Loan Dues</h3>
                <button className="btn btn-sm" onClick={() => onChangeTab('loans')}>All Loans →</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {loans
                  .filter((l) => l.paymentMode === 'Manual' && l.status !== 'Settled')
                  .map((loan) => {
                    const isPaid = Boolean(paidManualIds[loan.id]);
                    return (
                      <div
                        key={loan.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                          padding: '10px 12px',
                          borderRadius: 8,
                          background: 'var(--surface-alt)',
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600 }}>{loan.lender}</div>
                          <div className="text-muted">
                            {loan.type} • Due {loan.nextDueDate ?? 'Flexible'}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                          <strong>{formatINR(loan.nextDueAmount)}</strong>
                          <button
                            className={`btn btn-sm ${isPaid ? '' : 'btn-primary'}`}
                            disabled={isPaid}
                            onClick={() => {
                              onPayLoanManual(loan.id);
                              setPaidManualIds((prev) => ({ ...prev, [loan.id]: true }));
                            }}
                          >
                            {isPaid ? 'Paid ✓' : 'Pay'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Manual Saving Dues (Click Pay to record under Savings) */}
          {savings.some((s) => s.mode === 'Manual') && (
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header">
                <h3 className="card-title">Manual Saving Dues</h3>
                <button className="btn btn-sm" onClick={() => onChangeTab('savings')}>All Savings →</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {savings
                  .filter((s) => s.mode === 'Manual')
                  .map((sav) => {
                    const isPaid = Boolean(paidSavingIds[sav.id]);
                    return (
                      <div
                        key={sav.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                          padding: '10px 12px',
                          borderRadius: 8,
                          background: 'var(--surface-alt)',
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600 }}>{sav.name}</div>
                          <div className="text-muted">
                            {sav.type} • Total Saved {formatINR(sav.totalSaved)}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                          <strong>{formatINR(sav.amount)}</strong>
                          <button
                            className={`btn btn-sm ${isPaid ? '' : 'btn-primary'}`}
                            disabled={isPaid}
                            onClick={() => {
                              onPaySavingManual(sav.id);
                              setPaidSavingIds((prev) => ({ ...prev, [sav.id]: true }));
                            }}
                          >
                            {isPaid ? 'Paid ✓' : 'Pay'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          <div className="grid-2">
            {/* Category Breakdown */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Expense Category Breakdown</h3>
                <button className="btn btn-sm" onClick={() => onChangeTab('reports')}>Reports →</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { name: 'Family / social', amt: 2500, pct: 36 },
                  { name: 'Utilities', amt: 1850, pct: 26 },
                  { name: 'Transport', amt: 1100, pct: 16 },
                  { name: 'Health', amt: 920, pct: 13 },
                  { name: 'Food & groceries', amt: 640, pct: 9 },
                ].map((cat) => (
                  <div key={cat.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 4 }}>
                      <span>{cat.name}</span>
                      <strong>{formatINR(cat.amt)} ({cat.pct}%)</strong>
                    </div>
                    <div style={{ height: 8, borderRadius: 99, background: 'var(--surface-alt)', overflow: 'hidden' }}>
                      <div style={{ width: `${cat.pct}%`, height: '100%', background: 'var(--primary)', borderRadius: 99 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Recent Transactions</h3>
                <button className="btn btn-sm" onClick={() => onChangeTab('transactions')}>View all →</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {transactions.slice(0, 5).map((tx) => (
                  <div
                    key={tx.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: 'var(--surface-alt)',
                      opacity: tx.voided ? 0.5 : 1,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {tx.category} — {tx.subcategory}
                      </div>
                      <div className="text-muted">
                        {tx.date} • {tx.account}
                      </div>
                    </div>
                    <div
                      className={
                        tx.kind === 'income'
                          ? 'text-income'
                          : tx.kind === 'expense'
                            ? 'text-expense'
                            : 'text-muted'
                      }
                      style={{ fontWeight: 700 }}
                    >
                      {tx.kind === 'income' ? '+' : tx.kind === 'expense' ? '-' : ''}
                      {formatINR(tx.amount)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'transactions' && (
        <div className="card">
          {/* Row 1: Home Transactions label on left, + Add Inc / Exp on right */}
          <div className="card-header" style={{ marginBottom: 12 }}>
            <h2 className="card-title">Home Transactions</h2>
            <button className="btn btn-primary btn-sm" onClick={() => handleOpenTx('expense')}>
              <Plus size={15} /> Add Inc / Exp
            </button>
          </div>

          {/* Row 2: Search box under Home Transactions */}
          <div style={{ marginBottom: 10 }}>
            <div className="search-box" style={{ display: 'flex', width: '100%' }}>
              <Search size={15} />
              <input
                className="search-input"
                style={{ width: '100%' }}
                placeholder="Search category, subcategory, notes..."
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Row 3: All | Income | Expense | Loan | Savings */}
          <div className="tx-filter-pills">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'income', label: 'Income' },
                { id: 'expense', label: 'Expense' },
                { id: 'loan', label: 'Loan' },
                { id: 'savings', label: 'Savings' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                className={`pill-btn ${txFilter === f.id ? 'active' : ''}`}
                onClick={() => setTxFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="table-wrap desktop-table-only">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Category / Subcategory</th>
                  <th>Account</th>
                  <th>Notes</th>
                  <th className="text-right">Amount</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTxs.map((tx) => (
                  <tr key={tx.id} style={{ opacity: tx.voided ? 0.5 : 1 }}>
                    <td>{tx.date}</td>
                    <td>
                      <span
                        className={`badge ${
                          tx.kind === 'income'
                            ? 'badge-income'
                            : tx.kind === 'expense'
                              ? 'badge-expense'
                              : tx.kind === 'loan'
                                ? 'badge-pending'
                                : 'badge-info'
                        }`}
                      >
                        {tx.kind}
                      </span>
                    </td>
                    <td>
                      <strong>{tx.category}</strong>
                      <div className="text-muted">{tx.subcategory}</div>
                    </td>
                    <td>{tx.account}</td>
                    <td className="text-muted">{tx.notes ?? '—'}</td>
                    <td className="text-right" style={{ fontWeight: 700 }}>
                      {formatINR(tx.amount)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => handleEditTx(tx)}
                          aria-label="Edit transaction"
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{ color: 'var(--expense)' }}
                          onClick={() => onDeleteTransaction(tx.id)}
                          aria-label="Delete transaction"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="mobile-cards-only">
            {filteredTxs.map((tx) => (
              <div
                key={tx.id}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-alt)',
                  opacity: tx.voided ? 0.5 : 1,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <strong>{tx.category}</strong>
                  <strong className={tx.kind === 'income' ? 'text-income' : 'text-expense'}>
                    {formatINR(tx.amount)}
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div className="text-muted">
                    {tx.date} • {tx.subcategory} • {tx.account}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => handleEditTx(tx)}
                      aria-label="Edit transaction"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ color: 'var(--expense)' }}
                      onClick={() => onDeleteTransaction(tx.id)}
                      aria-label="Delete transaction"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'loans' && (() => {
        const filteredLoans = loans.filter((l) => {
          if (loanFilter === 'active') return l.status !== 'Settled';
          if (loanFilter === 'closed') return l.status === 'Settled';
          return true;
        });
        return (
        <div>
          <div className="card-header" style={{ marginBottom: 10 }}>
            <div>
              <h2 className="card-title" style={{ fontSize: 20 }}>Loans</h2>
              <div className="text-muted" style={{ fontWeight: 600 }}>
                Active Loans: {loans.filter((l) => l.status !== 'Settled').length}
              </div>
            </div>
            <button
              className="btn btn-primary btn-sm"
              style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
              onClick={openCreateLoan}
            >
              <Plus size={15} /> Add Loan
            </button>
          </div>

          {/* 3-Tab Filter: All (Grey), Active (Red), Closed (Green) */}
          <div
            role="group"
            aria-label="Filter loans by status"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 8,
              marginBottom: 14,
            }}
          >
            <button
              type="button"
              className="pill-btn"
              onClick={() => setLoanFilter('all')}
              style={{
                background: loanFilter === 'all' ? '#526158' : 'var(--surface)',
                borderColor: loanFilter === 'all' ? '#526158' : 'var(--border)',
                color: loanFilter === 'all' ? '#FFFFFF' : 'var(--text-secondary)',
                fontWeight: 600,
              }}
            >
              All ({loans.length})
            </button>
            <button
              type="button"
              className="pill-btn"
              onClick={() => setLoanFilter('active')}
              style={{
                background: loanFilter === 'active' ? 'var(--expense)' : 'var(--expense-bg)',
                borderColor: 'var(--expense)',
                color: loanFilter === 'active' ? '#FFFFFF' : 'var(--expense)',
                fontWeight: 600,
              }}
            >
              Active ({loans.filter((l) => l.status !== 'Settled').length})
            </button>
            <button
              type="button"
              className="pill-btn"
              onClick={() => setLoanFilter('closed')}
              style={{
                background: loanFilter === 'closed' ? 'var(--income)' : 'var(--income-bg)',
                borderColor: 'var(--income)',
                color: loanFilter === 'closed' ? '#FFFFFF' : 'var(--income)',
                fontWeight: 600,
              }}
            >
              Closed ({loans.filter((l) => l.status === 'Settled').length})
            </button>
          </div>

          {/* 1x1 Single-Column Row Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredLoans.length === 0 && (
              <div className="card text-muted" style={{ textAlign: 'center', padding: 24 }}>
                No {loanFilter} loans found.
              </div>
            )}
            {filteredLoans.map((loan) => (
              <button
                key={loan.id}
                type="button"
                className="card"
                style={{
                  width: '100%',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  cursor: 'pointer',
                }}
                onClick={() => {
                  setSelectedLoan(loan);
                  setPayPrincipal('');
                  setPayInterest('0');
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, width: '100%' }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{loan.lender}</div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <span className="badge badge-neutral">{loan.paymentMode}</span>
                    <span
                      className={`badge ${
                        loan.status === 'Active'
                          ? 'badge-income'
                          : loan.status === 'Due Soon'
                            ? 'badge-pending'
                            : loan.status === 'Settled'
                              ? 'badge-neutral'
                              : 'badge-expense'
                      }`}
                    >
                      {loan.status}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: '8px 16px',
                    width: '100%',
                    paddingTop: 6,
                    borderTop: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <div className="text-muted">Loan Amt</div>
                    <strong>{formatINR(loan.originalPrincipal)}</strong>
                  </div>
                  <div>
                    <div className="text-muted">EMI / Interest</div>
                    <strong>{formatINR(loan.nextDueAmount)}</strong>
                  </div>
                  <div>
                    <div className="text-muted">Outstanding</div>
                    <strong className="text-pending">{formatINR(loan.outstandingPrincipal)}</strong>
                  </div>
                  <div>
                    <div className="text-muted">Taken Date</div>
                    <strong>{loan.startDate}</strong>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
        );
      })()}

      {activeTab === 'savings' && (
        <div>
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="card-title" style={{ fontSize: 20 }}>Savings</h2>
              <div className="text-muted" style={{ fontWeight: 600 }}>
                Total Saved: {formatINR(savings.reduce((s, x) => s + x.totalSaved, 0))}
              </div>
            </div>
            <button
              className="btn btn-primary btn-sm"
              style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
              onClick={openCreateSaving}
            >
              <Plus size={15} /> Add Saving
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {savings.map((sav) => (
              <div
                key={sav.id}
                className="card"
                style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{sav.name}</div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                      <span className="badge badge-neutral">{sav.type}</span>
                      <span
                        className={`badge ${
                          sav.mode === 'Scheduled'
                            ? 'badge-info'
                            : sav.mode === 'Manual'
                              ? 'badge-pending'
                              : 'badge-income'
                        }`}
                      >
                        {sav.mode}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => openEditSaving(sav)}
                      aria-label="Edit saving"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ color: 'var(--expense)' }}
                      onClick={() => onDeleteSaving(sav.id)}
                      aria-label="Delete saving"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: '8px 16px',
                    paddingTop: 8,
                    borderTop: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <div className="text-muted">{sav.mode === 'Flexible' ? 'Amount' : 'Installment Amt'}</div>
                    <strong>{formatINR(sav.amount)}</strong>
                  </div>
                  <div>
                    <div className="text-muted">Total Saved</div>
                    <strong className="text-income">{formatINR(sav.totalSaved)}</strong>
                  </div>
                  <div>
                    <div className="text-muted">Start Date</div>
                    <strong>{sav.startDate}</strong>
                  </div>
                  <div>
                    <div className="text-muted">
                      {sav.mode === 'Scheduled'
                        ? 'Monthly Due Day'
                        : sav.interestRate
                          ? 'Interest'
                          : 'Notes'}
                    </div>
                    <strong>
                      {sav.mode === 'Scheduled'
                        ? `Day ${sav.dueDayOfMonth ?? 5}`
                        : sav.interestRate ?? (sav.notes || '—')}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'assets' && (() => {
        const filteredAssets = assets.filter((a) => assetFilter === 'all' || a.kind === assetFilter);
        const totalAssetVal = filteredAssets.reduce((s, a) => s + a.currentValue, 0);
        return (
          <div>
            <div className="card-header" style={{ marginBottom: 10 }}>
              <div>
                <h2 className="card-title" style={{ fontSize: 20 }}>Assets</h2>
                <div className="text-muted" style={{ fontWeight: 600 }}>
                  Total Value: {formatINR(totalAssetVal)} ({filteredAssets.length})
                </div>
              </div>
              <button
                className="btn btn-primary btn-sm"
                style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                onClick={openCreateAsset}
              >
                <Plus size={15} /> Add Asset
              </button>
            </div>

            {/* 3-Tab Filter: All | Movable | Non-Movable */}
            <div
              role="group"
              aria-label="Filter assets"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 8,
                marginBottom: 14,
              }}
            >
              {(['all', 'Movable', 'Non-Movable'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`pill-btn ${assetFilter === f ? 'active' : ''}`}
                  onClick={() => setAssetFilter(f)}
                  style={{ padding: '6px 4px', textAlign: 'center' }}
                >
                  {f === 'all' ? `All (${assets.length})` : f}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredAssets.length === 0 && (
                <div className="card text-muted" style={{ textAlign: 'center', padding: 24 }}>
                  No assets in this category.
                </div>
              )}
              {filteredAssets.map((ast) => (
                <div key={ast.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16 }}>{ast.name}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                        <span className="badge badge-neutral">{ast.kind}</span>
                        <span className="badge badge-info">{ast.subType}</span>
                        <span className={`badge ${ast.status === 'Loan' ? 'badge-pending' : 'badge-income'}`}>
                          {ast.status === 'Loan' ? 'Loan / Pledged' : 'Non-Loan (Free)'}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => openEditAsset(ast)}
                        aria-label="Edit asset"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ color: 'var(--expense)' }}
                        onClick={() => onDeleteAsset(ast.id)}
                        aria-label="Delete asset"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: '8px 16px',
                      paddingTop: 8,
                      borderTop: '1px solid var(--border)',
                    }}
                  >
                    <div>
                      <div className="text-muted">Current Value</div>
                      <strong className="text-income">{formatINR(ast.currentValue)}</strong>
                    </div>
                    <div>
                      <div className="text-muted">Purchase Value</div>
                      <strong>{ast.purchaseValue ? formatINR(ast.purchaseValue) : '—'}</strong>
                    </div>
                    <div>
                      <div className="text-muted">Acquired Date</div>
                      <strong>{ast.purchaseDate ?? '—'}</strong>
                    </div>
                    <div>
                      <div className="text-muted">{ast.status === 'Loan' ? 'Linked Loan' : 'Notes'}</div>
                      <strong>{ast.status === 'Loan' ? ast.linkedLoanName || 'Pledged' : ast.notes || '—'}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {activeTab === 'reports' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Home Reports &amp; Exports</h2>
            <button className="btn btn-sm">
              <Download size={15} /> Export CSV
            </button>
          </div>
          <div className="kpi-grid-3">
            <div className="card" style={{ background: 'var(--surface-alt)' }}>
              <div className="kpi-label">Monthly Cash Flow</div>
              <div className="kpi-value text-income">{formatINR(totalIncome - totalExpense)}</div>
              <div className="kpi-sub">Excludes ₹5,000 RD internal transfer</div>
            </div>
            <div className="card" style={{ background: 'var(--surface-alt)' }}>
              <div className="kpi-label">Interest Paid (YTD)</div>
              <div className="kpi-value text-expense">
                {formatINR(loans.reduce((s, l) => s + l.interestPaidYtd, 0))}
              </div>
              <div className="kpi-sub">Separated from principal repayments</div>
            </div>
            <div className="card" style={{ background: 'var(--surface-alt)' }}>
              <div className="kpi-label">Upcoming 30-Day Dues</div>
              <div className="kpi-value text-pending">{formatINR(29250)}</div>
              <div className="kpi-sub">Includes Gold loan renewal &amp; EMI</div>
            </div>
          </div>
        </div>
      )}

      {/* Unified Add Income / Expense Modal */}
      {showTxModal && (
        <div className="modal-backdrop" onClick={() => setShowTxModal(null)}>
          <form className="modal-panel" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveTx}>
            <div className="modal-header">
              <h3 className="card-title">{editingTxId ? 'Edit Income / Expense' : 'Add Income / Expense'}</h3>
            </div>
            <div className="modal-body">
              {/* Two-color Income / Expense Toggle (Red for Expense default, Green for Income) */}
              <div
                role="group"
                aria-label="Transaction type toggle"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                  padding: 4,
                  borderRadius: 10,
                  background: 'var(--surface-alt)',
                  border: '1px solid var(--border)',
                }}
              >
                <button
                  type="button"
                  onClick={() => handleSwitchTxKind('expense')}
                  style={{
                    minHeight: 42,
                    borderRadius: 8,
                    border: 'none',
                    fontWeight: 700,
                    background: showTxModal === 'expense' ? 'var(--expense)' : 'transparent',
                    color: showTxModal === 'expense' ? '#FFFFFF' : 'var(--text-secondary)',
                    transition: 'background 0.15s, color 0.15s',
                  }}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchTxKind('income')}
                  style={{
                    minHeight: 42,
                    borderRadius: 8,
                    border: 'none',
                    fontWeight: 700,
                    background: showTxModal === 'income' ? 'var(--income)' : 'transparent',
                    color: showTxModal === 'income' ? '#FFFFFF' : 'var(--text-secondary)',
                    transition: 'background 0.15s, color 0.15s',
                  }}
                >
                  Income
                </button>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>Date</label>
                  <input type="date" value={txDate} onChange={(e) => setTxDate(e.target.value)} required />
                </div>
                <div className="field">
                  <label>Amount (₹)</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 640"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label>Category</label>
                  <select value={txCategory} onChange={(e) => handleCategoryChange(e.target.value)}>
                    {getCategoriesForKind(showTxModal).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Subcategory</label>
                  <select
                    value={addingNewSub ? '__add_new__' : txSub}
                    onChange={(e) => {
                      if (e.target.value === '__add_new__') {
                        setAddingNewSub(true);
                      } else {
                        setAddingNewSub(false);
                        setTxSub(e.target.value);
                      }
                    }}
                  >
                    {getSubcategoriesForCategory(txCategory).map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                    <option value="__add_new__">+ Add new subcategory...</option>
                  </select>
                </div>

                {addingNewSub && (
                  <div className="field full">
                    <label>New Subcategory under &ldquo;{txCategory}&rdquo;</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        style={{ flex: 1 }}
                        placeholder="Type new subcategory name..."
                        value={newSubInput}
                        onChange={(e) => setNewSubInput(e.target.value)}
                        autoFocus
                      />
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleAddNewSubcategory}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="btn btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => setShowOptionalTx(!showOptionalTx)}
              >
                {showOptionalTx ? 'Hide optional details' : '+ Optional account & notes'}
              </button>

              {showOptionalTx && (
                <div className="form-grid">
                  <div className="field">
                    <label>Account</label>
                    <select value={txAccount} onChange={(e) => setTxAccount(e.target.value)}>
                      <option value="Cash">Cash</option>
                      <option value="Indian Bank">Indian Bank</option>
                      <option value="Post Office RD">Post Office RD</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Notes</label>
                    <input
                      placeholder="Optional note"
                      value={txNotes}
                      onChange={(e) => setTxNotes(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowTxModal(null)}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn"
                style={{
                  background: showTxModal === 'income' ? 'var(--income)' : 'var(--expense)',
                  borderColor: 'transparent',
                  color: '#FFFFFF',
                }}
              >
                {editingTxId ? 'Update' : 'Save'} {showTxModal === 'income' ? 'Income' : 'Expense'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loan Detail & Principal Repayment Modal (with Edit & Delete CRUD) */}
      {selectedLoan && (() => {
        const repayP = Math.max(0, Math.round(Number(payPrincipal) || 0));
        const previewOut = Math.max(0, selectedLoan.outstandingPrincipal - repayP);
        return (
          <div className="modal-backdrop" onClick={() => setSelectedLoan(null)}>
            <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h3 className="card-title">{selectedLoan.lender}</h3>
                  <div className="text-muted">{selectedLoan.type} • {selectedLoan.rateLabel}</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => openEditLoan(selectedLoan)}
                    title="Edit Loan"
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ color: 'var(--expense)' }}
                    onClick={() => {
                      onDeleteLoan(selectedLoan.id);
                      setSelectedLoan(null);
                    }}
                    title="Delete Loan"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="modal-body">
                {selectedLoan.status.includes('Overdue') && (
                  <div className="alert-banner alert-warning">
                    <ShieldAlert size={18} />
                    <span>Overdue installment flagged. Overdue gold/thandal requires manual confirmation before closure.</span>
                  </div>
                )}

                <div className="form-grid">
                  <div className="card" style={{ background: 'var(--surface-alt)' }}>
                    <div className="text-muted">Loan Amount</div>
                    <strong>{formatINR(selectedLoan.originalPrincipal)}</strong>
                  </div>
                  <div className="card" style={{ background: 'var(--surface-alt)' }}>
                    <div className="text-muted">Current Outstanding</div>
                    <strong className="text-pending">{formatINR(selectedLoan.outstandingPrincipal)}</strong>
                  </div>
                  <div className="card" style={{ background: 'var(--surface-alt)' }}>
                    <div className="text-muted">EMI / Interest Amt</div>
                    <strong>{formatINR(selectedLoan.nextDueAmount)}</strong>
                  </div>
                  <div className="card" style={{ background: 'var(--surface-alt)' }}>
                    <div className="text-muted">Taken Date &amp; Mode</div>
                    <strong>{selectedLoan.startDate} • {selectedLoan.paymentMode}</strong>
                  </div>
                </div>

                {/* Type-specific details */}
                <div className="text-muted" style={{ padding: '8px 10px', borderRadius: 8, background: 'var(--surface-alt)' }}>
                  {selectedLoan.paymentMode === 'Scheduled' && (
                    <div>Scheduled Auto-Pay: Day {selectedLoan.scheduleDay ?? 5} of every month → Expenses (Loan / {selectedLoan.lender})</div>
                  )}
                  {selectedLoan.jewelleryDetails && (
                    <div>Jewellery: {selectedLoan.jewelleryDetails} ({selectedLoan.goldWeightGrams}g)</div>
                  )}
                  {selectedLoan.shgGroup && (
                    <div>SHG Group: {selectedLoan.shgGroup} • Monthly Savings: {formatINR(selectedLoan.shgSavingsAmount ?? 0)}</div>
                  )}
                  {selectedLoan.thandalFrequency && (
                    <div>Thandal: {selectedLoan.thandalFrequency} • Upfront Deducted: {formatINR(selectedLoan.upfrontDeduction ?? 0)}</div>
                  )}
                  {selectedLoan.notes && <div>Notes: {selectedLoan.notes}</div>}
                </div>

                <div className="form-grid">
                  <div className="field">
                    <label>Repay Principal (₹)</label>
                    <input
                      type="number"
                      min="0"
                      max={selectedLoan.outstandingPrincipal}
                      placeholder="e.g. 50000"
                      value={payPrincipal}
                      onChange={(e) => setPayPrincipal(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>Interest / Fees (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={payInterest}
                      onChange={(e) => setPayInterest(e.target.value)}
                    />
                  </div>
                </div>

                <div
                  className="card"
                  style={{
                    background: 'var(--surface-alt)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span className="text-muted">New Outstanding After Repayment</span>
                  <strong style={{ fontSize: 18, color: previewOut === 0 ? 'var(--income)' : 'var(--pending)' }}>
                    {formatINR(previewOut)}
                  </strong>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn" onClick={() => setSelectedLoan(null)}>
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    onRecordLoanPayment(
                      selectedLoan.id,
                      repayP,
                      Math.round(Number(payInterest) || 0)
                    );
                    setSelectedLoan(null);
                  }}
                >
                  Record Repayment
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Create / Edit Loan Modal (Responsive + Dynamic Loan-Type Fields + Scheduled/Manual Pay) */}
      {showAddLoan && (
        <div className="modal-backdrop" onClick={() => setShowAddLoan(false)}>
          <form className="modal-panel" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveLoan}>
            <div className="modal-header">
              <h3 className="card-title">{editingLoanId ? 'Edit Loan' : 'Add Loan'}</h3>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="field full">
                  <label>Loan Type</label>
                  <select value={newLoanType} onChange={(e) => setNewLoanType(e.target.value as LoanType)}>
                    <option value="Gold Loan">Gold Loan</option>
                    <option value="Bank EMI">Bank / Private EMI</option>
                    <option value="Private Interest-Only">Private Interest-Only</option>
                    <option value="Interest-Free">Interest-Free</option>
                    <option value="Magalir Sangam / SHG">Magalir Suya Udhavi Kuzhu / Sangam</option>
                    <option value="Thandal">Thandal</option>
                  </select>
                </div>

                <div className="field full">
                  <label>Finance / Lender Name</label>
                  <input
                    placeholder="e.g. Indian Bank / Selvam Finance"
                    value={newLoanLender}
                    onChange={(e) => setNewLoanLender(e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label>Loan Amount (₹)</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 200000"
                    value={newLoanPrincipal}
                    onChange={(e) => setNewLoanPrincipal(e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label>
                    {newLoanType === 'Private Interest-Only'
                      ? 'Monthly Interest Amt (₹)'
                      : newLoanType === 'Thandal'
                        ? 'Installment Amt (₹)'
                        : 'EMI / Due Amt (₹)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 7850"
                    value={newLoanEmi}
                    onChange={(e) => setNewLoanEmi(e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label>Loan Taken Date</label>
                  <input
                    type="date"
                    value={newLoanStartDate}
                    onChange={(e) => setNewLoanStartDate(e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label>Interest Rate / Terms</label>
                  <input
                    placeholder={newLoanType === 'Interest-Free' ? '0% (Flexible)' : 'e.g. 14.5% / yr or 2% / mo'}
                    value={newLoanRate}
                    onChange={(e) => setNewLoanRate(e.target.value)}
                  />
                </div>

                {/* Dynamic fields based on Loan Type */}
                {newLoanType === 'Gold Loan' && (
                  <>
                    <div className="field">
                      <label>Jewellery Details</label>
                      <input
                        placeholder="e.g. 24g necklace + 8g bangles"
                        value={newJewellery}
                        onChange={(e) => setNewJewellery(e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>Gold Weight (grams) &amp; Maturity (mo)</label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                        <input
                          type="number"
                          placeholder="Grams"
                          value={newGoldWeight}
                          onChange={(e) => setNewGoldWeight(e.target.value)}
                        />
                        <input
                          type="number"
                          placeholder="Months (11)"
                          value={newTenureMonths}
                          onChange={(e) => setNewTenureMonths(e.target.value)}
                        />
                      </div>
                    </div>
                  </>
                )}

                {newLoanType === 'Bank EMI' && (
                  <div className="field full">
                    <label>Tenure (Months)</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="e.g. 36"
                      value={newTenureMonths}
                      onChange={(e) => setNewTenureMonths(e.target.value)}
                    />
                  </div>
                )}

                {newLoanType === 'Private Interest-Only' && (
                  <div className="field full">
                    <label>Interest Calculation Basis</label>
                    <select
                      value={newInterestBasis}
                      onChange={(e) => setNewInterestBasis(e.target.value as 'Reducing' | 'Original')}
                    >
                      <option value="Reducing">Reducing Principal (on remaining balance)</option>
                      <option value="Original">Original Principal</option>
                    </select>
                  </div>
                )}

                {newLoanType === 'Magalir Sangam / SHG' && (
                  <>
                    <div className="field">
                      <label>Sangam / Group Name</label>
                      <input
                        placeholder="e.g. Thenral Magalir Kuzhu"
                        value={newShgGroup}
                        onChange={(e) => setNewShgGroup(e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>Monthly Savings Portion (₹)</label>
                      <input
                        type="number"
                        min="0"
                        placeholder="e.g. 350"
                        value={newShgSavings}
                        onChange={(e) => setNewShgSavings(e.target.value)}
                      />
                    </div>
                  </>
                )}

                {newLoanType === 'Thandal' && (
                  <>
                    <div className="field">
                      <label>Installment Frequency</label>
                      <select
                        value={newThandalFreq}
                        onChange={(e) => setNewThandalFreq(e.target.value as 'Daily' | 'Weekly' | 'Monthly')}
                      >
                        <option value="Daily">Daily</option>
                        <option value="Weekly">Weekly</option>
                        <option value="Monthly">Monthly</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>Upfront Deduction (₹)</label>
                      <input
                        type="number"
                        min="0"
                        placeholder="e.g. 2500"
                        value={newUpfrontDed}
                        onChange={(e) => setNewUpfrontDed(e.target.value)}
                      />
                    </div>
                  </>
                )}

                {/* Scheduled Pay vs Manual Pay */}
                <div className="field full">
                  <label>Payment Mode</label>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 8,
                    }}
                  >
                    <button
                      type="button"
                      className={`pill-btn ${newLoanPayMode === 'Scheduled' ? 'active' : ''}`}
                      onClick={() => setNewLoanPayMode('Scheduled')}
                    >
                      Scheduled Pay
                    </button>
                    <button
                      type="button"
                      className={`pill-btn ${newLoanPayMode === 'Manual' ? 'active' : ''}`}
                      onClick={() => setNewLoanPayMode('Manual')}
                    >
                      Manual Pay
                    </button>
                  </div>
                </div>

                {newLoanPayMode === 'Scheduled' ? (
                  <div className="field full">
                    <label>Monthly Auto-Pay Day (1–28)</label>
                    <input
                      type="number"
                      min="1"
                      max="28"
                      value={newLoanScheduleDay}
                      onChange={(e) => setNewLoanScheduleDay(e.target.value)}
                    />
                    <div className="text-muted">
                      On day {newLoanScheduleDay || 5} every month, the updated EMI/interest amount is automatically added to Expenses (Category: Loan, Subcategory: {newLoanLender || 'Loan Name'}).
                    </div>
                  </div>
                ) : (
                  <div className="field full">
                    <div className="text-muted">
                      Manual Pay shows this loan on the Main Overview and Home Overview with a <strong>Pay</strong> button to record it under Expenses (Category: Loan).
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowAddLoan(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingLoanId ? 'Update Loan' : 'Save Loan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create / Edit Saving Modal (Scheduled / Flexible / Manual) */}
      {showSavingModal && (
        <div className="modal-backdrop" onClick={() => setShowSavingModal(false)}>
          <form className="modal-panel" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveSaving}>
            <div className="modal-header">
              <h3 className="card-title">{editingSavingId ? 'Edit Saving' : 'Add Saving'}</h3>
            </div>
            <div className="modal-body">
              {/* Mode Toggle: Scheduled / Flexible / Manual */}
              <div className="field full">
                <label>Saving Mode</label>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 6,
                  }}
                >
                  {(['Scheduled', 'Flexible', 'Manual'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`pill-btn ${savMode === m ? 'active' : ''}`}
                      onClick={() => setSavMode(m)}
                      style={{ padding: '6px 4px', textAlign: 'center' }}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>Saving Type</label>
                  <select value={savType} onChange={(e) => setSavType(e.target.value as SavingType)}>
                    <option value="Post Office">Post Office</option>
                    <option value="Bank">Bank</option>
                    <option value="FD">FD (Fixed Deposit)</option>
                    <option value="RD">RD (Recurring Deposit)</option>
                    <option value="SIP">SIP</option>
                    <option value="MF">MF (Mutual Fund)</option>
                    <option value="Stocks">Stocks</option>
                    <option value="Gold">Gold</option>
                    <option value="Chit Fund">Chit Fund</option>
                    <option value="Sangam">Sangam</option>
                    <option value="PF">PF</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="field">
                  <label>Amount (₹)</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 5000"
                    value={savAmount}
                    onChange={(e) => setSavAmount(e.target.value)}
                    required
                  />
                </div>

                <div className="field full">
                  <label>Saving Name / Title</label>
                  <input
                    placeholder={`e.g. ${savType} Savings`}
                    value={savName}
                    onChange={(e) => setSavName(e.target.value)}
                  />
                </div>

                {savMode === 'Flexible' ? (
                  <div className="field full">
                    <label>Date</label>
                    <input
                      type="date"
                      value={savStartDate}
                      onChange={(e) => setSavStartDate(e.target.value)}
                      required
                    />
                  </div>
                ) : (
                  <>
                    <div className="field">
                      <label>Start Date</label>
                      <input
                        type="date"
                        value={savStartDate}
                        onChange={(e) => setSavStartDate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="field">
                      <label>End Date (Optional)</label>
                      <input
                        type="date"
                        value={savEndDate}
                        onChange={(e) => setSavEndDate(e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>Interest % (Optional)</label>
                      <input
                        placeholder="e.g. 6.7%"
                        value={savInterest}
                        onChange={(e) => setSavInterest(e.target.value)}
                      />
                    </div>
                    {savMode === 'Scheduled' && (
                      <div className="field">
                        <label>Due Date of Every Month (1–28)</label>
                        <input
                          type="number"
                          min="1"
                          max="28"
                          value={savDueDay}
                          onChange={(e) => setSavDueDay(e.target.value)}
                          required
                        />
                      </div>
                    )}
                    <div className="field full">
                      <label>Notes (Optional)</label>
                      <input
                        placeholder="Optional note"
                        value={savNotes}
                        onChange={(e) => setSavNotes(e.target.value)}
                      />
                    </div>
                  </>
                )}
              </div>

              {savMode === 'Manual' && (
                <div className="text-muted">
                  Manual savings appear on the Home Overview page as a notification card with a <strong>Pay</strong> button.
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowSavingModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingSavingId ? 'Update Saving' : 'Save Saving'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create / Edit Asset Modal */}
      {showAssetModal && (
        <div className="modal-backdrop" onClick={() => setShowAssetModal(false)}>
          <form className="modal-panel" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveAsset}>
            <div className="modal-header">
              <h3 className="card-title">{editingAssetId ? 'Edit Asset' : 'Add Asset'}</h3>
            </div>
            <div className="modal-body">
              <div className="field full">
                <label>Classification</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {(['Movable', 'Non-Movable'] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      className={`pill-btn ${astKind === k ? 'active' : ''}`}
                      onClick={() => {
                        setAstKind(k);
                        setAstSubType(k === 'Movable' ? MOVABLE_SUBTYPES[0] : NON_MOVABLE_SUBTYPES[0]);
                      }}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-grid">
                <div className="field full">
                  <label>Asset Name</label>
                  <input
                    placeholder="e.g. Gold Necklace 32g / Family House"
                    value={astName}
                    onChange={(e) => setAstName(e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label>Asset Sub-Type</label>
                  <select value={astSubType} onChange={(e) => setAstSubType(e.target.value)}>
                    {(astKind === 'Movable' ? MOVABLE_SUBTYPES : NON_MOVABLE_SUBTYPES).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>Current Value (₹)</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 235000"
                    value={astCurrentVal}
                    onChange={(e) => setAstCurrentVal(e.target.value)}
                    required
                  />
                </div>

                <div className="field full">
                  <label>Status</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <button
                      type="button"
                      className={`pill-btn ${astStatus === 'Free' ? 'active' : ''}`}
                      onClick={() => setAstStatus('Free')}
                    >
                      Non-Loan (Free)
                    </button>
                    <button
                      type="button"
                      className={`pill-btn ${astStatus === 'Loan' ? 'active' : ''}`}
                      onClick={() => setAstStatus('Loan')}
                    >
                      Loan / Pledged
                    </button>
                  </div>
                </div>

                {astStatus === 'Loan' && (
                  <div className="field full">
                    <label>Linked Loan</label>
                    <select value={astLinkedLoan} onChange={(e) => setAstLinkedLoan(e.target.value)}>
                      <option value="">Select linked loan (optional)</option>
                      {loans.map((l) => (
                        <option key={l.id} value={l.lender}>
                          {l.lender} ({l.type})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="field">
                  <label>Purchase Value (Optional ₹)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 185000"
                    value={astPurchaseVal}
                    onChange={(e) => setAstPurchaseVal(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>Purchase Date (Optional)</label>
                  <input
                    type="date"
                    value={astPurchaseDate}
                    onChange={(e) => setAstPurchaseDate(e.target.value)}
                  />
                </div>

                <div className="field full">
                  <label>Identifier / Notes (Optional)</label>
                  <input
                    placeholder="e.g. Grams, Reg No., or Survey No."
                    value={astNotes}
                    onChange={(e) => setAstNotes(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowAssetModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingAssetId ? 'Update Asset' : 'Save Asset'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
