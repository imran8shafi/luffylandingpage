import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Crown, Flame, Sparkles, X } from 'lucide-react';
import {
  GEAR_TIERS,
  PILLAR_KEYS,
  PILLAR_META,
  deriveDaySummary,
  deriveGearUnlockDates,
  deriveStreak,
  deriveTotalXp,
  formatDateKey,
  parseDateKey,
  shiftDateKey,
  type DaySummary,
} from './gear-engine';
import type { CompletionEvent } from './types';

interface WeekStripProps {
  events: CompletionEvent[];
  todayKey: string;
  onSelectDate: (dateKey: string) => void;
  onOpenFullCalendar: () => void;
}

export function WeekMomentumStrip({
  events,
  todayKey,
  onSelectDate,
  onOpenFullCalendar,
}: WeekStripProps) {
  const unlockMap = useMemo(() => deriveGearUnlockDates(events), [events]);

  const days = useMemo(() => {
    const letters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return Array.from({ length: 7 }, (_, i) => {
      const dk = shiftDateKey(todayKey, i - 6);
      const summary = deriveDaySummary(dk, events, unlockMap);
      return {
        ...summary,
        letter: letters[parseDateKey(dk).getDay()],
        isToday: dk === todayKey,
      };
    });
  }, [events, todayKey, unlockMap]);

  return (
    <div className="rounded-2xl border border-[#263248] bg-[#111827] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-widest text-[#9fb0c8]">
          7-DAY MOMENTUM
        </span>
        <button
          type="button"
          onClick={onOpenFullCalendar}
          className="inline-flex min-h-[32px] items-center gap-1 text-xs font-bold text-[#f5c542] hover:text-[#ffe082]"
        >
          Full calendar <ChevronRight size={14} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day) => {
          const active = day.xp > 0;
          const hot = day.xp >= 120;
          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDate(day.date)}
              className={`flex min-h-[68px] flex-col items-center justify-between rounded-xl border py-2 transition-all active:scale-[0.96] ${
                day.isToday
                  ? 'border-[#f5c542]'
                  : active
                    ? 'border-[#3b4f72]'
                    : 'border-[#1f2b40]'
              }`}
              style={{
                background: hot
                  ? 'rgba(245, 197, 66, 0.18)'
                  : active
                    ? 'rgba(245, 197, 66, 0.08)'
                    : '#0d1422',
              }}
              aria-label={`${day.date}: ${day.xp} XP`}
            >
              <span className="text-[11px] font-semibold text-[#9fb0c8]">{day.letter}</span>
              <span
                className={`text-sm font-bold tabular-nums ${
                  active ? 'text-[#faf6ee]' : 'text-[#6c7d99]'
                }`}
              >
                {day.dayNum}
              </span>
              <div className="flex h-2 items-center gap-0.5">
                {PILLAR_KEYS.map((pk) => {
                  const done = day.pillarsDone.includes(pk);
                  return (
                    <span
                      key={pk}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        background: done ? PILLAR_META[pk].color : '#1f2b40',
                      }}
                    />
                  );
                })}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface MonthCalendarViewProps {
  events: CompletionEvent[];
  todayKey: string;
  onUndoEvent?: (eventId: string) => void;
}

