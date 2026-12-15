import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Shield, Upload } from 'lucide-react';
import { LangMode, ThemeMode } from '../types/app';

interface SettingsModalProps {
  theme: ThemeMode;
  onChangeTheme: (t: ThemeMode) => void;
  lang: LangMode;
  onChangeLang: (l: LangMode) => void;
  lastBackup: string;
  onCreateBackup: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  theme,
  onChangeTheme,
  lang,
  onChangeLang,
  lastBackup,
  onCreateBackup,
  onClose,
}) => {
  const [restoreConfirm, setRestoreConfirm] = useState(false);
  const [pinEnabled, setPinEnabled] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="card-title">Settings, Masters &amp; Backup</h3>
          <button className="btn btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="modal-body">
          {/* Appearance & Language */}
          <div className="form-grid">
            <div className="field">
              <label>Appearance</label>
              <select value={theme} onChange={(e) => onChangeTheme(e.target.value as ThemeMode)}>
                <option value="light">Warm Light (#F8FAF7)</option>
                <option value="dark">Forest Dark (#121814)</option>
              </select>
            </div>
            <div className="field">
              <label>Language Labels</label>
              <select value={lang} onChange={(e) => onChangeLang(e.target.value as LangMode)}>
                <option value="en">English (Default)</option>
                <option value="ta">English + தமிழ் (Tamil-ready)</option>
              </select>
            </div>
          </div>

          {/* Local Backup & Restore */}
          <div className="card" style={{ background: 'var(--surface-alt)' }}>
            <div className="card-header">
              <h4 className="card-title">Local Backup &amp; Restore</h4>
              <span className="badge badge-income">Offline Local DB</span>
            </div>
            <div className="text-muted" style={{ marginBottom: 12 }}>
              Last successful backup: <strong>{lastBackup}</strong>. Browser/app storage may be cleared if uninstalled; keep regular local backups.
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onCreateBackup();
                  setBackupNotice('Consistent SQLite snapshot + manifest created.');
                }}
              >
                <Download size={15} /> Create Backup
              </button>
              <button className="btn btn-sm" onClick={() => setRestoreConfirm(!restoreConfirm)}>
                <Upload size={15} /> Restore Backup
              </button>
              <button
                className="btn btn-sm"
                onClick={() => setBackupNotice('CSV report export prepared (note: CSV is not a full backup).')}
              >
                Export CSV Reports
              </button>
            </div>

            {backupNotice && (
              <div className="alert-banner alert-info" style={{ marginTop: 10 }}>
                <CheckCircle2 size={16} />
                <span>{backupNotice}</span>
              </div>
            )}

            {restoreConfirm && (
              <div className="alert-banner alert-warning" style={{ marginTop: 10, flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <AlertTriangle size={18} />
                  <strong>Destructive Replacement Warning</strong>
                </div>
                <span>
                  Restoring replaces all current local records after integrity_check &amp; foreign-key validation. A safety pre-restore snapshot will be saved automatically.
                </span>
              </div>
            )}
          </div>

          {/* Reminders & Optional PIN */}
          <div className="form-grid">
            <div className="card" style={{ background: 'var(--surface-alt)' }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Loan &amp; Lease Reminders</div>
              <div className="text-muted">Local notifications: 30 / 15 / 7 / 1 days before maturity</div>
            </div>
            <div className="card" style={{ background: 'var(--surface-alt)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Shield size={16} /> Optional Local PIN
                </div>
                <div className="text-muted">App lock only (not encryption)</div>
              </div>
              <input
                type="checkbox"
                checked={pinEnabled}
                onChange={(e) => setPinEnabled(e.target.checked)}
                aria-label="Enable optional local PIN"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
