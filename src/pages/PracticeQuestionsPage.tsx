import React, { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const PracticeQuestionsPage: React.FC = () => {
  const {
    state,
    navOptions,
    clearNavOptions,
    setPracticeSession,
    completePracticeSession,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'generator' | 'session'>('generator');

  // Generator config state
  const [subject, setSubject] = useState('Data Structures & Algorithms (CS-301)');
  const [chapter, setChapter] = useState('Trees, Graphs & Shortest Paths');
  const [difficulty, setDifficulty] = useState('Adaptive (AI Auto-Adjust)');
  const [questionType, setQuestionType] = useState('Multiple Choice (MCQ)');
  const [count, setCount] = useState(5);
  const [examPattern, setExamPattern] = useState('MAKAUT University');
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Live session state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});
  const [elapsedSecs, setElapsedSecs] = useState(0);
  const [streak, setStreak] = useState(2);

  useEffect(() => {
    if (navOptions.practiceTab) {
      setTab(navOptions.practiceTab);
    }
    if (navOptions.practiceTopic) {
      setChapter(navOptions.practiceTopic);
    }
    if (navOptions.practiceTab || navOptions.practiceTopic) {
      clearNavOptions();
    }
  }, [navOptions, clearNavOptions]);

  useEffect(() => {
    if (tab !== 'session') return;
    const timer = window.setInterval(() => {
      setElapsedSecs((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [tab]);

  const questions = state.activePracticeQuestions;
  const activeQ = questions[currentIdx] || questions[0];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (genLoading) return;
    setGenLoading(true);
    setGenError(null);
    try {
      const res = await fetch('/api/ai/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          chapter,
          difficulty,
          questionType,
          count,
          examPattern,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate practice questions.');
      setPracticeSession(data.setTitle || chapter, subject, data.questions, true);
      setCurrentIdx(0);
      setSelectedAnswers({});
      setShowHint(false);
      setShowExplanation(false);
      setElapsedSecs(0);
      setTab('session');
      showToast(`Generated ${data.questions.length} adaptive questions!`, 'success');
    } catch (err: unknown) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate questions.');
    } finally {
      setGenLoading(false);
    }
  };

  const handleSelectOption = (optionIndex: number) => {
    if (!activeQ) return;
    setSelectedAnswers((prev) => ({ ...prev, [activeQ.id]: optionIndex }));
  };

  const handleCheckAndExplain = () => {
    if (!activeQ) return;
    const chosen = selectedAnswers[activeQ.id];
    setShowExplanation(true);
    if (chosen === activeQ.correctIndex) {
      setStreak((s) => Math.min(3, s + 1));
    } else if (chosen !== undefined) {
      setStreak(0);
    }
  };

  const handleGoQuestion = (nextIdx: number) => {
    setCurrentIdx(nextIdx);
    setShowHint(false);
    setShowExplanation(false);
  };

  const handleSubmitSet = () => {
    let correct = 0;
    questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) correct += 1;
    });
    completePracticeSession(correct, questions.length);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const progressPct = questions.length > 0 ? Math.round(((currentIdx + 1) / questions.length) * 100) : 0;

  return (
    <AppShell
      breadcrumbGroup="AI & Study"
      breadcrumbCurrent="Practice Questions"
      searchPlaceholder="Search topics, chapters..."
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Practice Questions &amp; AI Generator</h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Configure custom AI question sets and practice in an adaptive, distraction-free session.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Practice Views">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'generator'}
              onClick={() => setTab('generator')}
              className={`px-4 min-h-10 rounded-full text-xs font-semibold transition-colors ${
                tab === 'generator'
                  ? 'bg-light-primary dark:bg-dark-primary text-white shadow-sm'
                  : 'bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              Question Generator
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'session'}
              onClick={() => setTab('session')}
              className={`px-4 min-h-10 rounded-full text-xs font-semibold transition-colors ${
                tab === 'session'
                  ? 'bg-light-primary dark:bg-dark-primary text-white shadow-sm'
                  : 'bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              Live Practice Session
            </button>
          </div>
        </div>

        {/* Quick KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Questions Solved
            </p>
            <p className="text-xl font-bold tabular-nums mt-1">{state.questionsSolved.toLocaleString()}</p>
          </article>
          <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Accuracy
            </p>
            <p className="text-xl font-bold text-[#006E2F] dark:text-[#4AE176] tabular-nums mt-1">
              {state.overallAccuracy}%
            </p>
          </article>
          <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Study Streak
            </p>
            <p className="text-xl font-bold text-light-primary dark:text-dark-primary tabular-nums mt-1">
              {state.streakDays} Days
            </p>
          </article>
          <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Adaptive Mode
            </p>
            <p className="text-xl font-bold text-light-secondary dark:text-dark-secondary mt-1">Active</p>
          </article>
        </section>

        {/* PANEL 1: AI QUESTION GENERATOR */}
        {tab === 'generator' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleGenerate}
              className="lg:col-span-8 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-5"
            >
              <h2 className="text-lg font-bold">Configure AI Practice Set</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold">Subject</span>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="min-h-11 px-3 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                  >
                    <option>Data Structures &amp; Algorithms (CS-301)</option>
                    <option>Operating Systems (CS-302)</option>
                    <option>Database Management Systems (CS-303)</option>
                    <option>Computer Networks (CS-304)</option>
                    <option>Engineering Physics (BS-PH101)</option>
                    <option>Engineering Mathematics (BS-M101)</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold">Chapter / Topic</span>
                  <input
                    type="text"
                    list="practice-chapter-presets"
                    value={chapter}
                    onChange={(e) => setChapter(e.target.value)}
                    placeholder="Enter chapter or topic..."
                    className="min-h-11 px-3 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                  />
                  <datalist id="practice-chapter-presets">
                    <option value="Trees, Graphs & Shortest Paths" />
                    <option value="Dynamic Programming" />
                    <option value="CPU Scheduling & Deadlocks" />
                    <option value="Transactions & Concurrency" />
                    <option value="Wave Optics & Interference" />
                  </datalist>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold">Difficulty</span>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="min-h-11 px-3 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                  >
                    <option>Adaptive (AI Auto-Adjust)</option>
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold">Question Type</span>
                  <select
                    value={questionType}
                    onChange={(e) => setQuestionType(e.target.value)}
                    className="min-h-11 px-3 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                  >
                    <option>Multiple Choice (MCQ)</option>
                    <option>Conceptual &amp; Tracing</option>
                    <option>Numerical</option>
                    <option>Mixed</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold">Number of Questions</span>
                  <select
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className="min-h-11 px-3 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                  >
                    <option value={5}>5 Questions</option>
                    <option value={8}>8 Questions</option>
                    <option value={10}>10 Questions</option>
                    <option value={15}>15 Questions</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold">Exam Pattern</span>
                  <select
                    value={examPattern}
                    onChange={(e) => setExamPattern(e.target.value)}
                    className="min-h-11 px-3 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                  >
                    <option>MAKAUT University</option>
                    <option>GATE CS</option>
                    <option>Custom Syllabus</option>
                  </select>
                </label>
              </div>

              {genError && (
                <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-medium">
                  {genError}
                </div>
              )}

              <button
                type="submit"
                disabled={genLoading}
                className="w-full min-h-12 rounded-xl bg-gradient-to-r from-royal-blue to-purple-violet text-white text-sm font-semibold shadow-sm inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                <span>
                  {genLoading
                    ? 'Generating with Gemini AI...'
                    : 'AI Generate Questions & Start Session'}
                </span>
              </button>
            </form>

            <aside className="lg:col-span-4 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <h2 className="text-lg font-bold">Recent Practice Sets</h2>
              <div className="flex flex-col gap-3">
                {state.practiceSets.map((ps, idx) => (
                  <div
                    key={ps.id}
                    className="p-3.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{ps.title}</p>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {ps.count} MCQs{ps.accuracy > 0 ? ` · ${ps.accuracy}% accuracy` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPracticeSession(ps.title, ps.subject, ps.questions, false);
                        setCurrentIdx(0);
                        setSelectedAnswers({});
                        setShowHint(false);
                        setShowExplanation(false);
                        setElapsedSecs(0);
                        setTab('session');
                      }}
                      className={`px-3 min-h-9 rounded-lg text-xs font-semibold shrink-0 ${
                        idx === 0
                          ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white'
                          : 'bg-light-surface-container dark:bg-dark-surface-container-high'
                      }`}
                    >
                      {idx === 0 ? 'Resume' : 'Retry'}
                    </button>
                  </div>
                ))}
              </div>
            </aside>
          </section>
        )}

        {/* PANEL 2: LIVE PRACTICE SESSION */}
        {tab === 'session' && activeQ && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white text-xs font-semibold tabular-nums">
                    Question {currentIdx + 1} / {questions.length}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-white text-xs font-semibold">
                    {activeQ.difficulty}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-xs font-semibold tabular-nums">
                    <span className="material-symbols-outlined text-[16px]">timer</span>
                    <span>{formatTimer(elapsedSecs)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setBookmarked((prev) => ({ ...prev, [activeQ.id]: !prev[activeQ.id] }))
                    }
                    aria-label="Bookmark question"
                    className={`w-9 h-9 rounded-lg inline-flex items-center justify-center ${
                      bookmarked[activeQ.id]
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[18px] ${bookmarked[activeQ.id] ? 'filled' : ''}`}>
                      bookmark
                    </span>
                  </button>
                </div>
              </div>

              <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-royal-blue to-purple-violet rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <p className="text-base font-semibold leading-relaxed">{activeQ.prompt}</p>

              <div className="flex flex-col gap-2.5">
                {activeQ.options.map((opt, idx) => {
                  const chosen = selectedAnswers[activeQ.id] === idx;
                  const isCorrect = idx === activeQ.correctIndex;
                  const letter = String.fromCharCode(65 + idx);
                  let style =
                    'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container/60 hover:border-light-primary';
                  if (showExplanation) {
                    if (isCorrect) {
                      style = 'border-success bg-success-container/70 text-on-success-container';
                    } else if (chosen) {
                      style = 'border-error bg-error-container/70 text-on-error-container';
                    }
                  } else if (chosen) {
                    style = 'border-light-primary bg-light-primary-container/50 dark:bg-dark-primary-container/50';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      className={`text-left p-4 rounded-xl border text-sm font-medium transition-colors ${style}`}
                    >
                      {letter}. {opt}
                    </button>
                  );
                })}
              </div>

              {showHint && (
                <div className="p-4 rounded-xl bg-light-secondary-container/50 dark:bg-dark-secondary-container/40 text-xs sm:text-sm">
                  <strong>AI Hint:</strong> {activeQ.hint}
                </div>
              )}

              {showExplanation && (
                <div className="p-4 rounded-xl bg-success-container/70 text-on-success-container text-xs sm:text-sm">
                  <strong>Explanation:</strong> {activeQ.explanation}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => handleGoQuestion(currentIdx - 1)}
                    className="px-4 min-h-10 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGoQuestion((currentIdx + 1) % questions.length)}
                    className="px-4 min-h-10 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold"
                  >
                    {currentIdx + 1 < questions.length ? 'Next / Skip' : 'First'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHint((p) => !p)}
                    className="px-4 min-h-10 rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-white text-xs font-semibold"
                  >
                    AI Hint
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCheckAndExplain}
                    className="px-4 min-h-10 rounded-xl bg-light-primary dark:bg-dark-primary text-white text-xs font-semibold"
                  >
                    Check &amp; Explain
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitSet}
                    className="px-4 min-h-10 rounded-xl bg-success-container text-on-success-container text-xs font-semibold inline-flex items-center"
                  >
                    Submit Set
                  </button>
                </div>
              </div>
            </div>

            <aside className="lg:col-span-4 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <h2 className="text-lg font-bold">Adaptive Difficulty Engine</h2>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Answer 3 consecutive questions accurately to step up to Hard, or get instant revision tips if you miss two.
              </p>
              <div className="p-3.5 rounded-xl bg-light-primary-container/60 dark:bg-dark-primary-container/50 text-xs font-medium">
                Current Streak: <strong className="tabular-nums">{streak} / 3</strong>{' '}
                {streak >= 3 ? '— Hard Level Unlocked!' : 'toward Hard level.'}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                {questions.map((q, i) => {
                  const answered = selectedAnswers[q.id] !== undefined;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => handleGoQuestion(i)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold tabular-nums ${
                        i === currentIdx
                          ? 'bg-light-primary dark:bg-dark-primary text-white'
                          : answered
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container'
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </aside>
          </section>
        )}
      </div>
    </AppShell>
  );
};
