import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Download,
  Landmark,
  Plus,
  Search,
  ShieldAlert,
  Wallet,
} from 'lucide-react';
import { HomeTab, HomeTransaction, LoanItem, LoanType } from '../types/app';
import { formatINR } from '../utils/format';

interface HomeModuleProps {
  activeTab: HomeTab;
  onChangeTab: (tab: HomeTab) => void;
  transactions: HomeTransaction[];
  onAddTransaction: (tx: Omit<HomeTransaction, 'id'>) => void;
  onToggleVoidTx: (id: string) => void;
  loans: LoanItem[];
  onAddLoan: (loan: Omit<LoanItem, 'id'>) => void;
  onRecordLoanPayment: (loanId: string, principalPaid: number, interestPaid: number) => void;
  globalSearch: string;
}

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
  'Emergency & miscellaneous',
];

const INCOME_CATEGORIES = ['Salary', 'Bonus', 'Freelance', 'Rental', 'Interest', 'Gifts', 'Other income'];

export const HomeModule: React.FC<HomeModuleProps> = ({
  activeTab,
  onChangeTab,
  transactions,
  onAddTransaction,
  onToggleVoidTx,
  loans,
  onAddLoan,
  onRecordLoanPayment,
  globalSearch,
}) => {
  const [txFilter, setTxFilter] = useState<'all' | 'income' | 'expense' | 'transfer'>('all');
  const [txSearch, setTxSearch] = useState('');
  const [showTxModal, setShowTxModal] = useState<'income' | 'expense' | 'transfer' | null>(null);
  const [showOptionalTx, setShowOptionalTx] = useState(false);

  // Add Tx form state
  const [txDate, setTxDate] = useState('2026-12-15');
  const [txCategory, setTxCategory] = useState('Food & groceries');
  const [txSub, setTxSub] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txAccount, setTxAccount] = useState('Cash');
  const [txNotes, setTxNotes] = useState('');

  // Loan detail & payment state
  const [selectedLoan, setSelectedLoan] = useState<LoanItem | null>(null);
  const [payPrincipal, setPayPrincipal] = useState('');
  const [payInterest, setPayInterest] = useState('');
  const [showAddLoan, setShowAddLoan] = useState(false);
  const [newLoanType, setNewLoanType] = useState<LoanType>('Gold Loan');
  const [newLoanLender, setNewLoanLender] = useState('');
  const [newLoanPrincipal, setNewLoanPrincipal] = useState('');
  const [newLoanRate, setNewLoanRate] = useState('');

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

  const handleOpenTx = (kind: 'income' | 'expense' | 'transfer') => {
    setShowTxModal(kind);
    setTxCategory(kind === 'income' ? 'Salary' : kind === 'transfer' ? 'Savings' : 'Food & groceries');
    setTxAmount('');
    setTxSub('');
    setTxNotes('');
    setShowOptionalTx(false);
  };

  const handleSaveTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showTxModal || !txAmount || Number(txAmount) <= 0) return;
    onAddTransaction({
      date: txDate,
      kind: showTxModal,
      category: txCategory,
      subcategory: txSub || txCategory,
      account: txAccount,
      amount: Math.round(Number(txAmount)),
      notes: txNotes || undefined,
    });
    setShowTxModal(null);
  };

  const handleSaveLoan = (e: React.FormEvent) => {
    e.preventDefault();
    const p = Math.round(Number(newLoanPrincipal) || 0);
    if (!newLoanLender.trim() || p <= 0) return;
    onAddLoan({
      type: newLoanType,
      lender: newLoanLender.trim(),
      startDate: '2026-12-15',
      originalPrincipal: p,
      outstandingPrincipal: p,
      rateLabel: newLoanRate || 'Custom',
      nextDueDate: '2027-01-15',
      nextDueAmount: Math.round(p * 0.05),
      status: 'Active',
      interestPaidYtd: 0,
      notes: `${newLoanType} created locally`,
    });
    setShowAddLoan(false);
    setNewLoanLender('');
    setNewLoanPrincipal('');
    setNewLoanRate('');
  };

  return (
    <div>
      {/* Quick Actions */}
      <div className="quick-actions">
        <button className="btn btn-primary" onClick={() => handleOpenTx('expense')}>
          <Plus size={16} /> Add Expense
        </button>
        <button className="btn" onClick={() => handleOpenTx('income')}>
          <Plus size={16} /> Add Income
        </button>
        <button className="btn" onClick={() => onChangeTab('loans')}>
          <Landmark size={16} /> Loan Payment
        </button>
        <button className="btn" onClick={() => handleOpenTx('transfer')}>
          <ArrowLeftRight size={16} /> Transfer / Savings
        </button>
      </div>

      {activeTab === 'dashboard' && (
        <>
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
              <div className="kpi-value">{formatINR(142500)}</div>
              <div className="kpi-sub">RD, FD, Gold, Chit &amp; Sangam</div>
            </div>
            <div className="kpi-card" onClick={() => onChangeTab('loans')}>
              <div className="kpi-label">Loan Outstanding</div>
              <div className="kpi-value text-pending">{formatINR(totalLoanOut)}</div>
              <div className="kpi-sub">{loans.length} loans tracked</div>
            </div>
          </div>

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
          <div className="card-header" style={{ flexWrap: 'wrap' }}>
            <h2 className="card-title">Home Transactions</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <div className="search-box" style={{ display: 'flex' }}>
                <Search size={15} />
                <input
                  className="search-input"
                  placeholder="Search category, notes..."
                  value={txSearch}
                  onChange={(e) => setTxSearch(e.target.value)}
                />
              </div>
              {(['all', 'expense', 'income', 'transfer'] as const).map((f) => (
                <button
                  key={f}
                  className={`pill-btn ${txFilter === f ? 'active' : ''}`}
                  onClick={() => setTxFilter(f)}
                >
                  {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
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
                      <button className="btn btn-sm" onClick={() => onToggleVoidTx(tx.id)}>
                        {tx.voided ? 'Restore' : 'Void'}
                      </button>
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
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <strong>{tx.category}</strong>
                  <strong className={tx.kind === 'income' ? 'text-income' : 'text-expense'}>
                    {formatINR(tx.amount)}
                  </strong>
                </div>
                <div className="text-muted">
                  {tx.date} • {tx.subcategory} • {tx.account}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'loans' && (
        <div>
          <div className="card-header">
            <div>
              <h2 className="card-title">Loan Management (6 Loan Types)</h2>
              <div className="text-muted">
                Principal repayment reduces liability; interest &amp; fees are tracked separately as expense
              </div>
            </div>
            <button className="btn btn-primary" onClick={() => setShowAddLoan(true)}>
              <Plus size={16} /> Add Loan
            </button>
          </div>

          <div className="kpi-grid-3">
            {loans.map((loan) => (
              <div
                key={loan.id}
                className="card"
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 8 }}
                onClick={() => {
                  setSelectedLoan(loan);
                  setPayPrincipal(String(Math.min(loan.nextDueAmount, loan.outstandingPrincipal)));
                  setPayInterest('0');
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-neutral">{loan.type}</span>
                  <span
                    className={`badge ${
                      loan.status === 'Active'
                        ? 'badge-income'
                        : loan.status === 'Due Soon'
                          ? 'badge-pending'
                          : 'badge-expense'
                    }`}
                  >
                    {loan.status}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{loan.lender}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div>
                    <div className="text-muted">Outstanding Principal</div>
                    <div className="kpi-value" style={{ fontSize: 22 }}>
                      {formatINR(loan.outstandingPrincipal)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="text-muted">Next Due</div>
                    <div style={{ fontWeight: 600 }}>{formatINR(loan.nextDueAmount)}</div>
                    <div className="text-muted">{loan.nextDueDate ?? 'Flexible'}</div>
                  </div>
                </div>
                <div className="text-muted" style={{ borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                  {loan.rateLabel} • {loan.notes}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'savings' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Wallet size={18} /> Accounts &amp; Balances
              </h3>
            </div>
            {[
              { name: 'Cash in Hand', type: 'Cash', bal: 18400 },
              { name: 'Indian Bank Savings', type: 'Bank', bal: 64200 },
              { name: 'Business Petty Cash', type: 'Custom', bal: 9500 },
            ].map((acc) => (
              <div
                key={acc.name}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'var(--surface-alt)',
                  marginBottom: 8,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{acc.name}</div>
                  <div className="text-muted">{acc.type}</div>
                </div>
                <strong>{formatINR(acc.bal)}</strong>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Savings Ledgers (Separate from Consumption)</h3>
            </div>
            {[
              { name: 'Post Office RD', bal: 45000, note: '₹5,000 / month' },
              { name: 'Fixed Deposit (Indian Bank)', bal: 50000, note: '7.1% • Matures Aug 2027' },
              { name: 'Chit Fund (Monthly)', bal: 30000, note: '12/20 installments' },
              { name: 'Thenral SHG Savings Ledger', bal: 17500, note: '₹350 / month with Sangam' },
            ].map((sav) => (
              <div
                key={sav.name}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'var(--surface-alt)',
                  marginBottom: 8,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{sav.name}</div>
                  <div className="text-muted">{sav.note}</div>
                </div>
                <strong className="text-income">{formatINR(sav.bal)}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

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

      {/* Add Transaction Modal */}
      {showTxModal && (
        <div className="modal-backdrop" onClick={() => setShowTxModal(null)}>
          <form className="modal-panel" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveTx}>
            <div className="modal-header">
              <h3 className="card-title">
                {showTxModal === 'income'
                  ? 'Add Home Income'
                  : showTxModal === 'transfer'
                    ? 'Internal Transfer / Savings'
                    : 'Add Home Expense'}
              </h3>
              <button type="button" className="btn btn-sm" onClick={() => setShowTxModal(null)}>
                Close
              </button>
            </div>
            <div className="modal-body">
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
                <div className="field full">
                  <label>Category</label>
                  <select value={txCategory} onChange={(e) => setTxCategory(e.target.value)}>
                    {(showTxModal === 'income'
                      ? INCOME_CATEGORIES
                      : showTxModal === 'transfer'
                        ? ['Savings', 'Account Transfer', 'Business / Farm Withdrawal']
                        : EXPENSE_CATEGORIES
                    ).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => setShowOptionalTx(!showOptionalTx)}
              >
                {showOptionalTx ? 'Hide optional details' : '+ Optional subcategory, account & notes'}
              </button>

              {showOptionalTx && (
                <div className="form-grid">
                  <div className="field">
                    <label>Subcategory</label>
                    <input
                      placeholder="e.g. Vegetables, EB"
                      value={txSub}
                      onChange={(e) => setTxSub(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>Account</label>
                    <select value={txAccount} onChange={(e) => setTxAccount(e.target.value)}>
                      <option value="Cash">Cash</option>
                      <option value="Indian Bank">Indian Bank</option>
                      <option value="Post Office RD">Post Office RD</option>
                    </select>
                  </div>
                  <div className="field full">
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
              <button type="submit" className="btn btn-primary">
                Save Entry
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loan Detail & Payment Split Modal */}
      {selectedLoan && (
        <div className="modal-backdrop" onClick={() => setSelectedLoan(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 className="card-title">{selectedLoan.lender}</h3>
                <div className="text-muted">{selectedLoan.type} • {selectedLoan.rateLabel}</div>
              </div>
              <button className="btn btn-sm" onClick={() => setSelectedLoan(null)}>
                Close
              </button>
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
                  <div className="text-muted">Original Principal</div>
                  <strong>{formatINR(selectedLoan.originalPrincipal)}</strong>
                </div>
                <div className="card" style={{ background: 'var(--surface-alt)' }}>
                  <div className="text-muted">Remaining Principal</div>
                  <strong className="text-pending">{formatINR(selectedLoan.outstandingPrincipal)}</strong>
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>Principal Payment (₹)</label>
                  <input
                    type="number"
                    min="0"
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
              <div className="text-muted">
                Principal reduces liability; interest/fees post as financing expense.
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
                    Math.round(Number(payPrincipal) || 0),
                    Math.round(Number(payInterest) || 0)
                  );
                  setSelectedLoan(null);
                }}
              >
                Record Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Loan Modal */}
      {showAddLoan && (
        <div className="modal-backdrop" onClick={() => setShowAddLoan(false)}>
          <form className="modal-panel" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveLoan}>
            <div className="modal-header">
              <h3 className="card-title">Create Loan</h3>
              <button type="button" className="btn btn-sm" onClick={() => setShowAddLoan(false)}>
                Close
              </button>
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
                  <label>Lender Name</label>
                  <input
                    placeholder="e.g. Indian Bank / Selvam Finance"
                    value={newLoanLender}
                    onChange={(e) => setNewLoanLender(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label>Principal (₹)</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 100000"
                    value={newLoanPrincipal}
                    onChange={(e) => setNewLoanPrincipal(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label>
                    {newLoanType === 'Gold Loan'
                      ? 'Rate & Maturity (e.g. 9% / 11 mo)'
                      : newLoanType === 'Thandal'
                        ? 'Installment Frequency (e.g. Weekly ₹1,250)'
                        : 'Rate & Period'}
                  </label>
                  <input
                    placeholder="e.g. 2% / month"
                    value={newLoanRate}
                    onChange={(e) => setNewLoanRate(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowAddLoan(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Loan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
