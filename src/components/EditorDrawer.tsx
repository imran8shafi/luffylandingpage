import { useRef, useState, type ChangeEvent } from 'react';
import {
  X,
  Download,
  Upload,
  RotateCcw,
  Copy,
  Check,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Image as ImageIcon,
} from 'lucide-react';
import {
  ACCENT_PRESETS,
  HERO_ARTWORK_GEAR,
  HERO_ARTWORK_MARBLE,
  generateOfferSnippet,
  isCheckoutReady,
  mergeLandingContent,
  validCheckoutUrl,
  type GearTier,
  type GrowthPathItem,
  type LandingContent,
  type PathIconKey,
  type SectionVisibility,
} from '../lib/landing-content';

export type EditorTab = 'hero' | 'gears' | 'paths' | 'steps' | 'offer' | 'faq' | 'style';

interface EditorDrawerProps {
  open: boolean;
  tab: EditorTab;
  onTabChange: (tab: EditorTab) => void;
  content: LandingContent;
  onChange: (next: LandingContent) => void;
  onClose: () => void;
  onReset: () => void;
  onNotify: (message: string) => void;
}

const TABS: { id: EditorTab; label: string }[] = [
  { id: 'hero', label: 'Hero' },
  { id: 'gears', label: 'Gears' },
  { id: 'paths', label: 'Pillars' },
  { id: 'steps', label: 'Steps' },
  { id: 'offer', label: 'Offer' },
  { id: 'faq', label: 'FAQ' },
  { id: 'style', label: 'Style' },
];

const ICON_OPTIONS: { value: PathIconKey; label: string }[] = [
  { value: 'brain', label: 'Brain' },
  { value: 'activity', label: 'Activity' },
  { value: 'compass', label: 'Compass' },
  { value: 'sparkles', label: 'Sparkles' },
  { value: 'flame', label: 'Flame' },
  { value: 'layers', label: 'Layers' },
];

const SECTION_LABELS: { key: keyof SectionVisibility; label: string }[] = [
  { key: 'manifesto', label: 'Manifesto strip' },
  { key: 'gears', label: 'Gear XP ladder' },
  { key: 'paths', label: 'Four XP pillars' },
  { key: 'howItWorks', label: 'How it works' },
  { key: 'access', label: 'Founding offer card' },
  { key: 'faq', label: 'FAQ accordion' },
  { key: 'closing', label: 'Closing call to action' },
];

const inputClass =
  'w-full rounded-md border border-[#2b3a55] bg-[#0a0e17] px-3 py-2 text-[13px] text-[#faf6ee] placeholder:text-[#6f829f] focus:border-[var(--lime)] focus:outline-none';
const labelClass = 'block text-[11px] font-medium text-[#a6b4c8] mb-1';
const groupClass = 'rounded-lg border border-[#222f46] bg-[#111827] p-3.5 space-y-3';

