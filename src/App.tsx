import { useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { AppRoute } from './components/layout/Navbar';
import { useCamera } from './hooks/useCamera';
import { usePoseDetection } from './hooks/usePoseDetection';
import { useSquatAnalysis } from './hooks/useSquatAnalysis';
import { AnalysisPage } from './pages/AnalysisPage';
import { CameraSetupPage } from './pages/CameraSetupPage';
import { LandingPage } from './pages/LandingPage';
import { SummaryPage } from './pages/SummaryPage';
import { SessionSummaryData } from './types/analysis';

export function App() {
  const [route, setRoute] = useState<AppRoute>('landing');
  const [summaryData, setSummaryData] = useState<SessionSummaryData | null>(
    null
  );

  const camera = useCamera();

  const needsPose = route === 'setup' || route === 'analysis';
  const pose = usePoseDetection({
    videoRef: camera.videoRef,
    enabled: needsPose,
    isCameraActive: camera.status === 'active',
  });

  const analysis = useSquatAnalysis({
    landmarks: pose.landmarks,
    trackingStatus: pose.trackingStatus,
    videoDimensions: pose.videoDimensions,
    isActive: route === 'analysis',
    isPaused: camera.status === 'paused',
  });

  const handleStartAnalysisFlow = () => {
    analysis.resetSession();
    setSummaryData(null);
    setRoute('setup');
  };

  const handleBeginSquatSession = () => {
    analysis.resetSession();
    setRoute('analysis');
  };

  const handleEndSession = () => {
    const endedEarly = analysis.repCount === 0;
    const summary = analysis.buildSummary(endedEarly);
    setSummaryData(summary);
    camera.stopCamera();
    setRoute('summary');
  };

  const handleNavigateHome = () => {
    camera.stopCamera();
    analysis.resetSession();
    setRoute('landing');
  };

  return (
    <AppShell
      currentRoute={route}
      aiMode={analysis.aiMode}
      onToggleAiMode={analysis.setAiMode}
      onNavigateHome={handleNavigateHome}
    >
      {route === 'landing' && (
        <LandingPage onStartAnalysis={handleStartAnalysisFlow} />
      )}

      {route === 'setup' && (
        <CameraSetupPage
          camera={camera}
          pose={pose}
          onBeginAnalysis={handleBeginSquatSession}
          onBack={handleNavigateHome}
        />
      )}

      {route === 'analysis' && (
        <AnalysisPage
          camera={camera}
          pose={pose}
          analysis={analysis}
          onEndSession={handleEndSession}
        />
      )}

      {route === 'summary' && summaryData && (
        <SummaryPage
          summary={summaryData}
          onStartNewSession={handleStartAnalysisFlow}
          onBackHome={handleNavigateHome}
        />
      )}
    </AppShell>
  );
}

export default App;
