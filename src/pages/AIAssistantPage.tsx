import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { streamAIChat } from '../lib/aiStream';

interface DoubtSolution {
  title: string;
  summary: string;
  stepByStep: string[];
  keyFormulaOrRule: string;
  codeExample?: string;
  diagramConcept: string;
  relatedTopics: string[];
}

interface ChatAttachment {
  name: string;
  mimeType: string;
  base64: string;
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

const QUICK_PROMPTS: Array<{ label: string; autoSendPrompt?: string; prefix?: string }> = [
  { label: 'Explain this topic', prefix: 'Explain this topic: ' },
  {
    label: 'Summarize my notes',
    autoSendPrompt: 'Summarize the key high-yield concepts and formulas from my active lecture notes.',
  },
  {
    label: 'Generate MCQs',
    autoSendPrompt: 'Generate 5 exam-style MCQs with answers and brief explanations for my Semester 5 subjects.',
  },
  {
    label: 'Generate Flashcards',
    autoSendPrompt: 'Create 6 concise Q&A revision flashcards for my upcoming exams.',
  },
  { label: 'Solve this numerical', prefix: 'Solve this numerical step by step: ' },
  {
    label: 'Help me prepare for exams',
    autoSendPrompt: 'Build a focused exam preparation strategy for my upcoming Semester 5 mid-terms and weak topics.',
  },
  {
    label: 'Create a study timetable',
    autoSendPrompt: 'Create a realistic 4-day study timetable covering my active subjects and assignments.',
  },
  { label: 'Explain this code', prefix: 'Explain this code and its time/space complexity:\n' },
  {
    label: 'Show important formulas',
    autoSendPrompt: 'List the most important formulas, laws, and complexity bounds I must memorize for my active subjects.',
  },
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

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      resolve(result.includes(',') ? result.split(',')[1] : result);
    };
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.readAsDataURL(file);
  });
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
  const [attachment, setAttachment] = useState<ChatAttachment | null>(null);
  const [chatLoading, setChatLoading] = useState(false);
  const [streamingReply, setStreamingReply] = useState('');
  const [chatError, setChatError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  // Doubt tab state
  const subjectOptions = useMemo(() => {
    const base = [
      'Physics BS-PH101',
      'Mathematics-I BS-M101',
      'Basic Electrical ES-EE101',
      'Data Structures CS-301',
      'Operating Systems CS-302',
    ];
    const fromAttendance = state.attendance.map((s) => `${s.name} ${s.code}`);
    return Array.from(new Set([...fromAttendance, ...base]));
  }, [state.attendance]);

  const [subject, setSubject] = useState('Physics BS-PH101');
  const [chapter, setChapter] = useState('Wave Optics');
  const [difficulty, setDifficulty] = useState('Medium');
  const [doubtInput, setDoubtInput] = useState('');
  const [doubtImage, setDoubtImage] = useState<ChatAttachment | null>(null);
  const [doubtLoading, setDoubtLoading] = useState(false);
  const [doubtError, setDoubtError] = useState<string | null>(null);
  const [doubtSolution, setDoubtSolution] = useState<DoubtSolution>(DEFAULT_DOUBT_RESULT);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const doubtFileInputRef = useRef<HTMLInputElement | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (navOptions.aiTab) {
      setTab(navOptions.aiTab);
    }
    if (navOptions.aiPrefill) {
      setTab('chat');
      setChatCleared(false);
      setInput(navOptions.aiPrefill);
      clearNavOptions();
      window.setTimeout(() => chatInputRef.current?.focus(), 0);
    } else if (navOptions.aiTab) {
      clearNavOptions();
    }
  }, [navOptions, clearNavOptions]);

  useEffect(() => {
    if (tab === 'chat' && !chatCleared) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [tab, chatCleared, state.chatMessages.length, streamingReply, chatLoading]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const activeNote = useMemo(
    () => state.notes.find((n) => n.id === state.activeNoteId) || state.notes[0],
    [state.notes, state.activeNoteId]
  );

  const sendChatMessage = async (textOverride?: string, regenerateHistory?: typeof state.chatMessages) => {
    const rawContent = (textOverride ?? input).trim();
    const activeAttachment = regenerateHistory ? null : attachment;
    const content =
      rawContent || (activeAttachment ? `Please review the attached file (${activeAttachment.name}).` : '');
    if (!content || chatLoading) return;

    setChatCleared(false);
    setChatError(null);
    setStreamingReply('');

    const displayContent = activeAttachment
      ? `${content}\n[Attached: ${activeAttachment.name}]`
      : content;

    const historyToSend = regenerateHistory
      ? regenerateHistory
      : [
          ...state.chatMessages,
          {
            id: `msg-${Date.now()}`,
            role: 'user' as const,
            content: displayContent,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ];

    if (!regenerateHistory) {
      setChatMessages(historyToSend);
      setInput('');
      setAttachment(null);
    }

    setChatLoading(true);
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const apiMessages = historyToSend.map((m, idx) => ({
        role: m.role,
        content:
          idx === historyToSend.length - 1 && !regenerateHistory && activeNote && /notes/i.test(content)
            ? `${m.content}\n\nActive Lecture Note Context (${activeNote.title} — ${activeNote.subject}):\n${activeNote.executiveSummary}`
            : m.content,
      }));

      const reply = await streamAIChat(
        {
          messages: apiMessages,
          context: {
            page: 'AI Study Assistant',
            studentName: state.profile.name,
            semester: state.profile.semester,
            subjects: state.attendance.map((s) => `${s.code} ${s.name}`),
          },
          attachment: activeAttachment || undefined,
        },
        (accumulated) => {
          setStreamingReply(accumulated);
        },
        controller.signal
      );

      setStreamingReply('');
      setChatMessages([
        ...historyToSend,
        {
          id: `msg-ai-${Date.now()}`,
          role: 'assistant',
          content: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setStreamingReply('');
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
    void sendChatMessage(truncated[actualIdx].content, truncated);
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
    e.target.value = '';
    if (!file) return;

    const isBinarySupported =
      file.type.startsWith('image/') ||
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf');

    if (isBinarySupported) {
      if (file.size > 10 * 1024 * 1024) {
        showToast('Please attach a file smaller than 10 MB.', 'error');
        return;
      }
      try {
        const base64 = await readFileAsBase64(file);
        const mimeType = file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/png');
        setAttachment({ name: file.name, mimeType, base64 });
        showToast(`Attached "${file.name}" — ready to send`, 'info');
      } catch {
        showToast('Could not read attached file', 'error');
      }
      return;
    }

    try {
      const text = await file.text();
      const snippet = text.slice(0, 2000);
      setInput((prev) => `${prev ? prev + '\n' : ''}[Attached ${file.name}]:\n${snippet}`);
      showToast(`Attached "${file.name}" to prompt`, 'info');
      chatInputRef.current?.focus();
    } catch {
      showToast('Could not read text from attached file', 'error');
    }
  };

  const handleDoubtImageAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please choose an image file (PNG, JPG, WebP).', 'error');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      showToast('Please choose an image smaller than 8 MB.', 'error');
      return;
    }
    try {
      const base64 = await readFileAsBase64(file);
      setDoubtImage({ name: file.name, mimeType: file.type, base64 });
    } catch {
      showToast('Could not read selected image.', 'error');
    }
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
    if ((!q && !doubtImage) || doubtLoading) return;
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
          imageBase64: doubtImage?.base64,
          imageMimeType: doubtImage?.mimeType,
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

  const derivePracticeTopic = (msgIndex: number): string => {
    const prevUser = [...state.chatMessages.slice(0, msgIndex)]
      .reverse()
      .find((m) => m.role === 'user');
    const source = prevUser?.content || state.chatMessages[msgIndex]?.content || '';
    const cleaned = source.replace(/\[Attached[^\]]*\]:?/gi, '').trim().split('\n')[0];
    return cleaned.slice(0, 80) || 'Core Semester 5 Concepts';
  };

  const weakTopic = state.latestResult.weakTopics[0] || 'Transformer Equivalent Circuit';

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
              onClick={() => {
                setChatError(null);
                setChatCleared((p) => !p);
              }}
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
                    key={chip.label}
                    type="button"
                    disabled={chatLoading}
                    onClick={() => {
                      if (chip.autoSendPrompt) {
                        void sendChatMessage(chip.autoSendPrompt);
                      } else {
                        setChatCleared(false);
                        setInput(chip.prefix || `${chip.label}: `);
                        window.setTimeout(() => chatInputRef.current?.focus(), 0);
                      }
                    }}
                    className="px-3 py-1.5 rounded-full bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium hover:border-light-primary transition-colors disabled:opacity-50"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {/* Empty State OR Active Conversation Stream */}
              {chatCleared || (state.chatMessages.length === 0 && !chatLoading && !streamingReply) ? (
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
                <div className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-5 min-h-96 max-h-[620px] overflow-y-auto">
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
                              onClick={() =>
                                navigate('practice', {
                                  practiceTab: 'generator',
                                  practiceTopic: derivePracticeTopic(idx),
                                })
                              }
                              className="px-3 py-1.5 rounded-lg bg-light-primary-container/70 dark:bg-dark-primary-container/60 text-light-on-primary-container dark:text-white text-xs font-semibold"
                            >
                              Create 5 MCQs
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  )}

                  {streamingReply && (
                    <div className="flex items-start gap-3">
                      <span className="w-9 h-9 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-white inline-flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[20px] animate-pulse" aria-hidden="true">
                          auto_awesome
                        </span>
                      </span>
                      <div className="flex-1 min-w-0 flex flex-col gap-3 max-w-prose">
                        {renderFormattedContent(streamingReply)}
                      </div>
                    </div>
                  )}

                  {chatLoading && !streamingReply && (
                    <div className="flex items-center gap-3 pt-1">
                      <span className="w-8 h-8 rounded-full bg-light-secondary-container/70 dark:bg-dark-secondary-container/60 text-light-on-secondary-container dark:text-white inline-flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[18px]">smart_toy</span>
                      </span>
                      <div className="px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-light-primary animate-ping" />
                        <span className="w-2 h-2 rounded-full bg-light-secondary animate-pulse" />
                        <span className="w-2 h-2 rounded-full bg-cyan-accent animate-pulse" />
                        <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant ml-1">
                          Gemini AI is thinking...
                        </span>
                      </div>
                    </div>
                  )}

                  {chatError && (
                    <div className="p-3.5 rounded-xl bg-error-container text-on-error-container text-xs font-medium flex flex-wrap items-center justify-between gap-2">
                      <span>{chatError}</span>
                      <button
                        type="button"
                        onClick={handleRegenerate}
                        disabled={chatLoading}
                        className="px-3 py-1 rounded-lg bg-white/80 dark:bg-black/30 text-on-error-container font-semibold hover:opacity-90 disabled:opacity-50"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>
              )}

              {attachment && (
                <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-light-primary-container/60 dark:bg-dark-primary-container/50 text-xs font-medium">
                  <span className="truncate">Attached: {attachment.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    className="text-light-primary dark:text-dark-primary font-semibold hover:underline shrink-0"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendChatMessage();
                }}
                className="bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-2 shadow-md flex items-center gap-1.5"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.csv,.json,.cpp,.c,.py,.js,.ts,.pdf,image/*"
                  onChange={handleFileAttach}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Attach document, code, or image"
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
                  disabled={chatLoading || (!input.trim() && !attachment)}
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
                    {subjectOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold">Chapter</span>
                  <input
                    type="text"
                    list="doubt-chapter-presets"
                    value={chapter}
                    onChange={(e) => setChapter(e.target.value)}
                    placeholder="Enter chapter..."
                    className="min-h-10 px-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs"
                  />
                  <datalist id="doubt-chapter-presets">
                    <option value="Wave Optics" />
                    <option value="Newton's Laws" />
                    <option value="Kirchhoff's Laws" />
                    <option value="Binary Search" />
                    <option value="Deadlocks & Paging" />
                    <option value="Dijkstra & Graphs" />
                  </datalist>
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
                value={doubtInput}
                onChange={(e) => setDoubtInput(e.target.value)}
                placeholder="Type your academic doubt, paste an equation, or describe a C programming error..."
                className="w-full p-3.5 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
              />

              <div className="flex items-center justify-between gap-2">
                <input
                  ref={doubtFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleDoubtImageAttach}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => doubtFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 min-h-9 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-xs font-medium hover:border-light-primary"
                >
                  <span className="material-symbols-outlined text-[16px]">add_photo_alternate</span>
                  <span>{doubtImage ? 'Change Question Photo' : 'Attach Question Image'}</span>
                </button>
                {doubtImage && (
                  <button
                    type="button"
                    onClick={() => setDoubtImage(null)}
                    className="text-xs font-semibold text-error hover:underline truncate max-w-[160px]"
                  >
                    Remove {doubtImage.name}
                  </button>
                )}
              </div>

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
                disabled={doubtLoading || (!doubtInput.trim() && !doubtImage)}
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
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-2">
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
                <button
                  type="button"
                  onClick={() => {
                    setTab('chat');
                    setChatCleared(false);
                    setInput(`Explain more about "${doubtSolution.title}" and give me a quick practice problem.`);
                    window.setTimeout(() => chatInputRef.current?.focus(), 0);
                  }}
                  className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
                >
                  Ask Follow-up in AI Chat →
                </button>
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
              <h3 className="text-lg font-bold">{weakTopic}</h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Targeted practice &amp; step-by-step AI breakdown ready.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTab('chat');
                  void sendChatMessage(`Help me master my weak topic: ${weakTopic}. Break down key intuition, formulas, and 2 solved examples.`);
                }}
                className="text-left text-xs font-semibold text-error hover:underline"
              >
                Fix Weak Topic with AI →
              </button>
            </article>

            <article className="h-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-3">
              <span className="text-xs font-semibold text-[#006E2F] dark:text-[#4AE176]">
                Daily Study Goal
              </span>
              <h3 className="text-lg font-bold tabular-nums">{state.questionsSolved.toLocaleString()} Solved</h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Current streak: {state.streakDays} days · 5 more questions for today&apos;s target.
              </p>
            </article>

            <article className="h-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-3">
              <span className="text-xs font-semibold text-light-primary dark:text-dark-primary">
                Exam Readiness
              </span>
              <h3 className="text-lg font-bold tabular-nums">{state.overallAccuracy}% Accuracy</h3>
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
