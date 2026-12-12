import React, { useEffect, useRef, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

interface DoubtSolution {
  title: string;
  summary: string;
  stepByStep: string[];
  keyFormulaOrRule: string;
  codeExample?: string;
  diagramConcept: string;
  relatedTopics: string[];
}

const DEFAULT_DOUBT_RESULT: DoubtSolution = {
  title: 'What is Interference of Light? (BS-PH101)',
  summary:
    'Interference is the redistribution of light intensity caused by the superposition of two coherent wavefronts maintaining a constant phase difference.',
  stepByStep: [
    'Superposition of two coherent light waves of identical frequency and constant phase difference.',
    'Constructive interference occurs when path difference Δx = nλ; destructive when Δx = (2n + 1)λ/2.',
  ],
  keyFormulaOrRule: 'I = I₁ + I₂ + 2√(I₁I₂) cos(φ)  |  Fringe Width β = λD / d',
  codeExample: `// Fringe width calculation in C
double fringeWidth(double lambda, double D, double d) {
  return (lambda * D) / d;
}`,
  diagramConcept: "Diagram: Young's Double Slit Coherent Wavefront Superposition (S₁, S₂ → Screen D)",
  relatedTopics: ['Fraunhofer Diffraction', 'Thin Film Interference'],
};

const QUICK_PROMPTS = [
  'Explain this topic',
  'Summarize my notes',
  'Generate MCQs',
  'Generate Flashcards',
  'Solve this numerical',
  'Help me prepare for exams',
  'Create a study timetable',
  'Explain this code',
  'Show important formulas',
];

const DOUBT_CHIPS = [
  "Explain Newton's Laws",
  'What is Interference?',
  'Explain Binary Search',
  'Solve this C programming error',
  "Explain Kirchhoff's Laws",
];

function renderFormattedContent(text: string) {
  const parts = text.split(/```(\w*)\n?([\s\S]*?)```/g);
  const elements: React.ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    const prose = parts[i];
    const code = parts[i + 2];
    if (prose && prose.trim()) {
      elements.push(
        <div key={`p-${i}`} className="whitespace-pre-wrap text-sm leading-relaxed">
          {prose.trim()}
        </div>
      );
    }
    if (code !== undefined) {
      elements.push(
        <pre
          key={`c-${i}`}
          className="p-3.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container font-mono text-xs text-light-on-surface dark:text-dark-on-surface overflow-x-auto max-w-full"
        >
          <code>{code.trim()}</code>
        </pre>
      );
    }
  }
  return elements;
}

