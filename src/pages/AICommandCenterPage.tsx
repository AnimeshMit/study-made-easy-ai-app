import React from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const AICommandCenterPage: React.FC = () => {
  const { state, navigate, setActiveNoteId, startMockTest } = useApp();

  return (
    <AppShell
      breadcrumbGroup="Overview"
      breadcrumbCurrent="AI Command Center"
      searchPlaceholder="Search AI insights, notes, tests..."
    >
      <div className="flex flex-col gap-6">
        {/* Hero Banner: Exam Readiness Score + AI Mentor + Continue Last Activity */}
        <section className="rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-royal-blue to-purple-violet text-white shadow-md grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 flex flex-col gap-3">
            <span className="self-start px-3 py-1 rounded-full bg-white text-royal-blue text-xs font-semibold">
              AI Command Center
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Your {state.profile.semester} Intelligence Hub
            </h1>
            <p className="text-sm opacity-95 max-w-prose leading-relaxed">
              Personalized learning insights, weak-topic detection, smart revision scheduling, and instant shortcuts to your active study workflows.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate('practice', { practiceTab: 'session' })}
                className="px-5 min-h-11 rounded-xl bg-white text-royal-blue text-sm font-semibold inline-flex items-center gap-2 shadow-sm hover:opacity-95"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  play_arrow
                </span>
                <span>Continue Last Activity</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('ai-assistant', { aiTab: 'chat' })}
                className="px-5 min-h-11 rounded-xl bg-white text-purple-violet text-sm font-semibold inline-flex items-center gap-2 shadow-sm hover:opacity-95"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  psychology
                </span>
                <span>Open AI Mentor</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white text-light-on-surface rounded-2xl p-4 flex items-center gap-4 shadow-sm">
            <svg viewBox="0 0 80 80" className="w-20 h-20 shrink-0" role="img" aria-label="Exam readiness 88 percent">
              <circle cx="40" cy="40" r="32" fill="none" stroke="#E2E8F0" strokeWidth="8" />
              <circle
                cx="40"
                cy="40"
                r="32"
                fill="none"
                stroke="#2563EB"
                strokeWidth="8"
                strokeDasharray="177 201"
                strokeLinecap="round"
                transform="rotate(-90 40 40)"
              />
              <text x="40" y="45" textAnchor="middle" className="text-sm font-bold fill-current tabular-nums">
                88%
              </text>
            </svg>
            <div>
              <p className="text-base font-bold">Exam Readiness</p>
              <p className="text-xs text-light-on-surface-variant mt-0.5">
                4 days to CS-301 Mid-Term. On track for A+ tier.
              </p>
            </div>
          </div>
        </section>

        {/* Daily AI Suggestions + Weak Topic Detection + Smart Revision Planner */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-3">
            <h2 className="text-lg font-bold">Daily AI Suggestions</h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
              Solve 15 Graph DP MCQs and review Banker&apos;s Algorithm safety check before 8 PM.
            </p>
            <button
              type="button"
              onClick={() => navigate('practice', { practiceTab: 'session' })}
              className="text-left text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline mt-auto"
            >
              Start 15-min Sprint →
            </button>
          </article>

          <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-3">
            <h2 className="text-lg font-bold">Weak Topic Detection</h2>
            <div className="flex flex-wrap gap-2">
              {state.latestResult.weakTopics.map((topic, i) => (
                <span
                  key={topic}
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    i === 0
                      ? 'bg-error-container text-on-error-container'
                      : 'bg-warning-container text-on-warning-container'
                  }`}
                >
                  {topic}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate('results')}
              className="text-left text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline mt-auto"
            >
              Open Topic Breakdown →
            </button>
          </article>

          <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-3">
            <h2 className="text-lg font-bold">Smart Revision Planner</h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
              Today: 4:30 PM Wave Optics Flashcards · 7:00 PM CS-301 Mock Review.
            </p>
            <button
              type="button"
              onClick={() => navigate('planner')}
              className="text-left text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline mt-auto"
            >
              View Full Timetable →
            </button>
          </article>
        </section>

        {/* Recently Generated Notes + Recently Attempted Mock Tests + Quick Navigation */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <article className="lg:col-span-4 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-3">
            <h2 className="text-lg font-bold">Recently Generated Notes</h2>
            {state.notes.slice(0, 3).map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => {
                  setActiveNoteId(note.id);
                  navigate('notes');
                }}
                className="text-left p-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container hover:border-light-primary border border-transparent transition-colors"
              >
                <p className="text-sm font-semibold">{note.title}</p>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  AI Summary + {note.flashcards.length} Flashcards · {note.formulas.length} Formulas
                </p>
              </button>
            ))}
          </article>

          <article className="lg:col-span-4 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-3">
            <h2 className="text-lg font-bold">Recently Attempted Mocks</h2>
            {state.mockTests.slice(0, 3).map((mock) => (
              <button
                key={mock.id}
                type="button"
                onClick={() => {
                  if (mock.score !== undefined) navigate('results');
                  else startMockTest(mock.id);
                }}
                className="text-left p-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container flex justify-between items-center hover:border-light-primary border border-transparent transition-colors"
              >
                <div>
                  <p className="text-sm font-semibold">{mock.title}</p>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {mock.completedDate || `${mock.questionCount} Qs · ${mock.durationMinutes} min`}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums shrink-0 ${
                    mock.score !== undefined
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white'
                  }`}
                >
                  {mock.score !== undefined ? `${mock.score}/100` : 'Start'}
                </span>
              </button>
            ))}
          </article>

          <article className="lg:col-span-4 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-3">
            <h2 className="text-lg font-bold">Quick Navigation</h2>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigate('ai-assistant')}
                className="p-3 rounded-xl bg-light-primary-container/70 dark:bg-dark-primary-container/60 text-xs font-semibold text-center hover:opacity-90"
              >
                AI Chat
              </button>
              <button
                type="button"
                onClick={() => navigate('practice')}
                className="p-3 rounded-xl bg-light-secondary-container/70 dark:bg-dark-secondary-container/60 text-xs font-semibold text-center hover:opacity-90"
              >
                Practice
              </button>
              <button
                type="button"
                onClick={() => navigate('assignments')}
                className="p-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-xs font-semibold text-center hover:opacity-90"
              >
                Assignments
              </button>
              <button
                type="button"
                onClick={() => navigate('progress')}
                className="p-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-xs font-semibold text-center hover:opacity-90"
              >
                Progress
              </button>
            </div>
          </article>
        </section>
      </div>
    </AppShell>
  );
};
