import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { streamAIChat } from '../lib/aiStream';
import { PageId } from '../types';

interface FloatingMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const PAGE_CONTEXT: Record<
  PageId,
  { label: string; greeting: string; chips: string[]; placeholder: string }
> = {
  landing: {
    label: 'Overview',
    greeting: 'Curious how Study Made Easy AI boosts semester scores and keeps attendance above 75%?',
    chips: ['How does adaptive practice work?', 'Explain 75% attendance alert'],
    placeholder: 'Ask anything about features...',
  },
  auth: {
    label: 'Authentication',
    greeting: 'Need help signing in with your university Google account or resetting your password?',
    chips: ['Campus SSO help', 'Reset password steps'],
    placeholder: 'Ask about signing in...',
  },
  dashboard: {
    label: 'Dashboard',
    greeting: 'Ready to review your CS-301 Mid-Term readiness or plan today’s classes?',
    chips: ['Summarize today’s priorities', 'Fix CS-304 attendance'],
    placeholder: 'Ask about your dashboard...',
  },
  'command-center': {
    label: 'AI Command Center',
    greeting: 'Ready to optimize your exam readiness or generate a custom 4-day revision sprint?',
    chips: ['Build 4-day revision plan', 'Fix weak topics'],
    placeholder: 'Ask AI Mentor...',
  },
  'ai-assistant': {
    label: 'AI Study Assistant',
    greeting: 'Context-aware tips for your current session:',
    chips: ['Summarize my notes', 'Generate 20 MCQs'],
    placeholder: 'Ask AI anything...',
  },
  practice: {
    label: 'Practice Questions',
    greeting: 'Need easier questions, extra MCQs, or a step-by-step explanation?',
    chips: ['Need easier questions?', 'Explain Dijkstra complexity'],
    placeholder: 'Ask about practice questions...',
  },
  'mock-tests': {
    label: 'Mock Tests',
    greeting: 'Want to review your past mock test mistakes or build a timed exam strategy?',
    chips: ['Time management tips', 'Review common GATE traps'],
    placeholder: 'Ask about mock tests...',
  },
  results: {
    label: 'Progress & Results',
    greeting: 'Your accuracy is strong! Want me to analyze weak topics or build a revision plan?',
    chips: ['Analyze weak topics', 'Recommend revision plan'],
    placeholder: 'Ask about your results...',
  },
  notes: {
    label: 'Notes & PDF Studio',
    greeting: 'Ready to turn your lecture PDFs and notes into summaries, flashcards, or formula sheets.',
    chips: ['Explain Strict 2PL simply', 'Key formulas for concurrency'],
    placeholder: 'Ask about your notes...',
  },
  planner: {
    label: 'Study Planner',
    greeting: 'Your CS-301 Mid-Term is in 4 days. Want me to build a 4-day revision sprint?',
    chips: ['Build 4-day revision sprint', 'Balance viva & midterms'],
    placeholder: 'Adjust my study timetable...',
  },
  assignments: {
    label: 'Assignments',
    greeting: 'Need help breaking down your OS Process Scheduling Lab or SQL Normalization Case Study?',
    chips: ['Break down OS Scheduling Lab', 'SQL BCNF checklist'],
    placeholder: 'Ask about an assignment...',
  },
  progress: {
    label: 'Progress Dashboard',
    greeting: 'Your study hours are up 18% this week! Want to optimize focus blocks or fix CS-304 attendance?',
    chips: ['Analyze study peak hours', 'Attendance recovery plan'],
    placeholder: 'Ask about your progress...',
  },
  achievements: {
    label: 'Achievements',
    greeting: 'You need 230 XP to pass #3 on the campus leaderboard. Try a quick practice sprint!',
    chips: ['How to earn XP faster?', 'Fastest badge to unlock'],
    placeholder: 'Ask how to earn XP faster...',
  },
  profile: {
    label: 'Profile',
    greeting: 'Your profile is tailored for Computer Science · Semester 5. Ask me to refine your exam goals!',
    chips: ['Set Semester 5 targets', 'Recommended subjects'],
    placeholder: 'Ask about your profile...',
  },
  settings: {
    label: 'Settings',
    greeting: 'Need help configuring calendar reminders, dark mode, or study alert thresholds?',
    chips: ['Recommended alert settings', 'Privacy overview'],
    placeholder: 'Ask about settings...',
  },
};

