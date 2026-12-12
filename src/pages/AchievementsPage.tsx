import React from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const AchievementsPage: React.FC = () => {
  const { state, navigate, firebaseUser, leaderboardEntries } = useApp();

  const hasCompletedMock = state.mockTests.some((m) => m.difficulty === 'Completed' || m.score !== undefined);
  const badges = [
    {
      id: 'b-1',
      title: 'First Test Completed',
      subtitle: 'Finish your first full mock exam',
      icon: 'emoji_events',
      unlocked: hasCompletedMock,
      iconBg: 'bg-success-container text-[#006E2F]',
    },
    {
      id: 'b-2',
      title: '100 Questions Solved',
      subtitle: `Completed ${state.questionsSolved.toLocaleString()} / 100 questions`,
      icon: 'bolt',
      unlocked: state.questionsSolved >= 100,
      iconBg: 'bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary',
    },
    {
      id: 'b-3',
      title: '90% Accuracy',
      subtitle: 'Score 90%+ in any timed mock test',
      icon: 'verified',
      unlocked: state.overallAccuracy >= 90 || state.latestResult.score >= 90,
      iconBg: 'bg-warning-container text-[#855300]',
    },
    {
      id: 'b-4',
      title: '7-Day Study Streak',
      subtitle: `Active streak: ${state.streakDays} days`,
      icon: 'local_fire_department',
      unlocked: state.streakDays >= 7,
      iconBg: 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-secondary dark:text-dark-secondary',
    },
    {
      id: 'b-5',
      title: 'Top Performer',
      subtitle: `Reach 5,000 XP (${state.xp.toLocaleString()} / 5,000 XP)`,
      icon: 'military_tech',
      unlocked: state.xp >= 5000,
      iconBg: 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant',
    },
    {
      id: 'b-6',
      title: 'Consistent Learner',
      subtitle: `Reach a 30-day streak (${state.streakDays} / 30 days)`,
      icon: 'workspace_premium',
      unlocked: state.streakDays >= 30,
      iconBg: 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant',
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const basePeers = [
    { name: 'Ananya Roy', subtitle: 'CSE · Semester 5', xp: 5120, isUser: false },
    { name: 'Rohan Verma', subtitle: 'CSE · Semester 5', xp: 4890, isUser: false },
    { name: 'Meera Nair', subtitle: 'IT · Semester 5', xp: 4510, isUser: false },
    { name: 'Kabir Sen', subtitle: 'ECE · Semester 5', xp: 3940, isUser: false },
  ];

  const cloudRows = leaderboardEntries.map((entry) => ({
    name: entry.id === firebaseUser?.uid ? `${entry.displayName} (You)` : entry.displayName,
    subtitle: entry.academicTag,
    xp: entry.id === firebaseUser?.uid ? state.xp : entry.xp,
    isUser: entry.id === firebaseUser?.uid,
  }));

  const hasUserInCloud = cloudRows.some((r) => r.isUser);
  const combinedLeaderboard = [
    ...cloudRows,
    ...basePeers,
    ...(hasUserInCloud
      ? []
      : [
          {
            name: `${state.profile.name} (You)`,
            subtitle: `${state.profile.branch.split('&')[0].trim()} · ${state.profile.semester}`,
            xp: state.xp,
            isUser: true,
          },
        ]),
  ].sort((a, b) => b.xp - a.xp);

  const userRank = combinedLeaderboard.findIndex((entry) => entry.isUser) + 1;

  return (
    <AppShell
      breadcrumbGroup="Account"
      breadcrumbCurrent="Achievements"
      searchPlaceholder="Search milestones..."
    >
      <div className="flex flex-col gap-6">
        {/* Practice Module Sub-Nav */}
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
            onClick={() => navigate('results')}
            className="px-3.5 py-2 rounded-full text-xs font-semibold bg-light-surface/80 dark:bg-dark-surface/80 border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/50"
          >
            Analytics
          </button>
          <button
            type="button"
            className="px-3.5 py-2 rounded-full text-xs font-semibold bg-light-primary dark:bg-dark-primary text-white shadow-sm"
          >
            Achievements
          </button>
        </nav>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Achievements &amp; Gamification</h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Earn XP from mock tests, flashcards, and adaptive practice sets to unlock milestones.
            </p>
          </div>
          <span className="self-start sm:self-auto px-4 py-1.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-white text-xs font-bold">
            {unlockedCount} of {badges.length} milestones unlocked
          </span>
        </div>

        {/* Milestone Badges Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {badges.map((badge) => (
            <article
              key={badge.id}
              className={`bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-5 shadow-sm flex items-center gap-4 ${
                badge.unlocked ? '' : 'opacity-70'
              }`}
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                  badge.unlocked
                    ? badge.iconBg
                    : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined filled text-[28px]">{badge.icon}</span>
              </div>
              <div className="min-w-0">
                <span
                  className={`text-[11px] font-bold uppercase ${
                    badge.unlocked
                      ? 'text-[#006E2F] dark:text-[#4AE176]'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {badge.unlocked ? 'Unlocked' : 'Locked'}
                </span>
                <h2 className="font-bold text-base truncate">{badge.title}</h2>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {badge.subtitle}
                </p>
              </div>
            </article>
          ))}
        </section>

        {/* Leaderboard Preview */}
        <section className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold">Campus &amp; Global Leaderboard</h2>
            <span className="text-xs font-bold text-light-primary dark:text-dark-primary">
              Your Rank: #{userRank} · {state.xp.toLocaleString()} XP
            </span>
          </div>
          <div className="space-y-2.5">
            {combinedLeaderboard.map((row, idx) => {
              const rank = idx + 1;
              return (
                <div
                  key={`${row.name}-${idx}`}
                  className={`flex items-center justify-between p-3.5 rounded-xl ${
                    row.isUser
                      ? 'bg-light-primary-container/50 dark:bg-dark-primary-container/40 border border-light-primary/30'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                        rank === 1
                          ? 'bg-warning text-white'
                          : row.isUser
                          ? 'bg-light-primary dark:bg-dark-primary text-white'
                          : 'bg-light-surface-container dark:bg-dark-surface-container-high font-semibold'
                      }`}
                    >
                      {rank}
                    </span>
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          row.isUser
                            ? 'font-bold text-light-primary dark:text-dark-primary'
                            : ''
                        }`}
                      >
                        {row.name}
                      </p>
                      <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {row.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-bold tabular-nums ${
                      row.isUser ? 'text-light-primary dark:text-dark-primary' : ''
                    }`}
                  >
                    {row.xp.toLocaleString()} XP
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
};
