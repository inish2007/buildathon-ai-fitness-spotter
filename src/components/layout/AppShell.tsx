import React from 'react';
import { AiMode } from '../../types/analysis';
import { AppRoute, Navbar } from './Navbar';

interface AppShellProps {
  currentRoute: AppRoute;
  aiMode: AiMode;
  onToggleAiMode?: (mode: AiMode) => void;
  onNavigateHome: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentRoute,
  aiMode,
  onToggleAiMode,
  onNavigateHome,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#08090B] text-[#F4F6F8]">
      <Navbar
        currentRoute={currentRoute}
        aiMode={aiMode}
        onToggleAiMode={onToggleAiMode}
        onNavigateHome={onNavigateHome}
      />
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
};
