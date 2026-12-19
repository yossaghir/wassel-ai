"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { useWassel } from "@/components/providers/WasselProvider";
import { WelcomeScreen } from "@/components/onboarding/WelcomeScreen";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { MobileShell } from "@/components/shell/MobileShell";
import { HomeDashboard } from "@/components/screens/HomeDashboard";
import { MessagesScreen } from "@/components/screens/MessagesScreen";
import { AssistantScreen } from "@/components/screens/AssistantScreen";
import { CalendarScreen } from "@/components/screens/CalendarScreen";
import { MoreScreen } from "@/components/screens/MoreScreen";
import { ActionCenterScreen } from "@/components/screens/ActionCenterScreen";
import { FinancesScreen } from "@/components/screens/FinancesScreen";
import {
  DocumentsScreen,
  FamilyScreen,
  GarageScreen,
  HomeSafetyScreen,
  MedicationsScreen,
  NewsAndSportsScreen,
  PetsScreen,
  ReadingScreen,
  SportScreen,
  TravelScreen,
  WeatherScreen,
} from "@/components/screens/DailyLifeScreens";
import {
  AdminCenterScreen,
  GlobalSearchScreen,
  HelpAndCountryScreen,
  ModuleManagerScreen,
  PrivacyCenterScreen,
  SettingsScreen,
  SubscriptionScreen,
  SystemHealthScreen,
} from "@/components/screens/PlatformScreens";

export function WasselApp() {
  const { ready, showSplash, dismissSplash, workspace, activeTab, subScreen } = useWassel();

  if (!ready || showSplash) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col items-center justify-center px-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-[#48E5B4]/50 bg-[#103C32]">
          <Sparkles className="h-10 w-10 text-[#48E5B4]" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight">WASSEL AI</h1>
        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#48E5B4]">
          ONE ASSISTANT. YOUR ENTIRE LIFE.
        </p>
        {ready && (
          <button
            type="button"
            onClick={dismissSplash}
            className="mt-6 rounded-xl border border-[var(--border-default)] px-4 py-2 text-xs text-[var(--text-secondary)]"
          >
            Continue
          </button>
        )}
      </main>
    );
  }

  if (!workspace) {
    return <WelcomeScreen />;
  }

  if (!workspace.preferences.onboardingCompleted) {
    return <OnboardingWizard />;
  }

  const renderBody = () => {
    if (subScreen) {
      switch (subScreen) {
        case "action-center":
        case "tasks":
        case "reminders":
          return <ActionCenterScreen />;
        case "finances":
          return <FinancesScreen />;
        case "family":
          return <FamilyScreen />;
        case "pets":
          return <PetsScreen />;
        case "medications":
          return <MedicationsScreen />;
        case "home-safety":
          return <HomeSafetyScreen />;
        case "documents":
          return <DocumentsScreen />;
        case "garage":
          return <GarageScreen />;
        case "travel":
          return <TravelScreen />;
        case "weather":
          return <WeatherScreen />;
        case "reading":
          return <ReadingScreen />;
        case "sport":
          return <SportScreen />;
        case "news":
          return <NewsAndSportsScreen />;
        case "search":
          return <GlobalSearchScreen />;
        case "modules":
          return <ModuleManagerScreen />;
        case "settings":
          return <SettingsScreen />;
        case "privacy":
          return <PrivacyCenterScreen />;
        case "system-health":
          return <SystemHealthScreen />;
        case "subscription":
          return <SubscriptionScreen />;
        case "admin":
          return <AdminCenterScreen />;
        case "help":
          return <HelpAndCountryScreen />;
      }
    }

    switch (activeTab) {
      case "home":
        return <HomeDashboard />;
      case "messages":
        return <MessagesScreen />;
      case "assistant":
        return <AssistantScreen />;
      case "calendar":
        return <CalendarScreen />;
      case "more":
        return <MoreScreen />;
    }
  };

  return <MobileShell>{renderBody()}</MobileShell>;
}