export function EditorDrawer({
  open,
  tab,
  onTabChange,
  content,
  onChange,
  onClose,
  onReset,
  onNotify,
}: EditorDrawerProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const checkoutOk = isCheckoutReady(content.offer);
  const urlOk = validCheckoutUrl(content.offer.checkoutUrl.trim());

  const updateHero = (patch: Partial<LandingContent['hero']>) => {
    onChange({ ...content, hero: { ...content.hero, ...patch } });
  };

  const updateTier = (index: number, patch: Partial<GearTier>) => {
    const tiers = content.gearSection.tiers.map((tier, i) =>
      i === index ? { ...tier, ...patch } : tier
    );
    onChange({ ...content, gearSection: { ...content.gearSection, tiers } });
  };

  const updatePathItem = (index: number, patch: Partial<GrowthPathItem>) => {
    const items = content.pathsSection.items.map((item, i) =>
      i === index ? { ...item, ...patch } : item
    );
    onChange({ ...content, pathsSection: { ...content.pathsSection, items } });
  };

  const addPathItem = () => {
    const next: GrowthPathItem = {
      id: `path-${Date.now()}`,
      name: 'New Pillar',
      icon: 'flame',
      color: content.accentColor,
      subtitle: 'Daily discipline habit',
      description: 'Describe how quests in this pillar build XP toward higher Gears.',
      quest: 'Start your first quest',
      detail: 'Take one concrete action today.',
      category: 'DAILY PRACTICE',
      time: '10 min',
      xpLabel: '+XP per quest',
    };
    onChange({
      ...content,
      pathsSection: { ...content.pathsSection, items: [...content.pathsSection.items, next] },
    });
  };

  const removePathItem = (index: number) => {
    if (content.pathsSection.items.length <= 1) return;
    const items = content.pathsSection.items.filter((_, i) => i !== index);
    onChange({ ...content, pathsSection: { ...content.pathsSection, items } });
  };

  const updateListText = (
    list: string[],
    index: number,
    value: string,
    apply: (updated: string[]) => void
  ) => {
    apply(list.map((entry, i) => (i === index ? value : entry)));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'luffy-larper-landing-content.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported landing page JSON.');
  };

  const handleImportJson = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<LandingContent>;
        onChange(mergeLandingContent(parsed));
        onNotify('Imported landing page configuration.');
      } catch {
        onNotify('Could not read that JSON file.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleHeroImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateHero({ imageSrc: reader.result });
        onNotify('Updated hero image preview.');
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleCopyOfferSnippet = async () => {
    try {
      await navigator.clipboard.writeText(generateOfferSnippet(content.offer));
      setCopiedSnippet(true);
      onNotify('Copied lib/offer.ts snippet.');
      setTimeout(() => setCopiedSnippet(false), 1800);
    } catch {
      onNotify('Clipboard unavailable in this browser context.');
    }
  };

  return (
    <aside className="editor-drawer" aria-label="Landing page editor">
      <div className="flex items-center justify-between border-b border-[#222f46] px-4 py-3.5">
        <div>
          <h2 className="m-0 text-sm font-semibold text-[#faf6ee]">Edit landing page</h2>
          <p className="m-0 mt-0.5 text-[11px] text-[#8fa2be]">Changes auto-save locally</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#2b3a55] bg-[#111827] text-[#c5d1e2] hover:border-[var(--lime)] hover:text-[var(--lime)]"
          aria-label="Close editor"
        >
          <X size={16} />
        </button>
      </div>

      {/* Editor Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-[#222f46] bg-[#0a0e17] p-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onTabChange(item.id)}
            className={`shrink-0 rounded px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              tab === item.id
                ? 'bg-[var(--lime)] text-[#111318]'
                : 'text-[#9fb0c8] hover:bg-[#172133] hover:text-[#faf6ee]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {tab === 'hero' && (
          <>
            <div className={groupClass}>
              <p className="m-0 text-xs font-semibold text-[#dce1d2]">Header & brand</p>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Brand line 1</label>
                  <input
                    className={inputClass}
                    value={content.brandTop}
                    onChange={(e) => onChange({ ...content, brandTop: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Brand line 2</label>
                  <input
                    className={inputClass}
                    value={content.brandBottom}
                    onChange={(e) => onChange({ ...content, brandBottom: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Header button label</label>
                <input
                  className={inputClass}
                  value={content.navCta}
                  onChange={(e) => onChange({ ...content, navCta: e.target.value })}
                />
              </div>
            </div>

            <div className={groupClass}>
              <p className="m-0 text-xs font-semibold text-[#dce1d2]">Hero copy</p>
              <div>
                <label className={labelClass}>Eyebrow</label>
                <input
                  className={inputClass}
                  value={content.hero.eyebrow}
                  onChange={(e) => updateHero({ eyebrow: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Headline line 1</label>
                <input
                  className={inputClass}
                  value={content.hero.headlineLine1}
                  onChange={(e) => updateHero({ headlineLine1: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Line 2 lead</label>
                  <input
                    className={inputClass}
                    value={content.hero.headlineLine2Prefix}
                    onChange={(e) => updateHero({ headlineLine2Prefix: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Italic accent word</label>
                  <input
                    className={inputClass}
                    value={content.hero.headlineAccent}
                    onChange={(e) => updateHero({ headlineAccent: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Subheadline</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={content.hero.descriptionLine1}
                  onChange={(e) => updateHero({ descriptionLine1: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Supporting paragraph</label>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={content.hero.supportCopy}
                  onChange={(e) => updateHero({ supportCopy: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Primary CTA prefix</label>
                <input
                  className={inputClass}
                  value={content.hero.primaryCtaPrefix}
                  onChange={(e) => updateHero({ primaryCtaPrefix: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Trust note left</label>
                  <input
                    className={inputClass}
                    value={content.hero.noteLeft}
                    onChange={(e) => updateHero({ noteLeft: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Trust note right</label>
                  <input
                    className={inputClass}
                    value={content.hero.noteRight}
                    onChange={(e) => updateHero({ noteRight: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className={groupClass}>
              <p className="m-0 text-xs font-semibold text-[#dce1d2]">Hero artwork</p>
              <div>
                <label className={labelClass}>Image URL or local path</label>
                <input
                  className={inputClass}
                  value={content.hero.imageSrc}
                  onChange={(e) => updateHero({ imageSrc: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1 rounded-md border border-[#3a4230] bg-[#12160f] px-2 py-2 text-[11px] text-[#d6dcce] hover:border-[var(--lime)]"
                >
                  <ImageIcon size={12} /> Upload
                </button>
                <button
                  type="button"
                  onClick={() => updateHero({ imageSrc: HERO_ARTWORK_GEAR })}
                  className="rounded-md border border-[#3a4230] bg-[#12160f] px-2 py-2 text-[11px] text-[#d6dcce] hover:border-[var(--lime)]"
                >
                  Gear Aura
                </button>
                <button
                  type="button"
                  onClick={() => updateHero({ imageSrc: HERO_ARTWORK_MARBLE })}
                  className="rounded-md border border-[#3a4230] bg-[#12160f] px-2 py-2 text-[11px] text-[#a5ae98] hover:text-[#f5f5ee]"
                >
                  Marble
                </button>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleHeroImageUpload}
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Caption line 1</label>
                  <input
                    className={inputClass}
                    value={content.hero.artCaptionTop}
                    onChange={(e) => updateHero({ artCaptionTop: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Caption line 2</label>
                  <input
                    className={inputClass}
                    value={content.hero.artCaptionBottom}
                    onChange={(e) => updateHero({ artCaptionBottom: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'gears' && (
          <>
            <div className={groupClass}>
              <p className="m-0 text-xs font-semibold text-[#dce1d2]">Gear ladder heading</p>
              <div>
                <label className={labelClass}>Eyebrow</label>
                <input
                  className={inputClass}
                  value={content.gearSection.eyebrow}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      gearSection: { ...content.gearSection, eyebrow: e.target.value },
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Heading line 1</label>
                  <input
                    className={inputClass}
                    value={content.gearSection.headingLine1}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        gearSection: { ...content.gearSection, headingLine1: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Italic accent</label>
                  <input
                    className={inputClass}
                    value={content.gearSection.headingAccent}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        gearSection: { ...content.gearSection, headingAccent: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Intro copy</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={content.gearSection.intro}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      gearSection: { ...content.gearSection, intro: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            {content.gearSection.tiers.map((tier, idx) => (
              <div className={groupClass} key={tier.id}>
                <div className="grid grid-cols-[54px_1fr_92px] gap-2">
                  <div>
                    <label className={labelClass}>No.</label>
                    <input
                      className={inputClass}
                      value={tier.code}
                      onChange={(e) => updateTier(idx, { code: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Gear name</label>
                    <input
                      className={inputClass}
                      value={tier.name}
                      onChange={(e) => updateTier(idx, { name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>XP target</label>
                    <input
                      className={inputClass}
                      value={tier.xp}
                      onChange={(e) => updateTier(idx, { xp: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Bar fill ({tier.progress}%)</label>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={tier.progress}
                    onChange={(e) => updateTier(idx, { progress: Number(e.target.value) })}
                    className="w-full accent-[var(--lime)]"
                  />
                </div>
                <div>
                  <label className={labelClass}>Description</label>
                  <textarea
                    rows={2}
                    className={inputClass}
                    value={tier.summary}
                    onChange={(e) => updateTier(idx, { summary: e.target.value })}
                  />
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'paths' && (
          <>
            <div className={groupClass}>
              <p className="m-0 text-xs font-semibold text-[#dce1d2]">Four pillars heading</p>
              <div>
                <label className={labelClass}>Eyebrow</label>
                <input
                  className={inputClass}
                  value={content.pathsSection.eyebrow}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      pathsSection: { ...content.pathsSection, eyebrow: e.target.value },
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Heading line 1</label>
                  <input
                    className={inputClass}
                    value={content.pathsSection.headingLine1}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        pathsSection: { ...content.pathsSection, headingLine1: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Italic accent</label>
                  <input
                    className={inputClass}
                    value={content.pathsSection.headingAccent}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        pathsSection: { ...content.pathsSection, headingAccent: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {content.pathsSection.items.map((item, idx) => (
              <div className={groupClass} key={item.id}>
                <div className="flex items-center justify-between">
                  <p className="m-0 text-xs font-semibold text-[#dce1d2]">
                    Pillar {idx + 1}: {item.name}
                  </p>
                  {content.pathsSection.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePathItem(idx)}
                      className="text-[#b87b7b] hover:text-[#ff8e8e]"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={labelClass}>Name</label>
                    <input
                      className={inputClass}
                      value={item.name}
                      onChange={(e) => updatePathItem(idx, { name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Icon</label>
                    <select
                      className={inputClass}
                      value={item.icon}
                      onChange={(e) =>
                        updatePathItem(idx, { icon: e.target.value as PathIconKey })
                      }
                    >
                      {ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-2.5 items-end">
                  <div>
                    <label className={labelClass}>Subtitle</label>
                    <input
                      className={inputClass}
                      value={item.subtitle}
                      onChange={(e) => updatePathItem(idx, { subtitle: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Color</label>
                    <input
                      type="color"
                      className="h-[34px] w-11 cursor-pointer rounded border border-[#343a2c] bg-[#0e110b] p-0.5"
                      value={item.color}
                      onChange={(e) => updatePathItem(idx, { color: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={labelClass}>Daily time</label>
                    <input
                      className={inputClass}
                      value={item.time}
                      onChange={(e) => updatePathItem(idx, { time: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>XP label</label>
                    <input
                      className={inputClass}
                      value={item.xpLabel}
                      onChange={(e) => updatePathItem(idx, { xpLabel: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Description</label>
                  <textarea
                    rows={2}
                    className={inputClass}
                    value={item.description}
                    onChange={(e) => updatePathItem(idx, { description: e.target.value })}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addPathItem}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-[#46503a] py-2.5 text-xs font-medium text-[#c5cfb6] hover:border-[var(--lime)] hover:text-[var(--lime)]"
            >
              <Plus size={14} /> Add XP pillar
            </button>
          </>
        )}

        {tab === 'steps' && (
          <>
            <div className={groupClass}>
              <p className="m-0 text-xs font-semibold text-[#dce1d2]">How it works heading</p>
              <div>
                <label className={labelClass}>Eyebrow</label>
                <input
                  className={inputClass}
                  value={content.howSection.eyebrow}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      howSection: { ...content.howSection, eyebrow: e.target.value },
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Line 1</label>
                  <input
                    className={inputClass}
                    value={content.howSection.headingLine1}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        howSection: { ...content.howSection, headingLine1: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Italic line 2</label>
                  <input
                    className={inputClass}
                    value={content.howSection.headingAccent}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        howSection: { ...content.howSection, headingAccent: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {content.howSection.steps.map((step, idx) => (
              <div className={groupClass} key={step.id}>
                <div className="grid grid-cols-[64px_1fr] gap-2.5">
                  <div>
                    <label className={labelClass}>No.</label>
                    <input
                      className={inputClass}
                      value={step.number}
                      onChange={(e) => {
                        const steps = content.howSection.steps.map((s, i) =>
                          i === idx ? { ...s, number: e.target.value } : s
                        );
                        onChange({ ...content, howSection: { ...content.howSection, steps } });
                      }}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Step title</label>
                    <input
                      className={inputClass}
                      value={step.title}
                      onChange={(e) => {
                        const steps = content.howSection.steps.map((s, i) =>
                          i === idx ? { ...s, title: e.target.value } : s
                        );
                        onChange({ ...content, howSection: { ...content.howSection, steps } });
                      }}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Description</label>
                  <textarea
                    rows={2}
                    className={inputClass}
                    value={step.text}
                    onChange={(e) => {
                      const steps = content.howSection.steps.map((s, i) =>
                        i === idx ? { ...s, text: e.target.value } : s
                      );
                      onChange({ ...content, howSection: { ...content.howSection, steps } });
                    }}
                  />
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'offer' && (
          <>
            <div className={groupClass}>
              <div className="flex items-center justify-between">
                <p className="m-0 text-xs font-semibold text-[#dce1d2]">Pricing & checkout</p>
                <span
                  className={`text-[11px] font-medium ${checkoutOk ? 'text-[var(--lime)]' : 'text-[#e8a87c]'}`}
                >
                  {checkoutOk ? 'Checkout active' : 'Preview only'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Price label</label>
                  <input
                    className={inputClass}
                    value={content.offer.priceLabel}
                    onChange={(e) =>
                      onChange({ ...content, offer: { ...content.offer, priceLabel: e.target.value } })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Frequency suffix</label>
                  <input
                    className={inputClass}
                    value={content.offer.priceFrequency}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        offer: { ...content.offer, priceFrequency: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Hosted payment link (HTTPS)</label>
                <input
                  className={inputClass}
                  placeholder="https://wise.com/pay/..."
                  value={content.offer.checkoutUrl}
                  onChange={(e) =>
                    onChange({ ...content, offer: { ...content.offer, checkoutUrl: e.target.value } })
                  }
                />
                {content.offer.checkoutUrl.trim() && !urlOk && (
                  <p className="m-0 mt-1 text-[11px] text-[#ff8e8e]">
                    Enter a valid HTTPS URL (clear to disable checkout).
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Provider</label>
                  <select
                    className={inputClass}
                    value={content.offer.provider}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        offer: {
                          ...content.offer,
                          provider: e.target.value as 'generic' | 'stripe',
                        },
                      })
                    }
                  >
                    <option value="generic">Generic / Wise</option>
                    <option value="stripe">Stripe (prefill email)</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Checkout button</label>
                  <input
                    className={inputClass}
                    value={content.offer.providerButtonLabel}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        offer: { ...content.offer, providerButtonLabel: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Purchase terms</label>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={content.offer.purchaseTerms}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      offer: { ...content.offer, purchaseTerms: e.target.value },
                    })
                  }
                />
              </div>
              <button
                type="button"
                onClick={handleCopyOfferSnippet}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[#3a4230] bg-[#12160f] py-2 text-xs text-[#d6dcce] hover:border-[var(--lime)]"
              >
                {copiedSnippet ? <Check size={14} /> : <Copy size={14} />}
                {copiedSnippet ? 'Copied offer snippet' : 'Copy lib/offer.ts snippet'}
              </button>
            </div>

            <div className={groupClass}>
              <p className="m-0 text-xs font-semibold text-[#dce1d2]">Offer card checklist</p>
              {content.offer.includedItems.map((entry, idx) => (
                <div className="flex gap-2" key={idx}>
                  <input
                    className={inputClass}
                    value={entry}
                    onChange={(e) =>
                      updateListText(content.offer.includedItems, idx, e.target.value, (items) =>
                        onChange({ ...content, offer: { ...content.offer, includedItems: items } })
                      )
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...content,
                        offer: {
                          ...content.offer,
                          includedItems: content.offer.includedItems.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="inline-flex w-9 shrink-0 items-center justify-center rounded-md border border-[#343a2c] text-[#b87b7b] hover:text-[#ff8e8e]"
                    aria-label="Remove item"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...content,
                    offer: {
                      ...content.offer,
                      includedItems: [...content.offer.includedItems, 'New included benefit'],
                    },
                  })
                }
                className="inline-flex w-full items-center justify-center gap-1 rounded-md border border-dashed border-[#46503a] py-1.5 text-xs text-[#c5cfb6] hover:border-[var(--lime)]"
              >
                <Plus size={13} /> Add benefit
              </button>
            </div>
          </>
        )}

        {tab === 'faq' && (
          <>
            {content.faqSection.items.map((item, idx) => (
              <div className={groupClass} key={item.id}>
                <div className="flex items-center justify-between">
                  <p className="m-0 text-xs font-semibold text-[#dce1d2]">Question {idx + 1}</p>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...content,
                        faqSection: {
                          ...content.faqSection,
                          items: content.faqSection.items.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="text-[#b87b7b] hover:text-[#ff8e8e]"
                    aria-label="Delete FAQ"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div>
                  <label className={labelClass}>Question</label>
                  <input
                    className={inputClass}
                    value={item.question}
                    onChange={(e) => {
                      const items = content.faqSection.items.map((f, i) =>
                        i === idx ? { ...f, question: e.target.value } : f
                      );
                      onChange({ ...content, faqSection: { ...content.faqSection, items } });
                    }}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Answer {item.usePurchaseTerms ? '(synced with purchase terms)' : ''}
                  </label>
                  <textarea
                    rows={3}
                    className={inputClass}
                    disabled={Boolean(item.usePurchaseTerms)}
                    value={item.usePurchaseTerms ? content.offer.purchaseTerms : item.answer}
                    onChange={(e) => {
                      const items = content.faqSection.items.map((f, i) =>
                        i === idx ? { ...f, answer: e.target.value } : f
                      );
                      onChange({ ...content, faqSection: { ...content.faqSection, items } });
                    }}
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...content,
                  faqSection: {
                    ...content.faqSection,
                    items: [
                      ...content.faqSection.items,
                      {
                        id: `faq-${Date.now()}`,
                        question: 'New question',
                        answer: 'Add a clear, concise answer here.',
                      },
                    ],
                  },
                })
              }
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-[#46503a] py-2 text-xs text-[#c5cfb6] hover:border-[var(--lime)]"
            >
              <Plus size={14} /> Add question
            </button>

            <div className={groupClass}>
              <p className="m-0 text-xs font-semibold text-[#dce1d2]">Closing & footer</p>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Closing lead</label>
                  <input
                    className={inputClass}
                    value={content.closing.headlineLead}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        closing: { ...content.closing, headlineLead: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Closing accent</label>
                  <input
                    className={inputClass}
                    value={content.closing.headlineAccent}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        closing: { ...content.closing, headlineAccent: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Footer tagline</label>
                <input
                  className={inputClass}
                  value={content.footer.tagline}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      footer: { ...content.footer, tagline: e.target.value },
                    })
                  }
                />
              </div>
            </div>
          </>
        )}

        {tab === 'style' && (
          <>
            <div className={groupClass}>
              <p className="m-0 text-xs font-semibold text-[#dce1d2]">Accent color</p>
              <div className="flex flex-wrap gap-2">
                {ACCENT_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => onChange({ ...content, accentColor: preset.value })}
                    className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs ${
                      content.accentColor.toLowerCase() === preset.value.toLowerCase()
                        ? 'border-[var(--lime)] bg-[#23291b] text-[#f5f5ee]'
                        : 'border-[#33392b] bg-[#12160f] text-[#adb59f]'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/20"
                      style={{ backgroundColor: preset.value }}
                    />
                    {preset.name}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2.5 pt-1">
                <input
                  type="color"
                  value={content.accentColor}
                  onChange={(e) => onChange({ ...content, accentColor: e.target.value })}
                  className="h-8 w-10 cursor-pointer rounded border border-[#343a2c] bg-[#0e110b] p-0.5"
                />
                <input
                  className={inputClass}
                  value={content.accentColor}
                  onChange={(e) => onChange({ ...content, accentColor: e.target.value })}
                />
              </div>
            </div>

            <div className={groupClass}>
              <p className="m-0 text-xs font-semibold text-[#dce1d2]">Section visibility</p>
              <div className="space-y-1.5">
                {SECTION_LABELS.map(({ key, label }) => {
                  const visible = content.visibility[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        onChange({
                          ...content,
                          visibility: { ...content.visibility, [key]: !visible },
                        })
                      }
                      className="flex w-full items-center justify-between rounded-md border border-[#303628] bg-[#12160f] px-3 py-2 text-xs text-[#d6dcce] hover:border-[var(--lime)]"
                    >
                      <span>{label}</span>
                      <span
                        className={`inline-flex items-center gap-1 ${visible ? 'text-[var(--lime)]' : 'text-[#848c79]'}`}
                      >
                        {visible ? <Eye size={13} /> : <EyeOff size={13} />}
                        {visible ? 'Visible' : 'Hidden'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={groupClass}>
              <p className="m-0 text-xs font-semibold text-[#dce1d2]">Manifesto strip words</p>
              {content.manifestoWords.map((word, idx) => (
                <input
                  key={idx}
                  className={inputClass}
                  value={word}
                  onChange={(e) =>
                    updateListText(content.manifestoWords, idx, e.target.value, (manifestoWords) =>
                      onChange({ ...content, manifestoWords })
                    )
                  }
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Footer Actions */}
      <div className="border-t border-[#2a2f24] bg-[#0f120d] p-3.5 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#3a4230] bg-[#191d14] py-2 text-xs font-medium text-[#e3e7d9] hover:border-[var(--lime)]"
          >
            <Download size={13} /> Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#3a4230] bg-[#191d14] py-2 text-xs font-medium text-[#e3e7d9] hover:border-[var(--lime)]"
          >
            <Upload size={13} /> Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            hidden
            onChange={handleImportJson}
          />
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[#34392c] py-2 text-xs text-[#a9b19c] hover:border-[#d98585] hover:text-[#ff9c9c]"
          >
            <RotateCcw size={13} /> Reset to defaults
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                onReset();
                setConfirmReset(false);
              }}
              className="flex-1 rounded-md bg-[#7c2d2d] py-2 text-xs font-medium text-white hover:bg-[#993838]"
            >
              Confirm reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="flex-1 rounded-md border border-[#3c4333] py-2 text-xs text-[#cbd1c2]"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
