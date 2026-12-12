import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/initialData';

export const AuthPage: React.FC = () => {
  const { navigate, isDark, toggleTheme, signIn, signInWithGoogle, cloudLoading, state } = useApp();
  const [tab, setTab] = useState<'login' | 'register' | 'forgot'>('login');

  // Login form state
  const [loginEmail, setLoginEmail] = useState(state.profile.email || 'aarav.sharma@university.edu');
  const [loginPw, setLoginPw] = useState('campus2026');
  const [showPw, setShowPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loginErr, setLoginErr] = useState<string | null>(null);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regBranch, setRegBranch] = useState('Computer Science & Engineering');
  const [regSemester, setRegSemester] = useState('Semester 5');
  const [regPw, setRegPw] = useState('');
  const [regPw2, setRegPw2] = useState('');
  const [regErr, setRegErr] = useState<string | null>(null);

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotFeedback, setForgotFeedback] = useState<string | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim().includes('@') || loginPw.length < 6) {
      setLoginErr('Please enter a valid university email and a password of at least 6 characters.');
      return;
    }
    setLoginErr(null);
    signIn({ email: loginEmail.trim() });
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim().includes('@')) {
      setRegErr('Please enter your full name and a valid university email.');
      return;
    }
    if (regPw.length < 8) {
      setRegErr('Password must be at least 8 characters.');
      return;
    }
    if (regPw !== regPw2) {
      setRegErr('Passwords do not match.');
      return;
    }
    setRegErr(null);
    signIn({
      name: regName.trim(),
      email: regEmail.trim(),
      branch: regBranch,
      semester: regSemester,
    });
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotFeedback(
      `Reset link sent to ${forgotEmail.trim() || 'your university inbox'}. Check your spam folder if it does not arrive within 2 minutes.`
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      {/* Global Public Top Bar */}
      <header className="sticky top-0 z-30 h-16 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border-b border-light-outline-variant dark:border-dark-outline-variant px-4 sm:px-6">
        <div className="max-w-7xl h-full mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="flex items-center gap-2.5 shrink-0 text-left"
            >
              <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-royal-blue to-purple-violet text-white inline-flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  school
                </span>
              </span>
              <span className="text-base font-bold">Study Made Easy AI</span>
            </button>
            <nav
              aria-label="Breadcrumb"
              className="hidden sm:flex items-center gap-1 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                chevron_right
              </span>
              <span className="text-light-on-surface dark:text-dark-on-surface font-semibold">
                Authentication
              </span>
            </nav>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 min-h-10 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to Home</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
            >
              <span className="material-symbols-outlined text-[20px]">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 pb-28 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Illustration & Feature Trust Panel */}
          <section className="hidden lg:flex lg:col-span-6 flex-col gap-6 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-8 shadow-md">
            <SafeImage
              src={IMAGES.auth}
              alt="Study Made Easy AI workspace illustration"
              fallbackIcon="auto_awesome"
              fallbackLabel="Campus Study Sync"
              className="w-full h-72 object-cover rounded-xl"
            />
            <div className="flex flex-col gap-2">
              <span className="self-start px-3 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white text-xs font-semibold">
                Your Personal AI College Companion
              </span>
              <h2 className="text-2xl font-bold leading-snug">
                One workspace for every lecture, quiz, and exam
              </h2>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Sync your attendance streaks, AI-generated flashcards, adaptive mock tests, and semester planner across desktop, tablet, and phone.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <p className="text-lg font-bold text-light-primary dark:text-dark-primary tabular-nums">50K+</p>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Active Students
                </p>
              </div>
              <div>
                <p className="text-lg font-bold text-light-secondary dark:text-dark-secondary tabular-nums">94%</p>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Exam Readiness
                </p>
              </div>
              <div>
                <p className="text-lg font-bold text-light-accent dark:text-dark-accent tabular-nums">24/7</p>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  AI Doubt Solver
                </p>
              </div>
            </div>
          </section>

          {/* Right Unified Authentication Card */}
          <section className="lg:col-span-6">
            <div className="bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 sm:p-8 shadow-lg flex flex-col gap-6 max-w-md mx-auto w-full">
              {/* Mode Switcher Tabs */}
              <div
                className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container"
                role="tablist"
                aria-label="Authentication mode"
              >
                {[
                  { id: 'login' as const, label: 'Sign In' },
                  { id: 'register' as const, label: 'Register' },
                  { id: 'forgot' as const, label: 'Reset' },
                ].map((t) => {
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(t.id)}
                      className={`min-h-10 rounded-lg text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-light-primary dark:bg-dark-primary text-white shadow-sm'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* PANEL 1: LOGIN */}
              {tab === 'login' && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold">Welcome back</h1>
                    <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Sign in to Your Personal AI College Companion.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    disabled={cloudLoading}
                    className="w-full min-h-11 px-4 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors disabled:opacity-60"
                  >
                    <span
                      className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary"
                      aria-hidden="true"
                    >
                      account_circle
                    </span>
                    <span>{cloudLoading ? 'Connecting Google Account...' : 'Continue with Google (Cloud Sync)'}</span>
                  </button>

                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-light-outline-variant dark:bg-dark-outline-variant" />
                    <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      or sign in with email
                    </span>
                    <div className="h-px flex-1 bg-light-outline-variant dark:bg-dark-outline-variant" />
                  </div>

                  <form onSubmit={handleLoginSubmit} noValidate className="flex flex-col gap-4">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">University Email</span>
                      <div className="relative flex items-center">
                        <span
                          className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                          aria-hidden="true"
                        >
                          mail
                        </span>
                        <input
                          type="email"
                          required
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="aarav.sharma@university.edu"
                          className="w-full min-h-11 pl-10 pr-4 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                        />
                      </div>
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Password</span>
                      <div className="relative flex items-center">
                        <span
                          className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                          aria-hidden="true"
                        >
                          lock
                        </span>
                        <input
                          type={showPw ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={loginPw}
                          onChange={(e) => setLoginPw(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full min-h-11 pl-10 pr-10 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPw((p) => !p)}
                          aria-label={showPw ? 'Hide password' : 'Show password'}
                          className="absolute right-3 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface"
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            {showPw ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                    </label>

                    {loginErr && (
                      <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-medium">
                        {loginErr}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                        />
                        <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Remember me
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setTab('forgot')}
                        className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>

                    <button
                      type="submit"
                      className="w-full min-h-12 rounded-xl bg-gradient-to-r from-royal-blue to-purple-violet text-white text-sm font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-transform"
                    >
                      Sign In to Dashboard
                    </button>
                  </form>
                </div>
              )}

              {/* PANEL 2: REGISTER */}
              {tab === 'register' && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold">Create account</h1>
                    <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Start organizing classes, notes, and AI mock tests in seconds.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    disabled={cloudLoading}
                    className="w-full min-h-11 px-4 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container disabled:opacity-60"
                  >
                    <span
                      className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary"
                      aria-hidden="true"
                    >
                      account_circle
                    </span>
                    <span>{cloudLoading ? 'Connecting Google Account...' : 'Sign up with Google (Cloud Sync)'}</span>
                  </button>

                  <form onSubmit={handleRegisterSubmit} noValidate className="flex flex-col gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Full Name</span>
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Aarav Sharma"
                        className="w-full min-h-11 px-3 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">University Email</span>
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="aarav.sharma@university.edu"
                        className="w-full min-h-11 px-3 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex flex-col gap-1">
                        <span className="text-xs font-semibold">Branch</span>
                        <select
                          value={regBranch}
                          onChange={(e) => setRegBranch(e.target.value)}
                          className="w-full min-h-11 px-2.5 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                        >
                          <option value="Computer Science & Engineering">Computer Science</option>
                          <option value="Electronics (ECE)">Electronics (ECE)</option>
                          <option value="Mechanical">Mechanical</option>
                          <option value="Information Tech">Information Tech</option>
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-xs font-semibold">Semester</span>
                        <select
                          value={regSemester}
                          onChange={(e) => setRegSemester(e.target.value)}
                          className="w-full min-h-11 px-2.5 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                        >
                          <option>Semester 5</option>
                          <option>Semester 1</option>
                          <option>Semester 3</option>
                          <option>Semester 7</option>
                        </select>
                      </label>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="flex flex-col gap-1">
                        <span className="text-xs font-semibold">Password</span>
                        <input
                          type="password"
                          required
                          minLength={8}
                          value={regPw}
                          onChange={(e) => setRegPw(e.target.value)}
                          placeholder="Min 8 chars"
                          className="w-full min-h-11 px-3 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-xs font-semibold">Confirm Password</span>
                        <input
                          type="password"
                          required
                          minLength={8}
                          value={regPw2}
                          onChange={(e) => setRegPw2(e.target.value)}
                          placeholder="Repeat password"
                          className="w-full min-h-11 px-3 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                        />
                      </label>
                    </div>
                    {regErr && (
                      <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-medium">
                        {regErr}
                      </div>
                    )}
                    <button
                      type="submit"
                      className="w-full min-h-12 mt-1 rounded-xl bg-gradient-to-r from-royal-blue to-purple-violet text-white text-sm font-semibold shadow-sm hover:opacity-95"
                    >
                      Create Student Account
                    </button>
                  </form>
                </div>
              )}

              {/* PANEL 3: FORGOT PASSWORD */}
              {tab === 'forgot' && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold">Reset password</h1>
                    <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Enter your university email and we will send a 6-digit verification link.
                    </p>
                  </div>

                  <form onSubmit={handleForgotSubmit} className="flex flex-col gap-4">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">University Email</span>
                      <div className="relative flex items-center">
                        <span
                          className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                          aria-hidden="true"
                        >
                          mail
                        </span>
                        <input
                          type="email"
                          required
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          placeholder="aarav.sharma@university.edu"
                          className="w-full min-h-11 pl-10 pr-4 rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                        />
                      </div>
                    </label>
                    {forgotFeedback && (
                      <div className="p-3 rounded-xl bg-success-container text-on-success-container text-xs font-medium">
                        {forgotFeedback}
                      </div>
                    )}
                    <button
                      type="submit"
                      className="w-full min-h-12 rounded-xl bg-light-primary dark:bg-dark-primary text-white text-sm font-semibold shadow-sm hover:opacity-95"
                    >
                      Send Reset Link
                    </button>
                  </form>

                  <button
                    type="button"
                    onClick={() => setTab('login')}
                    className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline self-center"
                  >
                    Back to Sign In
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