export function MonthMomentumCalendar({ events, todayKey, onUndoEvent }: MonthCalendarViewProps) {
  const initialDate = parseDateKey(todayKey);
  const [cursorYear, setCursorYear] = useState(initialDate.getFullYear());
  const [cursorMonth, setCursorMonth] = useState(initialDate.getMonth());
  const [selectedDay, setSelectedDay] = useState<string | null>(todayKey);

  const unlockMap = useMemo(() => deriveGearUnlockDates(events), [events]);
  const streak = useMemo(() => deriveStreak(events, todayKey), [events, todayKey]);
  const totalXp = useMemo(() => deriveTotalXp(events), [events]);

  const monthLabel = useMemo(
    () =>
      new Date(cursorYear, cursorMonth, 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
    [cursorYear, cursorMonth]
  );

  const { leadingBlanks, cells, activeDaysThisMonth } = useMemo(() => {
    const first = new Date(cursorYear, cursorMonth, 1);
    const daysInMonth = new Date(cursorYear, cursorMonth + 1, 0).getDate();
    const blanks = first.getDay();
    const list: DaySummary[] = [];
    let activeCount = 0;

    for (let d = 1; d <= daysInMonth; d += 1) {
      const dk = formatDateKey(new Date(cursorYear, cursorMonth, d));
      const summary = deriveDaySummary(dk, events, unlockMap);
      if (summary.xp > 0) activeCount += 1;
      list.push(summary);
    }

    return { leadingBlanks: blanks, cells: list, activeDaysThisMonth: activeCount };
  }, [cursorYear, cursorMonth, events, unlockMap]);

  const activeRecap = useMemo(
    () => (selectedDay ? deriveDaySummary(selectedDay, events, unlockMap) : null),
    [selectedDay, events, unlockMap]
  );

  const shiftMonth = (delta: number) => {
    const dt = new Date(cursorYear, cursorMonth + delta, 1);
    setCursorYear(dt.getFullYear());
    setCursorMonth(dt.getMonth());
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Stats Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#263248] bg-[#111827] p-4">
          <span className="text-xs text-[#9fb0c8]">Current Streak</span>
          <div className="mt-1 flex items-center gap-1.5 text-2xl font-bold tabular-nums">
            <Flame size={20} style={{ color: streak.flameColor }} />
            {streak.current}d
          </div>
        </div>
        <div className="rounded-xl border border-[#263248] bg-[#111827] p-4">
          <span className="text-xs text-[#9fb0c8]">Longest Streak</span>
          <p className="m-0 mt-1 text-2xl font-bold tabular-nums">{streak.longest}d</p>
        </div>
        <div className="rounded-xl border border-[#263248] bg-[#111827] p-4">
          <span className="text-xs text-[#9fb0c8]">Active This Month</span>
          <p className="m-0 mt-1 text-2xl font-bold text-[#f5c542] tabular-nums">
            {activeDaysThisMonth}d
          </p>
        </div>
        <div className="rounded-xl border border-[#263248] bg-[#111827] p-4">
          <span className="text-xs text-[#9fb0c8]">Total XP</span>
          <p className="m-0 mt-1 text-2xl font-bold tabular-nums">{totalXp.toLocaleString()}</p>
        </div>
      </div>

      {/* Calendar Card */}
      <div className="rounded-2xl border border-[#263248] bg-[#111827] p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#263248] bg-[#0a0e17] text-[#c5d1e2] hover:border-[#f5c542]"
          >
            <ChevronLeft size={18} />
          </button>
          <h3 className="m-0 text-base font-bold tracking-tight text-[#faf6ee]">{monthLabel}</h3>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#263248] bg-[#0a0e17] text-[#c5d1e2] hover:border-[#f5c542]"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-bold text-[#6f819d]">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: leadingBlanks }).map((_, idx) => (
            <div key={`blank-${idx}`} className="aspect-square" />
          ))}

          {cells.map((cell) => {
            const isSelected = cell.date === selectedDay;
            const isToday = cell.date === todayKey;
            const heatBg =
              cell.xp >= 160
                ? 'rgba(245, 197, 66, 0.30)'
                : cell.xp >= 80
                  ? 'rgba(245, 197, 66, 0.17)'
                  : cell.xp > 0
                    ? 'rgba(245, 197, 66, 0.08)'
                    : '#0d1422';

            return (
              <button
                key={cell.date}
                type="button"
                onClick={() => setSelectedDay(cell.date)}
                className={`relative flex aspect-square min-h-[44px] flex-col items-center justify-between rounded-xl border p-1.5 transition-all active:scale-[0.95] ${
                  isSelected
                    ? 'border-[#f5c542]'
                    : cell.gearUnlocked
                      ? 'border-[#e63946]'
                      : isToday
                        ? 'border-[#38bdf8]'
                        : 'border-[#1d283b]'
                }`}
                style={{ background: heatBg }}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`text-[11px] font-bold tabular-nums ${
                      cell.xp > 0 ? 'text-[#faf6ee]' : 'text-[#63748f]'
                    }`}
                  >
                    {cell.dayNum}
                  </span>
                  {cell.gearUnlocked ? (
                    <Crown size={11} className="text-[#f5c542]" />
                  ) : cell.hasBonus ? (
                    <Sparkles size={10} className="text-[#f5c542]" />
                  ) : null}
                </div>

                <div className="flex items-center gap-0.5">
                  {PILLAR_KEYS.map((pk) => {
                    const done = cell.pillarsDone.includes(pk);
                    return (
                      <span
                        key={pk}
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          background: done ? PILLAR_META[pk].color : 'transparent',
                        }}
                      />
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>

        {/* Clean unboxed legend */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#1f2b40] pt-3 text-xs text-[#9fb0c8]">
          {PILLAR_KEYS.map((pk) => (
            <span key={pk} className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: PILLAR_META[pk].color }}
              />
              {PILLAR_META[pk].shortLabel}
            </span>
          ))}
          <span className="inline-flex items-center gap-1">
            <Sparkles size={12} className="text-[#f5c542]" /> 4/4 Bonus
          </span>
          <span className="inline-flex items-center gap-1">
            <Crown size={12} className="text-[#f5c542]" /> Gear Unlock
          </span>
        </div>
      </div>

      {/* Selected Day Recap */}
      {activeRecap && (
        <DayRecapCard
          summary={activeRecap}
          onClose={() => setSelectedDay(null)}
          onUndoEvent={onUndoEvent}
        />
      )}
    </div>
  );
}

interface DayRecapProps {
  summary: DaySummary;
  onClose?: () => void;
  onUndoEvent?: (eventId: string) => void;
}

export function DayRecapCard({ summary, onClose, onUndoEvent }: DayRecapProps) {
  const formatted = parseDateKey(summary.date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const unlockedTier = summary.gearUnlocked
    ? GEAR_TIERS.find((g) => g.id === summary.gearUnlocked)
    : null;

  return (
    <div className="rounded-2xl border border-[#263248] bg-[#111827] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="m-0 text-xs font-bold tracking-widest text-[#9fb0c8]">{formatted.toUpperCase()}</p>
          <p className="m-0 mt-1 text-2xl font-bold tabular-nums text-[#f5c542]">
            {summary.xp} XP
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close day recap"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#263248] text-[#9fb0c8] hover:text-[#faf6ee]"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {unlockedTier && (
        <div className="mt-3 rounded-xl border border-[#e63946]/60 bg-[#e63946]/12 px-3.5 py-2.5 text-sm font-bold text-[#faf6ee]">
          Gear Breakthrough: Unlocked {unlockedTier.name}!
        </div>
      )}

      {summary.events.length === 0 ? (
        <p className="m-0 mt-4 text-sm text-[#9fb0c8]">
          Rest day. Unopened days never count against you—pick up right where you left off.
        </p>
      ) : (
        <div className="mt-4 flex flex-col gap-2">
          {summary.events.map((ev) => {
            const pMeta = PILLAR_META[ev.pillar];
            return (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#1f2b40] bg-[#0a0e17] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="m-0 truncate text-sm font-semibold text-[#faf6ee]">{ev.title}</p>
                  <p className="m-0 mt-0.5 text-xs text-[#9fb0c8]">
                    {ev.kind === 'bonus' ? 'Daily Bonus Chest' : pMeta.label}
                    {ev.takeawayLabel ? ` · ${ev.takeawayLabel}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs font-extrabold tabular-nums text-[#f5c542]">
                    +{ev.xp} XP
                  </span>
                  {onUndoEvent && ev.kind !== 'bonus' && (
                    <button
                      type="button"
                      onClick={() => onUndoEvent(ev.id)}
                      className="text-xs font-semibold text-[#9fb0c8] hover:text-[#ff8e96]"
                    >
                      Undo
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
