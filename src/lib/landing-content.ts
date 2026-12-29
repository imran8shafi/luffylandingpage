export type PathIconKey = 'brain' | 'activity' | 'compass' | 'flame' | 'sparkles' | 'layers';

export interface GrowthPathItem {
  id: string;
  name: string;
  icon: PathIconKey;
  color: string;
  subtitle: string;
  description: string;
  quest: string;
  detail: string;
  category: string;
  time: string;
  xpLabel: string;
}

export interface GearTier {
  id: string;
  code: string;
  name: string;
  xp: string;
  progress: number;
  summary: string;
}

export interface StepItem {
  id: string;
  number: string;
  title: string;
  text: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  usePurchaseTerms?: boolean;
}

export interface OfferConfig {
  labelLeft: string;
  labelRight: string;
  priceLabel: string;
  priceFrequency: string;
  accessPeriod: string;
  cardDescription: string;
  purchaseTerms: string;
  checkoutUrl: string;
  provider: 'generic' | 'stripe';
  providerButtonLabel: string;
  includedItems: string[];
  modalBenefits: string[];
  modalEyebrow: string;
  modalTitleLead: string;
  modalTitleAccent: string;
  modalDescription: string;
  modalNote: string;
  offerButtonLabel: string;
  offerReadyNote: string;
  offerPendingNote: string;
  unavailableTitle: string;
  unavailableText: string;
}

export interface SectionVisibility {
  manifesto: boolean;
  gears: boolean;
  paths: boolean;
  howItWorks: boolean;
  access: boolean;
  faq: boolean;
  closing: boolean;
}

export interface LandingContent {
  accentColor: string;
  brandTop: string;
  brandBottom: string;
  navLinks: { label: string; href: string }[];
  navCta: string;
  hero: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2Prefix: string;
    headlineAccent: string;
    descriptionLine1: string;
    descriptionLine2: string;
    supportCopy: string;
    limitedOffer: string;
    primaryCtaPrefix: string;
    secondaryCta: string;
    noteLeft: string;
    noteRight: string;
    footLeft: string;
    footRight: string;
    imageSrc: string;
    imageAlt: string;
    artTop: string;
    artCaptionTop: string;
    artCaptionBottom: string;
    artIndex: string;
  };
  manifestoWords: string[];
  gearSection: {
    eyebrow: string;
    headingLine1: string;
    headingAccent: string;
    intro: string;
    tiers: GearTier[];
  };
  pathsSection: {
    eyebrow: string;
    headingLine1: string;
    headingAccent: string;
    introLine1: string;
    introLine2: string;
    introLine3: string;
    demoBrand: string;
    demoBadge: string;
    demoEyebrow: string;
    demoTitleLine1: string;
    demoTitlePrefix: string;
    demoTitleAccent: string;
    demoProgressText: string;
    demoCaption: string;
    items: GrowthPathItem[];
  };
  howSection: {
    eyebrow: string;
    headingLine1: string;
    headingAccent: string;
    steps: StepItem[];
  };
  accessSection: {
    eyebrow: string;
    headingLine1: string;
    headingPrefix: string;
    headingAccent: string;
    copyLine1: string;
    copyLine2: string;
    tagLine1: string;
    tagLine2: string;
  };
  offer: OfferConfig;
  faqSection: {
    eyebrow: string;
    headingLead: string;
    headingAccent: string;
    items: FaqItem[];
  };
  closing: {
    eyebrow: string;
    headlineLead: string;
    headlineAccent: string;
  };
  footer: {
    brand: string;
    tagline: string;
    copyright: string;
  };
  mobileBar: {
    label: string;
    cta: string;
  };
  visibility: SectionVisibility;
}

export const HERO_ARTWORK_GEAR = '/src/assets/images/gear_hero_crimson_gold_1798466482780.jpg';
export const HERO_ARTWORK_MARBLE = '/marble-bust-hero.png';
export const LOGO_CREST_SRC = '/src/assets/images/luffy_larper_logo_crest_1798522914366.jpg';
export const GEAR_RANK_BADGES: string[] = [
  '/src/assets/images/gear_hint_base_1798527361138.jpg',
  '/src/assets/images/gear_hint_two_1798527360417.jpg',
  '/src/assets/images/gear_hint_three_1798527362707.jpg',
  '/src/assets/images/gear_hint_four_1798527361508.jpg',
  '/src/assets/images/gear_hint_five_1798527362529.jpg',
];

