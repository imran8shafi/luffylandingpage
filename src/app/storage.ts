import { formatDateKey, shiftDateKey } from './gear-engine';
import type { CompletionEvent, LuffyAppState, PillarKey, SavedTakeaway } from './types';

export const APP_STORAGE_KEY = 'luffy-larper-app-state-v1';

export function createInitialAppState(): LuffyAppState {
  const today = formatDateKey();
  return {
    onboarding: {
      completed: false,
      priorityPillars: ['mind', 'body'],
    },
    events: [],
    takeaways: [],
    settings: {
      soundEnabled: true,
      hapticsEnabled: true,
      logoChoice: 'crest',
    },
    lastSeenGearId: 'base',
    observedDates: [today],
    bonusAwardedDates: [],
  };
}

export function loadAppState(): LuffyAppState {
  if (typeof window === 'undefined') return createInitialAppState();
  try {
    const raw = window.localStorage.getItem(APP_STORAGE_KEY);
    if (!raw) return createInitialAppState();
    const parsed = JSON.parse(raw) as Partial<LuffyAppState>;
    const base = createInitialAppState();
    const today = formatDateKey();
    const observedDates = Array.isArray(parsed.observedDates)
      ? Array.from(new Set([...parsed.observedDates, today]))
      : [today];

    return {
      onboarding: { ...base.onboarding, ...(parsed.onboarding ?? {}) },
      events: Array.isArray(parsed.events) ? parsed.events : [],
      takeaways: Array.isArray(parsed.takeaways) ? parsed.takeaways : [],
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      lastSeenGearId: parsed.lastSeenGearId ?? 'base',
      observedDates,
      bonusAwardedDates: Array.isArray(parsed.bonusAwardedDates) ? parsed.bonusAwardedDates : [],
    };
  } catch {
    return createInitialAppState();
  }
}

export function saveAppState(state: LuffyAppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Generates an optional 10-day sample dataset so the owner can immediately
 * inspect the glowing Momentum Calendar, streak flames, and Gear II progression.
 */
export function buildDemoProgressState(current: LuffyAppState): LuffyAppState {
  const today = formatDateKey();
  const events: CompletionEvent[] = [];
  const takeaways: SavedTakeaway[] = [];
  const observedDates: string[] = [];
  const bonusAwardedDates: string[] = [];
  const pillars: PillarKey[] = ['mind', 'body', 'freedom', 'soul'];

  const sampleTitles: Record<PillarKey, string> = {
    mind: 'Cut the noise fast',
    body: 'Build your movement base',
    freedom: 'Pick a problem people pay for',
    soul: 'Check your compass',
  };

  for (let i = 10; i >= 1; i -= 1) {
    const date = shiftDateKey(today, -i);
    observedDates.push(date);
    if (i === 5) continue; // natural rest day (zero shame!)

    const count = i === 8 || i === 2 || i === 1 ? 4 : i % 2 === 0 ? 2 : 3;
    const baseTs = new Date(`${date}T09:00:00`).getTime();

    for (let p = 0; p < count; p += 1) {
      const pillar = pillars[(p + i) % 4];
      events.push({
        id: `demo-${date}-${pillar}`,
        date,
        timestamp: baseTs + p * 1800 * 1000,
        questId: `${pillar}-demo`,
        title: sampleTitles[pillar],
        pillar,
        xp: 40,
        kind: 'quest',
        takeawayLabel: p === 0 ? 'Shipped one real rep today' : undefined,
      });
    }

    if (count === 4) {
      bonusAwardedDates.push(date);
      events.push({
        id: `demo-bonus-${date}`,
        date,
        timestamp: baseTs + 9000 * 1000,
        questId: 'daily-bonus-4',
        title: '4/4 Daily Bonus Chest',
        pillar: 'mind',
        xp: 50,
        kind: 'bonus',
      });
    }
  }

  observedDates.push(today);
  takeaways.push({
    id: 'demo-tk-1',
    date: shiftDateKey(today, -1),
    questId: 'mind-control-1',
    questTitle: 'Cut the noise fast',
    pillar: 'mind',
    label: 'Mute noise before work',
    detail: 'Phone in another room during my first focus block.',
  });
  takeaways.push({
    id: 'demo-tk-2',
    date: shiftDateKey(today, -2),
    questId: 'freedom-problem-1',
    questTitle: 'Pick a problem people pay for',
    pillar: 'freedom',
    label: 'Specific beats clever',
    detail: 'Target one clear buyer with one clear problem.',
  });

  return {
    ...current,
    onboarding: {
      completed: true,
      goal: 'discipline',
      archetype: 'builder',
      blocker: 'distraction',
      priorityPillars: ['mind', 'freedom'],
      ability: 'building',
      movementLimit: 'none',
      timeBudget: 'twenty',
    },
    events,
    takeaways,
    observedDates: Array.from(new Set(observedDates)),
    bonusAwardedDates,
    lastSeenGearId: 'gear-2',
  };
}
