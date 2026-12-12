import React, { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const MockTestsPage: React.FC = () => {
  const {
    state,
    searchQuery,
    navigate,
    navOptions,
    clearNavOptions,
    startMockTest,
    submitMockTest,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'catalog' | 'live'>('catalog');
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [remainingSecs, setRemainingSecs] = useState(45 * 60);

  const activeMock =
    state.mockTests.find((m) => m.id === state.activeMockTestId) || state.mockTests[0];

  useEffect(() => {
    if (navOptions.mockTab) {
      setTab(navOptions.mockTab);
      setQIdx(0);
      setAnswers({});
      setMarked({});
      setRemainingSecs((activeMock?.durationMinutes || 45) * 60);
      clearNavOptions();
    }
  }, [navOptions, clearNavOptions, activeMock?.durationMinutes]);

  useEffect(() => {
    if (tab !== 'live') return;
    const timer = window.setInterval(() => {
      setRemainingSecs((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [tab]);

  const filteredMocks = state.mockTests.filter(
    (m) =>
      !searchQuery.trim() ||
      `${m.title} ${m.code} ${m.pattern}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const questions = activeMock.questions;
  const activeQ = questions[qIdx] || questions[0];

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      showToast('Fullscreen is restricted inside embedded preview frames', 'info');
    }
  };

  const handleSubmit = () => {
    const totalAllocated = activeMock.durationMinutes * 60;
    const elapsed = Math.max(15, totalAllocated - remainingSecs);
    submitMockTest(activeMock.id, answers, elapsed);
  };

  const mins = Math.floor(remainingSecs / 60);
  const secs = remainingSecs % 60;
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const markedCount = questions.filter((q) => marked[q.id]).length;

  return (
    <AppShell
      breadcrumbGroup="AI & Study"
      breadcrumbCurrent="Mock Tests"
      searchPlaceholder="Search mock tests..."
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Mock Tests &amp; Live Exam</h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Browse scheduled mock exams or enter the distraction-free live test interface with auto-save.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Mock Test Views">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'catalog'}
              onClick={() => setTab('catalog')}
              className={`px-4 min-h-10 rounded-full text-xs font-semibold transition-colors ${
                tab === 'catalog'
                  ? 'bg-light-primary dark:bg-dark-primary text-white shadow-sm'
                  : 'bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              Available Tests
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'live'}
              onClick={() => setTab('live')}
              className={`px-4 min-h-10 rounded-full text-xs font-semibold transition-colors ${
                tab === 'live'
                  ? 'bg-light-primary dark:bg-dark-primary text-white shadow-sm'
                  : 'bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              Live Exam Mode
            </button>
          </div>
        </div>

        {/* PANEL 1: AVAILABLE MOCK TESTS */}
        {tab === 'catalog' && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {filteredMocks.map((mock) => {
              const isCompleted = mock.difficulty === 'Completed' && mock.score !== undefined;
              return (
                <article
                  key={mock.id}
                  className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          isCompleted
                            ? 'bg-success-container text-on-success-container'
                            : mock.difficulty === 'Hard'
                            ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-white'
                            : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white'
                        }`}
                      >
                        {mock.code}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          isCompleted
                            ? 'text-[#006E2F] dark:text-[#4AE176]'
                            : mock.difficulty === 'Hard'
                            ? 'text-error'
                            : 'text-[#855300] dark:text-[#FFB95F]'
                        }`}
                      >
                        {mock.difficulty}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold mt-3">{mock.title}</h2>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      {isCompleted
                        ? `Score: ${mock.score} / 100 · ${mock.timeTaken}`
                        : `${mock.questionCount} Questions · ${mock.durationMinutes} mins · ${mock.pattern}`}
                    </p>
                  </div>

                  {isCompleted ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => navigate('results')}
                        className="flex-1 min-h-11 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-sm font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                      >
                        View Report
                      </button>
                      <button
                        type="button"
                        onClick={() => startMockTest(mock.id)}
                        className="px-4 min-h-11 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-xs font-semibold"
                      >
                        Retake
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startMockTest(mock.id)}
                      className="w-full min-h-11 rounded-xl bg-gradient-to-r from-royal-blue to-purple-violet text-white text-sm font-semibold shadow-sm hover:opacity-95"
                    >
                      Start Mock Test
                    </button>
                  )}
                </article>
              );
            })}
          </section>
        )}

        {/* PANEL 2: LIVE MOCK TEST EXAM INTERFACE */}
        {tab === 'live' && activeQ && (
          <section className="flex flex-col gap-4">
            {/* Exam Top Strip */}
            <div className="bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-base font-bold">{activeMock.title}</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container text-xs font-semibold">
                  <span className="material-symbols-outlined text-[15px]">cloud_done</span>
                  <span>Auto-saved</span>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1.5 rounded-full bg-error-container text-on-error-container text-xs font-bold tabular-nums">
                  {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')} left
                </span>
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="px-3 min-h-9 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold inline-flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">fullscreen</span>
                  <span>Full Screen</span>
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="px-4 min-h-9 rounded-lg bg-light-primary dark:bg-dark-primary text-white text-xs font-semibold"
                >
                  Submit Test
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Question Area */}
              <div className="lg:col-span-8 bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-light-primary dark:text-dark-primary tabular-nums">
                    Question {qIdx + 1} of {questions.length}
                  </span>
                  <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    +2.0 / -0.5 Marks
                  </span>
                </div>

                <p className="text-base font-semibold leading-relaxed">{activeQ.prompt}</p>

                <div className="flex flex-col gap-2.5">
                  {activeQ.options.map((opt, idx) => {
                    const checked = answers[activeQ.id] === idx;
                    return (
                      <label
                        key={idx}
                        className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? 'border-light-primary bg-light-primary-container/40 dark:bg-dark-primary-container/40'
                            : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`mock-${activeQ.id}`}
                          checked={checked}
                          onChange={() =>
                            setAnswers((prev) => ({ ...prev, [activeQ.id]: idx }))
                          }
                          className="text-light-primary focus:ring-light-primary"
                        />
                        <span className="text-sm">{opt}</span>
                      </label>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={qIdx === 0}
                      onClick={() => setQIdx((i) => Math.max(0, i - 1))}
                      className="px-4 min-h-10 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setMarked((prev) => ({ ...prev, [activeQ.id]: !prev[activeQ.id] }))
                      }
                      className="px-4 min-h-10 rounded-xl bg-warning-container text-on-warning-container text-xs font-semibold"
                    >
                      {marked[activeQ.id] ? 'Unmark Review' : 'Mark for Review'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (qIdx + 1 < questions.length) setQIdx(qIdx + 1);
                      else handleSubmit();
                    }}
                    className="px-5 min-h-10 rounded-xl bg-gradient-to-r from-royal-blue to-purple-violet text-white text-xs font-semibold"
                  >
                    {qIdx + 1 < questions.length ? 'Save & Next' : 'Finish & Submit'}
                  </button>
                </div>
              </div>

              {/* Question Palette */}
              <aside className="lg:col-span-4 bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 flex flex-col gap-4">
                <h2 className="text-lg font-bold">Question Palette</h2>
                <div className="grid grid-cols-5 gap-1.5 text-xs font-semibold tabular-nums">
                  {questions.map((q, i) => {
                    const isCurr = i === qIdx;
                    const isMarked = marked[q.id];
                    const isAns = answers[q.id] !== undefined;
                    let cls =
                      'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface';
                    if (isCurr) cls = 'bg-light-primary text-white';
                    else if (isMarked) cls = 'bg-warning-container text-on-warning-container';
                    else if (isAns) cls = 'bg-success-container text-on-success-container';

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setQIdx(i)}
                        className={`h-9 rounded-lg flex items-center justify-center ${cls}`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <span>
                    Answered: <strong>{answeredCount}</strong>
                  </span>
                  <span>
                    Marked: <strong>{markedCount}</strong>
                  </span>
                  <span>
                    Current: <strong>#{qIdx + 1}</strong>
                  </span>
                  <span>
                    Remaining: <strong>{Math.max(0, questions.length - answeredCount)}</strong>
                  </span>
                </div>
              </aside>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
};
