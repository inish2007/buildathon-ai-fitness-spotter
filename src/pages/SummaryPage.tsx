import React from 'react';
import { motion } from 'framer-motion';
import { SessionSummary } from '../components/summary/SessionSummary';
import { SessionSummaryData } from '../types/analysis';

interface SummaryPageProps {
  summary: SessionSummaryData;
  onStartNewSession: () => void;
  onBackHome: () => void;
}

export const SummaryPage: React.FC<SummaryPageProps> = ({
  summary,
  onStartNewSession,
  onBackHome,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="flex-1"
    >
      <SessionSummary
        summary={summary}
        onStartNewSession={onStartNewSession}
        onBackHome={onBackHome}
      />
    </motion.div>
  );
};
