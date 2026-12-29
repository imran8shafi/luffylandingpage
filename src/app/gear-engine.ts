import type {
  CompletionEvent,
  GearId,
  GearTierSpec,
  LuffyAppState,
  PillarKey,
  PillarMeta,
} from './types';

export const LOGO_CREST_SRC = '/src/assets/images/luffy_larper_logo_crest_1798522914366.jpg';
export const LOGO_COMPASS_SRC = '/src/assets/images/luffy_larper_logo_gear_1798522913648.jpg';

export const PILLAR_KEYS: PillarKey[] = ['mind', 'body', 'freedom', 'soul'];

export const PILLAR_META: Record<PillarKey, PillarMeta> = {
  mind: {
    key: 'mind',
    label: 'Mind',
    shortLabel: 'Mind',
    color: '#38BDF8',
    subtitle: 'Sharp focus & clear decisions',
    tagline: 'Train attention before the scroll steals it.',
  },
  body: {
    key: 'body',
    label: 'Body',
    shortLabel: 'Body',
    color: '#F25C66',
    subtitle: 'Strength, energy & recovery',
    tagline: 'Safe daily movement built for your body.',
  },
  freedom: {
    key: 'freedom',
    label: 'Freedom',
    shortLabel: 'Money',
    color: '#F5C542',
    subtitle: 'Skills, income & leverage',
    tagline: 'Build skills. Grow income. Own your time.',
  },
  soul: {
    key: 'soul',
    label: 'Soul',
    shortLabel: 'Soul',
    color: '#A78BFA',
    subtitle: 'Values, calm & direction',
    tagline: 'Stay grounded while everything moves fast.',
  },
};

export const GEAR_TIERS: GearTierSpec[] = [
  {
    id: 'base',
    code: '01',
    name: 'Base',
    minXp: 0,
    maxXp: 500,
    image: '/src/assets/images/gear_form_base_1798526862856.jpg',
    rankBadge: '/src/assets/images/gear_hint_base_1798527361138.jpg',
    accent: '#38BDF8',
    tagline: 'Showing up. First daily wins locked in.',
    unlocks: ['7-day momentum strip', '4-pillar daily quests', '2-minute Quick Wins'],
  },
  {
    id: 'gear-2',
    code: '02',
    name: 'Gear II',
    minXp: 500,
    maxXp: 1500,
    image: '/src/assets/images/gear_form_two_1798526863737.jpg',
    rankBadge: '/src/assets/images/gear_hint_two_1798527360417.jpg',
    accent: '#F25C66',
    tagline: 'Speed & heat. Habits turning automatic.',
    unlocks: ['Shareable Story card', 'Blaze streak flame', 'Adaptive pace insights'],
  },
  {
    id: 'gear-3',
    code: '03',
    name: 'Gear III',
    minXp: 1500,
    maxXp: 3500,
    image: '/src/assets/images/gear_form_three_1798526864366.jpg',
    rankBadge: '/src/assets/images/gear_hint_three_1798527362707.jpg',
    accent: '#FF8C42',
    tagline: 'Heavy impact. Real milestones compounding.',
    unlocks: ['Multi-stage chapter challenges', 'Deeper quest combos', 'Crimson flame aura'],
  },
  {
    id: 'gear-4',
    code: '04',
    name: 'Gear IV',
    minXp: 3500,
    maxXp: 7000,
    image: '/src/assets/images/gear_hero_crimson_gold_1798466482780.jpg',
    rankBadge: '/src/assets/images/gear_hint_four_1798527361508.jpg',
    accent: '#E63946',
    tagline: 'Boundless control across all four pillars.',
    unlocks: ['Day 42 retest prep', 'Full Achievement Vault', 'Layered crimson-gold crest'],
  },
  {
    id: 'gear-5',
    code: '05',
    name: 'Gear V',
    minXp: 7000,
    maxXp: null,
    image: '/src/assets/images/gear_form_five_1798526864650.jpg',
    rankBadge: '/src/assets/images/gear_hint_five_1798527362529.jpg',
    accent: '#F5C542',
    tagline: 'Peak freedom. Unshakable real-life mastery.',
    unlocks: ['Peak ivory-gold card', 'Custom maintenance rhythm', 'Legend streak crown'],
  },
];

