import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Award,
  Bookmark,
  Brain,
  Calendar,
  Check,
  Compass,
  Flame,
  Gift,
  RotateCcw,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { BreakthroughModal } from './BreakthroughModal';
import {
  GEAR_TIERS,
  LOGO_COMPASS_SRC,
  LOGO_CREST_SRC,
  PILLAR_KEYS,
  PILLAR_META,
  deriveAchievements,
  deriveAdaptiveBrief,
  deriveDaySummary,
  deriveGearProgress,
  deriveGearUnlockDates,
  deriveStreak,
  deriveTotalXp,
  deriveXpByPillar,
  formatDateKey,
  playChime,
  triggerHaptic,
} from './gear-engine';
import { DayRecapCard, MonthMomentumCalendar, WeekMomentumStrip } from './MomentumCalendar';
import { OnboardingView } from './OnboardingView';
import { QUEST_CATALOG, getPillarQuests, getQuickWin } from './quest-catalog';
import { SessionRunnerModal } from './SessionRunnerModal';
import {
  buildDemoProgressState,
  createInitialAppState,
  loadAppState,
  saveAppState,
} from './storage';
import type {
  AppTab,
  CompletionEvent,
  GearTierSpec,
  LuffyAppState,
  OnboardingData,
  PillarKey,
  QuestSpec,
  SubView,
  TakeawayOption,
} from './types';

interface LuffyLarperAppProps {
  onBackToLanding: () => void;
}

function PillarGlyph({ pillar, size = 18 }: { pillar: PillarKey; size?: number }) {
  switch (pillar) {
    case 'mind':
      return <Brain size={size} />;
    case 'body':
      return <Activity size={size} />;
    case 'freedom':
      return <Compass size={size} />;
    case 'soul':
    default:
      return <Sparkles size={size} />;
  }
}

