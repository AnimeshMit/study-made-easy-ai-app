import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PageId } from '../types';
import { SafeImage } from './SafeImage';

interface NavGroup {
  group: string;
  items: Array<{ id: PageId; label: string; icon: string }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    group: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
      { id: 'command-center', label: 'AI Command Center', icon: 'hub' },
    ],
  },
  {
    group: 'AI & Study',
    items: [
      { id: 'ai-assistant', label: 'AI Study Assistant', icon: 'auto_awesome' },
      { id: 'practice', label: 'Practice Questions', icon: 'quiz' },
      { id: 'mock-tests', label: 'Mock Tests', icon: 'timer' },
      { id: 'results', label: 'Results & Analytics', icon: 'analytics' },
      { id: 'notes', label: 'Notes & PDF AI', icon: 'description' },
    ],
  },
  {
    group: 'Academics',
    items: [
      { id: 'planner', label: 'Study Planner', icon: 'calendar_month' },
      { id: 'assignments', label: 'Assignments', icon: 'view_kanban' },
      { id: 'progress', label: 'Progress Dashboard', icon: 'monitoring' },
      { id: 'achievements', label: 'Achievements', icon: 'emoji_events' },
    ],
  },
  {
    group: 'Account',
    items: [
      { id: 'profile', label: 'Profile', icon: 'person' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ],
  },
];

interface AppShellProps {
  children: React.ReactNode;
  breadcrumbGroup?: string;
  breadcrumbCurrent?: string;
  searchPlaceholder?: string;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  breadcrumbGroup,
  breadcrumbCurrent,
  searchPlaceholder = 'Search subjects, notes, or tasks...',
}) => {
  const {
    page,
    navigate,
    isDark,
    toggleTheme,
    searchQuery,
    setSearchQuery,
    notifications,
    state,
    firebaseUser,
    signInWithGoogle,
    cloudLoading,
    signOut,
  } = useApp();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleNav = (id: PageId) => {
    navigate(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex relative bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Unified 15-Screen Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 min-h-screen bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-xl border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between p-4 transform transition-transform duration-200 lg:translate-x-0 lg:static shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between px-2 py-1">
            <button
              type="button"
              onClick={() => handleNav('landing')}
              className="flex items-center gap-2.5 text-left"
            >
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-royal-blue to-purple-violet text-white inline-flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  school
                </span>
              </span>
              <div className="flex flex-col">
                <span className="text-[15px] font-bold leading-tight text-light-on-surface dark:text-dark-on-surface">
                  Study Made Easy
                </span>
                <span className="text-[11px] font-semibold text-light-primary dark:text-dark-primary">
                  AI Companion
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <nav aria-label="App Navigation" className="flex flex-col gap-4">
            {NAV_GROUPS.map((grp) => (
              <div key={grp.group} className="flex flex-col gap-1">
                <span className="px-2.5 text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                  {grp.group}
                </span>
                {grp.items.map((item) => {
                  const active = page === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors text-left ${
                        active
                          ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white font-semibold'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[20px] ${active ? 'filled' : ''}`}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5">
          {!firebaseUser && (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              disabled={cloudLoading}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-semibold bg-light-primary-container/60 dark:bg-dark-primary-container/50 text-light-primary dark:text-dark-primary hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                cloud_sync
              </span>
              <span className="truncate">{cloudLoading ? 'Syncing...' : 'Sync with Google'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={signOut}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              logout
            </span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border-b border-light-outline-variant dark:border-dark-outline-variant px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>

            {breadcrumbGroup && breadcrumbCurrent && (
              <nav
                aria-label="Breadcrumb"
                className="hidden md:flex items-center gap-1 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
              >
                <span>{breadcrumbGroup}</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  chevron_right
                </span>
                <span className="text-light-on-surface dark:text-dark-on-surface font-semibold">
                  {breadcrumbCurrent}
                </span>
              </nav>
            )}

            <div className="relative hidden sm:flex items-center max-w-md w-full">
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label="Search workspace"
                className="w-full min-h-[40px] pl-9 pr-4 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container text-sm border border-transparent focus:border-light-primary dark:focus:border-dark-primary focus:bg-light-surface dark:focus:bg-dark-surface focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 relative">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((p) => !p)}
                aria-label={`Notifications (${notifications.length} unread)`}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors relative"
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-error text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {notifications.length}
                </span>
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-xl shadow-xl p-4 flex flex-col gap-2 z-50">
                  <span className="text-sm font-semibold">Notifications</span>
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        if (n.targetPage) navigate(n.targetPage);
                      }}
                      className={`text-left p-2.5 rounded-lg text-xs leading-relaxed transition-opacity hover:opacity-90 ${
                        n.tone === 'error'
                          ? 'bg-error-container text-on-error-container'
                          : n.tone === 'success'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {n.text}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate('profile')}
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors text-left"
            >
              <SafeImage
                src={state.profile.avatarUrl}
                alt={state.profile.name}
                fallbackIcon="person"
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
              <div className="hidden md:flex flex-col">
                <span className="text-xs font-semibold leading-tight">{state.profile.name}</span>
                <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight">
                  CS · {state.profile.semester.replace('Semester ', 'Sem ')}
                </span>
              </div>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-28 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
