import type { Locale, LocalizedText } from '@/i18n/types';
import type { AccessTier, DifficultyLevel } from '@/curriculum/roadmap';

export type { Locale, LocalizedText, AccessTier, DifficultyLevel };

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: LocalizedText;
  analogy: LocalizedText;
}

export interface MissionTask {
  id: string;
  label: LocalizedText;
  hint: LocalizedText;
}

export interface QuizOption {
  id: string;
  text: LocalizedText;
}

export interface QuizQuestion {
  id: string;
  prompt: LocalizedText;
  options: QuizOption[];
  correctOptionId: string;
  explanation: LocalizedText;
}

export interface LessonStep {
  id: string;
  heading: LocalizedText;
  body: LocalizedText;
  keyTakeaway: LocalizedText;
}

export interface LessonUnit {
  code: string;
  slug: string;
  moduleSlug: string;
  order: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  estimatedMinutes: number;
  access: AccessTier;
  xpReward: number;
  simulatorId: string;
  glossaryIds: string[];
  steps: LessonStep[];
  missions: MissionTask[];
  quiz: QuizQuestion[];
}

export interface SimulatorLogEntry {
  status: string;
  tone: 'neutral' | 'indigo' | 'amber' | 'emerald' | 'danger';
  message: LocalizedText;
}

export interface SimulatorProps {
  locale: Locale;
  completedMissions: string[];
  activeMissionId?: string | null;
  activeStepIndex?: number;
  showAllControls?: boolean;
  onMissionComplete: (missionId: string) => void;
  onStateSummaryChange: (summary: string) => void;
  onLogChange?: (entry: SimulatorLogEntry) => void;
  resetSignal?: number;
}