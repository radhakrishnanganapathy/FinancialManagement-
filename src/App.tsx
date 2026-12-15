import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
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
  Plus,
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
  ShopProfile,
  ThemeMode,
} from './types/app';
import {
  INITIAL_CYCLES,
  INITIAL_EMPLOYEES,
  INITIAL_HOME_TRANSACTIONS,
  INITIAL_ISSUES,
  INITIAL_LANDS,
  INITIAL_LOANS,
  INITIAL_SALES,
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
  { id: 'transactions', label: 'Transactions', icon: <Receipt size={17} /> },
  { id: 'loans', label: 'Loans', icon: <Landmark size={17} /> },
  { id: 'savings', label: 'Savings & Accounts', icon: <Wallet size={17} /> },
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
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [lastBackup, setLastBackup] = useState('15 Dec 2026, 09:30 AM');

  // Interactive static state
  const [transactions, setTransactions] = useState<HomeTransaction[]>(INITIAL_HOME_TRANSACTIONS);
  const [loans, setLoans] = useState<LoanItem[]>(INITIAL_LOANS);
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

  const handleToggleVoidTx = (id: string) => {
    setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, voided: !t.voided } : t)));
  };

  const handleAddLoan = (loan: Omit<LoanItem, 'id'>) => {
    setLoans((prev) => [{ ...loan, id: `l-${Date.now()}` }, ...prev]);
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
        {/* Module Sidebar (hidden on Overview) */}
        {module !== 'overview' && (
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
        )}

        <main className="main-area">
          {/* Mobile sub-navigation pills */}
          {module !== 'overview' && (
            <div className="mobile-subnav">
              {currentNav.map((item) => (
                <button
                  key={item.id}
                  className={`pill-btn ${currentSubTab === item.id ? 'active' : ''}`}
                  onClick={() => setSubTab(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          {/* Global Date Filter & Quick Add Bar */}
          <div className="context-bar">
            <div className="date-pills" role="group" aria-label="Date filter">
              {(
                [
                  { id: 'today', label: 'Today' },
                  { id: '7d', label: 'Last 7 days' },
                  { id: 'month', label: 'This Month' },
                  { id: 'year', label: 'Year' },
                  { id: 'custom', label: 'Custom' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  className={`pill-btn ${dateRange === d.id ? 'active' : ''}`}
                  onClick={() => setDateRange(d.id)}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <button className="btn btn-primary" onClick={() => setShowQuickAdd(true)}>
              <Plus size={16} /> Quick Add
            </button>
          </div>

          {/* Active Screen */}
          {module === 'overview' && (
            <OverviewDashboard
              lang={lang}
              dateRange={dateRange}
              stock={stock}
              shops={shops}
              totalLoanPrincipal={totalLoanPrincipal}
              onNavigateModule={navigateModule}
              onOpenQuickAdd={() => setShowQuickAdd(true)}
            />
          )}

          {module === 'home' && (
            <HomeModule
              activeTab={homeTab}
              onChangeTab={setHomeTab}
              transactions={transactions}
              onAddTransaction={handleAddTransaction}
              onToggleVoidTx={handleToggleVoidTx}
              loans={loans}
              onAddLoan={handleAddLoan}
              onRecordLoanPayment={handleRecordLoanPayment}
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

      {/* Quick Add Launcher */}
      {showQuickAdd && (
        <div className="modal-backdrop" onClick={() => setShowQuickAdd(false)}>
          <div className="modal-panel" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="card-title">Quick Add</h3>
              <button className="btn btn-sm" onClick={() => setShowQuickAdd(false)}>
                Close
              </button>
            </div>
            <div className="modal-body">
              <button
                className="btn"
                onClick={() => {
                  setShowQuickAdd(false);
                  navigateModule('home', 'transactions');
                }}
              >
                <Receipt size={17} /> Home Expense / Income
              </button>
              <button
                className="btn"
                onClick={() => {
                  setShowQuickAdd(false);
                  navigateModule('home', 'loans');
                }}
              >
                <Landmark size={17} /> Loan Payment
              </button>
              <button
                className="btn"
                onClick={() => {
                  setShowQuickAdd(false);
                  navigateModule('business', 'sales');
                }}
              >
                <ShoppingBag size={17} /> Business Sale / Collection
              </button>
              <button
                className="btn"
                onClick={() => {
                  setShowQuickAdd(false);
                  navigateModule('business', 'production');
                }}
              >
                <Factory size={17} /> End-of-Day Production &amp; Packing
              </button>
              <button
                className="btn"
                onClick={() => {
                  setShowQuickAdd(false);
                  navigateModule('farm', 'harvest');
                }}
              >
                <Sprout size={17} /> Farm Harvest &amp; Sell
              </button>
              <button
                className="btn"
                onClick={() => {
                  setShowQuickAdd(false);
                  navigateModule('farm', 'issues');
                }}
              >
                <AlertTriangle size={17} /> Log Crop Issue
              </button>
            </div>
          </div>
        </div>
      )}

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