export function formatDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function shiftDateKey(key: string, deltaDays: number): string {
  const dt = parseDateKey(key);
  dt.setDate(dt.getDate() + deltaDays);
  return formatDateKey(dt);
}

export function deriveTotalXp(events: CompletionEvent[]): number {
  return events.reduce((sum, ev) => sum + ev.xp, 0);
}

export function deriveXpByPillar(events: CompletionEvent[]): Record<PillarKey, number> {
  const totals: Record<PillarKey, number> = { mind: 0, body: 0, freedom: 0, soul: 0 };
  for (const ev of events) {
    if (ev.kind === 'bonus') continue;
    totals[ev.pillar] = (totals[ev.pillar] ?? 0) + ev.xp;
  }
  return totals;
}

export interface GearProgress {
  current: GearTierSpec;
  next: GearTierSpec | null;
  xpIntoGear: number;
  xpSpan: number;
  progressPct: number;
  remainingToNext: number;
  isPeak: boolean;
}

export function deriveGearProgress(totalXp: number): GearProgress {
  let currentIndex = 0;
  for (let i = 0; i < GEAR_TIERS.length; i += 1) {
    if (totalXp >= GEAR_TIERS[i].minXp) {
      currentIndex = i;
    }
  }
  const current = GEAR_TIERS[currentIndex];
  const next = GEAR_TIERS[currentIndex + 1] ?? null;

  if (!next) {
    return {
      current,
      next: null,
      xpIntoGear: totalXp - current.minXp,
      xpSpan: 1,
      progressPct: 100,
      remainingToNext: 0,
      isPeak: true,
    };
  }

  const xpSpan = next.minXp - current.minXp;
  const xpIntoGear = Math.max(0, totalXp - current.minXp);
  const progressPct = Math.min(100, Math.round((xpIntoGear / xpSpan) * 100));
  return {
    current,
    next,
    xpIntoGear,
    xpSpan,
    progressPct,
    remainingToNext: Math.max(0, next.minXp - totalXp),
    isPeak: false,
  };
}

export interface StreakInfo {
  current: number;
  longest: number;
  flameLabel: string;
  flameColor: string;
}

export function deriveStreak(events: CompletionEvent[], todayKey: string): StreakInfo {
  const activeDates = new Set(events.filter((e) => e.xp > 0).map((e) => e.date));
  const sorted = [...activeDates].sort();

  let longest = 0;
  let run = 0;
  for (let i = 0; i < sorted.length; i += 1) {
    if (i === 0) {
      run = 1;
    } else {
      const prevNext = shiftDateKey(sorted[i - 1], 1);
      run = sorted[i] === prevNext ? run + 1 : 1;
    }
    if (run > longest) longest = run;
  }

  // Current streak stays alive if user completed today OR yesterday
  let current = 0;
  let cursor = activeDates.has(todayKey)
    ? todayKey
    : activeDates.has(shiftDateKey(todayKey, -1))
      ? shiftDateKey(todayKey, -1)
      : null;

  while (cursor && activeDates.has(cursor)) {
    current += 1;
    cursor = shiftDateKey(cursor, -1);
  }

  let flameLabel = 'Spark';
  let flameColor = '#9FB0C8';
  if (current >= 42) {
    flameLabel = 'Legend';
    flameColor = '#F5C542';
  } else if (current >= 30) {
    flameLabel = 'Gold Crown';
    flameColor = '#F5C542';
  } else if (current >= 14) {
    flameLabel = 'Crimson';
    flameColor = '#E63946';
  } else if (current >= 7) {
    flameLabel = 'Blaze';
    flameColor = '#FF8C42';
  } else if (current >= 3) {
    flameLabel = 'Ember';
    flameColor = '#F25C66';
  } else if (current >= 1) {
    flameLabel = 'Lit';
    flameColor = '#F5C542';
  }

  return { current, longest, flameLabel, flameColor };
}