export function LuffyLarperApp({ onBackToLanding }: LuffyLarperAppProps) {
  const [state, setState] = useState<LuffyAppState>(() => loadAppState());
  const [todayKey, setTodayKey] = useState<string>(() => formatDateKey());
  const [tab, setTab] = useState<AppTab>('home');
  const [subView, setSubView] = useState<SubView>('none');
  const [activeQuest, setActiveQuest] = useState<QuestSpec | null>(null);
  const [breakthroughGear, setBreakthroughGear] = useState<GearTierSpec | null>(null);
  const [peekDate, setPeekDate] = useState<string | null>(null);
  const [xpPop, setXpPop] = useState<string>('');
  const [toast, setToast] = useState<string>('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [ladderView, setLadderView] = useState<'ranks' | 'forms'>('ranks');

  const logoSrc = state.settings.logoChoice === 'compass' ? LOGO_COMPASS_SRC : LOGO_CREST_SRC;

  // Persist locally
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Roll over date safely every minute and on window focus
  useEffect(() => {
    const syncDate = () => {
      const next = formatDateKey();
      setTodayKey((prev) => {
        if (prev !== next) {
          setState((s) => ({
            ...s,
            observedDates: Array.from(new Set([...s.observedDates, next])),
          }));
        }
        return next;
      });
    };
    window.addEventListener('focus', syncDate);
    const id = window.setInterval(syncDate, 60_000);
    return () => {
      window.removeEventListener('focus', syncDate);
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!xpPop) return;
    const t = window.setTimeout(() => setXpPop(''), 1400);
    return () => window.clearTimeout(t);
  }, [xpPop]);

  const totalXp = useMemo(() => deriveTotalXp(state.events), [state.events]);
  const xpByPillar = useMemo(() => deriveXpByPillar(state.events), [state.events]);
  const gearProgress = useMemo(() => deriveGearProgress(totalXp), [totalXp]);
  const streak = useMemo(() => deriveStreak(state.events, todayKey), [state.events, todayKey]);
  const brief = useMemo(() => deriveAdaptiveBrief(state, todayKey), [state, todayKey]);
  const achievements = useMemo(
    () => deriveAchievements(state.events, todayKey),
    [state.events, todayKey]
  );
  const unlockMap = useMemo(() => deriveGearUnlockDates(state.events), [state.events]);

  const todayEvents = useMemo(
    () => state.events.filter((e) => e.date === todayKey),
    [state.events, todayKey]
  );
  const completedQuestIdsToday = useMemo(
    () => new Set(todayEvents.map((e) => e.questId)),
    [todayEvents]
  );
  const todayPillarsDone = useMemo(
    () => new Set(todayEvents.filter((e) => e.kind !== 'bonus').map((e) => e.pillar)),
    [todayEvents]
  );
  const bonusAwardedToday = state.bonusAwardedDates.includes(todayKey);

  // Ordered lineup: least-practiced pillar first
  const dailyLineup = useMemo(() => {
    return brief.recommendedPillarOrder.map((pillar) => {
      const quests = getPillarQuests(pillar);
      // Pick first incomplete quest today, otherwise first quest
      const pick = quests.find((q) => !completedQuestIdsToday.has(q.id)) ?? quests[0];
      return pick;
    });
  }, [brief.recommendedPillarOrder, completedQuestIdsToday]);

  const nextRecommendedQuest =
    dailyLineup.find((q) => !completedQuestIdsToday.has(q.id)) ?? dailyLineup[0];

  const handleOnboardingComplete = (onboarding: OnboardingData) => {
    setState((prev) => ({
      ...prev,
      onboarding,
      observedDates: Array.from(new Set([...prev.observedDates, todayKey])),
    }));
  };

  const handleQuestComplete = ({
    quest,
    takeaway,
    customNote,
    pulse,
  }: {
    quest: QuestSpec;
    takeaway: TakeawayOption;
    customNote?: string;
    pulse: 'easy' | 'right' | 'hard';
  }) => {
    const currentDate = formatDateKey();
    setTodayKey(currentDate);
    setActiveQuest(null);

    const prevXp = deriveTotalXp(state.events);
    const prevGear = deriveGearProgress(prevXp).current;

    const alreadyDoneToday = state.events.some(
      (e) => e.date === currentDate && e.questId === quest.id
    );
    if (alreadyDoneToday) {
      setToast('Already claimed today—try another quest for more XP.');
      return;
    }

    const newEvent: CompletionEvent = {
      id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: currentDate,
      timestamp: Date.now(),
      questId: quest.id,
      title: quest.title,
      pillar: quest.pillar,
      xp: quest.xp,
      kind: quest.kind,
      takeawayLabel: takeaway.title,
      customNote,
      pulse,
    };

    const nextEvents = [...state.events, newEvent];
    const nextPillars = new Set(
      nextEvents
        .filter((e) => e.date === currentDate && e.kind !== 'bonus')
        .map((e) => e.pillar)
    );

    let bonusDates = state.bonusAwardedDates;
    let earnedBonus = false;
    if (nextPillars.size >= 4 && !bonusDates.includes(currentDate)) {
      earnedBonus = true;
      bonusDates = [...bonusDates, currentDate];
      nextEvents.push({
        id: `bonus-${currentDate}`,
        date: currentDate,
        timestamp: Date.now() + 1,
        questId: 'daily-bonus-4',
        title: '4/4 Daily Bonus Chest',
        pillar: 'mind',
        xp: 50,
        kind: 'bonus',
      });
    }

    const nextTotalXp = deriveTotalXp(nextEvents);
    const nextGear = deriveGearProgress(nextTotalXp).current;

    setState((prev) => ({
      ...prev,
      events: nextEvents,
      bonusAwardedDates: bonusDates,
      observedDates: Array.from(new Set([...prev.observedDates, currentDate])),
      takeaways: [
        {
          id: `tk-${Date.now()}`,
          date: currentDate,
          questId: quest.id,
          questTitle: quest.title,
          pillar: quest.pillar,
          label: takeaway.title,
          detail: takeaway.detail,
          customNote,
        },
        ...prev.takeaways,
      ],
      lastSeenGearId: nextGear.id,
    }));

    if (earnedBonus) {
      setXpPop(`+${quest.xp + 50} XP!`);
      setToast('4/4 Daily Bonus Chest opened! +50 Bonus XP');
      playChime('bonus', state.settings.soundEnabled);
      triggerHaptic([24, 32, 24, 32], state.settings.hapticsEnabled);
    } else {
      setXpPop(`+${quest.xp} XP`);
      setToast(`Saved "${takeaway.title}" to your Vault.`);
    }

    if (nextGear.id !== prevGear.id && nextGear.minXp > prevGear.minXp) {
      window.setTimeout(() => {
        playChime('gear', state.settings.soundEnabled);
        triggerHaptic([40, 28, 40, 28, 60], state.settings.hapticsEnabled);
        setBreakthroughGear(nextGear);
      }, 420);
    }
  };

  const handleUndoEvent = (eventId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== eventId),
    }));
    setToast('Quest undone and XP reversed.');
  };

  const handleLoadDemo = () => {
    setState((prev) => buildDemoProgressState(prev));
    playChime('bonus', state.settings.soundEnabled);
    setToast('Loaded 10-day demo progress (Gear II unlocked!).');
    setSubView('none');
    setTab('home');
  };

  const handleResetAll = () => {
    setState(createInitialAppState());
    setConfirmReset(false);
    setSubView('none');
    setTab('home');
    setToast('Progress reset to Day 1.');
  };

  if (!state.onboarding.completed) {
    return (
      <OnboardingView
        logoSrc={logoSrc}
        soundEnabled={state.settings.soundEnabled}
        hapticsEnabled={state.settings.hapticsEnabled}
        onComplete={handleOnboardingComplete}
        onLoadDemo={handleLoadDemo}
        onBackToLanding={onBackToLanding}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#0a0e17] text-[#faf6ee] pb-24">
      {/* Compact Sticky App Header */}
      <header className="sticky top-0 z-30 border-b border-[#1f2b40] bg-[#0a0e17]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-2 px-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={logoSrc}
              alt="Luffy Larper"
              className="h-8 w-8 shrink-0 rounded-lg border border-[#263248] object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0 leading-tight">
              <p className="m-0 truncate text-xs font-extrabold tracking-wide text-[#faf6ee]">
                {gearProgress.current.name.toUpperCase()}
              </p>
              <p className="m-0 text-[11px] font-bold text-[#f5c542] tabular-nums">
                {totalXp.toLocaleString()} XP
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSubView((v) => (v === 'calendar' ? 'none' : 'calendar'))}
              aria-label="Momentum calendar"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                subView === 'calendar'
                  ? 'border-[#f5c542] bg-[#f5c542]/15 text-[#f5c542]'
                  : 'border-transparent text-[#9fb0c8] hover:text-[#faf6ee]'
              }`}
            >
              <Calendar size={18} />
            </button>
            <button
              type="button"
              onClick={() => setSubView((v) => (v === 'vault' ? 'none' : 'vault'))}
              aria-label="Saved vault and badges"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                subView === 'vault'
                  ? 'border-[#f5c542] bg-[#f5c542]/15 text-[#f5c542]'
                  : 'border-transparent text-[#9fb0c8] hover:text-[#faf6ee]'
              }`}
            >
              <Bookmark size={18} />
            </button>
            <button
              type="button"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, soundEnabled: !prev.settings.soundEnabled },
                }))
              }
              aria-label={state.settings.soundEnabled ? 'Mute sound chimes' : 'Enable sound chimes'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#9fb0c8] hover:text-[#faf6ee]"
            >
              {state.settings.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button
              type="button"
              onClick={() => setSubView((v) => (v === 'settings' ? 'none' : 'settings'))}
              aria-label="Settings"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                subView === 'settings'
                  ? 'border-[#f5c542] bg-[#f5c542]/15 text-[#f5c542]'
                  : 'border-transparent text-[#9fb0c8] hover:text-[#faf6ee]'
              }`}
            >
              <Settings size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 pt-5">
        {subView !== 'none' ? (
          <div className="flex flex-col gap-5">
            <button
              type="button"
              onClick={() => setSubView('none')}
              className="inline-flex min-h-[40px] w-fit items-center gap-2 text-sm font-semibold text-[#9fb0c8] hover:text-[#faf6ee]"
            >
              <ArrowLeft size={16} /> Back to {tab === 'home' ? 'Gear Home' : PILLAR_META[tab].label}
            </button>

            {subView === 'calendar' && (
              <>
                <h1 className="m-0 text-3xl font-bold tracking-tight">Momentum Calendar</h1>
                <MonthMomentumCalendar
                  events={state.events}
                  todayKey={todayKey}
                  onUndoEvent={handleUndoEvent}
                />
              </>
            )}

            {subView === 'vault' && (
              <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4 rounded-2xl border border-[#263248] bg-[#111827] p-4">
                  <div
                    className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-[#0a0e17] p-0.5"
                    style={{
                      borderColor: gearProgress.current.accent,
                      boxShadow: `0 6px 20px ${gearProgress.current.accent}33`,
                    }}
                  >
                    <img
                      src={gearProgress.current.rankBadge}
                      alt={`${gearProgress.current.name} rank emblem`}
                      className="h-full w-full rounded-[10px] object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0">
                    <p
                      className="m-0 text-[11px] font-extrabold tracking-widest"
                      style={{ color: gearProgress.current.accent }}
                    >
                      CURRENT RANK · {gearProgress.current.code}
                    </p>
                    <h1 className="m-0 text-2xl font-black tracking-tight sm:text-3xl">
                      {gearProgress.current.name} Vault
                    </h1>
                  </div>
                </div>

                <section>
                  <h2 className="m-0 mb-3 text-xs font-bold tracking-widest text-[#9fb0c8]">
                    ACHIEVEMENTS
                  </h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {achievements.map((badge) => (
                      <div
                        key={badge.id}
                        className={`flex items-start gap-3 rounded-xl border p-4 ${
                          badge.earned
                            ? 'border-[#f5c542]/60 bg-[#f5c542]/10'
                            : 'border-[#263248] bg-[#111827]'
                        }`}
                      >
                        <Award
                          size={20}
                          className={badge.earned ? 'shrink-0 text-[#f5c542]' : 'shrink-0 text-[#5d6f8c]'}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#faf6ee]">{badge.title}</span>
                            <span className="text-xs font-bold text-[#9fb0c8] tabular-nums">
                              {badge.progress}/{badge.target}
                            </span>
                          </div>
                          <p className="m-0 mt-0.5 text-xs text-[#9fb0c8]">{badge.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section>
                  <h2 className="m-0 mb-3 text-xs font-bold tracking-widest text-[#9fb0c8]">
                    SAVED TAKEAWAY CARDS ({state.takeaways.length})
                  </h2>
                  {state.takeaways.length === 0 ? (
                    <div className="rounded-xl border border-[#263248] bg-[#111827] p-5 text-sm text-[#9fb0c8]">
                      Complete a quest and tap a takeaway card—your personal playbook collects here.
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {state.takeaways.map((tk) => (
                        <div
                          key={tk.id}
                          className="rounded-xl border border-[#263248] bg-[#111827] p-4"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span
                              className="font-bold"
                              style={{ color: PILLAR_META[tk.pillar].color }}
                            >
                              {PILLAR_META[tk.pillar].label.toUpperCase()}
                            </span>
                            <span className="text-[#6f819d] tabular-nums">{tk.date}</span>
                          </div>
                          <p className="m-0 mt-1.5 text-base font-bold text-[#faf6ee]">{tk.label}</p>
                          <p className="m-0 mt-1 text-xs text-[#b4c2d6]">{tk.detail}</p>
                          {tk.customNote && (
                            <p className="m-0 mt-2 border-t border-[#1f2b40] pt-2 text-xs italic text-[#c5d1e2]">
                              “{tk.customNote}”
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {subView === 'settings' && (
              <div className="flex flex-col gap-5">
                <h1 className="m-0 text-3xl font-bold tracking-tight">Settings</h1>

                {/* Logo picker so owner can preview Concept A vs Concept B live */}
                <div className="rounded-2xl border border-[#263248] bg-[#111827] p-5">
                  <p className="m-0 mb-3 text-xs font-bold tracking-widest text-[#9fb0c8]">
                    APP LOGO CONCEPT
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'crest' as const, label: 'Concept A · Crest', src: LOGO_CREST_SRC },
                      { id: 'compass' as const, label: 'Concept B · Compass', src: LOGO_COMPASS_SRC },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, logoChoice: opt.id },
                          }))
                        }
                        className={`flex flex-col items-center gap-2 rounded-xl border p-3 transition-all ${
                          state.settings.logoChoice === opt.id
                            ? 'border-[#f5c542] bg-[#f5c542]/12'
                            : 'border-[#263248] bg-[#0a0e17]'
                        }`}
                      >
                        <img
                          src={opt.src}
                          alt={opt.label}
                          className="h-16 w-16 rounded-xl object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-xs font-bold text-[#faf6ee]">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Audio / Haptics */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, soundEnabled: !prev.settings.soundEnabled },
                      }))
                    }
                    className="flex min-h-[56px] items-center justify-between rounded-xl border border-[#263248] bg-[#111827] px-4 text-sm font-semibold"
                  >
                    <span>Game sound chimes</span>
                    <span className={state.settings.soundEnabled ? 'text-[#f5c542]' : 'text-[#6f819d]'}>
                      {state.settings.soundEnabled ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, hapticsEnabled: !prev.settings.hapticsEnabled },
                      }))
                    }
                    className="flex min-h-[56px] items-center justify-between rounded-xl border border-[#263248] bg-[#111827] px-4 text-sm font-semibold"
                  >
                    <span>Tap haptics</span>
                    <span className={state.settings.hapticsEnabled ? 'text-[#f5c542]' : 'text-[#6f819d]'}>
                      {state.settings.hapticsEnabled ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>

                {/* Tools */}
                <div className="flex flex-col gap-3 rounded-2xl border border-[#263248] bg-[#111827] p-5">
                  <button
                    type="button"
                    onClick={handleLoadDemo}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#f5c542]/50 bg-[#f5c542]/10 text-sm font-bold text-[#f5c542]"
                  >
                    <Sparkles size={16} /> Load 10-day demo calendar & Gear II
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        onboarding: { ...prev.onboarding, completed: false },
                      }))
                    }
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#263248] bg-[#0a0e17] text-sm font-semibold text-[#faf6ee]"
                  >
                    <RotateCcw size={15} /> Redo 6-tap onboarding
                  </button>
                  <button
                    type="button"
                    onClick={onBackToLanding}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#263248] bg-[#0a0e17] text-sm font-semibold text-[#c5d1e2]"
                  >
                    <ArrowLeft size={15} /> Back to landing page
                  </button>

                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="min-h-[44px] text-xs font-semibold text-[#ff8e96]"
                    >
                      Reset all saved progress
                    </button>
                  ) : (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#e63946]/60 bg-[#e63946]/12 p-3">
                      <span className="text-xs font-semibold text-[#faf6ee]">Clear all XP & history?</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#c5d1e2]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleResetAll}
                          className="rounded-lg bg-[#e63946] px-3 py-1.5 text-xs font-bold text-[#faf6ee]"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : tab === 'home' ? (
          <div className="flex flex-col gap-5">
            {/* Gear Hero Card */}
            <section className="relative overflow-hidden rounded-2xl border border-[#2b3a55] bg-[#111827] shadow-2xl">
              <div className="grid grid-cols-1 md:grid-cols-[1fr_240px]">
                <div className="flex flex-col justify-between gap-5 p-5 sm:p-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold tracking-widest text-[#f5c542]">
                        {gearProgress.current.code} · ACTIVE FORM
                      </span>
                      <span
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold tabular-nums"
                        style={{ color: streak.flameColor }}
                      >
                        <Flame size={15} /> {streak.current}d {streak.flameLabel}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center gap-3.5">
                      <div
                        className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-[#0a0e17] p-0.5 sm:h-[72px] sm:w-[72px]"
                        style={{
                          borderColor: gearProgress.current.accent,
                          boxShadow: `0 8px 24px ${gearProgress.current.accent}33`,
                        }}
                      >
                        <img
                          src={gearProgress.current.rankBadge}
                          alt={`${gearProgress.current.name} rank emblem`}
                          className="h-full w-full rounded-[10px] object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="min-w-0">
                        <h1 className="m-0 text-4xl font-black leading-none tracking-tight sm:text-5xl">
                          {gearProgress.current.name}
                        </h1>
                        <p className="m-0 mt-1.5 text-sm text-[#c5d1e2]">
                          {gearProgress.current.tagline}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Live XP Bar */}
                  <div>
                    <div className="mb-2 flex items-baseline justify-between gap-2 text-xs font-bold tabular-nums">
                      <span className="text-[#faf6ee]">{totalXp.toLocaleString()} XP</span>
                      <span className="text-[#9fb0c8]">
                        {gearProgress.isPeak
                          ? 'Peak Gear Reached'
                          : `${gearProgress.remainingToNext.toLocaleString()} XP to ${gearProgress.next?.name}`}
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[#1f2b40]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#e63946] to-[#f5c542] transition-all duration-500"
                        style={{ width: `${Math.max(4, gearProgress.progressPct)}%` }}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveQuest(nextRecommendedQuest)}
                      className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#f5c542] px-5 text-sm font-bold text-[#111318] transition-transform hover:brightness-105 active:scale-[0.98]"
                    >
                      <Zap size={17} /> Start {nextRecommendedQuest.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const qw = getQuickWin(nextRecommendedQuest.pillar);
                        if (qw) setActiveQuest(qw);
                      }}
                      className="inline-flex min-h-[50px] items-center justify-center gap-1.5 rounded-xl border border-[#32415c] bg-[#0a0e17] px-4 text-xs font-bold text-[#faf6ee] hover:border-[#f5c542]"
                    >
                      2-min Quick Win
                    </button>
                  </div>
                </div>

                {/* Form Artwork */}
                <div className="relative h-52 overflow-hidden md:h-auto">
                  <img
                    src={gearProgress.current.image}
                    alt={`${gearProgress.current.name} original anime form`}
                    className="h-full w-full object-cover object-top"
                    referrerPolicy="no-referrer"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111827] via-transparent to-transparent md:bg-gradient-to-r" />
                  <button
                    type="button"
                    onClick={() => setBreakthroughGear(gearProgress.current)}
                    className="absolute bottom-3 right-3 rounded-lg border border-[#f5c542]/60 bg-[#0a0e17]/85 px-3 py-1.5 text-[11px] font-bold text-[#f5c542] backdrop-blur-sm hover:bg-[#172133]"
                  >
                    Share card
                  </button>
                </div>
              </div>
            </section>

            {/* 7-Day Momentum Calendar Strip */}
            <WeekMomentumStrip
              events={state.events}
              todayKey={todayKey}
              onSelectDate={(dk) => setPeekDate((prev) => (prev === dk ? null : dk))}
              onOpenFullCalendar={() => setSubView('calendar')}
            />

            {peekDate && (
              <DayRecapCard
                summary={deriveDaySummary(peekDate, state.events, unlockMap)}
                onClose={() => setPeekDate(null)}
                onUndoEvent={handleUndoEvent}
              />
            )}

            {/* 4/4 Daily Bonus Chest + Adaptive Brief */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div
                className={`flex items-center justify-between gap-3 rounded-2xl border p-4 ${
                  bonusAwardedToday
                    ? 'border-[#f5c542] bg-[#f5c542]/12'
                    : 'border-[#263248] bg-[#111827]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                    style={{
                      borderColor: bonusAwardedToday ? '#f5c542' : '#32415c',
                      color: bonusAwardedToday ? '#f5c542' : '#9fb0c8',
                      background: bonusAwardedToday ? 'rgba(245,197,66,0.16)' : '#0a0e17',
                    }}
                  >
                    <Gift size={20} />
                  </span>
                  <div>
                    <p className="m-0 text-sm font-bold text-[#faf6ee]">
                      {bonusAwardedToday ? 'Bonus Chest Opened!' : '4/4 Daily Bonus Chest'}
                    </p>
                    <p className="m-0 text-xs text-[#9fb0c8]">
                      {bonusAwardedToday
                        ? '+50 Bonus XP claimed today'
                        : 'Finish 1 win in each pillar for +50 XP'}
                    </p>
                  </div>
                </div>
                <span className="text-lg font-black tabular-nums text-[#f5c542]">
                  {todayPillarsDone.size}/4
                </span>
              </div>

              <div className="flex flex-col justify-center rounded-2xl border border-[#263248] bg-[#111827] p-4">
                <p
                  className="m-0 text-xs font-extrabold tracking-widest"
                  style={{ color: brief.color }}
                >
                  {brief.label.toUpperCase()}
                </p>
                <p className="m-0 mt-1 text-sm text-[#c5d1e2]">{brief.detail}</p>
              </div>
            </div>

            {/* Today's 4-Pillar Quest Lineup */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="m-0 text-xs font-bold tracking-widest text-[#9fb0c8]">
                  TODAY’S QUESTS
                </h2>
                <span className="text-xs text-[#6f819d]">Tap-first · no essays</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {dailyLineup.map((quest) => {
                  const pMeta = PILLAR_META[quest.pillar];
                  const done = completedQuestIdsToday.has(quest.id);
                  return (
                    <button
                      key={quest.id}
                      type="button"
                      onClick={() => setActiveQuest(quest)}
                      className={`flex min-h-[104px] flex-col justify-between rounded-2xl border p-4 text-left transition-all active:scale-[0.98] ${
                        done
                          ? 'border-[#2f5244] bg-[#101c1a]'
                          : 'border-[#263248] bg-[#111827] hover:border-[#3b4f72]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 text-xs font-bold"
                          style={{ color: pMeta.color }}
                        >
                          <PillarGlyph pillar={quest.pillar} size={15} />
                          {pMeta.label.toUpperCase()}
                        </span>
                        <span className="text-xs font-bold tabular-nums text-[#f5c542]">
                          {done ? (
                            <span className="inline-flex items-center gap-1 text-[#4cd6b0]">
                              <Check size={14} /> Done
                            </span>
                          ) : (
                            `+${quest.xp} XP`
                          )}
                        </span>
                      </div>
                      <div className="mt-2">
                        <p className="m-0 text-base font-bold text-[#faf6ee]">{quest.title}</p>
                        <p className="m-0 mt-0.5 text-xs text-[#9fb0c8]">
                          {quest.subtitle} · {quest.minutes} min
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* All 5 Gears Visual Strip */}
            <section className="pt-2">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="m-0 text-xs font-bold tracking-widest text-[#9fb0c8]">
                  GEAR LADDER
                </h2>
                <div
                  className="inline-flex rounded-lg border border-[#263248] bg-[#111827] p-0.5"
                  role="group"
                  aria-label="Gear ladder display mode"
                >
                  <button
                    type="button"
                    onClick={() => setLadderView('ranks')}
                    className={`rounded-md px-2.5 py-1 text-[10px] font-bold tracking-wide transition-colors ${
                      ladderView === 'ranks'
                        ? 'bg-[#f5c542] text-[#111318]'
                        : 'text-[#9fb0c8] hover:text-[#faf6ee]'
                    }`}
                  >
                    Ranks
                  </button>
                  <button
                    type="button"
                    onClick={() => setLadderView('forms')}
                    className={`rounded-md px-2.5 py-1 text-[10px] font-bold tracking-wide transition-colors ${
                      ladderView === 'forms'
                        ? 'bg-[#f5c542] text-[#111318]'
                        : 'text-[#9fb0c8] hover:text-[#faf6ee]'
                    }`}
                  >
                    Forms
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {GEAR_TIERS.map((g) => {
                  const unlocked = totalXp >= g.minXp;
                  const active = gearProgress.current.id === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => unlocked && setBreakthroughGear(g)}
                      className={`overflow-hidden rounded-xl border bg-[#0a0e17] text-center transition-all ${
                        active
                          ? 'border-[#f5c542] shadow-lg'
                          : unlocked
                            ? 'border-[#3b4f72]'
                            : 'border-[#1f2b40] opacity-55'
                      }`}
                      style={
                        active ? { boxShadow: `0 6px 20px ${g.accent}33` } : undefined
                      }
                    >
                      {ladderView === 'ranks' ? (
                        <div className="aspect-square w-full overflow-hidden bg-[#0a0e17] p-1">
                          <img
                            src={g.rankBadge}
                            alt={`${g.name} rank emblem`}
                            className="h-full w-full rounded-lg object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ) : (
                        <img
                          src={g.image}
                          alt={g.name}
                          className="aspect-[3/4] w-full object-cover object-top"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div className="bg-[#111827] py-1.5">
                        <p className="m-0 text-[10px] font-bold text-[#faf6ee]">{g.name}</p>
                        <p className="m-0 text-[9px] text-[#9fb0c8] tabular-nums">
                          {g.minXp.toLocaleString()}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        ) : (
          /* Dedicated Pillar Tab */
          <div className="flex flex-col gap-5">
            {(() => {
              const pMeta = PILLAR_META[tab];
              const pXp = xpByPillar[tab];
              const quests = QUEST_CATALOG.filter((q) => q.pillar === tab);
              const savedHere = state.takeaways.filter((t) => t.pillar === tab);

              return (
                <>
                  <div className="rounded-2xl border border-[#263248] bg-[#111827] p-6">
                    <div className="flex items-center justify-between gap-4">
                      <span
                        className="inline-flex h-12 w-12 items-center justify-center rounded-xl border"
                        style={{
                          color: pMeta.color,
                          borderColor: `${pMeta.color}66`,
                          background: `${pMeta.color}18`,
                        }}
                      >
                        <PillarGlyph pillar={tab} size={22} />
                      </span>
                      <span
                        className="text-2xl font-black tabular-nums"
                        style={{ color: pMeta.color }}
                      >
                        {pXp.toLocaleString()} XP
                      </span>
                    </div>
                    <h1 className="m-0 mt-4 text-3xl font-bold tracking-tight">{pMeta.label}</h1>
                    <p className="m-0 mt-1 text-sm text-[#c5d1e2]">{pMeta.tagline}</p>
                  </div>

                  <div className="grid gap-3">
                    {quests.map((quest) => {
                      const done = completedQuestIdsToday.has(quest.id);
                      return (
                        <button
                          key={quest.id}
                          type="button"
                          onClick={() => setActiveQuest(quest)}
                          className={`flex min-h-[82px] items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all active:scale-[0.98] ${
                            done
                              ? 'border-[#2f5244] bg-[#101c1a]'
                              : 'border-[#263248] bg-[#111827] hover:border-[#3b4f72]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="m-0 text-xs font-bold tracking-widest text-[#9fb0c8]">
                              {quest.difficultyTag} · {quest.minutes} MIN
                            </p>
                            <p className="m-0 mt-1 text-base font-bold text-[#faf6ee]">
                              {quest.title}
                            </p>
                            <p className="m-0 mt-0.5 text-xs text-[#9fb0c8]">{quest.subtitle}</p>
                          </div>
                          <span className="shrink-0 text-sm font-extrabold tabular-nums text-[#f5c542]">
                            {done ? 'Done ✓' : `+${quest.xp} XP`}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {savedHere.length > 0 && (
                    <div className="pt-2">
                      <h2 className="m-0 mb-3 text-xs font-bold tracking-widest text-[#9fb0c8]">
                        SAVED {pMeta.label.toUpperCase()} CARDS
                      </h2>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {savedHere.slice(0, 4).map((tk) => (
                          <div
                            key={tk.id}
                            className="rounded-xl border border-[#263248] bg-[#111827] p-4"
                          >
                            <p className="m-0 text-sm font-bold text-[#faf6ee]">{tk.label}</p>
                            <p className="m-0 mt-1 text-xs text-[#9fb0c8]">{tk.detail}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        )}
      </main>

      {/* Bottom 5-Tab Thumb-Zone Nav */}
      <nav
        aria-label="Primary app navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#1f2b40] bg-[#0a0e17]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto grid h-16 max-w-4xl grid-cols-5 items-center px-1">
          {(
            [
              { id: 'home', label: 'Gear', icon: <Flame size={20} />, color: '#f5c542' },
              { id: 'mind', label: 'Mind', icon: <Brain size={20} />, color: '#38bdf8' },
              { id: 'body', label: 'Body', icon: <Activity size={20} />, color: '#f25c66' },
              { id: 'freedom', label: 'Money', icon: <Compass size={20} />, color: '#f5c542' },
              { id: 'soul', label: 'Soul', icon: <Sparkles size={20} />, color: '#a78bfa' },
            ] as const
          ).map((item) => {
            const active = subView === 'none' && tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playChime('tap', state.settings.soundEnabled);
                  setSubView('none');
                  setTab(item.id);
                }}
                className="flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors"
                style={{ color: active ? item.color : '#8b9db8' }}
              >
                {item.icon}
                <span className="text-[10px] font-bold tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Quest Runner Modal */}
      {activeQuest && (
        <SessionRunnerModal
          quest={activeQuest}
          soundEnabled={state.settings.soundEnabled}
          hapticsEnabled={state.settings.hapticsEnabled}
          onClose={() => setActiveQuest(null)}
          onComplete={handleQuestComplete}
        />
      )}

      {/* Gear Breakthrough / Story Share Modal */}
      {breakthroughGear && (
        <BreakthroughModal
          gear={breakthroughGear}
          totalXp={totalXp}
          streakDays={streak.current}
          onClose={() => setBreakthroughGear(null)}
        />
      )}

      {/* Floating +XP Burst */}
      {xpPop && (
        <div
          className="pointer-events-none fixed left-1/2 top-20 z-50 -translate-x-1/2 animate-bounce rounded-xl border border-[#f5c542] bg-[#0a0e17]/95 px-5 py-2.5 text-xl font-black text-[#f5c542] shadow-2xl tabular-nums"
          aria-live="polite"
        >
          {xpPop}
        </div>
      )}

      {/* Status Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-xl border border-[#f5c542]/60 bg-[#172133] px-4 py-2.5 text-xs font-semibold text-[#faf6ee] shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
