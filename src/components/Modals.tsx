import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AssignmentPriority, AssignmentStatus } from '../types';

export const LogAttendanceModal: React.FC = () => {
  const { attendanceModalOpen, setAttendanceModalOpen, state, logAttendance } = useApp();
  if (!attendanceModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
              Log Today&apos;s Attendance
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Mark Present or Absent to recalculate 75% threshold safety in real time.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAttendanceModalOpen(false)}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {state.attendance.map((sub) => {
            const pct = (sub.attended / sub.total) * 100;
            const low = pct < 75;
            const needed = low ? Math.max(1, Math.ceil(3 * sub.total - 4 * sub.attended)) : 0;
            return (
              <div
                key={sub.code}
                className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  low
                    ? 'bg-error-container/40 border-error/40'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container border-transparent'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {sub.code} · {sub.name}
                  </p>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {pct.toFixed(1)}% ({sub.attended}/{sub.total})
                    {low && (
                      <span className="ml-2 text-error font-semibold">
                        · Attend next {needed} class{needed > 1 ? 'es' : ''}
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => logAttendance(sub.code, 1, 1)}
                    className="px-3 py-1.5 rounded-lg bg-success-container text-on-success-container text-xs font-semibold hover:opacity-90"
                  >
                    + Present
                  </button>
                  <button
                    type="button"
                    onClick={() => logAttendance(sub.code, 0, 1)}
                    className="px-3 py-1.5 rounded-lg bg-error-container text-on-error-container text-xs font-semibold hover:opacity-90"
                  >
                    + Absent
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => setAttendanceModalOpen(false)}
            className="px-5 py-2.5 rounded-lg bg-light-primary dark:bg-dark-primary text-white text-sm font-semibold"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export const AddAssignmentModal: React.FC = () => {
  const { assignmentModalOpen, setAssignmentModalOpen, addAssignment } = useApp();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectCode, setSubjectCode] = useState('CS-301 DSA');
  const [priority, setPriority] = useState<AssignmentPriority>('High Priority');
  const [dueLabel, setDueLabel] = useState('Dec 18');
  const [status, setStatus] = useState<AssignmentStatus>('pending');

  if (!assignmentModalOpen) return null;

  const subjectMap: Record<string, string> = {
    'CS-301 DSA': 'CS-301 · Data Structures',
    'CS-302 OS': 'CS-302 · Operating Systems',
    'CS-303 DBMS': 'CS-303 · DBMS',
    'CS-304 Networks': 'CS-304 · Computer Networks',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addAssignment({
      title: title.trim(),
      description: description.trim() || 'Complete coursework deliverable and submit on portal.',
      subjectCode,
      subjectLabel: subjectMap[subjectCode] || subjectCode,
      priority,
      dueLabel: dueLabel.trim() || 'Dec 20',
      status,
    });
    setTitle('');
    setDescription('');
    setAssignmentModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
            New Assignment Task
          </h2>
          <button
            type="button"
            onClick={() => setAssignmentModalOpen(false)}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold">Assignment Title</span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Memory Paging Simulator"
            className="min-h-10 px-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold">Description</span>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Requirements, test cases, or deliverables..."
            className="p-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Subject</span>
            <select
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value)}
              className="min-h-10 px-2.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
            >
              <option>CS-301 DSA</option>
              <option>CS-302 OS</option>
              <option>CS-303 DBMS</option>
              <option>CS-304 Networks</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Priority</span>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as AssignmentPriority)}
              className="min-h-10 px-2.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
            >
              <option value="High Priority">High Priority</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Due Date</span>
            <input
              type="text"
              value={dueLabel}
              onChange={(e) => setDueLabel(e.target.value)}
              className="min-h-10 px-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Column</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as AssignmentStatus)}
              className="min-h-10 px-2.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setAssignmentModalOpen(false)}
            className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-white text-sm font-semibold"
          >
            Add Assignment
          </button>
        </div>
      </form>
    </div>
  );
};

export const ToastBanner: React.FC = () => {
  const { toastMessage, dismissToast } = useApp();
  if (!toastMessage) return null;

  const toneStyle =
    toastMessage.tone === 'error'
      ? 'bg-error-container text-on-error-container border-error/40'
      : toastMessage.tone === 'success'
      ? 'bg-success-container text-on-success-container border-success/40'
      : 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant';

  return (
    <div
      role="status"
      className={`fixed top-20 right-5 z-50 max-w-sm px-4 py-3 rounded-xl border shadow-lg flex items-center gap-3 text-sm font-medium ${toneStyle}`}
    >
      <span>{toastMessage.text}</span>
      <button type="button" onClick={dismissToast} aria-label="Dismiss notification" className="opacity-70 hover:opacity-100">
        <span className="material-symbols-outlined text-[18px]">close</span>
      </button>
    </div>
  );
};