export interface AdaptiveBrief {
  mode: 'foundation' | 'recovery' | 'steady' | 'stretch';
  label: string;
  detail: string;
  color: string;
  recommendedPillarOrder: PillarKey[];
}

export function deriveAdaptiveBrief(state: LuffyAppState, todayKey: string): AdaptiveBrief {
  const recentDates: string[] = [];
  for (let i = 1; i <= 14; i += 1) {
    const dk = shiftDateKey(todayKey, -i);
    if (state.observedDates.includes(dk)) recentDates.push(dk);
  }

  // Count distinct days practiced per pillar in last 14 observed days
  const pillarDays: Record<PillarKey, number> = { mind: 0, body: 0, freedom: 0, soul: 0 };
  for (const pillar of PILLAR_KEYS) {
    const practiced = new Set(
      state.events
        .filter((e) => e.pillar === pillar && e.kind !== 'bonus' && recentDates.includes(e.date))
        .map((e) => e.date)
    );
    pillarDays[pillar] = practiced.size;
  }

  // Least-practiced pillar comes first (ties keep priority order)
  const prioritySet = new Set(state.onboarding.priorityPillars);
  const recommendedPillarOrder = [...PILLAR_KEYS].sort((a, b) => {
    const diff = pillarDays[a] - pillarDays[b];
    if (diff !== 0) return diff;
    const ap = prioritySet.has(a) ? 0 : 1;
    const bp = prioritySet.has(b) ? 0 : 1;
    return ap - bp;
  });

  if (recentDates.length < 3) {
    return {
      mode: 'foundation',
      label: 'Learning you',
      detail: 'Start with any pillar—one quick win lights up your calendar.',
      color: '#38BDF8',
      recommendedPillarOrder,
    };
  }

  const totalSlots = recentDates.length * 4;
  const filledSlots = pillarDays.mind + pillarDays.body + pillarDays.freedom + pillarDays.soul;
  const coverage = filledSlots / Math.max(1, totalSlots);

  if (coverage < 0.45) {
    return {
      mode: 'recovery',
      label: 'Recovery mode',
      detail: 'Keep it light today—try a 2-minute Quick Win to restart your flame.',
      color: '#F25C66',
      recommendedPillarOrder,
    };
  }
  if (recentDates.length >= 5 && coverage >= 0.78) {
    return {
      mode: 'stretch',
      label: 'Stretch mode',
      detail: 'You are flying—push for a 4/4 bonus chest today.',
      color: '#F5C542',
      recommendedPillarOrder,
    };
  }
  return {
    mode: 'steady',
    label: 'Steady pace',
    detail: `${PILLAR_META[recommendedPillarOrder[0]].label} is up first to keep your Gears balanced.`,
    color: '#A78BFA',
    recommendedPillarOrder,
  };
}

export interface DaySummary {
  date: string;
  dayNum: number;
  xp: number;
  pillarsDone: PillarKey[];
  hasBonus: boolean;
  gearUnlocked: GearId | null;
  events: CompletionEvent[];
}

export function deriveGearUnlockDates(events: CompletionEvent[]): Map<string, GearId> {
  const ordered = [...events].sort((a, b) => a.timestamp - b.timestamp);
  const map = new Map<string, GearId>();
  let running = 0;
  let reachedIdx = 0;

  for (const ev of ordered) {
    running += ev.xp;
    for (let i = reachedIdx + 1; i < GEAR_TIERS.length; i += 1) {
      if (running >= GEAR_TIERS[i].minXp) {
        reachedIdx = i;
        map.set(ev.date, GEAR_TIERS[i].id);
      }
    }
  }
  return map;
}

