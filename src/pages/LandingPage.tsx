import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/initialData';
import { PageId } from '../types';

const WORKFLOW_STEPS: Array<{
  id: number;
  stepTag: string;
  title: string;
  description: string;
  footer: string;
  footerIcon: string;
  icon: string;
  iconBg: string;
  badgeStyle: string;
  footerColor: string;
  previewIcon: string;
  previewTitle: string;
  previewDesc: string;
  targetPage: PageId;
}> = [
  {
    id: 0,
    stepTag: 'Step 01',
    title: 'Upload & Sync Syllabus',
    description:
      'Drop lecture PDFs, DOCX, or slides. AI extracts key formulas, flashcards, and syncs your timetable and 75% attendance alerts.',
    footer: 'PDF, DOCX, PPTX & Calendar',
    footerIcon: 'arrow_forward',
    icon: 'cloud_upload',
    iconBg: 'from-royal-blue to-cyan-accent',
    badgeStyle:
      'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container',
    footerColor: 'text-light-primary dark:text-dark-primary',
    previewIcon: 'auto_awesome',
    previewTitle: 'Step 01 Output · DBMS Unit 4 Processed in 4.2s',
    previewDesc:
      'Extracted 14 concurrency formulas, 18 active-recall flashcards, and synced 3 upcoming deadlines.',
    targetPage: 'notes',
  },
  {
    id: 1,
    stepTag: 'Step 02',
    title: 'Adaptive Practice & AI Tutor',
    description:
      'Drill MAKAUT & GATE-style questions where difficulty scales up on streaks and drops with instant AI hints when you struggle.',
    footer: 'Real-Time Difficulty Scaling',
    footerIcon: 'arrow_forward',
    icon: 'psychology',
    iconBg: 'from-purple-violet to-royal-blue',
    badgeStyle:
      'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container',
    footerColor: 'text-light-secondary dark:text-dark-secondary',
    previewIcon: 'psychology',
    previewTitle: 'Step 02 Output · Adaptive Difficulty Scaled to Hard',
    previewDesc:
      '4 consecutive correct answers unlocked GATE-level Graph DP drills with step-by-step AI Tutor hints.',
    targetPage: 'practice',
  },
  {
    id: 2,
    stepTag: 'Step 03',
    title: 'Exam Readiness Telemetry',
    description:
      'Monitor subject mastery, weak-topic heatmaps, and predicted exam scores in one command center before finals.',
    footer: 'Live Mastery & Heatmaps',
    footerIcon: 'check_circle',
    icon: 'monitoring',
    iconBg: 'from-cyan-accent to-royal-blue',
    badgeStyle: 'bg-[#D8F6FF] text-light-accent',
    footerColor: 'text-light-accent dark:text-dark-accent',
    previewIcon: 'monitoring',
    previewTitle: 'Step 03 Output · 88% Exam Readiness Predicted',
    previewDesc:
      'Weak-topic heatmap flagged AC Phasors (54%) and scheduled a 30-minute revision sprint tonight.',
    targetPage: 'command-center',
  },
];

