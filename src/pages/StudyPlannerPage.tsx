import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { PlannerEvent } from '../types';

const CALENDAR_CELLS: Array<{ day: number; outside?: boolean }> = [
  { day: 30, outside: true },
  ...Array.from({ length: 31 }, (_, i) => ({ day: i + 1 })),
  { day: 1, outside: true },
  { day: 2, outside: true },
  { day: 3, outside: true },
];

export const StudyPlannerPage: React.FC = () => {
  const { state, addPlannerEvent, toggleGoal, addGoal, navigate } = useApp();

  const [selectedDay, setSelectedDay] = useState<number>(12);
  const [eventTitle, setEventTitle] = useState('');
  const [eventType, setEventType] = useState<PlannerEvent['type']>('study');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalCadence, setGoalCadence] = useState<'Daily' | 'Weekly'>('Daily');

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;
    const clean = eventTitle.trim();
    addPlannerEvent({
      day: selectedDay,
      title: clean,
      shortLabel: clean.length > 14 ? `${clean.slice(0, 12)}..` : clean,
      type: eventType,
    });
    setEventTitle('');
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    addGoal(goalTitle, goalCadence);
    setGoalTitle('');
  };

  const selectedDayEvents = state.plannerEvents.filter((ev) => ev.day === selectedDay);

  const eventChipColor = (type: PlannerEvent['type']) => {
    switch (type) {
      case 'exam':
        return 'bg-error text-white';
      case 'deadline':
        return 'bg-warning text-white';
      case 'holiday':
        return 'bg-success text-white';
      default:
        return 'bg-light-primary dark:bg-dark-primary text-white';
    }
  };

  return (
    <AppShell
      breadcrumbGroup="Schedule"
      breadcrumbCurrent="Study Planner"
      searchPlaceholder="Search schedule or goals..."
    >
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Study Planner &amp; Exam Schedule</h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Click any date in December 2026 to add study blocks, deadlines, or exam reminders.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              navigate('ai-assistant', {
                aiTab: 'chat',
                aiPrefill: 'Generate a 4-day hour-by-hour revision timetable for my CS-301 Mid-Term on Dec 16.',
              })
            }
            className="inline-flex items-center gap-2 px-5 min-h-10 rounded-full bg-gradient-to-r from-royal-blue to-purple-violet text-white text-sm font-semibold shadow-sm hover:opacity-95"
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            AI Optimize Timetable
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Monthly Calendar View (8 cols) */}
          <div className="lg:col-span-8 bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold">December 2026</h2>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="px-2.5 py-1 rounded-full bg-error-container text-on-error-container">
                  Exams
                </span>
                <span className="px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container">
                  Deadlines
                </span>
                <span className="px-2.5 py-1 rounded-full bg-success-container text-on-success-container">
                  Holidays
                </span>
                <span className="px-2.5 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white">
                  Study Block
                </span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {CALENDAR_CELLS.map((cell, idx) => {
                if (cell.outside) {
                  return (
                    <div
                      key={`out-${idx}`}
                      className="min-h-16 sm:min-h-20 p-2 rounded-xl bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60 text-xs text-light-on-surface-variant/40"
                    >
                      {cell.day}
                    </div>
                  );
                }

                const dayEvents = state.plannerEvents.filter((ev) => ev.day === cell.day);
                const isToday = cell.day === 12;
                const isSelected = cell.day === selectedDay;

                return (
                  <button
                    key={`dec-${cell.day}`}
                    type="button"
                    onClick={() => setSelectedDay(cell.day)}
                    className={`min-h-16 sm:min-h-20 p-2 rounded-xl text-left flex flex-col justify-between transition-all ${
                      isToday
                        ? 'bg-light-primary-container/40 dark:bg-dark-primary-container/40 border-2 border-light-primary dark:border-dark-primary'
                        : isSelected
                        ? 'bg-light-surface-container dark:bg-dark-surface-container border-2 border-light-secondary dark:border-dark-secondary'
                        : 'bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60 border border-transparent hover:border-light-outline-variant dark:hover:border-dark-outline-variant'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`text-xs font-semibold tabular-nums ${
                          isToday ? 'font-bold text-light-primary dark:text-dark-primary' : ''
                        }`}
                      >
                        {cell.day}
                      </span>
                      {isToday && (
                        <span className="text-[10px] font-bold text-light-primary dark:text-dark-primary hidden sm:inline">
                          Today
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 mt-1 w-full">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <span
                          key={ev.id}
                          title={ev.title}
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded truncate ${eventChipColor(
                            ev.type
                          )}`}
                        >
                          {ev.shortLabel}
                        </span>
                      ))}
                      {dayEvents.length > 2 && (
                        <span className="text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium">
                          +{dayEvents.length - 2} more
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Day Details & Quick Schedule Form */}
            <div className="mt-2 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold">
                  Schedule for Dec {selectedDay}, 2026
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDayEvents.length === 0 ? (
                    <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      No events scheduled yet.
                    </span>
                  ) : (
                    selectedDayEvents.map((ev) => (
                      <span
                        key={ev.id}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${eventChipColor(
                          ev.type
                        )}`}
                      >
                        {ev.title}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <form onSubmit={handleAddEvent} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  placeholder={`Add study block or reminder for Dec ${selectedDay}...`}
                  className="sm:col-span-6 px-3.5 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-light-primary"
                />
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as PlannerEvent['type'])}
                  aria-label="Event Type"
                  className="sm:col-span-3 px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold"
                >
                  <option value="study">Study Block</option>
                  <option value="deadline">Deadline</option>
                  <option value="exam">Exam</option>
                  <option value="holiday">Holiday</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-3 min-h-9 rounded-xl bg-light-primary dark:bg-dark-primary text-white text-xs font-semibold hover:opacity-95"
                >
                  + Add to Dec {selectedDay}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Exam Countdown, AI Timetable, Goals, Reminders */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            {/* Exam Countdown */}
            <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold">Exam Countdown</h2>
                <span className="text-xs font-bold text-error">4 Days Left</span>
              </div>
              <div className="space-y-2.5 text-sm">
                <div className="p-3 rounded-xl bg-error-container/50 flex justify-between items-center">
                  <div>
                    <p className="font-semibold">CS-301 Mid-Term</p>
                    <p className="text-xs text-light-on-surface-variant">Graphs &amp; DP</p>
                  </div>
                  <span className="font-bold text-error tabular-nums">Dec 16 · 4d</span>
                </div>
                <div className="p-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container flex justify-between items-center">
                  <div>
                    <p className="font-semibold">CS-302 OS Viva</p>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Deadlocks &amp; Memory
                    </p>
                  </div>
                  <span className="font-bold tabular-nums">Dec 18 · 6d</span>
                </div>
              </div>
            </div>

            {/* AI Timetable */}
            <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold">AI Timetable · Dec 12</h2>
                <span className="text-xs font-semibold text-light-secondary dark:text-dark-secondary">
                  Auto-Scheduled
                </span>
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container">
                  <span className="font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                    09:00 AM
                  </span>
                  <span>Data Structures &amp; Algo</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container">
                  <span className="font-semibold text-light-secondary dark:text-dark-secondary tabular-nums">
                    02:00 PM
                  </span>
                  <span>Operating Systems</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container">
                  <span className="font-semibold text-cyan-accent tabular-nums">07:30 PM</span>
                  <span>AI Mock Review</span>
                </div>
              </div>
            </div>

            {/* Daily & Weekly Goals */}
            <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-5 shadow-sm">
              <h2 className="text-base font-bold mb-3">Daily &amp; Weekly Goals</h2>
              <div className="space-y-2.5 text-sm">
                {state.goals.map((g) => (
                  <label
                    key={g.id}
                    className="flex items-center gap-2.5 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={g.completed}
                      onChange={() => toggleGoal(g.id)}
                      className="rounded border-light-outline w-4 h-4 accent-light-primary"
                    />
                    <span
                      className={`flex-1 ${
                        g.completed
                          ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          : ''
                      }`}
                    >
                      {g.title}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container">
                      {g.cadence}
                    </span>
                  </label>
                ))}
              </div>

              <form onSubmit={handleAddGoal} className="mt-4 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex gap-2">
                <input
                  type="text"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="New study goal..."
                  className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs focus:outline-none focus:border-light-primary"
                />
                <select
                  value={goalCadence}
                  onChange={(e) => setGoalCadence(e.target.value as 'Daily' | 'Weekly')}
                  aria-label="Goal Cadence"
                  className="px-2 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs"
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                </select>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-light-primary dark:bg-dark-primary text-white text-xs font-semibold"
                >
                  Add
                </button>
              </form>
            </div>

            {/* Reminders & Holidays */}
            <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-5 shadow-sm">
              <h2 className="text-base font-bold mb-2">Reminders &amp; Holidays</h2>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                • Dec 25: Winter Break Starts (University Holiday)
              </p>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                • Dec 15: Lab Record Submission Due
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