export const STORAGE_KEY = 'luffy-larper-landing-editor-v8';

export const ACCENT_PRESETS = [
  { name: 'Straw Gold', value: '#F5C542' },
  { name: 'Crimson Vest', value: '#E63946' },
  { name: 'Ocean Azure', value: '#38BDF8' },
  { name: 'Sun Flame', value: '#FF8C42' },
  { name: 'Original Lime', value: '#C5F66A' },
];

export const DEFAULT_LANDING_CONTENT: LandingContent = {
  accentColor: '#F5C542',
  brandTop: 'LUFFY',
  brandBottom: 'LARPER',
  navLinks: [],
  navCta: 'Get lifetime access',
  hero: {
    eyebrow: 'REAL-LIFE GEAR PROGRESSION',
    headlineLine1: 'Train in real life.',
    headlineLine2Prefix: 'Unlock every',
    headlineAccent: 'Gear.',
    descriptionLine1: 'Level up your mind, body, and bank account.',
    descriptionLine2: '',
    supportCopy:
      'Quick tap-first quests—no essays. Earn real XP, fill your Momentum Calendar, and unlock five Gears for $12.99 once.',
    limitedOffer: 'PAY ONCE · LIFETIME ACCESS',
    primaryCtaPrefix: 'Get lifetime access',
    secondaryCta: '',
    noteLeft: 'One-time payment',
    noteRight: 'No recurring subscription',
    footLeft: '',
    footRight: '',
    imageSrc: HERO_ARTWORK_GEAR,
    imageAlt:
      'Original anime-style martial artist in a crimson vest and golden sash surrounded by white steam and fiery gold-and-red energy ribbons',
    artTop: '',
    artCaptionTop: 'Earn real XP.',
    artCaptionBottom: 'Unlock your next Gear.',
    artIndex: '',
  },
  manifestoWords: ['MIND', 'BODY', 'FINANCIAL FREEDOM', 'SOUL'],
  gearSection: {
    eyebrow: 'GEAR PROGRESSION',
    headingLine1: 'Every quest pushes you',
    headingAccent: 'higher.',
    intro:
      'Your Gear reflects real actions you finish across all four pillars—never passive scrolling.',
    tiers: [
      {
        id: 'gear-1',
        code: '01',
        name: 'Base',
        xp: '0 XP',
        progress: 18,
        summary: 'Showing up. First daily quests completed across your chosen starting path.',
      },
      {
        id: 'gear-2',
        code: '02',
        name: 'Gear II',
        xp: '500 XP',
        progress: 38,
        summary: 'Speed & momentum. Steady daily streaks turning intention into automatic action.',
      },
      {
        id: 'gear-3',
        code: '03',
        name: 'Gear III',
        xp: '1,500 XP',
        progress: 58,
        summary: 'Heavy impact. Real milestones completed in focus, fitness, and saved work.',
      },
      {
        id: 'gear-4',
        code: '04',
        name: 'Gear IV',
        xp: '3,500 XP',
        progress: 78,
        summary: 'Boundless control. Mind, Body, Financial Freedom, and Soul compounding together.',
      },
      {
        id: 'gear-5',
        code: '05',
        name: 'Gear V',
        xp: '7,000 XP',
        progress: 100,
        summary: 'Peak freedom. Unshakable discipline, energy, clarity, and self-built autonomy.',
      },
    ],
  },
  pathsSection: {
    eyebrow: 'FOUR XP PILLARS',
    headingLine1: 'Every pillar fuels',
    headingAccent: 'your next Gear.',
    introLine1: 'Balance all four areas—every completed quest adds XP toward your next form.',
    introLine2: '',
    introLine3: '',
    demoBrand: 'LUFFY LARPER',
    demoBadge: 'DAILY PRACTICE',
    demoEyebrow: 'YOUR NEXT ACTION',
    demoTitleLine1: 'A little better.',
    demoTitlePrefix: 'A little',
    demoTitleAccent: 'every day.',
    demoProgressText: 'Show up. Complete a quest. Build momentum.',
    demoCaption: 'A look at the daily quest experience',
    items: [
      {
        id: 'mind',
        name: 'Mind',
        icon: 'brain',
        color: '#38BDF8',
        subtitle: 'Sharp thinking & focus',
        description:
          'Guided thinking lessons, focused reading, and practical daily decisions you actually apply instead of saving for later.',
        quest: 'What is in your control?',
        detail: 'Read a short passage. Turn it into one useful action.',
        category: 'GUIDED THINKING',
        time: '10 min',
        xpLabel: '+XP per quest',
      },
      {
        id: 'body',
        name: 'Body',
        icon: 'activity',
        color: '#F25C66',
        subtitle: 'Energy & movement foundation',
        description:
          'Practical movement, nutrition habits, and recovery sessions tailored to your real starting point and schedule.',
        quest: 'Build your movement foundation',
        detail: 'Practice comfortable movement at your own pace.',
        category: 'MOVEMENT PRACTICE',
        time: '15 min',
        xpLabel: '+XP per quest',
      },
      {
        id: 'freedom',
        name: 'Financial Freedom',
        icon: 'compass',
        color: '#F5C542',
        subtitle: 'Skills & independent income',
        description:
          'Step-by-step foundations for a service, SaaS, or app business—turning ideas into concrete saved work.',
        quest: 'Find a problem worth solving',
        detail: 'Choose a real problem and describe who needs it solved.',
        category: 'BUSINESS FOUNDATIONS',
        time: '20 min',
        xpLabel: '+XP per quest',
      },
      {
        id: 'soul',
        name: 'Soul',
        icon: 'sparkles',
        color: '#A78BFA',
        subtitle: 'Values, discipline & purpose',
        description:
          'Daily reflection, ethical or faith-aware grounding, and clarity rituals that keep your drive aligned with who you want to be.',
        quest: 'Check your compass',
        detail: 'Reflect on one principle you will practice today.',
        category: 'PURPOSE & REFLECTION',
        time: '5–10 min',
        xpLabel: '+XP per quest',
      },
    ],
  },
  howSection: {
    eyebrow: 'HOW IT WORKS',
    headingLine1: 'Three steps.',
    headingAccent: 'Zero guesswork.',
    steps: [
      {
        id: 'step-1',
        number: '01',
        title: 'Claim lifetime access.',
        text: 'Lock in this limited-time prepaid offer for $12.99 once upfront. No recurring subscription.',
      },
      {
        id: 'step-2',
        number: '02',
        title: 'Pick your starting path.',
        text: 'Set your goals, starting level, and daily time budget—10, 20, or 40 minutes.',
      },
      {
        id: 'step-3',
        number: '03',
        title: 'Earn XP & unlock your next Gear.',
        text: 'Finish daily quests across Mind, Body, Financial Freedom, and Soul and watch your form climb.',
      },
    ],
  },
  accessSection: {
    eyebrow: 'FOUNDING UNLOCK',
    headingLine1: 'Pay once.',
    headingPrefix: 'Climb for',
    headingAccent: 'life.',
    copyLine1: 'No monthly fees. No recurring renewals.',
    copyLine2: 'Lock in lifetime access while the prepaid founding offer is open.',
    tagLine1: 'One clear decision.',
    tagLine2: 'Start unlocking your Gears today.',
  },
  offer: {
    labelLeft: 'LUFFY LARPER LIFETIME',
    labelRight: 'LIMITED TIME OFFER',
    priceLabel: '$12.99',
    priceFrequency: ' / one time',
    accessPeriod: 'Lifetime access',
    cardDescription:
      'exclusively with this limited-time prepaid offer. Pay once. No recurring subscription.',
    purchaseTerms:
      'Lifetime access is available exclusively through this limited-time prepaid offer. Pay $12.99 once upfront. No recurring subscription. The offer is limited-time; your access is lifetime.',
    checkoutUrl: 'https://wise.com/pay/r/ElIANzL4vhTpKcw',
    provider: 'generic',
    providerButtonLabel: 'Continue to Wise',
    includedItems: [
      '5-tier Gear XP progression tracker (Base to Gear V)',
      'Daily quests across Mind, Body, Financial Freedom, and Soul',
      'Adaptive daily plan built around 10, 20, or 40 minutes',
      'Saved sessions, streaks, and milestone history',
    ],
    modalBenefits: [
      'Lifetime access to Luffy Larper',
      '5-tier Gear XP progression tracking from Base to Gear V',
      'Guided quests for Mind, Body, Financial Freedom, and Soul',
      'A daily plan built around your available time',
      'Saved sessions, XP, streaks, and milestones',
      'No recurring subscription',
    ],
    modalEyebrow: 'LIMITED-TIME PREPAID OFFER',
    modalTitleLead: 'Claim lifetime',
    modalTitleAccent: 'access.',
    modalDescription: 'One-time prepaid payment',
    modalNote: 'Lifetime access is exclusive to this limited-time prepaid offer.',
    offerButtonLabel: 'Get lifetime access',
    offerReadyNote: 'Review your total before you pay',
    offerPendingNote: 'Checkout coming soon',
    unavailableTitle: 'Payments aren’t open yet.',
    unavailableText: 'No payment or personal details are collected on this preview.',
  },
  faqSection: {
    eyebrow: 'QUESTIONS',
    headingLead: 'Before you',
    headingAccent: 'join.',
    items: [
      {
        id: 'faq-1',
        question: 'How does prepaid lifetime access work?',
        answer:
          'Lifetime access is exclusive to this limited-time prepaid offer. Pay $12.99 once upfront. Your access stays lifetime after the offer ends.',
        usePurchaseTerms: true,
      },
      {
        id: 'faq-2',
        question: 'How do Gears and XP actually work?',
        answer:
          'Every time you complete a guided quest across Mind, Body, Financial Freedom, or Soul, you earn XP once for that session. Your XP and consistency streaks move you from Base Form up through Gear II, III, IV, and V.',
      },
      {
        id: 'faq-3',
        question: 'Do I need to be in shape or experienced to start?',
        answer:
          'No. Onboarding adapts to your goals, priorities, available time, and starting point—including a focused ten-minute daily plan.',
      },
      {
        id: 'faq-4',
        question: 'Is this an official anime product?',
        answer:
          'No. Luffy Larper is an independent personal-growth app inspired by the spirit of earning stronger forms through real-life training and discipline. All artwork and quest programmes are original.',
      },
    ],
  },
  closing: {
    eyebrow: 'YOUR NEXT FORM IS WAITING.',
    headlineLead: 'Unlock lifetime',
    headlineAccent: 'access.',
  },
  footer: {
    brand: 'LUFFY LARPER',
    tagline: 'Independent app · Lifetime access $12.99 once',
    copyright: 'Luffy Larper',
  },
  mobileBar: {
    label: 'Founding lifetime offer',
    cta: 'Get access',
  },
  visibility: {
    manifesto: true,
    gears: true,
    paths: true,
    howItWorks: true,
    access: true,
    faq: true,
    closing: true,
  },
};