export const AIAssistantPage: React.FC = () => {
  const {
    state,
    navigate,
    navOptions,
    clearNavOptions,
    setChatMessages,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'chat' | 'doubt' | 'insights'>('chat');
  const [chatCleared, setChatCleared] = useState(false);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  // Doubt tab state
  const [subject, setSubject] = useState('Physics BS-PH101');
  const [chapter, setChapter] = useState('Wave Optics');
  const [difficulty, setDifficulty] = useState('Medium');
  const [doubtInput, setDoubtInput] = useState('');
  const [doubtLoading, setDoubtLoading] = useState(false);
  const [doubtError, setDoubtError] = useState<string | null>(null);
  const [doubtSolution, setDoubtSolution] = useState<DoubtSolution>(DEFAULT_DOUBT_RESULT);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (navOptions.aiTab) {
      setTab(navOptions.aiTab);
    }
    if (navOptions.aiPrefill) {
      setTab('chat');
      setChatCleared(false);
      setInput(navOptions.aiPrefill);
      clearNavOptions();
    } else if (navOptions.aiTab) {
      clearNavOptions();
    }
  }, [navOptions, clearNavOptions]);

  const sendChatMessage = async (textOverride?: string, regenerateHistory?: typeof state.chatMessages) => {
    const content = (textOverride ?? input).trim();
    if (!content || chatLoading) return;

    setChatCleared(false);
    setChatError(null);

    const historyToSend = regenerateHistory
      ? regenerateHistory
      : [
          ...state.chatMessages,
          {
            id: `msg-${Date.now()}`,
            role: 'user' as const,
            content,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ];

    if (!regenerateHistory) {
      setChatMessages(historyToSend);
      setInput('');
    }
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyToSend.map((m) => ({ role: m.role, content: m.content })),
          context: {
            page: 'AI Study Assistant',
            studentName: state.profile.name,
            semester: state.profile.semester,
            subjects: state.attendance.map((s) => `${s.code} ${s.name}`),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gemini AI request failed.');

      setChatMessages([
        ...historyToSend,
        {
          id: `msg-ai-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: unknown) {
      setChatError(err instanceof Error ? err.message : 'Could not get response from Gemini AI.');
    } finally {
      setChatLoading(false);
    }
  };

  const handleRegenerate = () => {
    const lastUserIdx = [...state.chatMessages].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIdx === -1) return;
    const actualIdx = state.chatMessages.length - 1 - lastUserIdx;
    const truncated = state.chatMessages.slice(0, actualIdx + 1);
    setChatMessages(truncated);
    sendChatMessage(truncated[actualIdx].content, truncated);
  };

  const handleCopy = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      showToast('Copied AI response to clipboard', 'success');
    } catch {
      showToast('Clipboard permission unavailable', 'error');
    }
  };

  const handleFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const snippet = text.slice(0, 1200);
      setInput((prev) => `${prev ? prev + '\n' : ''}[Attached ${file.name}]: ${snippet}`);
      showToast(`Attached "${file.name}" to prompt`, 'info');
    } catch {
      showToast('Could not read text from attached file', 'error');
    }
    e.target.value = '';
  };

  const handleVoiceInput = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      showToast('Voice dictation is not supported in this browser; please type your question.', 'info');
      return;
    }

    try {
      const recognition = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      setListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognition.start();
    } catch {
      setListening(false);
      showToast('Could not start microphone dictation', 'error');
    }
  };

  const handleAskDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = doubtInput.trim();
    if (!q || doubtLoading) return;
    setDoubtLoading(true);
    setDoubtError(null);
    try {
      const res = await fetch('/api/ai/doubt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          chapter,
          difficulty,
          question: q,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to solve doubt.');
      setDoubtSolution(data);
    } catch (err: unknown) {
      setDoubtError(err instanceof Error ? err.message : 'Unable to solve doubt right now.');
    } finally {
      setDoubtLoading(false);
    }
  };

  return (
    <AppShell breadcrumbGroup="AI & Study" breadcrumbCurrent="AI Study Assistant">
      <div className="flex flex-col gap-6">
        {/* Module Sub-Nav & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="AI Assistant Views">
            {[
              { id: 'chat' as const, label: 'AI Chat' },
              { id: 'doubt' as const, label: 'Ask Your Doubt' },
              { id: 'insights' as const, label: 'Recommendations & Alerts' },
            ].map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={`px-4 min-h-10 rounded-full text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-white shadow-sm'
                      : 'bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {tab === 'chat' && (
            <button
              type="button"
              onClick={() => setChatCleared((p) => !p)}
              className="px-4 min-h-10 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface/85 dark:bg-dark-surface/85 text-xs font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
            >
              {chatCleared ? 'Show Conversation' : 'Clear Chat'}
            </button>
          )}
        </div>

        {/* PANEL 1: AI Chat Window + Smart Navigation Assistant */}
        {tab === 'chat' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 flex flex-col gap-4">
              {/* Quick Prompts */}
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      setInput(`${chip}: `);
                      chatInputRef.current?.focus();
                    }}
                    className="px-3 py-1.5 rounded-full bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium hover:border-light-primary transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Empty State OR Active Conversation Stream */}
              {chatCleared || state.chatMessages.length === 0 ? (
                <div className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-8 shadow-sm flex flex-col items-center text-center gap-6">
                  <span className="w-14 h-14 rounded-full bg-gradient-to-br from-royal-blue to-purple-violet text-white inline-flex items-center justify-center shadow-md">
                    <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                      auto_awesome
                    </span>
                  </span>
                  <div className="max-w-lg flex flex-col gap-1.5">
                    <h2 className="text-xl font-bold">Hi! I&apos;m your AI Study Assistant.</h2>
                    <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Ask me anything about your subjects or let me help you navigate the application.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                    <button
                      type="button"
                      onClick={() => navigate('practice')}
                      className="min-h-12 px-4 rounded-xl bg-light-primary dark:bg-dark-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
                      <span>Start Learning</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('doubt')}
                      className="min-h-12 px-4 rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-[20px]">help</span>
                      <span>Ask a Doubt</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('practice', { practiceTab: 'generator' })}
                      className="min-h-12 px-4 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-[20px]">quiz</span>
                      <span>Practice Questions</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('planner')}
                      className="min-h-12 px-4 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-[20px]">calendar_today</span>
                      <span>Create Study Plan</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-5 min-h-96">
                  {state.chatMessages.map((msg, idx) =>
                    msg.role === 'user' ? (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-xl bg-gradient-to-r from-royal-blue to-purple-violet text-white rounded-2xl px-4 py-3 text-sm shadow-sm whitespace-pre-wrap">
                          {msg.content}
                        </div>
                      </div>
                    ) : (
                      <div key={msg.id} className="flex items-start gap-3">
                        <span className="w-9 h-9 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-white inline-flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                            auto_awesome
                          </span>
                        </span>
                        <div className="flex-1 min-w-0 flex flex-col gap-3 max-w-prose">
                          {renderFormattedContent(msg.content)}
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.content)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface"
                            >
                              <span className="material-symbols-outlined text-[15px]">content_copy</span>
                              <span>Copy</span>
                            </button>
                            {idx === state.chatMessages.length - 1 && (
                              <button
                                type="button"
                                onClick={handleRegenerate}
                                disabled={chatLoading}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface disabled:opacity-50"
                              >
                                <span className="material-symbols-outlined text-[15px]">refresh</span>
                                <span>Regenerate</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => navigate('practice', { practiceTab: 'generator' })}
                              className="px-3 py-1.5 rounded-lg bg-light-primary-container/70 dark:bg-dark-primary-container/60 text-light-on-primary-container dark:text-white text-xs font-semibold"
                            >
                              Create 5 MCQs
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  )}

                  {chatError && (
                    <div className="p-3.5 rounded-xl bg-error-container text-on-error-container text-xs font-medium">
                      {chatError}
                    </div>
                  )}

                  <div className="flex items-center gap-3 pt-1">
                    <span className="w-8 h-8 rounded-full bg-light-secondary-container/70 dark:bg-dark-secondary-container/60 text-light-on-secondary-container dark:text-white inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]">smart_toy</span>
                    </span>
                    <div className="px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container inline-flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full bg-light-primary ${chatLoading ? 'animate-ping' : 'animate-pulse'}`} />
                      <span className="w-2 h-2 rounded-full bg-light-secondary animate-pulse" />
                      <span className="w-2 h-2 rounded-full bg-cyan-accent animate-pulse" />
                      <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant ml-1">
                        {chatLoading ? 'Gemini AI is thinking...' : 'AI Tutor ready for your next prompt'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendChatMessage();
                }}
                className="bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-2 shadow-md flex items-center gap-1.5"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.csv,.json,.cpp,.c,.py,.js,.ts"
                  onChange={handleFileAttach}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Attach text or code file"
                  className="w-10 h-10 rounded-xl text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container inline-flex items-center justify-center shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px]">attach_file</span>
                </button>
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  aria-label="Voice input"
                  className={`w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 ${
                    listening
                      ? 'bg-error-container text-on-error-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">mic</span>
                </button>
                <input
                  ref={chatInputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a question, paste code, or type a topic..."
                  className="flex-1 min-w-0 min-h-11 bg-transparent border-none text-sm focus:ring-0 focus:outline-none px-2"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !input.trim()}
                  className="inline-flex items-center gap-1.5 px-5 min-h-11 rounded-xl bg-gradient-to-r from-royal-blue to-purple-violet text-white text-sm font-semibold hover:opacity-95 shrink-0 disabled:opacity-50"
                >
                  <span>Send</span>
                  <span className="material-symbols-outlined text-[18px]">send</span>
                </button>
              </form>
            </div>

            {/* Right 4 cols */}
            <aside className="lg:col-span-4 flex flex-col gap-6">
              <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary">
                    explore
                  </span>
                  <h2 className="text-base font-bold">Smart Navigation Assistant</h2>
                </div>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Jump directly to any module across Study Made Easy AI:
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Go to Mock Tests', page: 'mock-tests' as const, style: 'bg-light-primary-container/70 dark:bg-dark-primary-container/60 text-light-on-primary-container dark:text-white' },
                    { label: 'Open Practice Questions', page: 'practice' as const, style: 'bg-light-secondary-container/70 dark:bg-dark-secondary-container/60 text-light-on-secondary-container dark:text-white' },
                    { label: 'Show my Assignments', page: 'assignments' as const, style: 'bg-light-surface-container-low dark:bg-dark-surface-container' },
                    { label: 'Take me to Notes', page: 'notes' as const, style: 'bg-light-surface-container-low dark:bg-dark-surface-container' },
                    { label: 'Open Attendance', page: 'progress' as const, style: 'bg-light-surface-container-low dark:bg-dark-surface-container' },
                    { label: 'View my Progress', page: 'results' as const, style: 'bg-light-surface-container-low dark:bg-dark-surface-container' },
                    { label: 'Open Study Planner', page: 'planner' as const, style: 'bg-light-surface-container-low dark:bg-dark-surface-container' },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => navigate(item.page)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold hover:opacity-90 ${item.style}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </article>

              <article className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold truncate">AI Notification Center</h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container text-[11px] font-semibold">
                    5 Alerts
                  </span>
                </div>
                <div className="flex flex-col gap-2 text-xs">
                  <div className="p-3 rounded-xl bg-warning-container/70 text-on-warning-container">
                    You haven&apos;t studied today — 15 mins to keep your streak.
                  </div>
                  <div className="p-3 rounded-xl bg-success-container/70 text-on-success-container">
                    Your mock test accuracy has improved (+4.2%).
                  </div>
                  <div className="p-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container">
                    Time to revise Physics (BS-PH101).
                  </div>
                  <div className="p-3 rounded-xl bg-error-container/70 text-on-error-container">
                    Your exam is in 5 days (CS-301 Mid-Term).
                  </div>
                  <div className="p-3 rounded-xl bg-light-primary-container/60 dark:bg-dark-primary-container/50 text-light-on-primary-container dark:text-white">
                    Practice 20 questions today.
                  </div>
                </div>
              </article>
            </aside>
          </section>
        )}

        {/* PANEL 2: Subject Doubt Solver ("Ask Your Doubt") */}
        {tab === 'doubt' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAskDoubt}
              className="lg:col-span-5 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4"
            >
              <h2 className="text-xl font-bold">Ask Your Doubt</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold">Subject</span>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="min-h-10 px-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs"
                  >
                    <option>Physics BS-PH101</option>
                    <option>Mathematics-I BS-M101</option>
                    <option>Basic Electrical ES-EE101</option>
                    <option>Data Structures CS-301</option>
                    <option>Operating Systems CS-302</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold">Chapter</span>
                  <select
                    value={chapter}
                    onChange={(e) => setChapter(e.target.value)}
                    className="min-h-10 px-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs"
                  >
                    <option>Wave Optics</option>
                    <option>Newton&apos;s Laws</option>
                    <option>Kirchhoff&apos;s Laws</option>
                    <option>Binary Search</option>
                    <option>Deadlocks &amp; Paging</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold">Difficulty</span>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="min-h-10 px-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs"
                  >
                    <option>Medium</option>
                    <option>Easy</option>
                    <option>Hard</option>
                  </select>
                </label>
              </div>

              <textarea
                rows={4}
                required
                value={doubtInput}
                onChange={(e) => setDoubtInput(e.target.value)}
                placeholder="Type your academic doubt, paste an equation, or describe a C programming error..."
                className="w-full p-3.5 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
              />

              <div className="flex flex-wrap gap-1.5">
                {DOUBT_CHIPS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setDoubtInput(c)}
                    className="px-3 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-xs font-medium hover:border-light-primary border border-transparent"
                  >
                    {c}
                  </button>
                ))}
              </div>

              {doubtError && (
                <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-medium">
                  {doubtError}
                </div>
              )}

              <button
                type="submit"
                disabled={doubtLoading || !doubtInput.trim()}
                className="w-full min-h-11 rounded-xl bg-gradient-to-r from-royal-blue to-purple-violet text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                <span>{doubtLoading ? 'Solving with Gemini AI...' : 'Ask Question'}</span>
              </button>
            </form>

            {/* Formatted Doubt Response Card */}
            <article className="lg:col-span-7 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-bold">{doubtSolution.title}</h3>
                <span className="px-3 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white text-xs font-semibold shrink-0">
                  Solved
                </span>
              </div>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                {doubtSolution.summary}
              </p>
              <ul className="list-disc pl-5 flex flex-col gap-1.5 text-sm text-light-on-surface dark:text-dark-on-surface">
                {doubtSolution.stepByStep.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
              <div className="p-4 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container font-mono text-xs sm:text-sm">
                {doubtSolution.keyFormulaOrRule}
              </div>
              {doubtSolution.codeExample && (
                <pre className="p-4 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container font-mono text-xs overflow-x-auto">
                  <code>{doubtSolution.codeExample}</code>
                </pre>
              )}
              <div className="p-4 rounded-xl border border-dashed border-light-outline dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container/50 text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {doubtSolution.diagramConcept}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Related Topics:
                </span>
                {doubtSolution.relatedTopics.map((topic) => (
                  <span
                    key={topic}
                    className="px-3 py-1 rounded-full bg-light-secondary-container/70 dark:bg-dark-secondary-container/60 text-xs font-semibold"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </article>
          </section>
        )}

        {/* PANEL 3: AI Study Recommendations */}
        {tab === 'insights' && (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            <article className="h-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-3">
              <span className="text-xs font-semibold text-light-primary dark:text-dark-primary">
                Continue Studying
              </span>
              <h3 className="text-lg font-bold">Eigenvalues &amp; Cayley-Hamilton</h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Resume BS-M101 Unit 2 from Question 4.
              </p>
              <button
                type="button"
                onClick={() => navigate('practice', { practiceTab: 'session' })}
                className="text-left text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
              >
                Resume Session →
              </button>
            </article>

            <article className="h-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-3">
              <span className="text-xs font-semibold text-light-secondary dark:text-dark-secondary">
                Recommended Chapters
              </span>
              <h3 className="text-lg font-bold">Wave Optics &amp; AC Phasors</h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                High weightage in upcoming MAKAUT mid-terms.
              </p>
              <button
                type="button"
                onClick={() => navigate('notes')}
                className="text-left text-xs font-semibold text-light-secondary dark:text-dark-secondary hover:underline"
              >
                Open Notes →
              </button>
            </article>

            <article className="h-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-3">
              <span className="text-xs font-semibold text-error">Weak Topics</span>
              <h3 className="text-lg font-bold">Transformer Equivalent Circuit</h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Accuracy 68% in ES-EE101 numericals.
              </p>
              <button
                type="button"
                onClick={() => navigate('results')}
                className="text-left text-xs font-semibold text-error hover:underline"
              >
                Fix Weak Topic →
              </button>
            </article>

            <article className="h-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-3">
              <span className="text-xs font-semibold text-[#006E2F] dark:text-[#4AE176]">
                Daily Study Goal
              </span>
              <h3 className="text-lg font-bold tabular-nums">25 / 30 Questions</h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                5 more questions to complete today&apos;s target.
              </p>
            </article>

            <article className="h-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-3">
              <span className="text-xs font-semibold text-light-primary dark:text-dark-primary">
                Exam Readiness
              </span>
              <h3 className="text-lg font-bold tabular-nums">86% Ready</h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Projected 90%+ after 1 more Physics mock.
              </p>
            </article>

            <article className="h-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-3">
              <span className="text-xs font-semibold text-light-secondary dark:text-dark-secondary">
                Practice Recommendations
              </span>
              <h3 className="text-lg font-bold">Adaptive 20-MCQ Sprint</h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Auto-adjusts difficulty as you solve.
              </p>
              <button
                type="button"
                onClick={() => navigate('practice', { practiceTab: 'session' })}
                className="text-left text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
              >
                Launch Adaptive Mode →
              </button>
            </article>
          </section>
        )}
      </div>
    </AppShell>
  );
};