export const LandingPage: React.FC = () => {
  const { navigate, isDark, toggleTheme } = useApp();
  const [activeStep, setActiveStep] = useState(0);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const currentStep = WORKFLOW_STEPS[activeStep] || WORKFLOW_STEPS[0];

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="w-9 h-9 rounded-lg bg-light-primary dark:bg-dark-primary text-white inline-flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                school
              </span>
            </span>
            <span className="text-base font-bold text-light-on-surface dark:text-dark-on-surface">
              Study Made Easy AI
            </span>
          </button>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="text-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('workflow')}
              className="text-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('testimonials')}
              className="text-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
            >
              Students
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faq')}
              className="text-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
            >
              FAQ
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light and dark theme"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 min-h-[42px] rounded-lg text-sm font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="inline-flex items-center justify-center px-5 py-2 min-h-[42px] rounded-lg bg-light-primary dark:bg-dark-primary text-white text-sm font-semibold shadow-sm hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section with Glowing Mesh Backdrop */}
        <section className="relative overflow-hidden hero-mesh">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-royal-blue/15 dark:bg-royal-blue/25 blur-3xl" />
            <div className="absolute top-12 right-1/5 w-80 h-80 rounded-full bg-purple-violet/15 dark:bg-purple-violet/25 blur-3xl" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[30rem] h-56 rounded-full bg-cyan-accent/15 dark:bg-cyan-accent/20 blur-3xl" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 flex flex-col gap-6">
                <div className="inline-flex items-center gap-2 self-start px-4 py-1.5 rounded-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md text-light-on-primary-container dark:text-dark-primary-container border border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
                  <span
                    className="material-symbols-outlined text-[16px] text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  >
                    auto_awesome
                  </span>
                  <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Your Personal AI College Companion
                  </span>
                </div>

                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-light-on-surface dark:text-dark-on-surface">
                  Every class, deadline, and AI study session in one calm workspace.
                </h1>

                <p className="text-base sm:text-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose leading-relaxed">
                  Study Made Easy AI brings attendance tracking, Kanban assignment boards, lecture PDF summarization, and an adaptive AI study tutor together for university students.
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('dashboard')}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 min-h-12 rounded-xl bg-gradient-to-r from-royal-blue to-purple-violet text-white font-semibold text-sm shadow-md hover:opacity-95 hover:-translate-y-0.5 active:scale-[0.98] transition-all"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      rocket_launch
                    </span>
                    <span>Launch Live Workspace</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('practice')}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 min-h-12 rounded-xl bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-semibold text-sm shadow-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container hover:-translate-y-0.5 transition-all"
                  >
                    <span
                      className="material-symbols-outlined text-[20px] text-light-secondary dark:text-dark-secondary"
                      aria-hidden="true"
                    >
                      psychology
                    </span>
                    <span>Try Adaptive Practice</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 rounded-2xl p-4 shadow-xl flex flex-col gap-4 hover:-translate-y-0.5 transition-transform">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-light-surface/95 dark:bg-dark-surface-container/95 border border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                    <div className="inline-flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-success" />
                      <span className="text-xs font-semibold">Adaptive AI Engine · Active</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white text-[11px] font-semibold tabular-nums">
                      14-Day Streak
                    </span>
                  </div>

                  <SafeImage
                    src={IMAGES.hero}
                    alt="Study Made Easy AI isometric workspace illustration showing floating study cards, calendar, and AI assistant"
                    fallbackIcon="hub"
                    fallbackLabel="Study Made Easy AI Workspace"
                    className="w-full h-72 sm:h-80 rounded-xl object-cover"
                  />

                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex flex-col p-3 rounded-xl bg-light-surface/95 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
                      <span className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Attendance
                      </span>
                      <span className="text-base font-bold text-light-primary dark:text-dark-primary tabular-nums">
                        82.5% Safe
                      </span>
                    </div>
                    <div className="flex flex-col p-3 rounded-xl bg-light-surface/95 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
                      <span className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        AI Flashcards
                      </span>
                      <span className="text-base font-bold text-light-secondary dark:text-dark-secondary tabular-nums">
                        12 Ready
                      </span>
                    </div>
                    <div className="flex flex-col p-3 rounded-xl bg-light-surface/95 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
                      <span className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Exam Readiness
                      </span>
                      <span className="text-base font-bold text-[#006E2F] dark:text-[#4AE176] tabular-nums">
                        88% Peak
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Statistics Bar */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm">
              <p className="text-2xl sm:text-3xl font-bold text-light-primary dark:text-dark-primary tabular-nums">
                54,200+
              </p>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Active college students
              </p>
            </div>
            <div className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm">
              <p className="text-2xl sm:text-3xl font-bold text-light-secondary dark:text-dark-secondary tabular-nums">
                1.4M+
              </p>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                AI study notes &amp; flashcards
              </p>
            </div>
            <div className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm">
              <p className="text-2xl sm:text-3xl font-bold text-light-accent dark:text-dark-accent tabular-nums">
                96.4%
              </p>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                On-time assignment rate
              </p>
            </div>
            <div className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm">
              <p className="text-2xl sm:text-3xl font-bold text-[#006E2F] dark:text-[#4AE176] tabular-nums">
                4.9 / 5
              </p>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Campus satisfaction score
              </p>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">
              Built for how semesters actually work
            </h2>
            <p className="text-base text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Six focused modules that replace scattered spreadsheets, sticky notes, and last-minute cramming.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {[
              {
                icon: 'fact_check',
                bg: 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white',
                title: 'Smart Attendance Tracker',
                desc: 'Monitor subject-wise percentages with circular gauges and automatic 75% threshold alerts before finals.',
              },
              {
                icon: 'auto_awesome',
                bg: 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-white',
                title: 'AI Study Assistant',
                desc: 'Explain tough concepts, generate MCQs, debug code, and build custom 7-day exam revision plans in seconds.',
              },
              {
                icon: 'view_kanban',
                bg: 'bg-[#D8F6FF] text-light-accent',
                title: 'Kanban Assignment Board',
                desc: 'Organize labs, term papers, and group projects across Pending, In Progress, and Completed columns.',
              },
              {
                icon: 'description',
                bg: 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white',
                title: 'PDF Notes & Formula Extractor',
                desc: 'Upload lecture slides to extract key formulas, concise bullet summaries, and ready-to-drill flashcards.',
              },
              {
                icon: 'calendar_month',
                bg: 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-white',
                title: 'Unified Academic Calendar',
                desc: 'Sync exam schedules, assignment due dates, campus holidays, and your daily class timetable.',
              },
              {
                icon: 'insights',
                bg: 'bg-success-container text-on-success-container',
                title: 'Progress & Exam Readiness',
                desc: 'Track weekly study hours, quiz accuracy, and syllabus coverage with clear visual analytics.',
              },
            ].map((f) => (
              <article
                key={f.title}
                className="h-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4 hover:-translate-y-0.5 transition-transform"
              >
                <span className={`w-11 h-11 rounded-xl ${f.bg} inline-flex items-center justify-center`}>
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    {f.icon}
                  </span>
                </span>
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  {f.desc}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section id="testimonials" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">Trusted across campuses</h2>
            <p className="text-base text-light-on-surface-variant dark:text-dark-on-surface-variant">
              How undergraduates and grad students stay ahead without burning out.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {[
              {
                quote:
                  '"The 75% attendance warning saved my Computer Networks grade. I knew exactly how many lectures I needed before midterms."',
                name: 'Riya Verma',
                role: 'B.Tech CS, Semester 6',
              },
              {
                quote:
                  '"Uploading a 60-slide OS deck and getting clean formulas plus 20 MCQs in ten seconds feels like a superpower."',
                name: 'Marcus Chen',
                role: 'Electrical Engineering, Junior',
              },
              {
                quote:
                  '"I finally stopped using four different apps. My Kanban tasks, class schedule, and AI tutor all live in one place."',
                name: 'Elena Rostova',
                role: 'Data Science, M.S.',
              },
            ].map((t) => (
              <article
                key={t.name}
                className="h-full bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4"
              >
                <p className="text-sm leading-relaxed">{t.quote}</p>
                <div>
                  <p className="text-base font-semibold">{t.name}</p>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {t.role}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* How Adaptive AI Works — Interactive Workflow Showcase */}
        <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white text-xs font-semibold mb-2">
                Adaptive Learning Pipeline
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold mb-1">How Adaptive AI Works</h2>
              <p className="text-base text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Three connected steps that turn raw lecture decks into personalized exam readiness.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 self-start md:self-auto px-4 py-1.5 rounded-full bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span
                className="material-symbols-outlined text-[16px] text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                touch_app
              </span>
              <span>Select a step to inspect</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {WORKFLOW_STEPS.map((step) => {
              const selected = activeStep === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStep(step.id)}
                  aria-pressed={selected}
                  className={`text-left h-full bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-xl rounded-2xl p-6 flex flex-col justify-between gap-5 hover:-translate-y-1 transition-all ${
                    selected
                      ? 'border-2 border-light-primary dark:border-dark-primary shadow-md'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant shadow-sm'
                  }`}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`w-11 h-11 rounded-xl bg-gradient-to-br ${step.iconBg} text-white inline-flex items-center justify-center shadow-sm`}
                      >
                        <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                          {step.icon}
                        </span>
                      </span>
                      <span
                        className={`px-3 py-0.5 rounded-full text-xs font-semibold tabular-nums ${step.badgeStyle}`}
                      >
                        {step.stepTag}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold mb-1.5">{step.title}</h3>
                      <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                  <div className={`flex items-center gap-1.5 text-xs font-semibold ${step.footerColor}`}>
                    <span>{step.footer}</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      {step.footerIcon}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Step Output Preview */}
          <div className="mt-6 rounded-2xl bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {currentStep.previewIcon}
                </span>
              </span>
              <div className="min-w-0">
                <p className="text-base font-semibold">{currentStep.previewTitle}</p>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {currentStep.previewDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(currentStep.targetPage)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-10 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-xs font-semibold hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors shrink-0"
            >
              <span>Open Module</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                open_in_new
              </span>
            </button>
          </div>
        </section>

        {/* Full-Width Glassmorphic Final CTA Banner */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-royal-blue via-purple-violet to-cyan-accent p-1 shadow-xl">
            <div className="relative rounded-xl bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-2xl px-6 sm:px-10 py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex flex-col gap-2 max-w-2xl">
                <span className="inline-flex items-center self-start px-3 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white text-xs font-semibold">
                  Built for Every Semester
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold">Ready to transform how you study?</h2>
                <p className="text-base text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Jump straight into your AI Command Center, attendance tracker, adaptive practice, and PDF studio.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 min-h-12 rounded-xl bg-gradient-to-r from-royal-blue to-purple-violet text-white text-sm font-semibold shadow-md hover:opacity-95 hover:-translate-y-0.5 transition-all"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    dashboard
                  </span>
                  <span>Open Dashboard Free</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('auth')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-12 rounded-xl bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
                >
                  <span>Sign In</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="text-2xl sm:text-3xl font-bold mb-8 text-center">Frequently asked questions</h2>
          <div className="flex flex-col gap-4">
            <details
              className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6"
              open
            >
              <summary className="flex items-center justify-between cursor-pointer text-base font-semibold list-none">
                <span>How does the 75% attendance warning work?</span>
                <span className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  expand_more
                </span>
              </summary>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-3 leading-relaxed">
                You can set your university&apos;s minimum threshold (75% by default). Whenever a subject dips below that mark, Study Made Easy AI highlights it in red and calculates how many consecutive classes you need to attend to recover.
              </p>
            </details>

            <details className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6">
              <summary className="flex items-center justify-between cursor-pointer text-base font-semibold list-none">
                <span>What file formats does the Notes Module support?</span>
                <span className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  expand_more
                </span>
              </summary>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-3 leading-relaxed">
                Upload PDFs of lecture slides, textbook chapters, or lab manuals. The AI extracts summaries, key points, mathematical formulas, flashcards, and practice quizzes.
              </p>
            </details>

            <details className="bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6">
              <summary className="flex items-center justify-between cursor-pointer text-base font-semibold list-none">
                <span>Does Study Made Easy AI work on mobile and dark mode?</span>
                <span className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  expand_more
                </span>
              </summary>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-3 leading-relaxed">
                Yes. Every screen adapts across desktop, laptop, tablet, and mobile viewports, with instant switching between Light Mode and Dark Mode.
              </p>
            </details>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface/70 dark:bg-dark-surface/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-light-primary dark:text-dark-primary">
              school
            </span>
            <span className="text-sm font-bold">Study Made Easy AI</span>
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              · Your Personal AI College Companion.
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="hover:text-light-primary dark:hover:text-dark-primary"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="hover:text-light-primary dark:hover:text-dark-primary"
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="hover:text-light-primary dark:hover:text-dark-primary"
            >
              Dashboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
