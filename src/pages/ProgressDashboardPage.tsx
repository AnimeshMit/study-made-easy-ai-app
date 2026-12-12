import React from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

const HEATMAP_TONES = [
  'bg-light-primary/30',
  'bg-light-primary/70',
  'bg-light-primary',
  'bg-light-secondary',
  'bg-light-primary/80',
  'bg-light-surface-container dark:bg-dark-surface-container',
  'bg-light-primary/50',
  'bg-light-primary/90',
  'bg-light-secondary',
  'bg-light-primary/60',
  'bg-light-primary/30',
  'bg-light-primary',
  'bg-light-primary/80',
  'bg-light-secondary/90',
  'bg-light-primary/60',
  'bg-light-primary',
  'bg-light-secondary',
  'bg-light-primary/40',
  'bg-light-primary/90',
  'bg-light-primary/70',
  'bg-light-secondary/80',
  'bg-light-primary',
  'bg-light-primary/50',
  'bg-light-primary/90',
  'bg-light-secondary',
  'bg-light-primary/75',
  'bg-light-primary',
  'bg-light-secondary',
];

export const ProgressDashboardPage: React.FC = () => {
  const { state, setAttendanceModalOpen, logAttendance } = useApp();

  const totalAttended = state.attendance.reduce((sum, s) => sum + s.attended, 0);
  const totalClasses = state.attendance.reduce((sum, s) => sum + s.total, 0);
  const overallAttendancePct = totalClasses > 0 ? (totalAttended / totalClasses) * 100 : 0;

  const lowSubjects = state.attendance.filter((s) => (s.attended / s.total) * 100 < 75);
  const criticalSubject = lowSubjects[0];
  const criticalNeeded = criticalSubject
    ? Math.max(1, Math.ceil(3 * criticalSubject.total - 4 * criticalSubject.attended))
    : 0;

  return (
    <AppShell
      breadcrumbGroup="Schedule"
      breadcrumbCurrent="Progress & Attendance"
      searchPlaceholder="Search subjects or analytics..."
    >
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Progress &amp; Attendance Analytics</h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Monitor weekly focus trends, syllabus completion, and 75% attendance thresholds.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAttendanceModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 min-h-10 rounded-full bg-light-primary dark:bg-dark-primary text-white text-sm font-semibold shadow-sm hover:opacity-95"
          >
            <span className="material-symbols-outlined text-[18px]">fact_check</span>
            Log Attendance
          </button>
        </div>

        {/* 4 Core Metrics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-5 shadow-sm">
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Study Hours (Week)
            </p>
            <p className="text-2xl font-bold mt-1 tabular-nums">24.5 hrs</p>
            <p className="text-xs text-[#006E2F] dark:text-[#4AE176] mt-1 font-semibold">
              +18% vs prior week
            </p>
          </div>
          <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-5 shadow-sm">
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Overall Accuracy
            </p>
            <p className="text-2xl font-bold mt-1 tabular-nums">{state.overallAccuracy}%</p>
            <p className="text-xs text-[#006E2F] dark:text-[#4AE176] mt-1 font-semibold">
              +4.2% this month
            </p>
          </div>
          <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-5 shadow-sm">
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Monthly Progress
            </p>
            <p className="text-2xl font-bold mt-1 tabular-nums">78%</p>
            <p className="text-xs text-light-primary dark:text-dark-primary mt-1 font-semibold">
              Syllabus covered
            </p>
          </div>
          <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-5 shadow-sm">
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Overall Attendance
            </p>
            <p className="text-2xl font-bold mt-1 tabular-nums">
              {overallAttendancePct.toFixed(1)}%
            </p>
            <p
              className={`text-xs mt-1 font-semibold ${
                lowSubjects.length > 0 ? 'text-error' : 'text-[#006E2F] dark:text-[#4AE176]'
              }`}
            >
              {lowSubjects.length > 0
                ? `${lowSubjects.length} subject${lowSubjects.length > 1 ? 's' : ''} below 75%`
                : 'All subjects above 75%'}
            </p>
          </div>
        </section>

        {/* Charts Row */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Weekly Accuracy Trend */}
          <div className="lg:col-span-5 bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm">
            <h2 className="text-base font-bold mb-4">Weekly Accuracy Trend</h2>
            <svg viewBox="0 0 360 150" className="w-full h-40">
              <defs>
                <linearGradient id="progressLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
              </defs>
              <line x1="20" y1="30" x2="340" y2="30" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="4 4" />
              <line x1="20" y1="75" x2="340" y2="75" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="4 4" />
              <polyline
                fill="none"
                stroke="url(#progressLineGrad)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="20,115 73,98 126,104 180,72 233,58 286,42 340,26"
              />
              <circle cx="20" cy="115" r="4" fill="#2563EB" />
              <circle cx="180" cy="72" r="4" fill="#4F46E5" />
              <circle cx="340" cy="26" r="5" fill="#7C3AED" />
              <text x="20" y="142" fontSize="10" fill="#64748B">
                Mon
              </text>
              <text x="172" y="142" fontSize="10" fill="#64748B">
                Thu
              </text>
              <text x="322" y="142" fontSize="10" fill="#64748B">
                Sun
              </text>
            </svg>
          </div>

          {/* Subject-wise Distribution Donut */}
          <div className="lg:col-span-3 bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center">
            <h2 className="text-base font-bold mb-3 self-start">Subject Split</h2>
            <svg viewBox="0 0 120 120" className="w-32 h-32">
              <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="14" />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#2563EB"
                strokeWidth="14"
                strokeDasharray="115 289"
                transform="rotate(-90 60 60)"
              />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#7C3AED"
                strokeWidth="14"
                strokeDasharray="92 289"
                strokeDashoffset="-115"
                transform="rotate(-90 60 60)"
              />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#06B6D4"
                strokeWidth="14"
                strokeDasharray="82 289"
                strokeDashoffset="-207"
                transform="rotate(-90 60 60)"
              />
              <text
                x="60"
                y="64"
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                className="fill-light-on-surface dark:fill-dark-on-surface"
              >
                24.5h
              </text>
            </svg>
            <div className="flex flex-wrap justify-center gap-3 mt-3 text-xs font-medium">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-light-primary" /> DSA 40%
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-light-secondary" /> OS 32%
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-accent" /> DBMS &amp; CN 28%
              </span>
            </div>
          </div>

          {/* Study Heatmap */}
          <div className="lg:col-span-4 bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4">
            <div>
              <h2 className="text-base font-bold mb-3">Study Heatmap (28 Days)</h2>
              <div className="grid grid-cols-7 gap-2">
                {HEATMAP_TONES.map((tone, idx) => (
                  <div
                    key={`hm-${idx}`}
                    title={`Day ${idx + 1}`}
                    className={`h-6 rounded-md ${tone}`}
                  />
                ))}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-light-secondary-container/50 dark:bg-dark-secondary-container/30 text-xs leading-relaxed">
              <span className="font-bold text-light-secondary dark:text-dark-secondary">
                AI Insight:
              </span>{' '}
              Your peak focus window is 6:00 PM – 9:30 PM. Schedule hard CS-301 mocks then.
            </div>
          </div>
        </section>

        {/* Subject-wise Attendance Tracker */}
        <section className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Subject Attendance Tracker (75% Minimum Target)</h2>
            {criticalSubject ? (
              <span className="px-3 py-1 rounded-full bg-error-container text-on-error-container text-xs font-bold">
                Warning: {criticalSubject.code} needs {criticalNeeded} consecutive class
                {criticalNeeded > 1 ? 'es' : ''}
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container text-xs font-bold">
                All subjects safely above 75%
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {state.attendance.map((sub) => {
              const pct = (sub.attended / sub.total) * 100;
              const low = pct < 75;
              const barWidth = Math.min(100, Math.round(pct));

              return (
                <div
                  key={sub.code}
                  className={`p-4 rounded-xl flex flex-col justify-between gap-3 ${
                    low
                      ? 'bg-error-container/40 border border-error/40'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container border border-transparent'
                  }`}
                >
                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <span className={low ? 'text-error font-bold' : ''}>
                        {sub.code} · {sub.name}
                      </span>
                      <span className={`tabular-nums ${low ? 'text-error font-bold' : ''}`}>
                        {pct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-light-surface dark:bg-dark-surface mt-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          low ? 'bg-error' : sub.colorClass
                        }`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2 tabular-nums">
                      {sub.attended} / {sub.total} lectures attended
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => logAttendance(sub.code, 1, 1)}
                      className="flex-1 py-1.5 rounded-lg bg-success-container text-on-success-container text-[11px] font-bold hover:opacity-90"
                    >
                      + Present
                    </button>
                    <button
                      type="button"
                      onClick={() => logAttendance(sub.code, 0, 1)}
                      className="flex-1 py-1.5 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-[11px] font-semibold hover:bg-error-container/50"
                    >
                      + Absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
};
