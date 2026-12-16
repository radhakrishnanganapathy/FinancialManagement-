import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Building2,
  Droplets,
  Factory,
  Home,
  Landmark,
  LayoutDashboard,
  MapPin,
  Menu,
  Moon,
  Package,
  PieChart,
  Receipt,
  Search,
  Settings,
  ShoppingBag,
  Sprout,
  Sun,
  Users,
  Wallet,
} from 'lucide-react';
import {
  AssetItem,
  BusinessSale,
  BusinessTab,
  CropIssue,
  CultivationCycle,
  DateRangePreset,
  EmployeeRow,
  FarmTab,
  HomeTab,
  HomeTransaction,
  LandPartition,
  LangMode,
  LoanItem,
  ModuleId,
  ProductStock,
  SavingItem,
  ShopProfile,
  ThemeMode,
} from './types/app';
import {
  INITIAL_ASSETS,
  INITIAL_CYCLES,
  INITIAL_EMPLOYEES,
  INITIAL_HOME_TRANSACTIONS,
  INITIAL_ISSUES,
  INITIAL_LANDS,
  INITIAL_LOANS,
  INITIAL_SALES,
  INITIAL_SAVINGS,
  INITIAL_SHOPS,
  INITIAL_STOCK,
} from './data/mockData';
import { t } from './utils/format';
import { OverviewDashboard } from './modules/OverviewDashboard';
import { HomeModule } from './modules/HomeModule';
import { BusinessModule } from './modules/BusinessModule';
import { FarmModule } from './modules/FarmModule';
import { SettingsModal } from './components/SettingsModal';

const HOME_NAV: Array<{ id: HomeTab; label: string; icon: React.ReactNode }> = [
  { id: 'dashboard', label: 'Home Overview', icon: <LayoutDashboard size={17} /> },
  { id: 'transactions', label: 'Income & Expense', icon: <Receipt size={17} /> },
  { id: 'loans', label: 'Loans', icon: <Landmark size={17} /> },
  { id: 'savings', label: 'Savings', icon: <Wallet size={17} /> },
  { id: 'assets', label: 'Assets', icon: <Briefcase size={17} /> },
  { id: 'reports', label: 'Reports', icon: <PieChart size={17} /> },
];

const BUSINESS_NAV: Array<{ id: BusinessTab; label: string; icon: React.ReactNode }> = [
  { id: 'dashboard', label: 'Business Overview', icon: <LayoutDashboard size={17} /> },
  { id: 'sales', label: 'Sales & Returns', icon: <ShoppingBag size={17} /> },
  { id: 'customers', label: 'Shops & Collections', icon: <Building2 size={17} /> },
  { id: 'production', label: 'Production & Stock', icon: <Factory size={17} /> },
  { id: 'employees', label: 'Staff & Attendance', icon: <Users size={17} /> },
  { id: 'expenses', label: 'Expenses & Materials', icon: <Package size={17} /> },
  { id: 'reports', label: 'Reports', icon: <PieChart size={17} /> },
];

const FARM_NAV: Array<{ id: FarmTab; label: string; icon: React.ReactNode }> = [
  { id: 'dashboard', label: 'Farm Overview', icon: <LayoutDashboard size={17} /> },
  { id: 'lands', label: 'Lands & Leases', icon: <MapPin size={17} /> },
  { id: 'cultivation', label: 'Cultivation & Trees', icon: <Sprout size={17} /> },
  { id: 'harvest', label: 'Harvest & Stock', icon: <Package size={17} /> },
  { id: 'water', label: 'Water & Collections', icon: <Droplets size={17} /> },
  { id: 'issues', label: 'Crop Issues', icon: <AlertTriangle size={17} /> },
  { id: 'reports', label: 'Reports', icon: <PieChart size={17} /> },
];