export function validCheckoutUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function isCheckoutReady(offer: OfferConfig): boolean {
  return Boolean(
    offer.priceLabel.trim() &&
      offer.accessPeriod.trim() &&
      offer.purchaseTerms.trim() &&
      validCheckoutUrl(offer.checkoutUrl.trim())
  );
}

export function buildCheckoutUrl(offer: OfferConfig, email: string): string {
  if (!isCheckoutReady(offer)) throw new Error('Checkout is not configured');
  const url = new URL(offer.checkoutUrl.trim());
  if (offer.provider === 'stripe' && email.trim()) {
    url.searchParams.set('prefilled_email', email.trim());
  }
  return url.toString();
}

export function loadSavedContent(): LandingContent {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LANDING_CONTENT;
    const parsed = JSON.parse(raw) as Partial<LandingContent>;
    return mergeLandingContent(parsed);
  } catch {
    return DEFAULT_LANDING_CONTENT;
  }
}

export function mergeLandingContent(partial: Partial<LandingContent>): LandingContent {
  return {
    ...DEFAULT_LANDING_CONTENT,
    ...partial,
    hero: { ...DEFAULT_LANDING_CONTENT.hero, ...(partial.hero ?? {}) },
    gearSection: {
      ...DEFAULT_LANDING_CONTENT.gearSection,
      ...(partial.gearSection ?? {}),
      tiers:
        Array.isArray(partial.gearSection?.tiers) && partial.gearSection.tiers.length
          ? partial.gearSection.tiers
          : DEFAULT_LANDING_CONTENT.gearSection.tiers,
    },
    pathsSection: {
      ...DEFAULT_LANDING_CONTENT.pathsSection,
      ...(partial.pathsSection ?? {}),
      items:
        Array.isArray(partial.pathsSection?.items) && partial.pathsSection.items.length
          ? partial.pathsSection.items
          : DEFAULT_LANDING_CONTENT.pathsSection.items,
    },
    howSection: {
      ...DEFAULT_LANDING_CONTENT.howSection,
      ...(partial.howSection ?? {}),
      steps:
        Array.isArray(partial.howSection?.steps) && partial.howSection.steps.length
          ? partial.howSection.steps
          : DEFAULT_LANDING_CONTENT.howSection.steps,
    },
    accessSection: {
      ...DEFAULT_LANDING_CONTENT.accessSection,
      ...(partial.accessSection ?? {}),
    },
    offer: {
      ...DEFAULT_LANDING_CONTENT.offer,
      ...(partial.offer ?? {}),
      includedItems: Array.isArray(partial.offer?.includedItems)
        ? partial.offer.includedItems
        : DEFAULT_LANDING_CONTENT.offer.includedItems,
      modalBenefits: Array.isArray(partial.offer?.modalBenefits)
        ? partial.offer.modalBenefits
        : DEFAULT_LANDING_CONTENT.offer.modalBenefits,
    },
    faqSection: {
      ...DEFAULT_LANDING_CONTENT.faqSection,
      ...(partial.faqSection ?? {}),
      items: Array.isArray(partial.faqSection?.items)
        ? partial.faqSection.items
        : DEFAULT_LANDING_CONTENT.faqSection.items,
    },
    closing: { ...DEFAULT_LANDING_CONTENT.closing, ...(partial.closing ?? {}) },
    footer: { ...DEFAULT_LANDING_CONTENT.footer, ...(partial.footer ?? {}) },
    mobileBar: { ...DEFAULT_LANDING_CONTENT.mobileBar, ...(partial.mobileBar ?? {}) },
    visibility: { ...DEFAULT_LANDING_CONTENT.visibility, ...(partial.visibility ?? {}) },
    navLinks:
      Array.isArray(partial.navLinks) && partial.navLinks.length
        ? partial.navLinks
        : DEFAULT_LANDING_CONTENT.navLinks,
    manifestoWords:
      Array.isArray(partial.manifestoWords) && partial.manifestoWords.length
        ? partial.manifestoWords
        : DEFAULT_LANDING_CONTENT.manifestoWords,
  };
}

export function saveContent(content: LandingContent): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
  } catch {
    // Ignore quota errors (e.g. very large uploaded data URLs)
  }
}

export function clearSavedContent(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function generateOfferSnippet(offer: OfferConfig): string {
  return `export const offer = {
  priceLabel: ${JSON.stringify(offer.priceLabel)},
  accessPeriod: ${JSON.stringify(offer.accessPeriod)},
  purchaseTerms: ${JSON.stringify(offer.purchaseTerms)},
  checkoutUrl: ${JSON.stringify(offer.checkoutUrl)},
  provider: ${JSON.stringify(offer.provider)} as 'generic' | 'stripe',
};`;
}
