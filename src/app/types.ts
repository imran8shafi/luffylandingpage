export type PillarKey = 'mind' | 'body' | 'freedom' | 'soul';

export type AppTab = 'home' | 'mind' | 'body' | 'freedom' | 'soul';
export type SubView = 'none' | 'calendar' | 'vault' | 'settings';

export type GearId = 'base' | 'gear-2' | 'gear-3' | 'gear-4' | 'gear-5';

export interface GearTierSpec {
  id: GearId;
  code: string;
  name: string;
  minXp: number;
  maxXp: number | null;
  image: string;
  rankBadge: string;
  accent: string;
  tagline: string;
  unlocks: string[];
}

export interface DecisionOption {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}

export interface TakeawayOption {
  id: string;
  title: string;
  detail: string;
}

export interface QuestSpec {
  id: string;
  pillar: PillarKey;
  title: string;
  subtitle: string;
  minutes: number;
  xp: number;
  kind: 'quest' | 'quick';
  notes: string[];
  decisionPrompt: string;
  options: DecisionOption[];
  sequencePrompt?: string;
  sequenceSteps?: { id: string; label: string }[];
  takeaways: TakeawayOption[];
  difficultyTag: string;
}

export interface CompletionEvent {
  id: string;
  date: string; // YYYY-MM-DD local date
  timestamp: number;
  questId: string;
  title: string;
  pillar: PillarKey;
  xp: number;
  kind: 'quest' | 'quick' | 'bonus';
  takeawayLabel?: string;
  customNote?: string;
  pulse?: 'easy' | 'right' | 'hard';
}

export interface SavedTakeaway {
  id: string;
  date: string;
  questId: string;
  questTitle: string;
  pillar: PillarKey;
  label: string;
  detail: string;
  customNote?: string;
}

export interface OnboardingData {
  completed: boolean;
  goal?: 'discipline' | 'energy' | 'meaning' | 'autonomy';
  archetype?: 'guardian' | 'scholar' | 'builder' | 'pilgrim' | 'sovereign';
  blocker?: 'distraction' | 'energy' | 'clarity' | 'belief' | 'overwhelm';
  priorityPillars: PillarKey[];
  ability?: 'starting' | 'building' | 'advanced';
  movementLimit?: 'none' | 'knees' | 'back' | 'shoulders';
  timeBudget?: 'ten' | 'twenty' | 'forty';
}

export interface AppSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  logoChoice: 'crest' | 'compass';
}

export interface LuffyAppState {
  onboarding: OnboardingData;
  events: CompletionEvent[];
  takeaways: SavedTakeaway[];
  settings: AppSettings;
  lastSeenGearId: GearId;
  observedDates: string[];
  bonusAwardedDates: string[];
}

export interface PillarMeta {
  key: PillarKey;
  label: string;
  shortLabel: string;
  color: string;
  subtitle: string;
  tagline: string;
}
