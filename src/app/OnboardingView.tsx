import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Flame, Sparkles, Zap } from 'lucide-react';
import { GEAR_TIERS, PILLAR_KEYS, PILLAR_META, playChime, triggerHaptic } from './gear-engine';
import type { OnboardingData, PillarKey } from './types';

interface OnboardingViewProps {
  logoSrc: string;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  onComplete: (data: OnboardingData) => void;
  onLoadDemo: () => void;
  onBackToLanding: () => void;
}

const STEPS = [
  { key: 'goal', title: 'What matters most right now?', subtitle: 'One tap to set your compass.' },
  { key: 'archetype', title: 'Pick your starting build', subtitle: 'Purely how we frame your daily quests.' },
  { key: 'blocker', title: 'What usually breaks your streak?', subtitle: 'So your plan adapts around it.' },
  { key: 'pillars', title: 'Pick up to 2 priority pillars', subtitle: 'All 4 earn XP toward your next Gear.' },
  { key: 'ability', title: 'Starting level & body safety', subtitle: 'Movement stays safely inside your limit.' },
  { key: 'time', title: 'Daily time budget', subtitle: 'You can change this anytime.' },
] as const;

export function OnboardingView({
  logoSrc,
  soundEnabled,
  hapticsEnabled,
  onComplete,
  onLoadDemo,
  onBackToLanding,
}: OnboardingViewProps) {
  const [step, setStep] = useState<number>(-1); // -1 = intro, 0..5 = questions, 6 = preview
  const [data, setData] = useState<OnboardingData>({
    completed: false,
    priorityPillars: ['mind', 'body'],
    movementLimit: 'none',
    ability: 'starting',
    timeBudget: 'twenty',
  });

  const feedback = () => {
    playChime('tap', soundEnabled);
    triggerHaptic(12, hapticsEnabled);
  };

  const togglePriority = (pillar: PillarKey) => {
    feedback();
    setData((prev) => {
      const exists = prev.priorityPillars.includes(pillar);
      if (exists) {
        const next = prev.priorityPillars.filter((p) => p !== pillar);
        return { ...prev, priorityPillars: next.length ? next : [pillar] };
      }
      if (prev.priorityPillars.length < 2) {
        return { ...prev, priorityPillars: [...prev.priorityPillars, pillar] };
      }
      return { ...prev, priorityPillars: [prev.priorityPillars[1], pillar] };
    });
  };

  const pickAndAdvance = (patch: Partial<OnboardingData>) => {
    feedback();
    setData((prev) => ({ ...prev, ...patch }));
    window.setTimeout(() => setStep((s) => Math.min(6, s + 1)), 120);
  };

  if (step === -1) {
    return (
      <div className="min-h-[100dvh] bg-[#0a0e17] text-[#faf6ee] flex flex-col">
        <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-4">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#9fb0c8] hover:text-[#faf6ee] transition-colors"
          >
            <ArrowLeft size={16} /> Landing
          </button>
          <button
            type="button"
            onClick={onLoadDemo}
            className="min-h-[44px] text-xs font-semibold text-[#f5c542] hover:text-[#ffe082] transition-colors"
          >
            Load 10-day demo
          </button>
        </header>

        <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-8 px-5 pb-12 pt-4 md:grid-cols-2">
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <img
                src={logoSrc}
                alt="Luffy Larper logo"
                className="h-12 w-12 rounded-xl border border-[#263248] object-cover"
                referrerPolicy="no-referrer"
              />
              <span className="text-sm font-extrabold tracking-wide text-[#faf6ee]">
                LUFFY LARPER
              </span>
            </div>
            <h1 className="m-0 text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
              Train IRL.
              <br />
              <span className="font-serif italic font-normal text-[#f5c542]">Unlock every Gear.</span>
            </h1>
            <p className="m-0 max-w-md text-base leading-relaxed text-[#b4c2d6]">
              Level up your mind, body, and bank account. Six quick taps, zero typing, and your
              first daily quests are ready.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  feedback();
                  setStep(0);
                }}
                className="inline-flex min-h-[52px] items-center justify-center gap-3 rounded-lg bg-[#f5c542] px-7 text-sm font-bold text-[#111318] transition-transform hover:brightness-105 active:scale-[0.98]"
              >
                Start 6-tap setup <ArrowRight size={18} />
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[#263248] bg-[#111827] aspect-[4/5] max-h-[500px] w-full">
            <img
              src={GEAR_TIERS[0].image}
              alt="Base Form original anime-inspired illustration"
              className="h-full w-full object-cover object-top"
              referrerPolicy="no-referrer"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0e17] via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
              <div>
                <p className="m-0 text-xs font-bold tracking-widest text-[#f5c542]">STARTING FORM</p>
                <p className="m-0 mt-1 text-2xl font-bold text-[#faf6ee]">Base · 0 XP</p>
              </div>
              <span className="text-xs font-semibold text-[#c5d1e2] tabular-nums">
                Gear V at 7,000 XP
              </span>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (step === 6) {
    const minutesLabel = data.timeBudget === 'ten' ? '10 min' : data.timeBudget === 'forty' ? '40 min' : '20 min';
    const estDays = data.timeBudget === 'ten' ? '6–8' : data.timeBudget === 'forty' ? '3–4' : '4–6';

    return (
      <div className="min-h-[100dvh] bg-[#0a0e17] text-[#faf6ee] flex flex-col">
        <header className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 py-4">
          <button
            type="button"
            onClick={() => setStep(5)}
            className="inline-flex min-h-[44px] items-center gap-2 text-sm text-[#9fb0c8] hover:text-[#faf6ee]"
          >
            <ArrowLeft size={16} /> Back
          </button>
          <span className="text-xs font-bold tracking-widest text-[#f5c542]">PLAN READY</span>
        </header>

        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-5 pb-12 pt-4">
          <div>
            <h2 className="m-0 text-3xl font-bold tracking-tight">Your Base Form is set.</h2>
            <p className="m-0 mt-2 text-sm text-[#b4c2d6]">
              No essays. No guilt screens. Hit one quest or a 2-minute Quick Win to light up today
              on your calendar.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#263248] bg-[#111827] p-4">
              <p className="m-0 text-xs font-semibold text-[#9fb0c8]">Daily Pace</p>
              <p className="m-0 mt-1 text-2xl font-bold tabular-nums">{minutesLabel}</p>
            </div>
            <div className="rounded-xl border border-[#263248] bg-[#111827] p-4">
              <p className="m-0 text-xs font-semibold text-[#9fb0c8]">First Milestone</p>
              <p className="m-0 mt-1 text-2xl font-bold text-[#f5c542] tabular-nums">Gear II</p>
            </div>
            <div className="rounded-xl border border-[#263248] bg-[#111827] p-4">
              <p className="m-0 text-xs font-semibold text-[#9fb0c8]">Est. Time</p>
              <p className="m-0 mt-1 text-2xl font-bold tabular-nums">{estDays} days</p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#263248] bg-[#111827] p-5">
            <p className="m-0 mb-3 text-xs font-bold tracking-widest text-[#9fb0c8]">
              PRIORITY PILLARS
            </p>
            <div className="flex flex-wrap gap-3">
              {data.priorityPillars.map((pk) => (
                <div
                  key={pk}
                  className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold"
                  style={{
                    borderColor: `${PILLAR_META[pk].color}66`,
                    color: PILLAR_META[pk].color,
                    background: `${PILLAR_META[pk].color}14`,
                  }}
                >
                  <Sparkles size={14} /> {PILLAR_META[pk].label}
                </div>
              ))}
            </div>
            <p className="m-0 mt-4 text-xs text-[#9fb0c8]">
              Hit all 4 pillars in a single day to crack open the{' '}
              <span className="font-bold text-[#f5c542]">+50 XP Daily Bonus Chest</span>.
            </p>
          </div>

          <div className="mt-auto flex flex-col gap-3 pt-4">
            <button
              type="button"
              onClick={() => {
                playChime('complete', soundEnabled);
                triggerHaptic([18, 25, 18], hapticsEnabled);
                onComplete({ ...data, completed: true });
              }}
              className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#f5c542] px-6 text-base font-bold text-[#111318] transition-transform hover:brightness-105 active:scale-[0.98]"
            >
              <Flame size={18} /> Enter Luffy Larper
            </button>
          </div>
        </main>
      </div>
    );
  }

  const currentMeta = STEPS[step];
  const progressPct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-[100dvh] bg-[#0a0e17] text-[#faf6ee] flex flex-col">
      <header className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-5 py-4">
        <button
          type="button"
          onClick={() => setStep((s) => s - 1)}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm text-[#9fb0c8] hover:text-[#faf6ee]"
        >
          <ArrowLeft size={16} /> Back
        </button>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#172133]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#e63946] to-[#f5c542] transition-transform duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="text-xs font-bold text-[#9fb0c8] tabular-nums">
          {step + 1}/{STEPS.length}
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-5 pb-10 pt-4">
        <div>
          <h2 className="m-0 text-3xl font-bold tracking-tight">{currentMeta.title}</h2>
          <p className="m-0 mt-2 text-sm text-[#9fb0c8]">{currentMeta.subtitle}</p>
        </div>

        {step === 0 && (
          <div className="grid gap-3">
            {[
              { id: 'discipline', label: 'Unbreakable discipline', desc: 'Stop quitting on day three.' },
              { id: 'energy', label: 'Energy & strength', desc: 'Wake up sharp and move daily.' },
              { id: 'autonomy', label: 'More income & freedom', desc: 'Build skills and real leverage.' },
              { id: 'meaning', label: 'Calm & clear direction', desc: 'Feel proud of how you live.' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => pickAndAdvance({ goal: opt.id as OnboardingData['goal'] })}
                className={`flex min-h-[68px] w-full flex-col items-start justify-center rounded-xl border p-4 text-left transition-all active:scale-[0.98] ${
                  data.goal === opt.id
                    ? 'border-[#f5c542] bg-[#f5c542]/12'
                    : 'border-[#263248] bg-[#111827] hover:border-[#3b4f72]'
                }`}
              >
                <span className="text-base font-bold text-[#faf6ee]">{opt.label}</span>
                <span className="mt-0.5 text-xs text-[#9fb0c8]">{opt.desc}</span>
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-3">
            {[
              { id: 'builder', label: 'Builder', desc: 'Ship projects, grow income, turn ideas real.' },
              { id: 'guardian', label: 'Protector', desc: 'Strong body, rock-solid discipline, steady calm.' },
              { id: 'scholar', label: 'Strategist', desc: 'Razor focus, sharp decisions, fast learning.' },
              { id: 'pilgrim', label: 'Compass', desc: 'Values first, quiet integrity, zero wasted days.' },
              { id: 'sovereign', label: 'All-Rounder', desc: 'Balanced climb across every single Gear.' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => pickAndAdvance({ archetype: opt.id as OnboardingData['archetype'] })}
                className={`flex min-h-[64px] w-full flex-col items-start justify-center rounded-xl border p-4 text-left transition-all active:scale-[0.98] ${
                  data.archetype === opt.id
                    ? 'border-[#f5c542] bg-[#f5c542]/12'
                    : 'border-[#263248] bg-[#111827] hover:border-[#3b4f72]'
                }`}
              >
                <span className="text-base font-bold text-[#faf6ee]">{opt.label}</span>
                <span className="mt-0.5 text-xs text-[#9fb0c8]">{opt.desc}</span>
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-3">
            {[
              { id: 'distraction', label: 'Phone scrolling & distractions' },
              { id: 'energy', label: 'Low energy or bad sleep' },
              { id: 'overwhelm', label: 'Too many goals at once' },
              { id: 'clarity', label: 'Not knowing what to do first' },
              { id: 'belief', label: 'Starting strong then doubting myself' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => pickAndAdvance({ blocker: opt.id as OnboardingData['blocker'] })}
                className={`flex min-h-[58px] w-full items-center justify-between rounded-xl border px-4 text-left text-base font-semibold transition-all active:scale-[0.98] ${
                  data.blocker === opt.id
                    ? 'border-[#f5c542] bg-[#f5c542]/12'
                    : 'border-[#263248] bg-[#111827] hover:border-[#3b4f72]'
                }`}
              >
                {opt.label}
                {data.blocker === opt.id && <Check size={18} className="text-[#f5c542]" />}
              </button>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {PILLAR_KEYS.map((pk) => {
                const meta = PILLAR_META[pk];
                const selected = data.priorityPillars.includes(pk);
                return (
                  <button
                    key={pk}
                    type="button"
                    onClick={() => togglePriority(pk)}
                    className={`flex min-h-[82px] flex-col items-start justify-center rounded-xl border p-4 text-left transition-all active:scale-[0.98] ${
                      selected
                        ? 'bg-[#172133]'
                        : 'border-[#263248] bg-[#111827] hover:border-[#3b4f72]'
                    }`}
                    style={selected ? { borderColor: meta.color } : undefined}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-base font-bold" style={{ color: selected ? meta.color : '#faf6ee' }}>
                        {meta.label}
                      </span>
                      {selected && <Check size={18} style={{ color: meta.color }} />}
                    </div>
                    <span className="mt-1 text-xs text-[#9fb0c8]">{meta.subtitle}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                feedback();
                setStep(4);
              }}
              className="mt-2 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#f5c542] text-sm font-bold text-[#111318]"
            >
              Continue <ArrowRight size={17} />
            </button>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-6">
            <div>
              <p className="m-0 mb-2 text-xs font-bold tracking-widest text-[#9fb0c8]">
                STARTING LEVEL
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'starting', label: 'Starting' },
                  { id: 'building', label: 'Building' },
                  { id: 'advanced', label: 'Advanced' },
                ].map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => {
                      feedback();
                      setData((prev) => ({ ...prev, ability: lvl.id as OnboardingData['ability'] }));
                    }}
                    className={`min-h-[50px] rounded-xl border text-sm font-bold transition-all ${
                      data.ability === lvl.id
                        ? 'border-[#f5c542] bg-[#f5c542]/15 text-[#f5c542]'
                        : 'border-[#263248] bg-[#111827] text-[#c5d1e2]'
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="m-0 mb-2 text-xs font-bold tracking-widest text-[#9fb0c8]">
                ANY MOVEMENT LIMIT?
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'none', label: 'No limits' },
                  { id: 'knees', label: 'Protect knees' },
                  { id: 'back', label: 'Protect back' },
                  { id: 'shoulders', label: 'Protect shoulders' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      feedback();
                      setData((prev) => ({
                        ...prev,
                        movementLimit: m.id as OnboardingData['movementLimit'],
                      }));
                    }}
                    className={`min-h-[50px] rounded-xl border text-sm font-semibold transition-all ${
                      data.movementLimit === m.id
                        ? 'border-[#f25c66] bg-[#f25c66]/15 text-[#faf6ee]'
                        : 'border-[#263248] bg-[#111827] text-[#c5d1e2]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                feedback();
                setStep(5);
              }}
              className="mt-2 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#f5c542] text-sm font-bold text-[#111318]"
            >
              Continue <ArrowRight size={17} />
            </button>
          </div>
        )}

        {step === 5 && (
          <div className="grid gap-3">
            {[
              { id: 'ten', label: '10 min / day', desc: 'Fast daily hits to lock the streak.' },
              { id: 'twenty', label: '20 min / day', desc: 'Balanced climb—most popular.' },
              { id: 'forty', label: '40 min / day', desc: 'Full 4-pillar sprint for fast Gears.' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => pickAndAdvance({ timeBudget: opt.id as OnboardingData['timeBudget'] })}
                className={`flex min-h-[72px] w-full items-center justify-between rounded-xl border px-5 text-left transition-all active:scale-[0.98] ${
                  data.timeBudget === opt.id
                    ? 'border-[#f5c542] bg-[#f5c542]/12'
                    : 'border-[#263248] bg-[#111827] hover:border-[#3b4f72]'
                }`}
              >
                <div>
                  <span className="block text-base font-bold text-[#faf6ee]">{opt.label}</span>
                  <span className="block text-xs text-[#9fb0c8]">{opt.desc}</span>
                </div>
                <Zap size={18} className="text-[#f5c542]" />
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
