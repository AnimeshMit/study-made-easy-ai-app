import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { NoteDocument } from '../types';

export const NotesModulePage: React.FC = () => {
  const { state, setActiveNoteId, addNote, showToast } = useApp();
  const [tab, setTab] = useState<'summary' | 'keypoints' | 'formulas' | 'flashcards' | 'quiz'>(
    'summary'
  );

  // Flashcards & Quiz state
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  // Upload & Paste AI Processing state
  const [processing, setProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteText, setPasteText] = useState('');

  const activeNote =
    state.notes.find((n) => n.id === state.activeNoteId) || state.notes[0];

  const handleSelectNote = (id: string) => {
    setActiveNoteId(id);
    setCardIdx(0);
    setCardFlipped(false);
    setQuizAnswers({});
  };

  const processNoteWithGemini = async (payload: {
    fileName: string;
    subject?: string;
    textContent?: string;
    fileBase64?: string;
    mimeType?: string;
  }) => {
    setProcessing(true);
    setUploadError(null);
    try {
      const res = await fetch('/api/ai/analyze-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to analyze notes with Gemini AI.');

      const newDoc: NoteDocument = {
        id: `note-${Date.now()}`,
        title: data.title || payload.fileName,
        subtitle: `Processed by Gemini AI · ${data.readTimeMinutes || 6} min read`,
        subject: data.subject || payload.subject || 'Semester 5',
        readTimeMinutes: data.readTimeMinutes || 6,
        executiveSummary: data.executiveSummary,
        summaryHighlights: data.summaryHighlights || [],
        keyPoints: data.keyPoints || [],
        formulas: data.formulas || [],
        flashcards: data.flashcards || [],
        quiz: data.quiz || [],
      };
      addNote(newDoc);
      setCardIdx(0);
      setCardFlipped(false);
      setQuizAnswers({});
      setPasteOpen(false);
      setPasteTitle('');
      setPasteText('');
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Unable to process uploaded notes.');
    } finally {
      setProcessing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (isPdf) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        processNoteWithGemini({
          fileName: file.name,
          fileBase64: base64,
          mimeType: 'application/pdf',
        });
      };
      reader.onerror = () => setUploadError('Could not read PDF file.');
      reader.readAsDataURL(file);
      return;
    }

    try {
      const text = await file.text();
      processNoteWithGemini({
        fileName: file.name,
        textContent: text,
      });
    } catch {
      setUploadError('Could not read uploaded document text.');
    }
  };

  const handleExportNotes = () => {
    const md = [
      `# ${activeNote.title}`,
      `${activeNote.subject} · ${activeNote.subtitle}`,
      '',
      '## AI Executive Summary',
      activeNote.executiveSummary,
      '',
      '## Key Points',
      ...activeNote.keyPoints.map((k) => `- **${k.heading}** (${k.tag}): ${k.detail}`),
      '',
      '## Formulas & Rules',
      ...activeNote.formulas.map((f) => `- **${f.name}**: \`${f.expression}\` — ${f.notes}`),
      '',
      '## Flashcards',
      ...activeNote.flashcards.map((fc, i) => `${i + 1}. **Q:** ${fc.front}\n   **A:** ${fc.back}`),
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeNote.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Exported study notebook as Markdown', 'success');
  };

  const cards = activeNote.flashcards;
  const currentCard = cards[cardIdx] || cards[0];

  return (
    <AppShell breadcrumbGroup="AI & Study" breadcrumbCurrent="Notes & PDF Studio">
      <div className="flex flex-col gap-6">
        {/* Upload & Export Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">{activeNote.title}</h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              {activeNote.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-1.5 px-4 py-2 min-h-10 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container">
              <span className="material-symbols-outlined text-[18px]">upload_file</span>
              <span>{processing ? 'Processing...' : 'Upload PDF / TXT / MD'}</span>
              <input
                type="file"
                accept=".pdf,.txt,.md,.doc,.docx,.csv"
                disabled={processing}
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={() => setPasteOpen((p) => !p)}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-10 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
            >
              <span className="material-symbols-outlined text-[18px]">edit_note</span>
              <span>Paste Lecture Text</span>
            </button>

            <button
              type="button"
              onClick={handleExportNotes}
              className="inline-flex items-center gap-1.5 px-5 py-2 min-h-10 rounded-xl bg-light-primary dark:bg-dark-primary text-white text-xs font-semibold hover:opacity-90"
            >
              <span className="material-symbols-outlined text-[18px]">ios_share</span>
              <span>Export Notes</span>
            </button>
          </div>
        </div>

        {/* Notebook Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {state.notes.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => handleSelectNote(n.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                n.id === activeNote.id
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white'
                  : 'bg-light-surface/80 dark:bg-dark-surface/80 border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {n.title}
            </button>
          ))}
        </div>

        {pasteOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!pasteText.trim()) return;
              processNoteWithGemini({
                fileName: pasteTitle.trim() || 'Lecture Notes Extract',
                textContent: pasteText.trim(),
              });
            }}
            className="bg-light-surface/90 dark:bg-dark-surface/90 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-5 flex flex-col gap-3 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Analyze Lecture Notes with Gemini AI</h2>
              <button
                type="button"
                onClick={() => setPasteOpen(false)}
                className="text-xs text-light-on-surface-variant hover:underline"
              >
                Close
              </button>
            </div>
            <input
              type="text"
              value={pasteTitle}
              onChange={(e) => setPasteTitle(e.target.value)}
              placeholder="Notebook title (e.g., Computer Networks — TCP/IP Congestion Control)"
              className="min-h-10 px-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
            />
            <textarea
              rows={4}
              required
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste your lecture notes, textbook excerpt, or syllabus topics here..."
              className="p-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
            />
            <button
              type="submit"
              disabled={processing || !pasteText.trim()}
              className="self-end px-5 min-h-10 rounded-xl bg-gradient-to-r from-royal-blue to-purple-violet text-white text-xs font-semibold disabled:opacity-50"
            >
              {processing ? 'Extracting Summary, Formulas & Quiz...' : 'Generate AI Study Pack'}
            </button>
          </form>
        )}

        {uploadError && (
          <div className="p-3.5 rounded-xl bg-error-container text-on-error-container text-xs font-medium">
            {uploadError}
          </div>
        )}

        {/* Study Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          {[
            { id: 'summary' as const, label: 'AI Summary' },
            { id: 'keypoints' as const, label: 'Key Points' },
            { id: 'formulas' as const, label: 'Formulas' },
            { id: 'flashcards' as const, label: 'Flashcards' },
            { id: 'quiz' as const, label: 'Quiz Generation' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                tab === t.id
                  ? 'bg-light-primary dark:bg-dark-primary text-white'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: AI Summary */}
        {tab === 'summary' && (
          <section className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <h2 className="text-lg font-bold">AI Executive Summary</h2>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose leading-relaxed">
              {activeNote.executiveSummary}
            </p>
            {activeNote.summaryHighlights.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {activeNote.summaryHighlights.map((hl, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-xs leading-relaxed flex items-start gap-2"
                  >
                    <span className="material-symbols-outlined text-[16px] text-light-primary dark:text-dark-primary mt-0.5">
                      check_circle
                    </span>
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: Key Points */}
        {tab === 'keypoints' && (
          <section className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-3">
            <h2 className="text-lg font-bold">Key Points</h2>
            <div className="flex flex-col gap-3">
              {activeNote.keyPoints.map((kp, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container flex flex-col gap-1"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white text-[11px] font-semibold">
                      {kp.tag}
                    </span>
                    <span className="text-sm font-bold">{kp.heading}</span>
                  </div>
                  <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                    {kp.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: Formulas */}
        {tab === 'formulas' && (
          <section className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <h2 className="text-lg font-bold">Extracted Formulas &amp; Rules</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeNote.formulas.map((f, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container flex flex-col gap-1.5"
                >
                  <p className="text-xs font-semibold text-light-primary dark:text-dark-primary">
                    {f.name}
                  </p>
                  <p className="font-mono text-sm font-semibold">{f.expression}</p>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {f.notes}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: Flashcards */}
        {tab === 'flashcards' && currentCard && (
          <section className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold tabular-nums">
                Flashcards ({cardIdx + 1} / {cards.length})
              </h2>
              <span className="px-2.5 py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-white text-xs font-semibold">
                {currentCard.tag}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCardFlipped((p) => !p)}
              className="p-8 rounded-2xl bg-light-primary-container/50 dark:bg-dark-primary-container/40 border border-light-outline-variant dark:border-dark-outline-variant text-center flex flex-col items-center gap-3 hover:border-light-primary transition-colors cursor-pointer"
            >
              <span className="text-xs font-bold text-light-primary dark:text-dark-primary uppercase tracking-wider">
                {cardFlipped ? 'Answer (Click to Flip Back)' : 'Question (Click to Reveal Answer)'}
              </span>
              <p className="text-xl font-bold max-w-xl">
                {cardFlipped ? currentCard.back : currentCard.front}
              </p>
            </button>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={cardIdx === 0}
                onClick={() => {
                  setCardIdx((i) => Math.max(0, i - 1));
                  setCardFlipped(false);
                }}
                className="px-4 min-h-10 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold disabled:opacity-40"
              >
                Previous Card
              </button>
              <button
                type="button"
                onClick={() => setCardFlipped((p) => !p)}
                className="px-4 min-h-10 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-xs font-semibold"
              >
                Flip Card
              </button>
              <button
                type="button"
                disabled={cardIdx >= cards.length - 1}
                onClick={() => {
                  setCardIdx((i) => Math.min(cards.length - 1, i + 1));
                  setCardFlipped(false);
                }}
                className="px-4 min-h-10 rounded-xl bg-light-primary dark:bg-dark-primary text-white text-xs font-semibold disabled:opacity-40"
              >
                Next Card
              </button>
            </div>
          </section>
        )}

        {/* TAB 5: Quiz Generation */}
        {tab === 'quiz' && (
          <section className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-6">
            <h2 className="text-lg font-bold">AI Practice Quiz</h2>
            {activeNote.quiz.map((q, qi) => {
              const selected = quizAnswers[qi];
              const answered = selected !== undefined;
              return (
                <div key={qi} className="flex flex-col gap-3 pb-4 border-b last:border-b-0 border-light-outline-variant dark:border-dark-outline-variant">
                  <p className="text-base font-semibold">
                    Q{qi + 1}. {q.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, oi) => {
                      const isCorrect = oi === q.correctIndex;
                      const isPicked = selected === oi;
                      let cls =
                        'border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary';
                      if (answered) {
                        if (isCorrect) {
                          cls = 'border-success bg-success-container text-on-success-container font-semibold';
                        } else if (isPicked) {
                          cls = 'border-error bg-error-container text-on-error-container';
                        }
                      }
                      return (
                        <button
                          key={oi}
                          type="button"
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [qi]: oi }))}
                          className={`text-left p-3.5 rounded-xl border text-sm transition-colors ${cls}`}
                        >
                          {String.fromCharCode(65 + oi)}. {opt}
                          {answered && isCorrect ? ' (Correct)' : ''}
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container-low dark:bg-dark-surface-container p-3 rounded-xl">
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </section>
        )}
      </div>
    </AppShell>
  );
};
