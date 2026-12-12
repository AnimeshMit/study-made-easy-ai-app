/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingAI } from './components/FloatingAI';
import { AddAssignmentModal, LogAttendanceModal, ToastBanner } from './components/Modals';
import { AppProvider, useApp } from './context/AppContext';
import { AchievementsPage } from './pages/AchievementsPage';
import { AIAssistantPage } from './pages/AIAssistantPage';
import { AICommandCenterPage } from './pages/AICommandCenterPage';
import { AssignmentsPage } from './pages/AssignmentsPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { MockTestsPage } from './pages/MockTestsPage';
import { NotesModulePage } from './pages/NotesModulePage';
import { PracticeQuestionsPage } from './pages/PracticeQuestionsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProgressDashboardPage } from './pages/ProgressDashboardPage';
import { ResultsAnalyticsPage } from './pages/ResultsAnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { StudyPlannerPage } from './pages/StudyPlannerPage';

const AppRouter: React.FC = () => {
  const { page } = useApp();

  const renderPage = () => {
    switch (page) {
      case 'landing':
        return <LandingPage />;
      case 'auth':
        return <AuthPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'command-center':
        return <AICommandCenterPage />;
      case 'ai-assistant':
        return <AIAssistantPage />;
      case 'practice':
        return <PracticeQuestionsPage />;
      case 'mock-tests':
        return <MockTestsPage />;
      case 'results':
        return <ResultsAnalyticsPage />;
      case 'notes':
        return <NotesModulePage />;
      case 'planner':
        return <StudyPlannerPage />;
      case 'assignments':
        return <AssignmentsPage />;
      case 'progress':
        return <ProgressDashboardPage />;
      case 'achievements':
        return <AchievementsPage />;
      case 'profile':
        return <ProfilePage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <>
      {renderPage()}
      <FloatingAI />
      <LogAttendanceModal />
      <AddAssignmentModal />
      <ToastBanner />
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