export const FloatingAI: React.FC = () => {
  const { page, state, notifications, navigate } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [thread, setThread] = useState<FloatingMessage[]>([]);
  const [streamingText, setStreamingText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const cfg = PAGE_CONTEXT[page];

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [open, thread.length, streamingText, loading]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const askGemini = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const nextThread: FloatingMessage[] = [
      ...thread,
      { id: `f-u-${Date.now()}`, role: 'user', content: trimmed },
    ];
    setThread(nextThread);
    setLoading(true);
    setError(null);
    setStreamingText('');

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const reply = await streamAIChat(
        {
          messages: nextThread.map((m) => ({ role: m.role, content: m.content })),
          context: {
            page: cfg.label,
            studentName: state.profile.name,
            semester: state.profile.semester,
            subjects: state.attendance.map((s) => `${s.code} ${s.name}`),
          },
        },
        (accumulated) => {
          setStreamingText(accumulated);
        },
        controller.signal
      );

      setStreamingText('');
      setThread([
        ...nextThread,
        { id: `f-a-${Date.now()}`, role: 'assistant', content: reply },
      ]);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setStreamingText('');
      setError(err instanceof Error ? err.message : 'Unable to reach AI Tutor.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const q = input;
    setInput('');
    void askGemini(q);
  };

  return (
    <div id="floating-ai-root" className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="w-[calc(100vw-2.5rem)] sm:w-[376px] rounded-xl bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 shadow-2xl overflow-hidden">
          <div className="p-4 bg-gradient-to-r from-royal-blue to-purple-violet text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white text-royal-blue flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  smart_toy
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-[15px] font-semibold leading-tight truncate">AI Study Assistant</p>
                <p className="text-[11px] opacity-90 truncate">Context: {cfg.label}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {thread.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    abortRef.current?.abort();
                    setThread([]);
                    setStreamingText('');
                    setError(null);
                  }}
                  aria-label="Clear quick chat"
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">delete_sweep</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Minimize AI Assistant"
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">remove</span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Assistant"
                className="w-8 h-8 rounded-full bg-white text-royal-blue flex items-center justify-center hover:opacity-90 transition-opacity"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>

          <div className="p-4 space-y-3 max-h-80 overflow-y-auto">
            <div className="p-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container text-[13px] text-light-on-surface dark:text-dark-on-surface">
              {cfg.greeting}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cfg.chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void askGemini(chip)}
                  disabled={loading}
                  className="px-3 py-1.5 rounded-full bg-light-primary-container/80 dark:bg-dark-primary-container/80 text-light-on-primary-container dark:text-dark-primary-container text-[11px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {chip}
                </button>
              ))}
            </div>

            {thread.map((msg) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] px-3 py-2 rounded-lg bg-gradient-to-r from-royal-blue to-purple-violet text-white text-[13px] whitespace-pre-wrap">
                    {msg.content}
                  </div>
                </div>
              ) : (
                <div
                  key={msg.id}
                  className="p-3 rounded-lg bg-light-primary-container/50 dark:bg-dark-primary-container/40 text-[13px] text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap leading-relaxed"
                >
                  {msg.content}
                </div>
              )
            )}

            {streamingText && (
              <div className="p-3 rounded-lg bg-light-primary-container/50 dark:bg-dark-primary-container/40 text-[13px] text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap leading-relaxed">
                {streamingText}
              </div>
            )}

            {loading && !streamingText && (
              <div className="p-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container text-[13px] flex items-center gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="w-2 h-2 rounded-full bg-royal-blue animate-pulse" />
                <span>Thinking with Gemini AI...</span>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-lg bg-error-container text-on-error-container text-[13px]">
                {error}
              </div>
            )}

            {page !== 'ai-assistant' && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('ai-assistant', { aiTab: 'chat' });
                }}
                className="text-[11px] font-semibold text-royal-blue dark:text-dark-primary hover:underline"
              >
                Open Full AI Study Assistant →
              </button>
            )}

            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={cfg.placeholder}
              className="flex-1 min-w-0 min-h-10 px-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container text-[13px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-royal-blue"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="w-10 h-10 rounded-lg bg-gradient-to-r from-royal-blue to-purple-violet text-white flex items-center justify-center shrink-0 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px]">send</span>
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open AI Study Assistant"
        className="relative w-14 h-14 rounded-full bg-gradient-to-br from-royal-blue to-purple-violet text-white shadow-xl flex items-center justify-center hover:scale-105 transition-transform"
      >
        <span className="absolute inset-0 rounded-full bg-royal-blue/35 animate-ping pointer-events-none" />
        <span className="material-symbols-outlined text-[26px] relative" aria-hidden="true">
          smart_toy
        </span>
        <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-error-container text-on-error-container border border-error/40 text-[11px] font-bold flex items-center justify-center tabular-nums">
          {notifications.length}
        </span>
      </button>
    </div>
  );
};
