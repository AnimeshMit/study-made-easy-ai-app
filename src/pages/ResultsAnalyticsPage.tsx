import React from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const ResultsAnalyticsPage: React.FC = () => {
  const { state, navigate, showToast } = useApp();
  const res = state.latestResult;

  const handleDownloadReport = () => {
    const md = [
      `# ${res.testTitle} — Performance Report`,
      `Completed: ${res.completedDate}`,
      `Student: ${state.profile.name} (${state.profile.rollNumber})`,
      '',
      '## Summary Metrics',
      `- Final Score: ${res.score} / ${res.maxScore}`,
      `- Percentage: ${res.score.toFixed(1)}%`,
      `- Correct Answers: ${res.correct}`,
      `- Wrong Answers: ${res.wrong}`,
      `- Time Taken: ${res.timeTaken}`,
      '',
      '## Difficulty Accuracy',
      `- Easy: ${res.difficultyAccuracy.easy}%`,
      `- Medium: ${res.difficultyAccuracy.medium}%`,
      `- Hard: ${res.difficultyAccuracy.hard}%`,
      '',
      '## Subject-wise Performance',
      ...res.subjectScores.map((s) => `- ${s.label}: ${s.percentage}%`),
      '',
      '## AI-Generated Performance Report',
      res.aiReport,
      '',
      '## Suggested Revision Plan',
      res.revisionPlan,
      '',
      `Strong Topics: ${res.strongTopics.join(', ')}`,
      `Weak Topics: ${res.weakTopics.join(', ')}`,
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${res.testTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-report.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded performance report (.md)', 'success');
  };

  // Scale SVG bar heights nicely (max bar height 110px inside 180px SVG)
  const easyH = Math.round((res.difficultyAccuracy.easy / 100) * 112);
  const medH = Math.round((res.difficultyAccuracy.medium / 100) * 112);
  const hardH = Math.round((res.difficultyAccuracy.hard / 100) * 112);

  return (
    <AppShell
      breadcrumbGroup="AI & Study"
      breadcrumbCurrent="Results & Analytics"
      searchPlaceholder="Search results or topics..."
    >
      <div className="flex flex-col gap-6">
        {/* Practice Module Top Sub-Navigation */}
        <nav
          aria-label="Practice Module Sections"
          className="flex flex-wrap items-center gap-2 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant"
        >
          <button
            type="button"
            onClick={() => navigate('practice')}
            className="px-3.5 py-2 rounded-full text-xs font-semibold bg-light-surface/80 dark:bg-dark-surface/80 border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/50"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => navigate('practice', { practiceTab: 'generator' })}
            className="px-3.5 py-2 rounded-full text-xs font-semibold bg-light-surface/80 dark:bg-dark-surface/80 border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/50"
          >
            AI Generator
          </button>
          <button
            type="button"
            onClick={() => navigate('mock-tests', { mockTab: 'catalog' })}
            className="px-3.5 py-2 rounded-full text-xs font-semibold bg-light-surface/80 dark:bg-dark-surface/80 border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/50"
          >
            Mock Tests
          </button>
          <button
            type="button"
            className="px-3.5 py-2 rounded-full text-xs font-semibold bg-light-primary dark:bg-dark-primary text-white shadow-sm"
          >
            Analytics
          </button>
          <button
            type="button"
            onClick={() => navigate('achievements')}
            className="px-3.5 py-2 rounded-full text-xs font-semibold bg-light-surface/80 dark:bg-dark-surface/80 border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/50"
          >
            Leaderboard
          </button>
          <button
            type="button"
            onClick={() => navigate('achievements')}
            className="px-3.5 py-2 rounded-full text-xs font-semibold bg-light-surface/80 dark:bg-dark-surface/80 border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/50"
          >
            Achievements
          </button>
          <button
            type="button"
            onClick={() => navigate('ai-assistant', { aiTab: 'insights' })}
            className="px-3.5 py-2 rounded-full text-xs font-semibold bg-light-surface/80 dark:bg-dark-surface/80 border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/50"
          >
            AI Plan
          </button>
        </nav>

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Results &amp; Analytics</h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              {res.testTitle} · Completed {res.completedDate}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('mock-tests', { mockTab: 'catalog' })}
              className="px-4 min-h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-xs font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              Retake Mock
            </button>
            <button
              type="button"
              onClick={handleDownloadReport}
              className="inline-flex items-center gap-2 px-5 min-h-10 rounded-full bg-light-primary dark:bg-dark-primary text-white text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              Download Report
            </button>
          </div>
        </div>

        {/* Summary Metrics Row */}
        <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-4 shadow-sm">
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Final Score</p>
            <p className="text-2xl font-bold mt-1 text-light-primary dark:text-dark-primary tabular-nums">
              {res.score} / {res.maxScore}
            </p>
          </div>
          <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-4 shadow-sm">
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Percentage</p>
            <p className="text-2xl font-bold mt-1 text-[#006E2F] dark:text-[#4AE176] tabular-nums">
              {res.score.toFixed(1)}%
            </p>
          </div>
          <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-4 shadow-sm">
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Correct Answers</p>
            <p className="text-2xl font-bold mt-1 tabular-nums">{res.correct}</p>
          </div>
          <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-4 shadow-sm">
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Wrong Answers</p>
            <p className="text-2xl font-bold mt-1 text-error tabular-nums">{res.wrong}</p>
          </div>
          <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-4 shadow-sm col-span-2 lg:col-span-1">
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Time Taken</p>
            <p className="text-2xl font-bold mt-1 tabular-nums">{res.timeTaken}</p>
          </div>
        </section>

        {/* Charts Row */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Accuracy Graph & Difficulty Analysis */}
          <div className="lg:col-span-6 bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold mb-4">Accuracy Graph &amp; Difficulty Analysis</h2>
            <div className="w-full h-44">
              <svg viewBox="0 0 360 160" className="w-full h-full">
                {/* Horizontal guide lines */}
                <line x1="20" y1="30" x2="340" y2="30" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="4 4" />
                <line x1="20" y1="80" x2="340" y2="80" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="4 4" />
                <line x1="20" y1="130" x2="340" y2="130" stroke="currentColor" strokeOpacity="0.15" />

                <rect x="44" y={130 - easyH} width="54" height={easyH} rx="8" fill="#22C55E" />
                <text x="71" y={122 - easyH} textAnchor="middle" fontSize="11" fontWeight="700" fill="#22C55E">
                  {res.difficultyAccuracy.easy}%
                </text>
                <text x="71" y="148" textAnchor="middle" fontSize="11" fill="#64748B">
                  Easy
                </text>

                <rect x="153" y={130 - medH} width="54" height={medH} rx="8" fill="#2563EB" />
                <text x="180" y={122 - medH} textAnchor="middle" fontSize="11" fontWeight="700" fill="#2563EB">
                  {res.difficultyAccuracy.medium}%
                </text>
                <text x="180" y="148" textAnchor="middle" fontSize="11" fill="#64748B">
                  Medium
                </text>

                <rect x="262" y={130 - hardH} width="54" height={hardH} rx="8" fill="#7C3AED" />
                <text x="289" y={122 - hardH} textAnchor="middle" fontSize="11" fontWeight="700" fill="#7C3AED">
                  {res.difficultyAccuracy.hard}%
                </text>
                <text x="289" y="148" textAnchor="middle" fontSize="11" fill="#64748B">
                  Hard
                </text>
              </svg>
            </div>
          </div>

          {/* Subject-wise & Chapter Performance */}
          <div className="lg:col-span-6 bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <h2 className="text-lg font-bold">Subject-wise &amp; Chapter Performance</h2>
            <div className="space-y-3.5">
              {res.subjectScores.map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span>{s.label}</span>
                    <span className="tabular-nums">{s.percentage}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                    <div
                      className={`h-full rounded-full ${s.barColor}`}
                      style={{ width: `${s.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* AI Report & Strong/Weak Topics */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2 text-light-secondary dark:text-dark-secondary font-bold text-sm">
              <span className="material-symbols-outlined">auto_awesome</span>
              AI-Generated Performance Report
            </div>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
              {res.aiReport}
            </p>
            <div className="p-4 rounded-xl bg-light-primary-container/50 dark:bg-dark-primary-container/30 border border-light-primary/20">
              <p className="text-xs font-bold text-light-primary dark:text-dark-primary uppercase tracking-wider mb-1">
                Suggested Revision Plan
              </p>
              <p className="text-sm font-medium">{res.revisionPlan}</p>
            </div>
          </div>

          <div className="lg:col-span-5 bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <h2 className="text-lg font-bold">Strong &amp; Weak Topics</h2>
            <div>
              <p className="text-xs font-semibold text-[#006E2F] dark:text-[#4AE176] mb-2">
                Strong Topics
              </p>
              <div className="flex flex-wrap gap-2">
                {res.strongTopics.map((topic) => (
                  <span
                    key={topic}
                    className="px-3 py-1.5 rounded-full bg-success-container text-on-success-container text-xs font-semibold"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-error mb-2">
                Weak Topics · Click to practice with AI
              </p>
              <div className="flex flex-wrap gap-2">
                {res.weakTopics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() =>
                      navigate('ai-assistant', {
                        aiTab: 'chat',
                        aiPrefill: `Explain ${topic} clearly with solved examples and a quick revision checklist.`,
                      })
                    }
                    className="px-3 py-1.5 rounded-full bg-error-container text-on-error-container text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
};