export function App() {
  const [module, setModule] = useState<ModuleId>('overview');
  const [homeTab, setHomeTab] = useState<HomeTab>('dashboard');
  const [businessTab, setBusinessTab] = useState<BusinessTab>('dashboard');
  const [farmTab, setFarmTab] = useState<FarmTab>('dashboard');

  const [dateRange, setDateRange] = useState<DateRangePreset>('month');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [lang, setLang] = useState<LangMode>('en');
  const [globalSearch, setGlobalSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [lastBackup, setLastBackup] = useState('15 Dec 2026, 09:30 AM');

  // Interactive static state
  const [transactions, setTransactions] = useState<HomeTransaction[]>(INITIAL_HOME_TRANSACTIONS);
  const [loans, setLoans] = useState<LoanItem[]>(INITIAL_LOANS);
  const [savings, setSavings] = useState<SavingItem[]>(INITIAL_SAVINGS);
  const [assets, setAssets] = useState<AssetItem[]>(INITIAL_ASSETS);
  const [stock, setStock] = useState<ProductStock[]>(INITIAL_STOCK);
  const [shops, setShops] = useState<ShopProfile[]>(INITIAL_SHOPS);
  const [sales, setSales] = useState<BusinessSale[]>(INITIAL_SALES);
  const [employees, setEmployees] = useState<EmployeeRow[]>(INITIAL_EMPLOYEES);
  const [lands] = useState<LandPartition[]>(INITIAL_LANDS);
  const [cycles, setCycles] = useState<CultivationCycle[]>(INITIAL_CYCLES);
  const [issues, setIssues] = useState<CropIssue[]>(INITIAL_ISSUES);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const navigateModule = (mod: ModuleId, subTab?: HomeTab | BusinessTab | FarmTab) => {
    setModule(mod);
    setSidebarOpen(false);
    if (mod === 'home' && subTab) setHomeTab(subTab as HomeTab);
    if (mod === 'business' && subTab) setBusinessTab(subTab as BusinessTab);
    if (mod === 'farm' && subTab) setFarmTab(subTab as FarmTab);
  };

  const totalLoanPrincipal = loans.reduce((s, l) => s + l.outstandingPrincipal, 0);

  // Handlers
  const handleAddTransaction = (tx: Omit<HomeTransaction, 'id'>) => {
    setTransactions((prev) => [{ ...tx, id: `ht-${Date.now()}` }, ...prev]);
  };

  const handleUpdateTransaction = (updated: HomeTransaction) => {
    setTransactions((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleAddLoan = (loan: Omit<LoanItem, 'id'>) => {
    setLoans((prev) => [{ ...loan, id: `l-${Date.now()}` }, ...prev]);
  };

  const handleUpdateLoan = (updated: LoanItem) => {
    setLoans((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
  };

  const handleDeleteLoan = (loanId: string) => {
    setLoans((prev) => prev.filter((l) => l.id !== loanId));
  };

  const handleAddSaving = (saving: Omit<SavingItem, 'id'>) => {
    setSavings((prev) => [{ ...saving, id: `sav-${Date.now()}` }, ...prev]);
  };

  const handleUpdateSaving = (updated: SavingItem) => {
    setSavings((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleDeleteSaving = (savingId: string) => {
    setSavings((prev) => prev.filter((s) => s.id !== savingId));
  };

  const handleAddAsset = (asset: Omit<AssetItem, 'id'>) => {
    setAssets((prev) => [{ ...asset, id: `ast-${Date.now()}` }, ...prev]);
  };

  const handleUpdateAsset = (updated: AssetItem) => {
    setAssets((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  };

  const handleDeleteAsset = (assetId: string) => {
    setAssets((prev) => prev.filter((a) => a.id !== assetId));
  };

  const handlePaySavingManual = (savingId: string) => {
    const target = savings.find((s) => s.id === savingId);
    if (!target || target.amount <= 0) return;
    setTransactions((prev) => [
      {
        id: `ht-sav-${Date.now()}`,
        date: '2026-12-16',
        kind: 'savings',
        category: 'Savings',
        subcategory: target.name,
        account: 'Indian Bank',
        amount: target.amount,
        notes: `${target.type} manual saving`,
      },
      ...prev,
    ]);
    setSavings((prev) =>
      prev.map((s) => (s.id === savingId ? { ...s, totalSaved: s.totalSaved + s.amount } : s))
    );
  };

  const handlePayLoanManual = (loanId: string) => {
    const target = loans.find((l) => l.id === loanId);
    if (!target || target.nextDueAmount <= 0) return;
    setTransactions((prev) => [
      {
        id: `ht-loan-${Date.now()}`,
        date: '2026-12-16',
        kind: 'loan',
        category: 'Loan',
        subcategory: target.lender,
        account: 'Indian Bank',
        amount: target.nextDueAmount,
        notes: `${target.type} manual payment`,
      },
      ...prev,
    ]);
    setLoans((prev) =>
      prev.map((l) =>
        l.id === loanId
          ? {
              ...l,
              interestPaidYtd: l.interestPaidYtd + l.nextDueAmount,
              status: 'Active',
            }
          : l
      )
    );
  };

  const handleRecordLoanPayment = (loanId: string, principalPaid: number, interestPaid: number) => {
    setLoans((prev) =>
      prev.map((l) => {
        if (l.id !== loanId) return l;
        const nextPrincipal = Math.max(0, l.outstandingPrincipal - principalPaid);
        return {
          ...l,
          outstandingPrincipal: nextPrincipal,
          interestPaidYtd: l.interestPaidYtd + interestPaid,
          status: nextPrincipal === 0 ? 'Settled' : l.status,
        };
      })
    );
  };

  const handleAddSale = (sale: Omit<BusinessSale, 'id'>, productId: string, soldKg: number) => {
    setSales((prev) => [{ ...sale, id: `bs-${Date.now()}` }, ...prev]);
    setStock((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              totalKg: p.totalKg - soldKg,
              packedCount: Math.max(0, Math.round(((p.totalKg - soldKg) * 1000) / p.packSizeGrams)),
            }
          : p
      )
    );
    if (sale.customerType === 'Shop') {
      const due = sale.totalAmount - sale.receivedAmount;
      setShops((prev) =>
        prev.map((s) =>
          s.name === sale.customerName
            ? {
                ...s,
                lastSupplyDate: sale.date,
                daysSinceSupply: 0,
                pendingBalance: s.pendingBalance + due,
              }
            : s
        )
      );
    }
  };

  const handleCollectShop = (shopId: string, amount: number) => {
    setShops((prev) =>
      prev.map((s) =>
        s.id === shopId ? { ...s, pendingBalance: Math.max(0, s.pendingBalance - amount) } : s
      )
    );
  };

  const handleAddProduction = (productId: string, producedKg: number) => {
    setStock((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, totalKg: p.totalKg + producedKg, looseKg: p.looseKg + producedKg }
          : p
      )
    );
  };

  const handleUpdateAttendance = (empId: string, status: EmployeeRow['todayStatus']) => {
    setEmployees((prev) => prev.map((e) => (e.id === empId ? { ...e, todayStatus: status } : e)));
  };

  const handleMarkAllPresent = () => {
    setEmployees((prev) => prev.map((e) => ({ ...e, todayStatus: 'Present' })));
  };

  const handleRecordHarvest = (cycleId: string, qtyLabel: string, saleAmount: number) => {
    setCycles((prev) =>
      prev.map((c) =>
        c.id === cycleId
          ? {
              ...c,
              harvestedToDate: `${c.harvestedToDate} + ${qtyLabel}`,
              revenue: c.revenue + saleAmount,
            }
          : c
      )
    );
  };

  const handleAddIssue = (issue: Omit<CropIssue, 'id'>) => {
    setIssues((prev) => [{ ...issue, id: `ci-${Date.now()}` }, ...prev]);
  };

  const currentNav =
    module === 'home' ? HOME_NAV : module === 'business' ? BUSINESS_NAV : module === 'farm' ? FARM_NAV : [];
  const currentSubTab =
    module === 'home' ? homeTab : module === 'business' ? businessTab : module === 'farm' ? farmTab : '';

  const setSubTab = (id: string) => {
    setSidebarOpen(false);
    if (module === 'home') setHomeTab(id as HomeTab);
    if (module === 'business') setBusinessTab(id as BusinessTab);
    if (module === 'farm') setFarmTab(id as FarmTab);
  };

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="topbar">
        <div className="topbar-left">
          {module !== 'overview' && (
            <button
              className="icon-btn mobile-menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle module navigation"
            >
              <Menu size={18} />
            </button>
          )}
          <button
            className="brand-btn"
            onClick={() => navigateModule('overview')}
            title="Go to Common Dashboard (Overview)"
          >
            <span className="brand-mark">
              <Home size={17} />
            </span>
            <span>{t('appName', lang)}</span>
          </button>

          <nav className="module-tabs" aria-label="Primary modules">
            <button
              className={`module-tab ${module === 'home' ? 'active' : ''}`}
              onClick={() => navigateModule('home')}
            >
              {t('home', lang)}
            </button>
            <button
              className={`module-tab ${module === 'business' ? 'active' : ''}`}
              onClick={() => navigateModule('business')}
            >
              {t('business', lang)}
            </button>
            <button
              className={`module-tab ${module === 'farm' ? 'active' : ''}`}
              onClick={() => navigateModule('farm')}
            >
              {t('farm', lang)}
            </button>
          </nav>
        </div>

        <div className="topbar-right">
          <div className="search-box">
            <Search size={15} />
            <input
              className="search-input"
              placeholder="Search records..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
            />
          </div>

          <button className="backup-pill" onClick={() => setShowSettings(true)} title="Backup & Restore">
            <span className="backup-dot" />
            <span className="backup-pill-text">Backup: 15 Dec</span>
          </button>

          <button
            className="icon-btn"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            aria-label="Toggle light/dark mode"
          >
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>

          <button
            className="icon-btn"
            onClick={() => setShowSettings(true)}
            aria-label="Open Settings"
          >
            <Settings size={17} />
          </button>
        </div>
      </header>

      <div className="shell-body">
        {/* Module Sidebar / Mobile Drawer (hidden on Overview) */}
        {module !== 'overview' && (
          <>
            <div
              className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
              onClick={() => setSidebarOpen(false)}
            />
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Module sections">
              <div className="sidebar-heading">
                {module === 'home'
                  ? t('home', lang)
                  : module === 'business'
                    ? t('business', lang)
                    : t('farm', lang)}
              </div>
              {currentNav.map((item) => (
                <button
                  key={item.id}
                  className={`sidebar-item ${currentSubTab === item.id ? 'active' : ''}`}
                  onClick={() => setSubTab(item.id)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
              <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                <button className="sidebar-item" onClick={() => navigateModule('overview')}>
                  <LayoutDashboard size={17} />
                  <span>← {t('overview', lang)}</span>
                </button>
              </div>
            </aside>
          </>
        )}

        <main className="main-area">
          {/* Global Date Filter Bar (hidden on Loans, Savings and Assets pages) */}
          {!(module === 'home' && (homeTab === 'loans' || homeTab === 'savings' || homeTab === 'assets')) && (
            <div className="context-bar">
              <div className="date-pills" role="group" aria-label="Date filter">
                {(
                  [
                    { id: 'today', label: 'Today', mobileLabel: 'Day' },
                    { id: '7d', label: 'Last 7 days', mobileLabel: '1W' },
                    { id: 'month', label: 'This Month', mobileLabel: '1M' },
                    { id: 'year', label: 'Year', mobileLabel: '1Y' },
                    { id: 'custom', label: 'Custom', mobileLabel: 'Custom' },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    className={`pill-btn ${dateRange === d.id ? 'active' : ''}`}
                    onClick={() => setDateRange(d.id)}
                  >
                    <span className="date-label-desktop">{d.label}</span>
                    <span className="date-label-mobile">{d.mobileLabel}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Screen */}
          {module === 'overview' && (
            <OverviewDashboard
              lang={lang}
              dateRange={dateRange}
              stock={stock}
              shops={shops}
              loans={loans}
              savings={savings}
              assets={assets}
              totalLoanPrincipal={totalLoanPrincipal}
              onPayLoanManual={handlePayLoanManual}
              onNavigateModule={navigateModule}
            />
          )}

          {module === 'home' && (
            <HomeModule
              activeTab={homeTab}
              onChangeTab={setHomeTab}
              transactions={transactions}
              onAddTransaction={handleAddTransaction}
              onUpdateTransaction={handleUpdateTransaction}
              onDeleteTransaction={handleDeleteTransaction}
              loans={loans}
              onAddLoan={handleAddLoan}
              onUpdateLoan={handleUpdateLoan}
              onDeleteLoan={handleDeleteLoan}
              onPayLoanManual={handlePayLoanManual}
              onRecordLoanPayment={handleRecordLoanPayment}
              savings={savings}
              onAddSaving={handleAddSaving}
              onUpdateSaving={handleUpdateSaving}
              onDeleteSaving={handleDeleteSaving}
              onPaySavingManual={handlePaySavingManual}
              assets={assets}
              onAddAsset={handleAddAsset}
              onUpdateAsset={handleUpdateAsset}
              onDeleteAsset={handleDeleteAsset}
              globalSearch={globalSearch}
            />
          )}

          {module === 'business' && (
            <BusinessModule
              activeTab={businessTab}
              onChangeTab={setBusinessTab}
              stock={stock}
              shops={shops}
              sales={sales}
              employees={employees}
              onAddSale={handleAddSale}
              onCollectShop={handleCollectShop}
              onAddProduction={handleAddProduction}
              onUpdateAttendance={handleUpdateAttendance}
              onMarkAllPresent={handleMarkAllPresent}
            />
          )}

          {module === 'farm' && (
            <FarmModule
              activeTab={farmTab}
              onChangeTab={setFarmTab}
              lands={lands}
              cycles={cycles}
              issues={issues}
              onRecordHarvest={handleRecordHarvest}
              onAddIssue={handleAddIssue}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Tabs */}
      <nav className="bottom-tabs" aria-label="Mobile navigation">
        <button
          className={`bottom-tab ${module === 'overview' ? 'active' : ''}`}
          onClick={() => navigateModule('overview')}
        >
          <LayoutDashboard size={19} />
          <span>Overview</span>
        </button>
        <button
          className={`bottom-tab ${module === 'home' ? 'active' : ''}`}
          onClick={() => navigateModule('home')}
        >
          <Landmark size={19} />
          <span>Home</span>
        </button>
        <button
          className={`bottom-tab ${module === 'business' ? 'active' : ''}`}
          onClick={() => navigateModule('business')}
        >
          <Building2 size={19} />
          <span>Business</span>
        </button>
        <button
          className={`bottom-tab ${module === 'farm' ? 'active' : ''}`}
          onClick={() => navigateModule('farm')}
        >
          <Sprout size={19} />
          <span>Farm</span>
        </button>
      </nav>

      {/* Settings & Backup Modal */}
      {showSettings && (
        <SettingsModal
          theme={theme}
          onChangeTheme={setTheme}
          lang={lang}
          onChangeLang={setLang}
          lastBackup={lastBackup}
          onCreateBackup={() => setLastBackup('Just now (15 Dec 2026)')}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

export default App;
