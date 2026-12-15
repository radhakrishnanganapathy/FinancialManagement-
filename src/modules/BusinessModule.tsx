import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCheck,
  Factory,
  Package,
  Plus,
  ShoppingBag,
  Users,
} from 'lucide-react';
import {
  BusinessSale,
  BusinessTab,
  EmployeeRow,
  ProductStock,
  ShopProfile,
} from '../types/app';
import { formatINR } from '../utils/format';

interface BusinessModuleProps {
  activeTab: BusinessTab;
  onChangeTab: (tab: BusinessTab) => void;
  stock: ProductStock[];
  shops: ShopProfile[];
  sales: BusinessSale[];
  employees: EmployeeRow[];
  onAddSale: (sale: Omit<BusinessSale, 'id'>, productId: string, soldKg: number) => void;
  onCollectShop: (shopId: string, amount: number) => void;
  onAddProduction: (productId: string, producedKg: number) => void;
  onUpdateAttendance: (empId: string, status: EmployeeRow['todayStatus']) => void;
  onMarkAllPresent: () => void;
}

export const BusinessModule: React.FC<BusinessModuleProps> = ({
  activeTab,
  onChangeTab,
  stock,
  shops,
  sales,
  employees,
  onAddSale,
  onCollectShop,
  onAddProduction,
  onUpdateAttendance,
  onMarkAllPresent,
}) => {
  const [showNewSale, setShowNewSale] = useState(false);
  const [saleType, setSaleType] = useState<'Shop' | 'Local'>('Shop');
  const [saleShopId, setSaleShopId] = useState(shops[0]?.id ?? '');
  const [saleProductId, setSaleProductId] = useState(stock[0]?.id ?? '');
  const [saleKg, setSaleKg] = useState('5');
  const [saleDiscount, setSaleDiscount] = useState('0');
  const [saleReceived, setSaleReceived] = useState('1300');

  const [collectShop, setCollectShop] = useState<ShopProfile | null>(null);
  const [collectAmount, setCollectAmount] = useState('');

  const [showProduction, setShowProduction] = useState(false);
  const [prodProductId, setProdProductId] = useState(stock[0]?.id ?? '');
  const [prodKg, setProdKg] = useState('25');

  const totalSalesAmount = sales.reduce((s, x) => s + x.totalAmount, 0);
  const totalSalesKg = sales.reduce((s, x) => s + x.totalKg, 0);
  const totalPending = shops.reduce((s, x) => s + x.pendingBalance, 0);
  const totalEarnedWages = employees.reduce((s, e) => s + e.earnedMonth, 0);
  const totalPaidWages = employees.reduce((s, e) => s + e.paidMonth, 0);

  const selectedProduct = stock.find((p) => p.id === saleProductId) ?? stock[0];
  const numericKg = Math.max(0, Number(saleKg) || 0);
  const rate = saleType === 'Shop' ? selectedProduct.shopRatePerKg : selectedProduct.retailRatePerKg;
  const gross = Math.round(numericKg * rate);
  const netTotal = Math.max(0, gross - (Number(saleDiscount) || 0));
  const exceedsStock = numericKg > selectedProduct.totalKg;

  const handleSaveSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericKg <= 0) return;
    const rec = Math.min(netTotal, Math.max(0, Math.round(Number(saleReceived) || 0)));
    const shop = shops.find((s) => s.id === saleShopId);
    const customerName = saleType === 'Shop' ? shop?.name ?? 'Shop' : 'Local Walk-in';
    const status: BusinessSale['status'] =
      rec >= netTotal ? 'Paid' : rec > 0 ? 'Partial' : 'Unpaid';

    onAddSale(
      {
        date: '2026-12-15',
        customerType: saleType,
        customerName,
        itemsSummary: `${selectedProduct.name} ${numericKg} kg`,
        totalKg: numericKg,
        totalAmount: netTotal,
        receivedAmount: rec,
        status,
      },
      selectedProduct.id,
      numericKg
    );
    setShowNewSale(false);
  };

  return (
    <div>
      {/* Quick Actions */}
      <div className="quick-actions">
        <button className="btn btn-primary" onClick={() => setShowNewSale(true)}>
          <Plus size={16} /> New Sale
        </button>
        <button className="btn" onClick={() => setShowProduction(true)}>
          <Factory size={16} /> End-of-Day Production
        </button>
        <button className="btn" onClick={() => onChangeTab('employees')}>
          <Users size={16} /> Attendance
        </button>
        <button className="btn" onClick={() => onChangeTab('customers')}>
          <ShoppingBag size={16} /> Collection
        </button>
        <button className="btn" onClick={() => onChangeTab('expenses')}>
          <Plus size={16} /> Expense
        </button>
      </div>

      {activeTab === 'dashboard' && (
        <>
          <div className="kpi-grid">
            <div className="kpi-card" onClick={() => onChangeTab('sales')}>
              <div className="kpi-label">Sales (Recent)</div>
              <div className="kpi-value text-income">{formatINR(totalSalesAmount)}</div>
              <div className="kpi-sub">{totalSalesKg.toFixed(1)} kg sold</div>
            </div>
            <div className="kpi-card" onClick={() => onChangeTab('customers')}>
              <div className="kpi-label">Pending Shop Balances</div>
              <div className="kpi-value text-pending">{formatINR(totalPending)}</div>
              <div className="kpi-sub">Collections reduce receivables</div>
            </div>
            <div className="kpi-card" onClick={() => onChangeTab('production')}>
              <div className="kpi-label">Finished Stock</div>
              <div className="kpi-value">
                {stock.reduce((s, p) => s + p.totalKg, 0).toFixed(1)} kg
              </div>
              <div className="kpi-sub">{stock.reduce((s, p) => s + p.packedCount, 0)} packets ready</div>
            </div>
            <div className="kpi-card" onClick={() => onChangeTab('employees')}>
              <div className="kpi-label">Pending Wages</div>
              <div className="kpi-value text-expense">
                {formatINR(totalEarnedWages - totalPaidWages)}
              </div>
              <div className="kpi-sub">Earned {formatINR(totalEarnedWages)} • Paid {formatINR(totalPaidWages)}</div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Recent Sales</h3>
                <button className="btn btn-sm" onClick={() => onChangeTab('sales')}>All sales →</button>
              </div>
              {sales.slice(0, 4).map((s) => (
                <div
                  key={s.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: 'var(--surface-alt)',
                    marginBottom: 8,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{s.customerName}</div>
                    <div className="text-muted">{s.date} • {s.itemsSummary}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong>{formatINR(s.totalAmount)}</strong>
                    <div>
                      <span
                        className={`badge ${
                          s.status === 'Paid'
                            ? 'badge-income'
                            : s.status === 'Partial'
                              ? 'badge-pending'
                              : 'badge-expense'
                        }`}
                      >
                        {s.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Packing &amp; Stock Snapshot</h3>
                <button className="btn btn-sm" onClick={() => onChangeTab('production')}>Manage →</button>
              </div>
              {stock.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: 'var(--surface-alt)',
                    marginBottom: 8,
                  }}
                >
                  <div>
                    <strong>{p.name}</strong>
                    <div className="text-muted">
                      Shop {formatINR(p.shopRatePerKg)}/kg • Retail {formatINR(p.retailRatePerKg)}/kg
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong>{p.totalKg.toFixed(1)} kg</strong>
                    <div className="text-muted">{p.packedCount} × {p.packSizeGrams}g</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === 'sales' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Business Sales &amp; Returns</h2>
              <div className="text-muted">Stock decreases on sale, not on collection</div>
            </div>
            <button className="btn btn-primary" onClick={() => setShowNewSale(true)}>
              <Plus size={16} /> New Sale
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th className="text-right">Kg</th>
                  <th className="text-right">Total</th>
                  <th className="text-right">Received</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s.id}>
                    <td>{s.date}</td>
                    <td><span className="badge badge-neutral">{s.customerType}</span></td>
                    <td><strong>{s.customerName}</strong></td>
                    <td>{s.itemsSummary}</td>
                    <td className="text-right">{s.totalKg.toFixed(1)}</td>
                    <td className="text-right"><strong>{formatINR(s.totalAmount)}</strong></td>
                    <td className="text-right">{formatINR(s.receivedAmount)}</td>
                    <td>
                      <span
                        className={`badge ${
                          s.status === 'Paid'
                            ? 'badge-income'
                            : s.status === 'Partial'
                              ? 'badge-pending'
                              : 'badge-expense'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'customers' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Shop Profiles &amp; Collections</h2>
              <div className="text-muted">
                Supply-gap alert uses recorded delivery/sale date (≥ 5 days), ignoring payment dates
              </div>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Shop</th>
                  <th>Area</th>
                  <th>Last Supply</th>
                  <th>Supply Alert</th>
                  <th className="text-right">Pending Balance</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {shops.map((shop) => (
                  <tr key={shop.id}>
                    <td>
                      <strong>{shop.name}</strong>
                      <div className="text-muted">{shop.phone}</div>
                    </td>
                    <td>{shop.area}</td>
                    <td>{shop.lastSupplyDate ?? '—'}</td>
                    <td>
                      {shop.daysSinceSupply === null ? (
                        <span className="badge badge-neutral">Never supplied</span>
                      ) : shop.daysSinceSupply >= 5 ? (
                        <span className="badge badge-pending">{shop.daysSinceSupply} days gap</span>
                      ) : (
                        <span className="badge badge-income">{shop.daysSinceSupply}d ago</span>
                      )}
                    </td>
                    <td className="text-right">
                      <strong className={shop.pendingBalance > 0 ? 'text-pending' : ''}>
                        {formatINR(shop.pendingBalance)}
                      </strong>
                    </td>
                    <td>
                      {shop.pendingBalance > 0 ? (
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => {
                            setCollectShop(shop);
                            setCollectAmount(String(shop.pendingBalance));
                          }}
                        >
                          Collect
                        </button>
                      ) : (
                        <span className="text-muted">Settled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'production' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Package size={18} /> Finished Product Stock
              </h3>
              <button className="btn btn-sm btn-primary" onClick={() => setShowProduction(true)}>
                + Log Production
              </button>
            </div>
            {stock.map((p) => (
              <div
                key={p.id}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: 'var(--surface-alt)',
                  marginBottom: 10,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <strong>{p.name}</strong>
                  <div className="text-muted">
                    {p.packedCount} packets × {p.packSizeGrams}g • Loose: {p.looseKg.toFixed(1)} kg
                  </div>
                </div>
                <strong style={{ fontSize: 18 }}>{p.totalKg.toFixed(1)} kg</strong>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Sample End-of-Day Packing Reconciliation</h3>
            </div>
            <div className="alert-banner alert-info" style={{ marginBottom: 12 }}>
              Packing transfers stock from loose to packed — it never creates extra finished stock.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Batch #2026-12-15 (Murukku produced)</span>
                <strong>25.0 kg</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Packed (120 × 200g)</span>
                <span className="text-income">24.0 kg</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Packing Waste</span>
                <span className="text-expense">0.5 kg</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                <span>Remaining Loose</span>
                <strong>0.5 kg</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'employees' && (
        <div className="card">
          <div className="card-header" style={{ flexWrap: 'wrap' }}>
            <div>
              <h2 className="card-title">Daily Bulk Attendance &amp; Wages</h2>
              <div className="text-muted">Attendance accrues earned wages once; salary payments are separate</div>
            </div>
            <button className="btn btn-primary" onClick={onMarkAllPresent}>
              <CheckCheck size={16} /> Mark All Present
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Pay Type</th>
                  <th>Today Status</th>
                  <th className="text-right">Earned (Dec)</th>
                  <th className="text-right">Paid (Dec)</th>
                  <th className="text-right">Pending</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td><strong>{emp.name}</strong></td>
                    <td>{emp.payType} ({formatINR(emp.rate)})</td>
                    <td>
                      <select
                        value={emp.todayStatus}
                        onChange={(e) =>
                          onUpdateAttendance(emp.id, e.target.value as EmployeeRow['todayStatus'])
                        }
                        style={{ minHeight: 36, padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border)' }}
                      >
                        <option value="Present">Present</option>
                        <option value="Half-day">Half-day (0.5)</option>
                        <option value="Absent">Absent</option>
                        <option value="Paid Leave">Paid Leave</option>
                        <option value="Holiday">Holiday</option>
                      </select>
                    </td>
                    <td className="text-right">{formatINR(emp.earnedMonth)}</td>
                    <td className="text-right">{formatINR(emp.paidMonth)}</td>
                    <td className="text-right">
                      <strong className="text-pending">{formatINR(emp.earnedMonth - emp.paidMonth)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'expenses' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Business Purchases &amp; Expenses</h3>
            </div>
            {[
              { item: 'Refined Groundnut Oil (2 tins × 15L)', cat: 'Raw Material', amt: 5400, date: '2026-12-14' },
              { item: 'Rice Flour & Ulundhu (50 kg)', cat: 'Raw Material', amt: 4200, date: '2026-12-12' },
              { item: '200g Printed Packing Covers (2,000 pcs)', cat: 'Packing', amt: 2800, date: '2026-12-10' },
              { item: 'Commercial LPG Cylinder (2 nos)', cat: 'Fuel / Gas', amt: 3700, date: '2026-12-08' },
            ].map((ex, i) => (
              <div
                key={i}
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
                  <strong>{ex.item}</strong>
                  <div className="text-muted">{ex.date} • {ex.cat}</div>
                </div>
                <strong className="text-expense">{formatINR(ex.amt)}</strong>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Month-End Raw Material Check (Optional)</h3>
            </div>
            <div className="text-muted" style={{ marginBottom: 12 }}>
              Formula: Opening + Purchases − Closing = Estimated Usage (incl. loss). Never assumes 1 L = 1 kg.
            </div>
            {[
              { name: 'Cooking Oil (Litres)', open: 18, purch: 30, close: 12 },
              { name: 'Rice Flour (kg)', open: 20, purch: 50, close: 18 },
              { name: 'Ulundhu Flour (kg)', open: 10, purch: 25, close: 9 },
            ].map((m) => (
              <div
                key={m.name}
                style={{
                  padding: 10,
                  borderRadius: 8,
                  background: 'var(--surface-alt)',
                  marginBottom: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <strong>{m.name}</strong>
                  <div className="text-muted">Open {m.open} + Purch {m.purch} − Close {m.close}</div>
                </div>
                <strong>Est. {m.open + m.purch - m.close} used</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Business Reports</h2>
          </div>
          <div className="alert-banner alert-info" style={{ marginBottom: 12 }}>
            Actual profit requires full cost &amp; stock valuation; cash surplus is never labelled as profit.
          </div>
          <div className="kpi-grid-3">
            <div className="card" style={{ background: 'var(--surface-alt)' }}>
              <div className="kpi-label">Net Billed Sales</div>
              <div className="kpi-value text-income">{formatINR(totalSalesAmount)}</div>
              <div className="kpi-sub">{totalSalesKg.toFixed(1)} kg</div>
            </div>
            <div className="card" style={{ background: 'var(--surface-alt)' }}>
              <div className="kpi-label">Accrued Wages</div>
              <div className="kpi-value">{formatINR(totalEarnedWages)}</div>
              <div className="kpi-sub">4 active employees</div>
            </div>
            <div className="card" style={{ background: 'var(--surface-alt)' }}>
              <div className="kpi-label">Open Receivables</div>
              <div className="kpi-value text-pending">{formatINR(totalPending)}</div>
              <div className="kpi-sub">Across 5 shops</div>
            </div>
          </div>
        </div>
      )}

      {/* New Sale Modal */}
      {showNewSale && (
        <div className="modal-backdrop" onClick={() => setShowNewSale(false)}>
          <form className="modal-panel" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveSale}>
            <div className="modal-header">
              <h3 className="card-title">New Business Sale</h3>
              <button type="button" className="btn btn-sm" onClick={() => setShowNewSale(false)}>
                Close
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', gap: 8 }}>
                {(['Shop', 'Local'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`pill-btn ${saleType === t ? 'active' : ''}`}
                    onClick={() => setSaleType(t)}
                  >
                    {t} Customer
                  </button>
                ))}
              </div>

              <div className="form-grid">
                {saleType === 'Shop' && (
                  <div className="field full">
                    <label>Select Shop</label>
                    <select value={saleShopId} onChange={(e) => setSaleShopId(e.target.value)}>
                      {shops.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.area})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="field">
                  <label>Product</label>
                  <select value={saleProductId} onChange={(e) => setSaleProductId(e.target.value)}>
                    {stock.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.totalKg.toFixed(1)} kg avail)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Quantity (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={saleKg}
                    onChange={(e) => setSaleKg(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label>Discount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={saleDiscount}
                    onChange={(e) => setSaleDiscount(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Amount Received (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={saleReceived}
                    onChange={(e) => setSaleReceived(e.target.value)}
                  />
                </div>
              </div>

              {exceedsStock && (
                <div className="alert-banner alert-warning">
                  <AlertTriangle size={18} />
                  <span>
                    Provisional negative stock warning: {numericKg} kg exceeds current {selectedProduct.totalKg.toFixed(1)} kg. End-of-day production reconciliation will be flagged.
                  </span>
                </div>
              )}

              <div className="card" style={{ background: 'var(--surface-alt)', display: 'flex', justifyContent: 'space-between' }}>
                <span>Auto Rate ({formatINR(rate)}/kg) • Net Total</span>
                <strong>{formatINR(netTotal)}</strong>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowNewSale(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Sale
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Collect Shop Balance Modal */}
      {collectShop && (
        <div className="modal-backdrop" onClick={() => setCollectShop(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="card-title">Collect Balance — {collectShop.name}</h3>
              <button className="btn btn-sm" onClick={() => setCollectShop(null)}>
                Close
              </button>
            </div>
            <div className="modal-body">
              <div className="text-muted">
                Outstanding balance: <strong>{formatINR(collectShop.pendingBalance)}</strong> • Suggested allocation: oldest unpaid invoice first.
              </div>
              <div className="field">
                <label>Amount Received (₹)</label>
                <input
                  type="number"
                  min="1"
                  max={collectShop.pendingBalance}
                  value={collectAmount}
                  onChange={(e) => setCollectAmount(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setCollectShop(null)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  onCollectShop(collectShop.id, Math.round(Number(collectAmount) || 0));
                  setCollectShop(null);
                }}
              >
                Save Collection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* End-of-Day Production Modal */}
      {showProduction && (
        <div className="modal-backdrop" onClick={() => setShowProduction(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="card-title">Log Finished Production</h3>
              <button className="btn btn-sm" onClick={() => setShowProduction(false)}>
                Close
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="field">
                  <label>Product</label>
                  <select value={prodProductId} onChange={(e) => setProdProductId(e.target.value)}>
                    {stock.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Finished Weight (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={prodKg}
                    onChange={(e) => setProdKg(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setShowProduction(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  onAddProduction(prodProductId, Number(prodKg) || 0);
                  setShowProduction(false);
                }}
              >
                Save Batch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
