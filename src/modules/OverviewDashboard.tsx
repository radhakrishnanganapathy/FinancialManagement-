import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Clock,
  Landmark,
  Package,
  Sprout,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  BusinessTab,
  DateRangePreset,
  FarmTab,
  HomeTab,
  LangMode,
  ModuleId,
  ProductStock,
  ShopProfile,
} from '../types/app';
import { DECEMBER_SALES_TREND } from '../data/mockData';
import { formatCompactINR, formatINR, t } from '../utils/format';

interface OverviewDashboardProps {
  lang: LangMode;
  dateRange: DateRangePreset;
  stock: ProductStock[];
  shops: ShopProfile[];
  totalLoanPrincipal: number;
  onNavigateModule: (mod: ModuleId, subTab?: HomeTab | BusinessTab | FarmTab) => void;
  onOpenQuickAdd: () => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  lang,
  dateRange,
  stock,
  shops,
  totalLoanPrincipal,
  onNavigateModule,
  onOpenQuickAdd,
}) => {
  const [chartMetric, setChartMetric] = useState<'amount' | 'kg'>('amount');
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  // Scale operating metrics lightly by selected date range for realistic static preview
  const multiplier =
    dateRange === 'today' ? 0.08 : dateRange === '7d' ? 0.35 : dateRange === 'year' ? 11.4 : 1;

  const incomeReceived = Math.round(85000 * multiplier);
  const incomeNotReceived = 28000; // point-in-time receivables
  const expensesPaid = Math.round(52000 * multiplier);
  const netCash = incomeReceived - expensesPaid;
  const upcomingDues = 12000;

  // Last 5 distinct shops sold to
  const lastFiveShops = [...shops]
    .filter((s) => s.lastSupplyDate !== null)
    .sort((a, b) => (b.lastSupplyDate ?? '').localeCompare(a.lastSupplyDate ?? ''))
    .slice(0, 5);

  // Stale active shops >= 5 days + never supplied separate
  const staleShops = shops.filter((s) => s.daysSinceSupply !== null && s.daysSinceSupply >= 5);
  const neverSuppliedShops = shops.filter((s) => s.lastSupplyDate === null);

  // Chart calculations
  const chartW = 760;
  const chartH = 210;
  const padL = 48;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const activePoints = DECEMBER_SALES_TREND.filter((d) => d[chartMetric] !== null);
  const maxVal = Math.max(
    ...activePoints.map((d) => d[chartMetric] ?? 0),
    chartMetric === 'amount' ? 5000 : 20
  );

  const getX = (day: number) => padL + ((day - 1) / 30) * plotW;
  const getY = (val: number) => padT + plotH - (val / maxVal) * plotH;

  const linePath = activePoints
    .map((pt, i) => {
      const val = pt[chartMetric] ?? 0;
      return `${i === 0 ? 'M' : 'L'} ${getX(pt.day).toFixed(1)} ${getY(val).toFixed(1)}`;
    })
    .join(' ');

  const hoveredPoint = hoveredDay ? DECEMBER_SALES_TREND.find((d) => d.day === hoveredDay) : null;

  return (
    <div>
      {/* Top KPI Grid (Point-in-time + Period totals) */}
      <div className="kpi-grid">
        <div
          className="kpi-card"
          role="button"
          tabIndex={0}
          onClick={() => onNavigateModule('home', 'loans')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigateModule('home', 'loans')}
        >
          <div className="kpi-label">
            <span>{t('outstandingLoans', lang)}</span>
            <span className="badge badge-neutral">Snapshot</span>
          </div>
          <div className="kpi-value">{formatINR(totalLoanPrincipal)}</div>
          <div className="kpi-sub">Principal remaining across 6 active loans</div>
        </div>

        <div
          className="kpi-card"
          role="button"
          tabIndex={0}
          onClick={() => onNavigateModule('home', 'transactions')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigateModule('home', 'transactions')}
        >
          <div className="kpi-label">
            <span>{t('incomeReceived', lang)}</span>
            <span className="badge badge-income">Cash In</span>
          </div>
          <div className="kpi-value text-income">{formatINR(incomeReceived)}</div>
          <div className="kpi-sub">Actual operating receipts</div>
        </div>

        <div
          className="kpi-card"
          role="button"
          tabIndex={0}
          onClick={() => onNavigateModule('business', 'customers')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigateModule('business', 'customers')}
        >
          <div className="kpi-label">
            <span>{t('incomeNotReceived', lang)}</span>
            <span className="badge badge-pending">Receivable</span>
          </div>
          <div className="kpi-value text-pending">{formatINR(incomeNotReceived)}</div>
          <div className="kpi-sub">Business ₹18,000 • Farm ₹10,000</div>
        </div>

        <div
          className="kpi-card"
          role="button"
          tabIndex={0}
          onClick={() => onNavigateModule('home', 'transactions')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigateModule('home', 'transactions')}
        >
          <div className="kpi-label">
            <span>{t('expensesPaid', lang)}</span>
            <span className="badge badge-expense">Cash Out</span>
          </div>
          <div className="kpi-value text-expense">{formatINR(expensesPaid)}</div>
          <div className="kpi-sub">Operating expenses across modules</div>
        </div>
      </div>

      {/* Second KPI row: Net cash & Upcoming loan dues */}
      <div className="grid-2">
        <div className="kpi-card" onClick={() => onNavigateModule('home', 'reports')}>
          <div className="kpi-label">
            <span>{t('netCash', lang)}</span>
            <Wallet size={16} />
          </div>
          <div className="kpi-value" style={{ color: netCash >= 0 ? 'var(--income)' : 'var(--expense)' }}>
            {formatINR(netCash)}
          </div>
          <div className="kpi-sub">Receipts minus payments (transfers &amp; loan principal separate)</div>
        </div>

        <div className="kpi-card" onClick={() => onNavigateModule('home', 'loans')}>
          <div className="kpi-label">
            <span>{t('upcomingDues', lang)}</span>
            <Clock size={16} />
          </div>
          <div className="kpi-value text-pending">{formatINR(upcomingDues)}</div>
          <div className="kpi-sub">Due in next 15 days • Tap to view loan schedule</div>
        </div>
      </div>

      {/* Module Summary Row (Home / Business / Farm side-by-side) */}
      <div className="kpi-grid-3">
        <div className="kpi-card" onClick={() => onNavigateModule('home', 'dashboard')}>
          <div className="kpi-label">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--text)' }}>
              <Landmark size={16} /> {t('home', lang)}
            </span>
            <ArrowRight size={15} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4 }}>
            <span className="text-income">In {formatCompactINR(Math.round(25000 * multiplier))}</span>
            <span className="text-expense">Out {formatCompactINR(Math.round(20000 * multiplier))}</span>
          </div>
          <div className="kpi-sub">Household cash, savings &amp; 6 loans</div>
        </div>

        <div className="kpi-card" onClick={() => onNavigateModule('business', 'dashboard')}>
          <div className="kpi-label">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--text)' }}>
              <Building2 size={16} /> {t('business', lang)}
            </span>
            <ArrowRight size={15} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4 }}>
            <span className="text-income">In {formatCompactINR(Math.round(40000 * multiplier))}</span>
            <span className="text-expense">Out {formatCompactINR(Math.round(22000 * multiplier))}</span>
          </div>
          <div className="kpi-sub">Snacks production, shops &amp; staff</div>
        </div>

        <div className="kpi-card" onClick={() => onNavigateModule('farm', 'dashboard')}>
          <div className="kpi-label">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--text)' }}>
              <Sprout size={16} /> {t('farm', lang)}
            </span>
            <ArrowRight size={15} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4 }}>
            <span className="text-income">In {formatCompactINR(Math.round(20000 * multiplier))}</span>
            <span className="text-expense">Out {formatCompactINR(Math.round(10000 * multiplier))}</span>
          </div>
          <div className="kpi-sub">Lands, banana, ulundhu, coconut &amp; water</div>
        </div>
      </div>

      {/* Monthly Business Sales Trend Chart */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={18} /> Monthly Business Sales Trend (December)
            </h2>
            <div className="text-muted">
              Day 1 through month end • Future dates blank • Count-only farm items excluded from kg
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className={`pill-btn ${chartMetric === 'kg' ? 'active' : ''}`}
              onClick={() => setChartMetric('kg')}
            >
              kg
            </button>
            <button
              className={`pill-btn ${chartMetric === 'amount' ? 'active' : ''}`}
              onClick={() => setChartMetric('amount')}
            >
              ₹ Amount
            </button>
          </div>
        </div>

        <div style={{ position: 'relative', overflowX: 'auto' }}>
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            style={{ width: '100%', minWidth: 500, height: 'auto', display: 'block' }}
            role="img"
            aria-label="Current month business sales line chart"
          >
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const val = Math.round(maxVal * frac);
              const y = getY(val);
              return (
                <g key={frac}>
                  <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="var(--border)" strokeDasharray="3 3" />
                  <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fill="var(--text-muted)">
                    {chartMetric === 'amount' ? formatCompactINR(val) : `${val}`}
                  </text>
                </g>
              );
            })}

            {/* X-axis labels */}
            {[1, 5, 10, 15, 20, 25, 31].map((d) => (
              <text key={d} x={getX(d)} y={chartH - 8} textAnchor="middle" fontSize="11" fill="var(--text-muted)">
                {d} Dec
              </text>
            ))}

            {/* Sales polyline */}
            <path d={linePath} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" />

            {/* Data points */}
            {activePoints.map((pt) => {
              const val = pt[chartMetric] ?? 0;
              const cx = getX(pt.day);
              const cy = getY(val);
              const isHovered = hoveredDay === pt.day;
              return (
                <g key={pt.day}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 6 : 4}
                    fill={val === 0 ? 'var(--pending)' : 'var(--primary)'}
                    stroke="var(--surface)"
                    strokeWidth="2"
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredDay(pt.day)}
                    onMouseLeave={() => setHoveredDay(null)}
                  />
                </g>
              );
            })}
          </svg>

          {hoveredPoint && (
            <div
              style={{
                marginTop: 8,
                padding: '8px 12px',
                borderRadius: 8,
                background: 'var(--surface-alt)',
                border: '1px solid var(--border)',
                fontSize: 13,
                display: 'inline-flex',
                gap: 16,
              }}
            >
              <strong>{hoveredPoint.label}</strong>
              <span>Qty: {hoveredPoint.kg} kg</span>
              <span>Amount: {formatINR(hoveredPoint.amount ?? 0)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Operational Panels */}
      <div className="grid-2">
        {/* Product Stock Snapshot */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Package size={18} /> Product Stock (Current)
            </h3>
            <span className="badge badge-neutral">Today</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stock.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'var(--surface-alt)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{item.name}</div>
                  <div className="text-muted">
                    {item.packedCount} × {item.packSizeGrams}g
                    {item.looseKg > 0 ? ` + ${item.looseKg} kg loose` : ''}
                  </div>
                </div>
                <div style={{ fontWeight: 700 }}>{item.totalKg.toFixed(1)} kg</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="btn btn-sm" onClick={() => onNavigateModule('business', 'production')}>
              See all stock →
            </button>
          </div>
        </div>

        {/* Last 5 Distinct Shops Sold To */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Last Five Shops Sold To</h3>
            <span className="badge badge-info">Distinct shops</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {lastFiveShops.map((shop) => (
              <div
                key={shop.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'var(--surface-alt)',
                  cursor: 'pointer',
                }}
                onClick={() => onNavigateModule('business', 'customers')}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{shop.name}</div>
                  <div className="text-muted">{shop.area}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{shop.lastSupplyDate}</div>
                  <div className="text-muted">
                    {shop.pendingBalance > 0 ? `Due ${formatINR(shop.pendingBalance)}` : 'Settled'}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
            <button className="btn btn-sm" onClick={() => onNavigateModule('business', 'sales')}>
              See all sales →
            </button>
            <button className="btn btn-sm btn-primary" onClick={onOpenQuickAdd}>
              + Quick Add
            </button>
          </div>
        </div>

        {/* Shops Not Supplied >= 5 Days */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={18} color="var(--pending)" /> Shops Not Supplied ≥ 5 Days
            </h3>
            <span className="badge badge-pending">Delivery date</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {staleShops.map((shop) => (
              <div
                key={shop.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'var(--pending-bg)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{shop.name}</div>
                  <div className="text-muted">{shop.area} • Last: {shop.lastSupplyDate}</div>
                </div>
                <span className="badge badge-pending">{shop.daysSinceSupply} days</span>
              </div>
            ))}
            {neverSuppliedShops.map((shop) => (
              <div
                key={shop.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'var(--surface-alt)',
                  border: '1px dashed var(--border-strong)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{shop.name}</div>
                  <div className="text-muted">{shop.area}</div>
                </div>
                <span className="badge badge-neutral">Never supplied</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Collections */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Pending Collections</h3>
            <span className="badge badge-pending">Receivables</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                padding: 12,
                borderRadius: 8,
                background: 'var(--surface-alt)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>Business Shop Balances</div>
                <div className="text-muted">5 shops with open invoices</div>
              </div>
              <div className="kpi-value text-pending" style={{ fontSize: 20 }}>
                {formatINR(18000)}
              </div>
            </div>
            <div
              style={{
                padding: 12,
                borderRadius: 8,
                background: 'var(--surface-alt)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>Farm Dues (Crop, Lease &amp; Water)</div>
                <div className="text-muted">Water service + Banana buyer balance</div>
              </div>
              <div className="kpi-value text-pending" style={{ fontSize: 20 }}>
                {formatINR(10000)}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
            <button className="btn btn-sm" onClick={() => onNavigateModule('business', 'customers')}>
              Business balances →
            </button>
            <button className="btn btn-sm" onClick={() => onNavigateModule('farm', 'water')}>
              Farm collections →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
