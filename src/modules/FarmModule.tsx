import React, { useState } from 'react';
import {
  AlertTriangle,
  Droplets,
  Leaf,
  MapPin,
  Plus,
  Sprout,
} from 'lucide-react';
import {
  CropIssue,
  CultivationCycle,
  FarmTab,
  LandPartition,
} from '../types/app';
import { formatINR } from '../utils/format';

interface FarmModuleProps {
  activeTab: FarmTab;
  onChangeTab: (tab: FarmTab) => void;
  lands: LandPartition[];
  cycles: CultivationCycle[];
  issues: CropIssue[];
  onRecordHarvest: (cycleId: string, qtyLabel: string, saleAmount: number) => void;
  onAddIssue: (issue: Omit<CropIssue, 'id'>) => void;
}

export const FarmModule: React.FC<FarmModuleProps> = ({
  activeTab,
  onChangeTab,
  lands,
  cycles,
  issues,
  onRecordHarvest,
  onAddIssue,
}) => {
  const [selectedCycle, setSelectedCycle] = useState<CultivationCycle | null>(null);
  const [cycleDetailTab, setCycleDetailTab] = useState<'Overview' | 'Expenses' | 'Issues' | 'Harvest' | 'Sales'>('Overview');

  const [showHarvestModal, setShowHarvestModal] = useState(false);
  const [harvCycleId, setHarvCycleId] = useState(cycles[0]?.id ?? '');
  const [harvQty, setHarvQty] = useState('10');
  const [harvSellNow, setHarvSellNow] = useState(true);
  const [harvSaleAmt, setHarvSaleAmt] = useState('3000');

  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueCat, setIssueCat] = useState('Pest Attack');
  const [issueCrop, setIssueCrop] = useState('Banana (Partition B)');
  const [issueLoss, setIssueLoss] = useState('');
  const [issueCost, setIssueCost] = useState('0');

  const totalFarmExp = cycles.reduce((s, c) => s + c.expenses, 0);
  const totalFarmRev = cycles.reduce((s, c) => s + c.revenue, 0);

  return (
    <div>
      {/* Quick Actions */}
      <div className="quick-actions">
        <button className="btn btn-primary" onClick={() => setShowHarvestModal(true)}>
          <Plus size={16} /> Harvest / Sell
        </button>
        <button className="btn" onClick={() => setShowIssueModal(true)}>
          <AlertTriangle size={16} /> Crop Issue
        </button>
        <button className="btn" onClick={() => onChangeTab('water')}>
          <Droplets size={16} /> Water Service
        </button>
        <button className="btn" onClick={() => onChangeTab('lands')}>
          <MapPin size={16} /> Lands &amp; Leases
        </button>
      </div>

      {activeTab === 'dashboard' && (
        <>
          <div className="kpi-grid">
            <div className="kpi-card" onClick={() => onChangeTab('harvest')}>
              <div className="kpi-label">Farm Revenue</div>
              <div className="kpi-value text-income">{formatINR(totalFarmRev)}</div>
              <div className="kpi-sub">Banana, Coconut &amp; Lease-out</div>
            </div>
            <div className="kpi-card" onClick={() => onChangeTab('cultivation')}>
              <div className="kpi-label">Cycle Expenses</div>
              <div className="kpi-value text-expense">{formatINR(totalFarmExp)}</div>
              <div className="kpi-sub">Labour, inputs &amp; treatment</div>
            </div>
            <div className="kpi-card" onClick={() => onChangeTab('water')}>
              <div className="kpi-label">Pending Collections</div>
              <div className="kpi-value text-pending">{formatINR(10000)}</div>
              <div className="kpi-sub">Water service + Banana buyer</div>
            </div>
            <div className="kpi-card" onClick={() => onChangeTab('issues')}>
              <div className="kpi-label">Active Crop Issues</div>
              <div className="kpi-value text-pending">
                {issues.filter((i) => i.status !== 'Closed').length}
              </div>
              <div className="kpi-sub">1 wind claim monitoring</div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Active Cultivations &amp; Trees</h3>
                <button className="btn btn-sm" onClick={() => onChangeTab('cultivation')}>Manage →</button>
              </div>
              {cycles.map((c) => (
                <div
                  key={c.id}
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: 'var(--surface-alt)',
                    marginBottom: 8,
                    display: 'flex',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    setSelectedCycle(c);
                    setCycleDetailTab('Overview');
                  }}
                >
                  <div>
                    <strong>{c.crop} — {c.variety}</strong>
                    <div className="text-muted">{c.location} • {c.harvestedToDate}</div>
                  </div>
                  <span className="badge badge-income">{c.status}</span>
                </div>
              ))}
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Land Partitions &amp; Leases</h3>
                <button className="btn btn-sm" onClick={() => onChangeTab('lands')}>View all →</button>
              </div>
              {lands.slice(0, 4).map((l) => (
                <div
                  key={l.id}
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
                    <strong>{l.partitionName}</strong>
                    <div className="text-muted">{l.usage}</div>
                  </div>
                  <span className="badge badge-neutral">{l.ownership}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === 'lands' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Lands, Partitions &amp; Leases</h2>
              <div className="text-muted">Own &amp; leased-in lands; boundary tree groups tracked independently</div>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Land</th>
                  <th>Ownership</th>
                  <th>Partition</th>
                  <th>Area</th>
                  <th>Current Usage / Lease</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lands.map((l) => (
                  <tr key={l.id}>
                    <td><strong>{l.landName}</strong></td>
                    <td><span className="badge badge-neutral">{l.ownership}</span></td>
                    <td>{l.partitionName}</td>
                    <td>{l.area}</td>
                    <td>{l.usage}</td>
                    <td>
                      <span className={`badge ${l.status === 'Active Crop' ? 'badge-income' : 'badge-info'}`}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'cultivation' && (
        <div className="kpi-grid-3">
          {cycles.map((c) => (
            <div
              key={c.id}
              className="card"
              style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 8 }}
              onClick={() => {
                setSelectedCycle(c);
                setCycleDetailTab('Overview');
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="badge badge-neutral">{c.type}</span>
                <span className="badge badge-income">{c.status}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 17, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sprout size={18} /> {c.crop} ({c.variety})
              </div>
              <div className="text-muted">{c.location} • {c.area}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <span>Harvested: <strong>{c.harvestedToDate}</strong></span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                <span className="text-expense">Exp: {formatINR(c.expenses)}</span>
                <span className="text-income">Rev: {formatINR(c.revenue)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'harvest' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Harvest &amp; Farm Stock</h2>
              <div className="text-muted">
                Banana records each thar cutting; Coconut records count without reducing tree count; Ulundhu uses kg/tonne
              </div>
            </div>
            <button className="btn btn-primary" onClick={() => setShowHarvestModal(true)}>
              <Plus size={16} /> Harvest &amp; Sell
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Crop</th>
                  <th>Quantity</th>
                  <th>Stock / Sold</th>
                  <th className="text-right">Sale Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>2026-12-15</td>
                  <td><strong>Banana (Poovan)</strong></td>
                  <td>10 thars</td>
                  <td>Sold immediately (Harvest &amp; Sell)</td>
                  <td className="text-right text-income">{formatINR(3000)}</td>
                </tr>
                <tr>
                  <td>2026-12-12</td>
                  <td><strong>Coconut (Boundary)</strong></td>
                  <td>100 count</td>
                  <td>60 sold • 20 home use • 20 stock</td>
                  <td className="text-right text-income">{formatINR(1800)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'water' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Droplets size={18} /> Water Service Agreements
              </h3>
            </div>
            {[
              { farmer: 'Ramasamy (East Plot)', method: 'Per Irrigation (₹600)', sessions: '6 sessions', due: 3600 },
              { farmer: 'Velu (South Plot)', method: 'Hourly (₹250/hr)', sessions: '16 hours', due: 4000 },
            ].map((w) => (
              <div
                key={w.farmer}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: 'var(--surface-alt)',
                  marginBottom: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <strong>{w.farmer}</strong>
                  <div className="text-muted">{w.method} • {w.sessions} • Collect after harvest</div>
                </div>
                <strong className="text-pending">{formatINR(w.due)}</strong>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Unified Farm Collections &amp; Payables</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: 10, borderRadius: 8, background: 'var(--surface-alt)' }}>
                <span>Water Service Dues (2 farmers)</span>
                <strong className="text-pending">+{formatINR(7600)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: 10, borderRadius: 8, background: 'var(--surface-alt)' }}>
                <span>Banana Buyer Balance (Karthik)</span>
                <strong className="text-pending">+{formatINR(2400)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: 10, borderRadius: 8, background: 'var(--expense-bg)' }}>
                <span>Lease-In Payable (Perumal Plot)</span>
                <strong className="text-expense">-{formatINR(9000)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'issues' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Crop Issues &amp; Compensation</h2>
              <div className="text-muted">Treatment cost links expense once; confirmed loss reduces plant count once</div>
            </div>
            <button className="btn btn-primary" onClick={() => setShowIssueModal(true)}>
              <Plus size={16} /> Log Issue
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Affected Crops</th>
                  <th>Severity</th>
                  <th>Loss / Impact</th>
                  <th className="text-right">Treatment</th>
                  <th>Claim</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((iss) => (
                  <tr key={iss.id}>
                    <td>{iss.date}</td>
                    <td><strong>{iss.category}</strong></td>
                    <td>{iss.affectedCrops}</td>
                    <td>
                      <span className={`badge ${iss.severity === 'High' ? 'badge-expense' : iss.severity === 'Medium' ? 'badge-pending' : 'badge-neutral'}`}>
                        {iss.severity}
                      </span>
                    </td>
                    <td>{iss.lossSummary}</td>
                    <td className="text-right">{formatINR(iss.treatmentCost)}</td>
                    <td>{iss.compensationStatus}</td>
                    <td>
                      <span className={`badge ${iss.status === 'Closed' ? 'badge-income' : 'badge-pending'}`}>
                        {iss.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Farm Cycle Reports</h2>
          </div>
          <div className="kpi-grid-3">
            {cycles.map((c) => {
              const net = c.revenue - c.expenses;
              return (
                <div key={c.id} className="card" style={{ background: 'var(--surface-alt)' }}>
                  <div className="kpi-label">{c.crop} ({c.type})</div>
                  <div className="kpi-value" style={{ color: net >= 0 ? 'var(--income)' : 'var(--expense)' }}>
                    {formatINR(net)}
                  </div>
                  <div className="kpi-sub">Rev {formatINR(c.revenue)} − Exp {formatINR(c.expenses)} (Full cycle)</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Cycle Detail Modal with 5 Tabs (Overview / Expenses / Issues / Harvest / Sales) */}
      {selectedCycle && (
        <div className="modal-backdrop" onClick={() => setSelectedCycle(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Leaf size={18} /> {selectedCycle.crop} — {selectedCycle.variety}
                </h3>
                <div className="text-muted">{selectedCycle.location}</div>
              </div>
              <button className="btn btn-sm" onClick={() => setSelectedCycle(null)}>Close</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(['Overview', 'Expenses', 'Issues', 'Harvest', 'Sales'] as const).map((tab) => (
                  <button
                    key={tab}
                    className={`pill-btn ${cycleDetailTab === tab ? 'active' : ''}`}
                    onClick={() => setCycleDetailTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="card" style={{ background: 'var(--surface-alt)' }}>
                <strong>{cycleDetailTab}</strong>
                <div className="text-muted" style={{ marginTop: 6 }}>
                  {cycleDetailTab === 'Overview' &&
                    `Planted: ${selectedCycle.plantedCountOrSeed} • Harvested: ${selectedCycle.harvestedToDate}`}
                  {cycleDetailTab === 'Expenses' &&
                    `Allocated cycle expenses: ${formatINR(selectedCycle.expenses)} (labour, inputs & lease share)`}
                  {cycleDetailTab === 'Issues' &&
                    'Linked crop incidents & treatment logs appear here without duplicating expenses.'}
                  {cycleDetailTab === 'Harvest' &&
                    `Unit: ${selectedCycle.harvestUnit} • Total harvested: ${selectedCycle.harvestedToDate}`}
                  {cycleDetailTab === 'Sales' &&
                    `Gross revenue recorded: ${formatINR(selectedCycle.revenue)}`}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Harvest & Sell Modal */}
      {showHarvestModal && (
        <div className="modal-backdrop" onClick={() => setShowHarvestModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="card-title">Record Harvest (Atomic Harvest &amp; Sell)</h3>
              <button className="btn btn-sm" onClick={() => setShowHarvestModal(false)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="field full">
                  <label>Crop Cycle / Tree Group</label>
                  <select value={harvCycleId} onChange={(e) => setHarvCycleId(e.target.value)}>
                    {cycles.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.crop} ({c.harvestUnit})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Harvest Quantity</label>
                  <input type="number" min="1" value={harvQty} onChange={(e) => setHarvQty(e.target.value)} />
                </div>
                <div className="field">
                  <label>Sell Immediately?</label>
                  <select value={harvSellNow ? 'yes' : 'no'} onChange={(e) => setHarvSellNow(e.target.value === 'yes')}>
                    <option value="yes">Yes — Harvest &amp; Sell</option>
                    <option value="no">No — Keep in Farm Stock</option>
                  </select>
                </div>
                {harvSellNow && (
                  <div className="field full">
                    <label>Sale Amount (₹)</label>
                    <input type="number" min="0" value={harvSaleAmt} onChange={(e) => setHarvSaleAmt(e.target.value)} />
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setShowHarvestModal(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  const c = cycles.find((x) => x.id === harvCycleId);
                  onRecordHarvest(
                    harvCycleId,
                    `${harvQty} ${c?.harvestUnit ?? ''}`,
                    harvSellNow ? Number(harvSaleAmt) || 0 : 0
                  );
                  setShowHarvestModal(false);
                }}
              >
                Save Harvest
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Crop Issue Modal */}
      {showIssueModal && (
        <div className="modal-backdrop" onClick={() => setShowIssueModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="card-title">Log Crop Issue</h3>
              <button className="btn btn-sm" onClick={() => setShowIssueModal(false)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="field">
                  <label>Incident Category</label>
                  <select value={issueCat} onChange={(e) => setIssueCat(e.target.value)}>
                    <option>Pest Attack</option>
                    <option>Disease</option>
                    <option>Wind / Cyclone</option>
                    <option>Flood / Waterlogging</option>
                    <option>Drought</option>
                    <option>Motor Failure</option>
                  </select>
                </div>
                <div className="field">
                  <label>Affected Crop</label>
                  <input value={issueCrop} onChange={(e) => setIssueCrop(e.target.value)} />
                </div>
                <div className="field full">
                  <label>Loss / Description</label>
                  <input
                    placeholder="e.g. 5 banana plants damaged"
                    value={issueLoss}
                    onChange={(e) => setIssueLoss(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Treatment Cost (₹)</label>
                  <input type="number" min="0" value={issueCost} onChange={(e) => setIssueCost(e.target.value)} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setShowIssueModal(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  onAddIssue({
                    date: '2026-12-15',
                    category: issueCat,
                    affectedCrops: issueCrop,
                    severity: 'Medium',
                    lossSummary: issueLoss || 'Logged for monitoring',
                    treatmentCost: Number(issueCost) || 0,
                    compensationStatus: 'None',
                    status: 'Open',
                  });
                  setShowIssueModal(false);
                }}
              >
                Save Issue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
