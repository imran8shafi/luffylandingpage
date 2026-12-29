import type { QuestSpec } from './types';

export const QUEST_CATALOG: QuestSpec[] = [
  // MIND — Guided Quests (+40 XP)
  {
    id: 'mind-control-1',
    pillar: 'mind',
    title: 'Cut the noise fast',
    subtitle: 'Spot what is yours to act on vs. wasted energy.',
    minutes: 6,
    xp: 40,
    kind: 'quest',
    difficultyTag: 'FOCUS',
    notes: [
      'Most stress comes from replaying things you cannot change right now.',
      'High performers sort every problem into two buckets: act today, or drop it.',
    ],
    decisionPrompt: 'Someone leaves a rude comment under your post. Best move?',
    options: [
      {
        id: 'argue',
        label: 'Reply fast and prove them wrong',
        correct: false,
        feedback: 'That hands them your next 30 minutes of focus for free.',
      },
      {
        id: 'act',
        label: 'Mute it and finish your main task',
        correct: true,
        feedback: 'Clean move. Protect attention for work that moves your life forward.',
      },
      {
        id: 'scroll',
        label: 'Close the app, keep rereading it in your head',
        correct: false,
        feedback: 'Same distraction—just running inside your head instead.',
      },
    ],
    sequencePrompt: 'Tap the 3-step focus reset in order:',
    sequenceSteps: [
      { id: 'drop', label: 'Put phone face-down out of reach' },
      { id: 'one', label: 'Pick one finish line for 15 minutes' },
      { id: 'start', label: 'Work until the timer stops' },
    ],
    takeaways: [
      { id: 'tk-1', title: 'Mute noise before work', detail: 'Phone in another room during my first focus block.' },
      { id: 'tk-2', title: 'One bucket only', detail: 'Ask: "Can I act on this today?" If no, drop it.' },
      { id: 'tk-3', title: 'Win the first 15 minutes', detail: 'Finish one hard step before checking feeds.' },
    ],
  },
  {
    id: 'mind-clarity-2',
    pillar: 'mind',
    title: 'Beat the perfection trap',
    subtitle: 'Ship ugly v1s instead of stalling for weeks.',
    minutes: 5,
    xp: 40,
    kind: 'quest',
    difficultyTag: 'EXECUTION',
    notes: [
      'Over-planning feels productive, yet nothing improves until it hits reality.',
      'A rough rep completed today beats a flawless plan kept in your head.',
    ],
    decisionPrompt: 'Your idea feels 60% ready. What wins?',
    options: [
      {
        id: 'wait',
        label: 'Wait until you feel 100% confident',
        correct: false,
        feedback: 'Confidence shows up after reps—not before.',
      },
      {
        id: 'ship',
        label: 'Share the 60% version and learn fast',
        correct: true,
        feedback: 'Momentum unlocked. Real feedback beats guessing every time.',
      },
    ],
    takeaways: [
      { id: 'tk-1', title: 'Ship at 70%', detail: 'Set a hard cutoff and publish the first real version.' },
      { id: 'tk-2', title: 'Reps over reading', detail: 'One attempt today beats saving five tutorials.' },
      { id: 'tk-3', title: 'Shrink step one', detail: 'Make the opening move take under 2 minutes.' },
    ],
  },
  {
    id: 'mind-quick',
    pillar: 'mind',
    title: '60-second clarity reset',
    subtitle: 'One quick tap drill to clear mental clutter.',
    minutes: 2,
    xp: 15,
    kind: 'quick',
    difficultyTag: 'QUICK WIN',
    notes: ['Take one slow exhale. Drop every open loop except the next real task.'],
    decisionPrompt: 'What deserves your next 20 minutes?',
    options: [
      {
        id: 'main',
        label: 'The one task I have been avoiding',
        correct: true,
        feedback: 'Locked in. Even 10 minutes on it flips your whole day.',
      },
      {
        id: 'easy',
        label: 'Random low-impact busywork',
        correct: false,
        feedback: 'Swap it—hit the main domino first while your mind is fresh.',
      },
    ],
    takeaways: [
      { id: 'tk-1', title: 'Avoided task first', detail: 'I knocked out a quick start on the hard thing.' },
      { id: 'tk-2', title: 'Single-tab focus', detail: 'Close extra tabs for the next 20 minutes.' },
      { id: 'tk-3', title: 'No guilt reset', detail: 'Start fresh right now instead of waiting for Monday.' },
    ],
  },

  // BODY — Guided Quests (+40 XP)
  {
    id: 'body-engine-1',
    pillar: 'body',
    title: 'Build your movement base',
    subtitle: 'Controlled reps that stack real stamina safely.',
    minutes: 10,
    xp: 40,
    kind: 'quest',
    difficultyTag: 'STRENGTH',
    notes: [
      'Consistency builds real-world power faster than destroying yourself once a week.',
      'Finish every set feeling like you have 2 clean reps left in the tank.',
    ],
    decisionPrompt: 'You are sore and low on sleep today. Best play?',
    options: [
      {
        id: 'skip',
        label: 'Skip everything and lie on the couch',
        correct: false,
        feedback: 'A light session keeps the habit alive without burning you out.',
      },
      {
        id: 'light',
        label: 'Do a 10-minute walk + easy mobility',
        correct: true,
        feedback: 'Smart recovery. Keeps momentum rolling safely.',
      },
      {
        id: 'max',
        label: 'Push max weight anyway to prove toughness',
        correct: false,
        feedback: 'Injury kills streaks way faster than taking a light day.',
      },
    ],
    sequencePrompt: 'Order a safe warm-up before hard work:',
    sequenceSteps: [
      { id: 'walk', label: '2 min brisk walk or arm circles' },
      { id: 'hinge', label: 'Slow bodyweight reps to find rhythm' },
      { id: 'work', label: 'Start controlled working sets' },
    ],
    takeaways: [
      { id: 'tk-1', title: 'Never zero out', detail: 'Swap hard workouts for a 10-min walk on tired days.' },
      { id: 'tk-2', title: 'Clean reps win', detail: 'Stop sets with 2 solid reps left to stay injury-free.' },
      { id: 'tk-3', title: 'Water before caffeine', detail: 'Drink a full glass of water right after waking.' },
    ],
  },
  {
    id: 'body-sleep-2',
    pillar: 'body',
    title: 'Protect your sleep runway',
    subtitle: 'Wake up charged instead of dragging through noon.',
    minutes: 5,
    xp: 40,
    kind: 'quest',
    difficultyTag: 'RECOVERY',
    notes: [
      'Tomorrow’s willpower is built the night before inside your sleep window.',
      'Dimming screens 30 minutes before bed lowers brain stimulation fast.',
    ],
    decisionPrompt: 'It is 11:30 PM and you want "one more video". Call it?',
    options: [
      {
        id: 'plug',
        label: 'Plug phone across the room and sleep',
        correct: true,
        feedback: 'Tomorrow-you wakes up with Gear-II energy.',
      },
      {
        id: 'one-more',
        label: 'Watch just one more video in bed',
        correct: false,
        feedback: 'We both know "one more" turns into 45 lost minutes.',
      },
    ],
    takeaways: [
      { id: 'tk-1', title: 'Phone outside bed', detail: 'Charge my phone across the room tonight.' },
      { id: 'tk-2', title: 'Fixed wake anchor', detail: 'Wake up within 30 minutes of the same time daily.' },
      { id: 'tk-3', title: '10-min morning sunlight', detail: 'Get outside light early to lock my energy rhythm.' },
    ],
  },
  {
    id: 'body-quick',
    pillar: 'body',
    title: '2-minute posture & breath',
    subtitle: 'Shake off sitting stiffness right where you are.',
    minutes: 2,
    xp: 15,
    kind: 'quick',
    difficultyTag: 'QUICK WIN',
    notes: ['Stand up, roll shoulders back 5 times, and take 5 slow deep nasal breaths.'],
    decisionPrompt: 'Done with your 2-minute reset?',
    options: [
      { id: 'done', label: 'Yes—body feels looser', correct: true, feedback: 'Nice hit. Small resets stack huge energy.' },
      { id: 'later', label: 'Did the breaths seated', correct: true, feedback: 'Still counts. Keep moving whenever you can.' },
    ],
    takeaways: [
      { id: 'tk-1', title: 'Break up sitting', detail: 'Stand and stretch once every long desk block.' },
      { id: 'tk-2', title: '5 deep breaths', detail: 'Reset tension in 30 seconds before meals or calls.' },
      { id: 'tk-3', title: 'Walk after eating', detail: 'Even 5 minutes clears brain fog fast.' },
    ],
  },

  // FREEDOM / MONEY — Guided Quests (+40 XP)
  {
    id: 'freedom-problem-1',
    pillar: 'freedom',
    title: 'Pick a problem people pay for',
    subtitle: 'Skip gimmicks—spot real everyday pain first.',
    minutes: 7,
    xp: 40,
    kind: 'quest',
    difficultyTag: 'INCOME',
    notes: [
      'People pay for saved time, fewer headaches, or extra revenue—not clever buzzwords.',
      'Start by solving one boring problem for a specific group you already understand.',
    ],
    decisionPrompt: 'Which starter offer gets its first paying user fastest?',
    options: [
      {
        id: 'vague',
        label: '"An AI app that changes everything"',
        correct: false,
        feedback: 'Too broad. Nobody knows why they need it today.',
      },
      {
        id: 'sharp',
        label: '"Booking reminders that stop missed cuts for local barbers"',
        correct: true,
        feedback: 'Crystal clear buyer, painful problem, obvious dollar value.',
      },
    ],
    sequencePrompt: 'Build an offer in the right order:',
    sequenceSteps: [
      { id: 'who', label: 'Pick one specific buyer' },
      { id: 'pain', label: 'Name one costly problem they already complain about' },
      { id: 'test', label: 'Pitch a simple paid fix before coding everything' },
    ],
    takeaways: [
      { id: 'tk-1', title: 'Specific beats clever', detail: 'Target one clear buyer with one clear problem.' },
      { id: 'tk-2', title: 'Talk before building', detail: 'Validate demand with 5 real conversations first.' },
      { id: 'tk-3', title: 'Sell the outcome', detail: 'Focus on saved hours or added income, not features.' },
    ],
  },
  {
    id: 'freedom-leverage-2',
    pillar: 'freedom',
    title: 'Turn effort into leverage',
    subtitle: 'Build one repeatable asset instead of trading every hour.',
    minutes: 6,
    xp: 40,
    kind: 'quest',
    difficultyTag: 'LEVERAGE',
    notes: [
      'A checklist, template, short video, or small tool works for you even while you sleep.',
      'Every time you solve a task twice, capture the steps once so you scale effortlessly.',
    ],
    decisionPrompt: 'You finished a useful workflow for a client. Next smart move?',
    options: [
      {
        id: 'template',
        label: 'Save it as a reusable template/offer',
        correct: true,
        feedback: 'Now the second customer takes half the effort and twice the profit.',
      },
      {
        id: 'rebuild',
        label: 'Start completely from scratch next time',
        correct: false,
        feedback: 'That keeps you stuck trading raw hours forever.',
      },
    ],
    takeaways: [
      { id: 'tk-1', title: 'Document once', detail: 'Save repeatable steps into a reusable template.' },
      { id: 'tk-2', title: 'One asset weekly', detail: 'Ship 1 piece of content, code, or offer proof each week.' },
      { id: 'tk-3', title: 'Track income actions', detail: 'Measure outreach sent and offers shipped—not busyness.' },
    ],
  },
  {
    id: 'freedom-quick',
    pillar: 'freedom',
    title: '2-minute money move check',
    subtitle: 'Pick your highest-leverage action for today.',
    minutes: 2,
    xp: 15,
    kind: 'quick',
    difficultyTag: 'QUICK WIN',
    notes: ['Activity is cheap. One outreach, one shipped update, or one dollar saved counts.'],
    decisionPrompt: 'Which action moves your income forward today?',
    options: [
      { id: 'build', label: 'Message 1 lead or ship 1 product fix', correct: true, feedback: 'Real leverage. That compounds every single week.' },
      { id: 'watch', label: 'Binge 40 min of money podcasts', correct: false, feedback: 'Skip passive consumption—do 1 direct rep instead.' },
    ],
    takeaways: [
      { id: 'tk-1', title: '1 outreach rep', detail: 'Send one direct, helpful DM or email today.' },
      { id: 'tk-2', title: 'Protect margin', detail: 'Cut one recurring expense I no longer use.' },
      { id: 'tk-3', title: 'Build proof', detail: 'Post or save one concrete result from my work.' },
    ],
  },

  // SOUL — Guided Quests (+40 XP)
  {
    id: 'soul-compass-1',
    pillar: 'soul',
    title: 'Check your compass',
    subtitle: 'Stay grounded in who you want to become.',
    minutes: 5,
    xp: 40,
    kind: 'quest',
    difficultyTag: 'VALUES',
    notes: [
      'Speed means nothing if you climb the wrong ladder.',
      'Picking one guiding principle for today keeps every tough call simple.',
    ],
    decisionPrompt: 'A shortcut gets results fast, but breaks your own promise to yourself. Call it?',
    options: [
      {
        id: 'shortcut',
        label: 'Take the shortcut—nobody will notice',
        correct: false,
        feedback: 'You notice. Quiet self-respect is the core of real confidence.',
      },
      {
        id: 'keep',
        label: 'Keep your word even on the small rep',
        correct: true,
        feedback: 'That builds self-trust nobody can ever take from you.',
      },
    ],
    takeaways: [
      { id: 'tk-1', title: 'Keep one promise', detail: 'Do exactly one thing I promised myself today.' },
      { id: 'tk-2', title: 'Honesty first', detail: 'Tell the truth kindly instead of dodging hard talks.' },
      { id: 'tk-3', title: 'Help quietly', detail: 'Do one useful thing for someone without announcing it.' },
    ],
  },
  {
    id: 'soul-calm-2',
    pillar: 'soul',
    title: 'Zoom out to 5 years',
    subtitle: 'Shrink today’s drama down to its real size.',
    minutes: 5,
    xp: 40,
    kind: 'quest',
    difficultyTag: 'PERSPECTIVE',
    notes: [
      'Ask: "Will this stress even matter five years from now?" Most days the answer is no.',
      'Gratitude is not fake positivity—it is remembering what is already working.',
    ],
    decisionPrompt: 'Today went off script completely. Best grounded move?',
    options: [
      {
        id: 'spiral',
        label: 'Write off the entire week as ruined',
        correct: false,
        feedback: 'One messy afternoon does not erase weeks of real progress.',
      },
      {
        id: 'zoom',
        label: 'Name one good win today and reset tomorrow',
        correct: true,
        feedback: 'Steady energy. That is how people stay consistent for years.',
      },
    ],
    takeaways: [
      { id: 'tk-1', title: '5-year filter', detail: 'Refuse to burn a whole day on a 10-minute annoyance.' },
      { id: 'tk-2', title: '1 win logged', detail: 'Spot one real thing that went right before sleep.' },
      { id: 'tk-3', title: 'No silent spirals', detail: 'Pause, breathe, and take the next calm action.' },
    ],
  },
  {
    id: 'soul-quick',
    pillar: 'soul',
    title: '2-minute gratitude check',
    subtitle: 'Ground yourself fast before rushing to the next thing.',
    minutes: 2,
    xp: 15,
    kind: 'quick',
    difficultyTag: 'QUICK WIN',
    notes: ['Think of one person, skill, or quiet break you are genuinely grateful for right now.'],
    decisionPrompt: 'How are you showing up for the rest of today?',
    options: [
      { id: 'steady', label: 'Calm, focused, and honest', correct: true, feedback: 'Compass locked. Go win the day.' },
      { id: 'kind', label: 'Patient with myself and others', correct: true, feedback: 'Strong move. Calm beats chaotic hustle.' },
    ],
    takeaways: [
      { id: 'tk-1', title: 'Gratitude anchor', detail: 'Named one real thing working in my life today.' },
      { id: 'tk-2', title: 'Send appreciation', detail: 'Text one quick thank-you to someone who helped.' },
      { id: 'tk-3', title: 'Quiet evening pause', detail: 'Step away from screens for 5 calm minutes tonight.' },
    ],
  },
];

export function getPillarQuests(pillar: QuestSpec['pillar']): QuestSpec[] {
  return QUEST_CATALOG.filter((q) => q.pillar === pillar && q.kind === 'quest');
}

export function getQuickWin(pillar: QuestSpec['pillar']): QuestSpec | undefined {
  return QUEST_CATALOG.find((q) => q.pillar === pillar && q.kind === 'quick');
}
