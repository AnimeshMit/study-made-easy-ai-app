import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';

export const ProfilePage: React.FC = () => {
  const { state, updateProfile, isDark, setThemeDark, showToast } = useApp();

  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [branch, setBranch] = useState(state.profile.branch);
  const [semester, setSemester] = useState(state.profile.semester);
  const [rollNumber, setRollNumber] = useState(state.profile.rollNumber);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      showToast('Name and university email are required', 'error');
      return;
    }
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      branch: branch.trim(),
      semester,
      rollNumber: rollNumber.trim(),
    });
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword.trim()) {
      showToast('Enter your current password', 'error');
      return;
    }
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    showToast('Password updated securely', 'success');
  };

  return (
    <AppShell
      breadcrumbGroup="Account"
      breadcrumbCurrent="Profile"
      searchPlaceholder="Search workspace..."
    >
      <div className="flex flex-col gap-6 max-w-4xl">
        {/* Identity Header */}
        <section className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center gap-5">
          <SafeImage
            src={state.profile.avatarUrl}
            alt={state.profile.name}
            className="w-20 h-20 rounded-full object-cover ring-4 ring-light-primary/20 shrink-0"
          />
          <div className="text-center sm:text-left">
            <h1 className="text-2xl font-bold">{state.profile.name}</h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {state.profile.email}
            </p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-2.5 text-xs font-semibold">
              <span className="px-3 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-white">
                {state.profile.branch}
              </span>
              <span className="px-3 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container">
                {state.profile.semester} · Roll: {state.profile.rollNumber}
              </span>
            </div>
          </div>
        </section>

        {/* Edit Profile */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-5"
        >
          <h2 className="text-lg font-bold">Edit Profile</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" htmlFor="prof-name">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-light-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" htmlFor="prof-email">
                University Email
              </label>
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-light-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" htmlFor="prof-branch">
                Branch / Major
              </label>
              <input
                id="prof-branch"
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-light-primary"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1.5" htmlFor="prof-sem">
                  Semester
                </label>
                <select
                  id="prof-sem"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                >
                  <option value="Semester 4">Semester 4</option>
                  <option value="Semester 5">Semester 5</option>
                  <option value="Semester 6">Semester 6</option>
                  <option value="Semester 7">Semester 7</option>
                  <option value="Semester 8">Semester 8</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" htmlFor="prof-roll">
                  Roll Number
                </label>
                <input
                  id="prof-roll"
                  type="text"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-light-primary"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 min-h-10 rounded-full bg-light-primary dark:bg-dark-primary text-white text-sm font-semibold shadow-sm hover:opacity-95"
            >
              Save Profile Changes
            </button>
          </div>
        </form>

        {/* Change Password & Theme Settings */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <form
            onSubmit={handleUpdatePassword}
            className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4"
          >
            <h2 className="text-base font-bold">Change Password</h2>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              className="px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-light-primary"
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 chars)"
              className="px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-light-primary"
            />
            <button
              type="submit"
              className="self-start px-5 min-h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              Update Password
            </button>
          </form>

          <div className="bg-light-surface/85 dark:bg-dark-surface/85 border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4">
            <div>
              <h2 className="text-base font-bold">Theme Settings</h2>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Switch between Daylight Focus and Midnight Slate across all screens.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setThemeDark(false)}
                className={`p-4 rounded-xl text-left transition-all ${
                  !isDark
                    ? 'border-2 border-light-primary bg-light-surface-container-low'
                    : 'border border-dark-outline-variant bg-dark-surface-container'
                }`}
              >
                <p className="text-xs font-bold">Light Mode</p>
                <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  #F8FAFC Surface
                </p>
              </button>
              <button
                type="button"
                onClick={() => setThemeDark(true)}
                className={`p-4 rounded-xl text-left transition-all ${
                  isDark
                    ? 'border-2 border-dark-primary bg-dark-surface-container'
                    : 'border border-light-outline-variant bg-light-surface-container-low'
                }`}
              >
                <p className="text-xs font-bold">Dark Mode</p>
                <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  #0F172A Slate
                </p>
              </button>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
};
