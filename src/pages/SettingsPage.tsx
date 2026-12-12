import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const {
    state,
    isDark,
    setThemeDark,
    updateSettings,
    resetWorkspaceData,
    navigate,
    showToast,
  } = useApp();

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  return (
    <AppShell
      breadcrumbGroup="Account"
      breadcrumbCurrent="Settings"
      searchPlaceholder="Search preferences..."
    >
      <div className="flex flex-col gap-6 max-w-3xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Settings &amp; Preferences</h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Configure notifications, connected student accounts, AI privacy, and display mode.
          </p>
        </div>

        {/* Theme Switch */}
        <section className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold">Dark Mode</h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Synced across every Study Made Easy AI module
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isDark}
              onChange={(e) => setThemeDark(e.target.checked)}
              aria-label="Toggle dark mode"
              className="sr-only peer"
            />
            <div className="w-12 h-6 bg-light-surface-container dark:bg-dark-surface-container rounded-full peer peer-checked:bg-light-primary after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-6" />
          </label>
        </section>

        {/* Notification Settings */}
        <section className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <h2 className="text-base font-bold">Notification Settings</h2>
          <label className="flex items-center justify-between text-sm cursor-pointer">
            <span>Low attendance alerts (below 75%)</span>
            <input
              type="checkbox"
              checked={state.settings.lowAttendanceAlerts}
              onChange={(e) => {
                updateSettings({ lowAttendanceAlerts: e.target.checked });
                showToast('Notification preferences updated', 'info');
              }}
              className="w-4 h-4 rounded accent-light-primary"
            />
          </label>
          <label className="flex items-center justify-between text-sm cursor-pointer">
            <span>Assignment deadline reminders (24h prior)</span>
            <input
              type="checkbox"
              checked={state.settings.assignmentReminders}
              onChange={(e) => {
                updateSettings({ assignmentReminders: e.target.checked });
                showToast('Notification preferences updated', 'info');
              }}
              className="w-4 h-4 rounded accent-light-primary"
            />
          </label>
          <label className="flex items-center justify-between text-sm cursor-pointer">
            <span>Weekly AI progress digest</span>
            <input
              type="checkbox"
              checked={state.settings.weeklyDigest}
              onChange={(e) => {
                updateSettings({ weeklyDigest: e.target.checked });
                showToast('Notification preferences updated', 'info');
              }}
              className="w-4 h-4 rounded accent-light-primary"
            />
          </label>
        </section>

        {/* Connected Accounts */}
        <section className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-3">
          <h2 className="text-base font-bold">Connected Accounts</h2>
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container">
            <div>
              <p className="text-sm font-semibold">Google Workspace ({state.profile.email})</p>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {state.settings.googleConnected ? 'Calendar & Drive Sync Enabled' : 'Disconnected'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !state.settings.googleConnected;
                updateSettings({ googleConnected: next });
                showToast(
                  next ? 'Google Workspace connected' : 'Google Workspace disconnected',
                  'info'
                );
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                state.settings.googleConnected
                  ? 'bg-success-container text-on-success-container'
                  : 'border border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              {state.settings.googleConnected ? 'Connected' : 'Connect'}
            </button>
          </div>
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container">
            <div>
              <p className="text-sm font-semibold">GitHub Student Pack</p>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {state.settings.githubConnected
                  ? 'Connected to student coding repositories'
                  : 'Link for CS lab project submissions'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !state.settings.githubConnected;
                updateSettings({ githubConnected: next });
                showToast(
                  next ? 'GitHub Student Pack connected' : 'GitHub disconnected',
                  'info'
                );
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                state.settings.githubConnected
                  ? 'bg-success-container text-on-success-container'
                  : 'border border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              {state.settings.githubConnected ? 'Connected' : 'Connect'}
            </button>
          </div>
        </section>

        {/* Account & Privacy */}
        <section className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <h2 className="text-base font-bold">Account &amp; Privacy</h2>
          <label className="flex items-center justify-between text-sm cursor-pointer">
            <span>Exclude uploaded PDFs from public model training</span>
            <input
              type="checkbox"
              checked={state.settings.excludePdfsFromTraining}
              onChange={(e) => {
                updateSettings({ excludePdfsFromTraining: e.target.checked });
                showToast('Privacy setting saved', 'success');
              }}
              className="w-4 h-4 rounded accent-light-primary"
            />
          </label>
          <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-error">Delete Account / Reset Workspace</p>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Clear local progress, custom notes, and sign out of your current session.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="px-4 min-h-10 rounded-full bg-error text-white text-xs font-semibold hover:opacity-95"
            >
              Delete Account
            </button>
          </div>
        </section>
      </div>

      {/* In-app Confirmation Modal (never window.confirm) */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl p-6 flex flex-col gap-4">
            <h3 className="text-lg font-bold text-error">Confirm Account &amp; Workspace Reset</h3>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              This will restore default Semester 5 sample data, clear custom generated notes and
              assignments, and return you to the sign-in page.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 min-h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmResetOpen(false);
                  resetWorkspaceData();
                  navigate('auth');
                }}
                className="px-5 min-h-10 rounded-full bg-error text-white text-xs font-semibold"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
