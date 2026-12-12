import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { AssignmentPriority, AssignmentStatus } from '../types';

export const AssignmentsPage: React.FC = () => {
  const {
    state,
    searchQuery,
    setAssignmentModalOpen,
    moveAssignment,
    deleteAssignment,
  } = useApp();

  const [priorityFilter, setPriorityFilter] = useState<'all' | AssignmentPriority>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    return state.assignments.filter((item) => {
      if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false;
      if (subjectFilter !== 'all' && item.subjectCode !== subjectFilter) return false;
      if (
        searchQuery.trim() &&
        !`${item.title} ${item.description} ${item.subjectLabel}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [state.assignments, priorityFilter, subjectFilter, searchQuery]);

  const totalCount = state.assignments.length || 1;
  const completedCount = state.assignments.filter((a) => a.status === 'completed').length;
  const inProgressCount = state.assignments.filter((a) => a.status === 'in_progress').length;
  const pendingCount = state.assignments.filter((a) => a.status === 'pending').length;

  const completedPct = Math.round((completedCount / totalCount) * 100);
  const inProgressPct = Math.round((inProgressCount / totalCount) * 100);
  const pendingPct = Math.max(0, 100 - completedPct - inProgressPct);

  const columns: Array<{
    status: AssignmentStatus;
    title: string;
    dotClass: string;
    items: typeof filtered;
  }> = [
    {
      status: 'pending',
      title: 'Pending',
      dotClass: 'bg-warning',
      items: filtered.filter((a) => a.status === 'pending'),
    },
    {
      status: 'in_progress',
      title: 'In Progress',
      dotClass: 'bg-light-primary',
      items: filtered.filter((a) => a.status === 'in_progress'),
    },
    {
      status: 'completed',
      title: 'Completed',
      dotClass: 'bg-success',
      items: filtered.filter((a) => a.status === 'completed'),
    },
  ];

  const priorityBadge = (p: AssignmentPriority) => {
    if (p === 'High Priority') return 'bg-error-container text-on-error-container';
    if (p === 'Medium') return 'bg-warning-container text-on-warning-container';
    return 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant';
  };

  return (
    <AppShell
      breadcrumbGroup="Schedule"
      breadcrumbCurrent="Assignments"
      searchPlaceholder="Search assignments..."
    >
      <div className="flex flex-col gap-6">
        {/* Header & Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Assignments &amp; Tasks</h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Track semester coursework across Pending, In Progress, and Completed columns.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'all' | AssignmentPriority)}
              aria-label="Filter by priority"
              className="px-3.5 py-2 rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold"
            >
              <option value="all">All Priorities</option>
              <option value="High Priority">High Priority</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter by subject"
              className="px-3.5 py-2 rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold"
            >
              <option value="all">All Subjects</option>
              <option value="CS-301">CS-301 DSA</option>
              <option value="CS-302">CS-302 OS</option>
              <option value="CS-303">CS-303 DBMS</option>
              <option value="CS-304">CS-304 Networks</option>
            </select>
            <button
              type="button"
              onClick={() => setAssignmentModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 min-h-10 rounded-full bg-light-primary dark:bg-dark-primary text-white text-sm font-semibold shadow-sm hover:opacity-95"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Add Assignment
            </button>
          </div>
        </div>

        {/* Assignment Progress Bar */}
        <section className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold mb-2">
            <span>Semester 5 Coursework Velocity</span>
            <span className="tabular-nums">
              {completedCount} Completed · {inProgressCount} In Progress · {pendingCount} Pending
            </span>
          </div>
          <div className="h-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden flex">
            <div
              className="h-full bg-success transition-all"
              style={{ width: `${completedPct}%` }}
            />
            <div
              className="h-full bg-light-primary transition-all"
              style={{ width: `${inProgressPct}%` }}
            />
            <div
              className="h-full bg-warning transition-all"
              style={{ width: `${pendingPct}%` }}
            />
          </div>
        </section>

        {/* Kanban Board */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {columns.map((col) => (
            <div
              key={col.status}
              className="bg-light-surface-container-low/80 dark:bg-dark-surface-container-low/80 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-sm font-bold flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${col.dotClass}`} />
                  {col.title}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-light-surface dark:bg-dark-surface tabular-nums">
                  {col.items.length}
                </span>
              </div>

              {col.items.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-light-outline-variant dark:border-dark-outline-variant text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No assignments in {col.title}.
                </div>
              ) : (
                col.items.map((item) => (
                  <article
                    key={item.id}
                    className={`bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-4 shadow-sm transition-opacity ${
                      item.status === 'completed' ? 'opacity-85' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${priorityBadge(
                          item.priority
                        )}`}
                      >
                        {item.priority}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-xs font-semibold ${
                            item.status === 'completed'
                              ? 'text-[#006E2F] dark:text-[#4AE176]'
                              : item.priority === 'High Priority'
                              ? 'text-error'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          }`}
                        >
                          {item.dueLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteAssignment(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="w-6 h-6 rounded-md text-light-on-surface-variant hover:text-error flex items-center justify-center"
                        >
                          <span className="material-symbols-outlined text-[15px]">delete</span>
                        </button>
                      </div>
                    </div>

                    <h3
                      className={`font-bold text-sm mt-2 ${
                        item.status === 'completed' ? 'line-through' : ''
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      {item.description}
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                      <span className="text-xs font-semibold text-light-primary dark:text-dark-primary">
                        {item.subjectLabel}
                      </span>
                      <div className="flex items-center gap-1">
                        {item.status !== 'pending' && (
                          <button
                            type="button"
                            onClick={() => moveAssignment(item.id, 'pending')}
                            className="px-2 py-1 rounded-md text-[11px] font-semibold bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-warning/20"
                          >
                            Pending
                          </button>
                        )}
                        {item.status !== 'in_progress' && (
                          <button
                            type="button"
                            onClick={() => moveAssignment(item.id, 'in_progress')}
                            className="px-2 py-1 rounded-md text-[11px] font-semibold bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-light-primary/20"
                          >
                            Working
                          </button>
                        )}
                        {item.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => moveAssignment(item.id, 'completed')}
                            className="px-2 py-1 rounded-md text-[11px] font-semibold bg-success-container text-on-success-container hover:opacity-90"
                          >
                            Done
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          ))}
        </section>
      </div>
    </AppShell>
  );
};
