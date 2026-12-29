import { useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronDown, RotateCcw, Sparkles, X, Zap } from 'lucide-react';
import { PILLAR_META, playChime, triggerHaptic } from './gear-engine';
import type { QuestSpec, TakeawayOption } from './types';

interface SessionRunnerModalProps {
  quest: QuestSpec;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  onClose: () => void;
  onComplete: (payload: {
    quest: QuestSpec;
    takeaway: TakeawayOption;
    customNote?: string;
    pulse: 'easy' | 'right' | 'hard';
  }) => void;
}

type RunnerStage = 'note' | 'decision' | 'order' | 'takeaway' | 'done';

export function SessionRunnerModal({
  quest,
  soundEnabled,
  hapticsEnabled,
  onClose,
  onComplete,
}: SessionRunnerModalProps) {
  const pillar = PILLAR_META[quest.pillar];
  const hasOrder = Boolean(quest.sequenceSteps && quest.sequenceSteps.length > 0);

  const stages = useMemo<RunnerStage[]>(() => {
    const list: RunnerStage[] = ['note', 'decision'];
    if (hasOrder) list.push('order');
    list.push('takeaway');
    return list;
  }, [hasOrder]);

  const [stageIdx, setStageIdx] = useState(0);
  const [noteIdx, setNoteIdx] = useState(0);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);

  // Shuffled once per quest open for sequence drill
  const shuffledSteps = useMemo(() => {
    if (!quest.sequenceSteps) return [];
    return [...quest.sequenceSteps].reverse();
  }, [quest.sequenceSteps]);

  const [pickedOrder, setPickedOrder] = useState<string[]>([]);
  const [orderStatus, setOrderStatus] = useState<'idle' | 'right' | 'retry'>('idle');
  const [selectedTakeawayId, setSelectedTakeawayId] = useState<string>(quest.takeaways[0]?.id ?? '');
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [customNote, setCustomNote] = useState('');
  const [pulse, setPulse] = useState<'easy' | 'right' | 'hard'>('right');
  const [finished, setFinished] = useState(false);

  const currentStage = stages[stageIdx];
  const chosenOption = quest.options.find((o) => o.id === selectedOptId);

  const tapFeedback = () => {
    playChime('tap', soundEnabled);
    triggerHaptic(12, hapticsEnabled);
  };

  const handleOrderTap = (id: string) => {
    tapFeedback();
    if (!quest.sequenceSteps) return;
    if (pickedOrder.includes(id)) {
      setPickedOrder((prev) => prev.filter((item) => item !== id));
      setOrderStatus('idle');
      return;
    }
    const next = [...pickedOrder, id];
    setPickedOrder(next);

    if (next.length === quest.sequenceSteps.length) {
      const correctIds = quest.sequenceSteps.map((s) => s.id);
      const isMatch = next.every((val, idx) => val === correctIds[idx]);
      if (isMatch) {
        setOrderStatus('right');
        playChime('complete', soundEnabled);
        triggerHaptic([14, 18, 14], hapticsEnabled);
      } else {
        setOrderStatus('retry');
        triggerHaptic([28, 18, 28], hapticsEnabled);
      }
    }
  };

  const handleFinish = () => {
    const takeaway = quest.takeaways.find((t) => t.id === selectedTakeawayId) ?? quest.takeaways[0];
    setFinished(true);
    playChime('complete', soundEnabled);
    triggerHaptic([20, 30, 20], hapticsEnabled);
    window.setTimeout(() => {
      onComplete({
        quest,
        takeaway,
        customNote: customNote.trim() || undefined,
        pulse,
      });
    }, 680);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#0a0e17] text-[#faf6ee]"
      role="dialog"
      aria-modal="true"
      aria-label={quest.title}
    >
      {/* Top combo / progress bar */}
      <header className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 py-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quest"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#263248] bg-[#111827] text-[#c5d1e2] hover:border-[#f5c542] hover:text-[#faf6ee]"
        >
          <X size={18} />
        </button>

        <div className="flex flex-1 gap-1.5" aria-label="Quest stage progress">
          {stages.map((st, idx) => {
            const done = finished || idx < stageIdx;
            const active = !finished && idx === stageIdx;
            return (
              <div
                key={st}
                className="h-2.5 flex-1 rounded-full transition-all duration-300"
                style={{
                  background: done
                    ? '#f5c542'
                    : active
                      ? '#e63946'
                      : '#172133',
                }}
              />
            );
          })}
        </div>

        <span
          className="inline-flex items-center gap-1 text-xs font-extrabold tabular-nums"
          style={{ color: pillar.color }}
        >
          <Zap size={13} /> +{quest.xp}
        </span>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-between overflow-y-auto px-5 pb-8 pt-2">
        {finished ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="animate-bounce text-5xl font-black text-[#f5c542] tabular-nums">
              +{quest.xp} XP
            </div>
            <p className="m-0 mt-3 text-lg font-bold text-[#faf6ee]">Locked in!</p>
            <p className="m-0 mt-1 text-sm text-[#9fb0c8]">
              Updating your Gear bar & Momentum Calendar...
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-2 text-xs font-bold tracking-widest">
                <span style={{ color: pillar.color }}>{pillar.label.toUpperCase()}</span>
                <span className="text-[#4b5b78]">·</span>
                <span className="text-[#9fb0c8]">{quest.difficultyTag}</span>
                <span className="text-[#4b5b78]">·</span>
                <span className="text-[#9fb0c8] tabular-nums">{quest.minutes} min</span>
              </div>

              {/* STAGE 1: BITE-SIZED FIELD NOTE */}
              {currentStage === 'note' && (
                <div className="flex flex-col gap-5">
                  <h2 className="m-0 text-3xl font-bold leading-tight tracking-tight">
                    {quest.title}
                  </h2>
                  <div className="rounded-2xl border border-[#dfd5bd] bg-[#f6f1e3] p-6 text-[#141923] shadow-lg">
                    <p className="m-0 text-xs font-bold tracking-widest text-[#a42331]">
                      CARD {noteIdx + 1} OF {quest.notes.length}
                    </p>
                    <p className="m-0 mt-3 text-xl font-semibold leading-snug">
                      {quest.notes[noteIdx]}
                    </p>
                  </div>
                </div>
              )}

              {/* STAGE 2: TAP DECISION */}
              {currentStage === 'decision' && (
                <div className="flex flex-col gap-4">
                  <h2 className="m-0 text-2xl font-bold leading-snug tracking-tight">
                    {quest.decisionPrompt}
                  </h2>
                  <div className="grid gap-3">
                    {quest.options.map((opt) => {
                      const isPicked = selectedOptId === opt.id;
                      const borderCol = isPicked
                        ? opt.correct
                          ? '#f5c542'
                          : '#e63946'
                        : '#263248';
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSelectedOptId(opt.id);
                            playChime(opt.correct ? 'tap' : 'tap', soundEnabled);
                            triggerHaptic(opt.correct ? 14 : [20, 14, 20], hapticsEnabled);
                          }}
                          className="flex min-h-[60px] w-full items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm font-semibold text-[#faf6ee] transition-all active:scale-[0.98]"
                          style={{
                            borderColor: borderCol,
                            background: isPicked
                              ? opt.correct
                                ? 'rgba(245, 197, 66, 0.14)'
                                : 'rgba(230, 57, 70, 0.14)'
                              : '#111827',
                          }}
                        >
                          <span>{opt.label}</span>
                          {isPicked && (
                            <span
                              className="shrink-0 text-xs font-bold"
                              style={{ color: opt.correct ? '#f5c542' : '#ff8e96' }}
                            >
                              {opt.correct ? 'Strong' : 'Try again'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {chosenOption && (
                    <div
                      className="rounded-xl border p-4 text-sm leading-relaxed"
                      style={{
                        borderColor: chosenOption.correct ? '#f5c54266' : '#e6394666',
                        background: '#111827',
                        color: '#e8eef7',
                      }}
                    >
                      {chosenOption.feedback}
                    </div>
                  )}
                </div>
              )}

              {/* STAGE 3: TAP-TO-ORDER */}
              {currentStage === 'order' && quest.sequenceSteps && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="m-0 text-2xl font-bold leading-snug tracking-tight">
                      {quest.sequencePrompt}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        tapFeedback();
                        setPickedOrder([]);
                        setOrderStatus('idle');
                      }}
                      className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-lg border border-[#263248] bg-[#111827] px-3 text-xs font-semibold text-[#c5d1e2]"
                    >
                      <RotateCcw size={13} /> Reset
                    </button>
                  </div>

                  <div className="grid gap-3">
                    {shuffledSteps.map((step) => {
                      const pos = pickedOrder.indexOf(step.id);
                      const picked = pos >= 0;
                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => handleOrderTap(step.id)}
                          className="flex min-h-[58px] w-full items-center gap-3 rounded-xl border p-4 text-left text-sm font-semibold transition-all active:scale-[0.98]"
                          style={{
                            borderColor: picked
                              ? orderStatus === 'retry'
                                ? '#e63946'
                                : '#f5c542'
                              : '#263248',
                            background: picked ? '#172133' : '#111827',
                          }}
                        >
                          <span
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black tabular-nums"
                            style={{
                              background: picked ? '#f5c542' : '#1f2b40',
                              color: picked ? '#111318' : '#9fb0c8',
                            }}
                          >
                            {picked ? pos + 1 : '·'}
                          </span>
                          <span className="text-[#faf6ee]">{step.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {orderStatus === 'right' && (
                    <div className="rounded-xl border border-[#f5c54266] bg-[#f5c542]/10 p-3.5 text-sm font-semibold text-[#f5c542]">
                      Nailed it—exact sequence locked.
                    </div>
                  )}
                  {orderStatus === 'retry' && (
                    <div className="rounded-xl border border-[#e6394666] bg-[#e63946]/10 p-3.5 text-sm text-[#ffb3b8]">
                      Close! Think: remove distraction / warm up first, then start the real work.
                    </div>
                  )}
                </div>
              )}

              {/* STAGE 4: TAP-CARD TAKEAWAY (NO MANDATORY TYPING!) */}
              {currentStage === 'takeaway' && (
                <div className="flex flex-col gap-5">
                  <div>
                    <h2 className="m-0 text-2xl font-bold leading-snug tracking-tight">
                      Tap the rule you want to keep
                    </h2>
                    <p className="m-0 mt-1 text-sm text-[#9fb0c8]">
                      Saves straight to your Vault—no typing required.
                    </p>
                  </div>

                  <div className="grid gap-3">
                    {quest.takeaways.map((tk) => {
                      const active = selectedTakeawayId === tk.id;
                      return (
                        <button
                          key={tk.id}
                          type="button"
                          onClick={() => {
                            tapFeedback();
                            setSelectedTakeawayId(tk.id);
                          }}
                          className="flex min-h-[70px] w-full items-start justify-between gap-3 rounded-xl border p-4 text-left transition-all active:scale-[0.98]"
                          style={{
                            borderColor: active ? '#f5c542' : '#263248',
                            background: active ? 'rgba(245, 197, 66, 0.12)' : '#111827',
                          }}
                        >
                          <div>
                            <span className="block text-base font-bold text-[#faf6ee]">
                              {tk.title}
                            </span>
                            <span className="mt-0.5 block text-xs text-[#b4c2d6]">{tk.detail}</span>
                          </div>
                          {active && <Check size={18} className="mt-1 shrink-0 text-[#f5c542]" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Collapsed optional note for power users */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowNoteInput((v) => !v)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#9fb0c8] hover:text-[#faf6ee]"
                    >
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${showNoteInput ? 'rotate-180' : ''}`}
                      />
                      Optional: add a quick note
                    </button>
                    {showNoteInput && (
                      <textarea
                        rows={2}
                        value={customNote}
                        onChange={(e) => setCustomNote(e.target.value)}
                        placeholder="Totally optional—skip anytime."
                        maxLength={240}
                        className="mt-2 w-full rounded-xl border border-[#263248] bg-[#111827] p-3 text-sm text-[#faf6ee] placeholder:text-[#667896] focus:border-[#f5c542] focus:outline-none"
                      />
                    )}
                  </div>

                  {/* 1-tap difficulty pulse */}
                  <div>
                    <p className="m-0 mb-2 text-xs font-bold tracking-widest text-[#9fb0c8]">
                      HOW DID THAT FEEL?
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {(['easy', 'right', 'hard'] as const).map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => {
                            tapFeedback();
                            setPulse(level);
                          }}
                          className={`min-h-[44px] rounded-xl border text-xs font-bold capitalize transition-all ${
                            pulse === level
                              ? 'border-[#f5c542] bg-[#f5c542]/15 text-[#f5c542]'
                              : 'border-[#263248] bg-[#111827] text-[#9fb0c8]'
                          }`}
                        >
                          {level === 'right' ? 'Just right' : level}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Sticky Action */}
            <div className="mt-6 pt-3">
              {currentStage === 'note' && (
                <button
                  type="button"
                  onClick={() => {
                    tapFeedback();
                    if (noteIdx < quest.notes.length - 1) {
                      setNoteIdx((i) => i + 1);
                    } else {
                      setStageIdx((s) => s + 1);
                    }
                  }}
                  className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#f5c542] text-base font-bold text-[#111318] transition-transform active:scale-[0.98]"
                >
                  {noteIdx < quest.notes.length - 1 ? 'Next card' : 'Got it'} <ArrowRight size={18} />
                </button>
              )}

              {currentStage === 'decision' && (
                <button
                  type="button"
                  disabled={!selectedOptId}
                  onClick={() => {
                    tapFeedback();
                    setStageIdx((s) => s + 1);
                  }}
                  className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#f5c542] text-base font-bold text-[#111318] transition-all disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]"
                >
                  Continue <ArrowRight size={18} />
                </button>
              )}

              {currentStage === 'order' && (
                <button
                  type="button"
                  onClick={() => {
                    tapFeedback();
                    setStageIdx((s) => s + 1);
                  }}
                  className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#f5c542] text-base font-bold text-[#111318] transition-transform active:scale-[0.98]"
                >
                  {orderStatus === 'right' ? 'Lock in takeaway' : 'Skip to takeaway'}{' '}
                  <ArrowRight size={18} />
                </button>
              )}

              {currentStage === 'takeaway' && (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#f5c542] text-base font-bold text-[#111318] shadow-lg shadow-[#f5c542]/20 transition-transform active:scale-[0.98]"
                >
                  <Sparkles size={18} /> Claim +{quest.xp} XP
                </button>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