export function deriveDaySummary(
  dateKey: string,
  events: CompletionEvent[],
  unlockMap?: Map<string, GearId>
): DaySummary {
  const dayEvents = events.filter((e) => e.date === dateKey);
  const xp = dayEvents.reduce((sum, e) => sum + e.xp, 0);
  const pillarsDone = Array.from(
    new Set(dayEvents.filter((e) => e.kind !== 'bonus').map((e) => e.pillar))
  );
  const hasBonus = dayEvents.some((e) => e.kind === 'bonus');
  const gearUnlocked = unlockMap?.get(dateKey) ?? null;

  return {
    date: dateKey,
    dayNum: parseDateKey(dateKey).getDate(),
    xp,
    pillarsDone,
    hasBonus,
    gearUnlocked,
    events: dayEvents,
  };
}

export interface AchievementBadge {
  id: string;
  title: string;
  detail: string;
  progress: number;
  target: number;
  earned: boolean;
}

export function deriveAchievements(events: CompletionEvent[], todayKey: string): AchievementBadge[] {
  const questCount = events.filter((e) => e.kind === 'quest' || e.kind === 'quick').length;
  const distinctDays = new Set(events.filter((e) => e.xp > 0).map((e) => e.date)).size;
  const pillars = new Set(events.filter((e) => e.kind !== 'bonus').map((e) => e.pillar)).size;
  const bonuses = events.filter((e) => e.kind === 'bonus').length;
  const totalXp = deriveTotalXp(events);
  const streak = deriveStreak(events, todayKey).longest;

  const list = [
    { id: 'first-win', title: 'First Win', detail: 'Finish your first quest or Quick Win.', progress: questCount, target: 1 },
    { id: 'four-pillars', title: 'Four Directions', detail: 'Log XP across Mind, Body, Money, and Soul.', progress: pillars, target: 4 },
    { id: 'bonus-chest', title: 'Chest Breaker', detail: 'Open a 4/4 Daily Bonus Chest (+50 XP).', progress: bonuses, target: 1 },
    { id: 'streak-7', title: '7-Day Flame', detail: 'Keep your Momentum Calendar lit for 7 days.', progress: streak, target: 7 },
    { id: 'gear-2', title: 'Gear II Unlocked', detail: 'Reach 500 total XP.', progress: totalXp, target: 500 },
    { id: 'active-14', title: 'Unstoppable', detail: 'Show up on 14 different days.', progress: distinctDays, target: 14 },
  ];

  return list.map((item) => ({
    ...item,
    progress: Math.min(item.target, item.progress),
    earned: item.progress >= item.target,
  }));
}

// Lightweight Web Audio API synthesized chimes (zero external MP3 files)
let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playChime(
  kind: 'tap' | 'complete' | 'bonus' | 'gear',
  enabled: boolean
): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const playNote = (freq: number, startOffset: number, dur: number, vol = 0.06, type: OscillatorType = 'triangle') => {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  };

  if (kind === 'tap') {
    playNote(520, 0, 0.065, 0.04, 'sine');
  } else if (kind === 'complete') {
    playNote(523.25, 0, 0.14, 0.065);
    playNote(659.25, 0.075, 0.16, 0.065);
    playNote(783.99, 0.15, 0.24, 0.07);
  } else if (kind === 'bonus') {
    playNote(587.33, 0, 0.12, 0.07);
    playNote(783.99, 0.08, 0.14, 0.07);
    playNote(1046.5, 0.16, 0.3, 0.08);
  } else if (kind === 'gear') {
    playNote(440, 0, 0.14, 0.08);
    playNote(554.37, 0.09, 0.14, 0.08);
    playNote(659.25, 0.18, 0.16, 0.08);
    playNote(880, 0.28, 0.42, 0.09);
  }
}

export function triggerHaptic(pattern: number | number[], enabled: boolean): void {
  if (!enabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore unsupported vibration calls
  }
}
