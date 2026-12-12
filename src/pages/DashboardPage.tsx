import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const DashboardPage: React.FC = () => {
  const {
    state,
    navigate,
    setAttendanceModalOpen,
    setAssignmentModalOpen,
  } = useApp();
  const [quickPrompt, setQuickPrompt] = useState('');

  // Dynamic attendance calculation across all tracked subjects
  const totalAttended = state.attendance.reduce((sum, s) => sum + s.attended, 0);
  const totalClasses = state.attendance.reduce((sum, s) => sum + s.total, 0);
  const overallAttPct = totalClasses > 0 ? (totalAttended / totalClasses) * 100 : 82.5;
  const attDashOffset = Math.round(201 * (1 - overallAttPct / 100));

  const lowAttendanceCount = state.attendance.filter((s) => (s.attended / s.total) * 100 < 75).length;

  // Dynamic assignment progress calculation
  const completedCount = state.assignments.filter((a) => a.status === 'completed').length;
  const totalAsg = Math.max(1, state.assignments.length);
  const asgPct = Math.round((completedCount / totalAsg) * 100);
  const asgDashOffset = Math.round(201 * (1 - asgPct / 100));

  const firstName = state.profile.name.split(' ')[0] || 'Aarav';

  const handleQuickPromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickPrompt.trim();
    if (!q) {
      navigate('ai-assistant', { aiTab: 'chat' });
      return;
    }
    navigate('ai-assistant', { aiTab: 'chat', aiPrefill: q });
  };

  return (
    <AppShell>
      <div className="flex flex-col gap-8">
        {/* Welcome Card + Quick Actions */}
        <section className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 sm:p-8 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col gap-2.5">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-light-primary-container/70 dark:bg-dark-primary-container/60 text-light-on-primary-container dark:text-white text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-success" />
              <span>{state.profile.semester} · Week 12 · AI Sync Active</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold">Good morning, {firstName}</h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
              You have 3 classes today, {state.assignments.filter((a) => a.status !== 'completed').length} active assignments this week, and{' '}
              {lowAttendanceCount > 0
                ? `${lowAttendanceCount} attendance alert in Computer Networks.`
                : 'all subjects safely above 75% attendance.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAttendanceModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-11 rounded-xl bg-light-primary dark:bg-dark-primary text-white text-xs font-semibold shadow-sm hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add_task
              </span>
              <span>Log Attendance</span>
            </button>
            <button
              type="button"
              onClick={() => setAssignmentModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-11 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add_circle
              </span>
              <span>New Task</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('notes')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-11 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                upload_file
              </span>
              <span>Upload PDF</span>
            </button>
          </div>
        </section>

        {/* Top Metrics Row with Precision Circular Graphs */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          <article
            onClick={() => navigate('progress')}
            className="cursor-pointer h-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex items-center justify-between gap-4 hover:-translate-y-0.5 transition-transform"
          >
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Overall Attendance
              </span>
              <span className="text-2xl sm:text-3xl font-bold tabular-nums">
                {overallAttPct.toFixed(1)}%
              </span>
              <span className="inline-flex items-center self-start px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-[11px] font-semibold">
                +2.4% vs last mo
              </span>
            </div>
            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-label={`${overallAttPct.toFixed(0)}% attendance`}>
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  strokeWidth="7"
                  className="stroke-light-surface-container dark:stroke-dark-surface-container"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray="201"
                  strokeDashoffset={attDashOffset}
                  className="stroke-light-primary dark:stroke-dark-primary"
                />
              </svg>
              <span className="absolute text-xs font-bold tabular-nums">
                {Math.round(overallAttPct)}%
              </span>
            </div>
          </article>

          <article
            onClick={() => navigate('assignments')}
            className="cursor-pointer h-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex items-center justify-between gap-4 hover:-translate-y-0.5 transition-transform"
          >
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Assignment Progress
              </span>
              <span className="text-2xl sm:text-3xl font-bold tabular-nums">
                {completedCount} / {totalAsg}
              </span>
              <span className="inline-flex items-center self-start px-2.5 py-0.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-white text-[11px] font-semibold">
                {asgPct}% completed
              </span>
            </div>
            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-label={`${asgPct}% assignments completed`}>
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  strokeWidth="7"
                  className="stroke-light-surface-container dark:stroke-dark-surface-container"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray="201"
                  strokeDashoffset={asgDashOffset}
                  className="stroke-light-secondary dark:stroke-dark-secondary"
                />
              </svg>
              <span className="absolute text-xs font-bold tabular-nums">{asgPct}%</span>
            </div>
          </article>

          <article
            onClick={() => navigate('command-center')}
            className="cursor-pointer h-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex items-center justify-between gap-4 hover:-translate-y-0.5 transition-transform"
          >
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Next Exam Countdown
              </span>
              <span className="text-2xl sm:text-3xl font-bold tabular-nums">4 Days</span>
              <span className="inline-flex items-center self-start px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container text-[11px] font-semibold">
                CS-301 Mid-Term
              </span>
            </div>
            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-label="88% syllabus readiness">
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  strokeWidth="7"
                  className="stroke-light-surface-container dark:stroke-dark-surface-container"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray="201"
                  strokeDashoffset="24"
                  className="stroke-cyan-accent"
                />
              </svg>
              <span className="absolute text-xs font-bold tabular-nums">88%</span>
            </div>
          </article>
        </section>

        {/* Main Bento Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left 8 cols */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            {/* Today's Classes */}
            <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Today&apos;s Classes</h2>
                <button
                  type="button"
                  onClick={() => navigate('planner')}
                  className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
                >
                  Full Timetable
                </button>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between p-4 rounded-xl bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 gap-3">
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-xs font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                      09:00 AM
                    </span>
                    <div>
                      <p className="text-sm font-semibold">Data Structures &amp; Algorithms</p>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Room LH-204 · Prof. A. Mehta
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container text-[11px] font-semibold shrink-0">
                    Attended
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 gap-3">
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-xs font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                      11:00 AM
                    </span>
                    <div>
                      <p className="text-sm font-semibold">Operating Systems</p>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Room LH-108 · Dr. S. Kulkarni
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white text-[11px] font-semibold shrink-0">
                    Up Next
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 gap-3">
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-xs font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                      02:00 PM
                    </span>
                    <div>
                      <p className="text-sm font-semibold">Computer Networks Lab</p>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Lab C-3 · Prof. N. Iyer
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-warning-container text-on-warning-container text-[11px] font-semibold shrink-0">
                    Must Attend
                  </span>
                </div>
              </div>
            </article>

            {/* Weekly Study Analytics SVG Chart */}
            <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold">Study Velocity &amp; Focus Hours</h2>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    24.5 hrs logged this week · +18% vs prior week
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium">
                  <span className="inline-flex items-center gap-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="w-2.5 h-2.5 rounded-full bg-light-primary dark:bg-dark-primary" />
                    Deep Work (16.5h)
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="w-2.5 h-2.5 rounded-full bg-light-secondary dark:bg-dark-secondary" />
                    AI Practice (8.0h)
                  </span>
                </div>
              </div>

              <div className="w-full overflow-hidden pt-1">
                <svg viewBox="0 0 640 200" className="w-full h-48" role="img" aria-label="Weekly study hours area and trend chart">
                  <line x1="40" y1="30" x2="620" y2="30" strokeDasharray="4 4" className="stroke-light-outline-variant dark:stroke-dark-outline-variant" strokeWidth="1" />
                  <line x1="40" y1="75" x2="620" y2="75" strokeDasharray="4 4" className="stroke-light-outline-variant dark:stroke-dark-outline-variant" strokeWidth="1" />
                  <line x1="40" y1="120" x2="620" y2="120" strokeDasharray="4 4" className="stroke-light-outline-variant dark:stroke-dark-outline-variant" strokeWidth="1" />
                  <line x1="40" y1="165" x2="620" y2="165" className="stroke-light-outline-variant dark:stroke-dark-outline-variant" strokeWidth="1" />

                  <text x="10" y="34" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[11px] font-mono">6h</text>
                  <text x="10" y="79" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[11px] font-mono">4h</text>
                  <text x="10" y="124" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[11px] font-mono">2h</text>
                  <text x="10" y="169" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[11px] font-mono">0h</text>

                  <path d="M 75 165 L 75 102 L 160 72 L 245 92 L 330 42 L 415 78 L 500 50 L 585 118 L 585 165 Z" className="fill-light-primary/15 dark:fill-dark-primary/20" />
                  <path d="M 75 102 L 160 72 L 245 92 L 330 42 L 415 78 L 500 50 L 585 118" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="stroke-light-primary dark:stroke-dark-primary" />

                  <circle cx="75" cy="102" r="5" className="fill-light-surface dark:fill-dark-surface stroke-light-primary dark:stroke-dark-primary" strokeWidth="2.5" />
                  <circle cx="160" cy="72" r="5" className="fill-light-surface dark:fill-dark-surface stroke-light-primary dark:stroke-dark-primary" strokeWidth="2.5" />
                  <circle cx="245" cy="92" r="5" className="fill-light-surface dark:fill-dark-surface stroke-light-primary dark:stroke-dark-primary" strokeWidth="2.5" />
                  <circle cx="330" cy="42" r="6" className="fill-light-secondary dark:fill-dark-secondary stroke-light-surface dark:stroke-dark-surface" strokeWidth="2.5" />
                  <circle cx="415" cy="78" r="5" className="fill-light-surface dark:fill-dark-surface stroke-light-primary dark:stroke-dark-primary" strokeWidth="2.5" />
                  <circle cx="500" cy="50" r="5" className="fill-light-surface dark:fill-dark-surface stroke-light-primary dark:stroke-dark-primary" strokeWidth="2.5" />
                  <circle cx="585" cy="118" r="5" className="fill-light-surface dark:fill-dark-surface stroke-light-primary dark:stroke-dark-primary" strokeWidth="2.5" />

                  <text x="330" y="28" textAnchor="middle" className="fill-light-secondary dark:fill-dark-secondary text-[11px] font-mono font-semibold">5.4h Peak</text>

                  <text x="75" y="188" textAnchor="middle" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[12px]">Mon</text>
                  <text x="160" y="188" textAnchor="middle" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[12px]">Tue</text>
                  <text x="245" y="188" textAnchor="middle" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[12px]">Wed</text>
                  <text x="330" y="188" textAnchor="middle" className="fill-light-on-surface dark:fill-dark-on-surface text-[12px] font-semibold">Thu</text>
                  <text x="415" y="188" textAnchor="middle" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[12px]">Fri</text>
                  <text x="500" y="188" textAnchor="middle" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[12px]">Sat</text>
                  <text x="585" y="188" textAnchor="middle" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[12px]">Sun</text>
                </svg>
              </div>
            </article>
          </div>

          {/* Right 4 cols */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* AI Assistant Widget */}
            <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span
                    className="material-symbols-outlined text-light-secondary dark:text-dark-secondary"
                    aria-hidden="true"
                  >
                    auto_awesome
                  </span>
                  <h2 className="text-lg font-bold">AI Study Assistant</h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('ai-assistant', { aiTab: 'chat' })}
                  className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
                >
                  Open Chat
                </button>
              </div>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Quickly generate notes, MCQs, or a revision plan for your upcoming mid-terms.
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    navigate('ai-assistant', {
                      aiTab: 'chat',
                      aiPrefill: "Explain Dijkstra's shortest path algorithm with time complexity",
                    })
                  }
                  className="px-3 py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-white text-[11px] font-semibold"
                >
                  Explain Dijkstra&apos;s
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate('ai-assistant', {
                      aiTab: 'chat',
                      aiPrefill: 'Generate 5 Operating Systems Deadlock MCQs with answers',
                    })
                  }
                  className="px-3 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white text-[11px] font-semibold"
                >
                  OS Deadlock MCQs
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate('ai-assistant', {
                      aiTab: 'chat',
                      aiPrefill: 'Build a 4-day revision plan for CS-301 Data Structures Mid-Term',
                    })
                  }
                  className="px-3 py-1 rounded-full bg-[#D8F6FF] text-light-accent text-[11px] font-semibold"
                >
                  4-Day Revision Plan
                </button>
              </div>
              <form onSubmit={handleQuickPromptSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={quickPrompt}
                  onChange={(e) => setQuickPrompt(e.target.value)}
                  placeholder="Ask anything about your syllabus..."
                  className="flex-1 min-h-10 px-3 py-1.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs focus:outline-none focus:border-light-primary"
                />
                <button
                  type="submit"
                  aria-label="Send prompt"
                  className="w-10 h-10 rounded-xl bg-light-primary dark:bg-dark-primary text-white inline-flex items-center justify-center shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    send
                  </span>
                </button>
              </form>
            </article>

            {/* Mini Calendar Widget */}
            <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">December 2026</h2>
                <button
                  type="button"
                  onClick={() => navigate('planner')}
                  className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
                >
                  View Month
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
                {[7, 8, 9, 10, 11, 12, 13].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => navigate('planner')}
                    className={`py-1.5 rounded-lg tabular-nums ${
                      d === 12
                        ? 'bg-light-primary dark:bg-dark-primary text-white font-bold'
                        : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-1.5 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant text-xs">
                {state.plannerEvents.slice(0, 3).map((ev) => (
                  <div key={ev.id} className="flex items-center justify-between">
                    <span className="truncate pr-2">{ev.title.split('·')[0]}</span>
                    <span
                      className={`tabular-nums font-semibold shrink-0 ${
                        ev.type === 'exam'
                          ? 'text-error'
                          : ev.type === 'deadline'
                          ? 'text-[#855300] dark:text-[#FFB95F]'
                          : 'text-light-primary dark:text-dark-primary'
                      }`}
                    >
                      Dec {ev.day}
                    </span>
                  </div>
                ))}
              </div>
            </article>

            {/* Recent Activity */}
            <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-3">
              <h2 className="text-lg font-bold">Recent Activity</h2>
              <div className="flex flex-col gap-2.5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <p>
                  <strong className="text-light-on-surface dark:text-dark-on-surface">Notes AI</strong> summarized{' '}
                  {state.notes[0]?.title || 'DBMS Unit 4 PDF'} · 2h ago
                </p>
                <p>
                  <strong className="text-light-on-surface dark:text-dark-on-surface">Attendance</strong> marked Present for CS-301 · 3h ago
                </p>
                <p>
                  <strong className="text-light-on-surface dark:text-dark-on-surface">Assignments</strong> completed ER Diagram Lab · Yesterday
                </p>
              </div>
            </article>
          </div>
        </section>
      </div>
    </AppShell>
  );
};
