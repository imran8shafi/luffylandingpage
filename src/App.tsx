import { useEffect, useState, type CSSProperties, type FormEvent } from 'react';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Brain,
  Camera,
  Check,
  ChevronDown,
  Compass,
  Flame,
  Layers,
  LockKeyhole,
  MoveUpRight,
  Pencil,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DEFAULT_LANDING_CONTENT,
  buildCheckoutUrl,
  clearSavedContent,
  isCheckoutReady,
  loadSavedContent,
  saveContent,
  type LandingContent,
  type PathIconKey,
} from './lib/landing-content';
import { EditorDrawer, type EditorTab } from './components/EditorDrawer';
import { LuffyLarperApp } from './app/LuffyLarperApp';
import { GEAR_TIERS, LOGO_CREST_SRC } from './app/gear-engine';
import {
  AnimatedContent,
  BlurText,
  ClickSpark,
  EmberParticles,
  ScrollVelocity,
  ShinyText,
  SpotlightCard,
  StarBorder,
  TiltedCard,
} from './components/reactbits';

function PathIcon({ name, size }: { name: PathIconKey; size: number }) {
  switch (name) {
    case 'brain':
      return <Brain size={size} />;
    case 'activity':
      return <Activity size={size} />;
    case 'compass':
      return <Compass size={size} />;
    case 'flame':
      return <Flame size={size} />;
    case 'layers':
      return <Layers size={size} />;
    case 'sparkles':
    default:
      return <Sparkles size={size} />;
  }
}

export default function App() {
  const [viewMode, setViewMode] = useState<'landing' | 'app'>(() => {
    if (typeof window === 'undefined') return 'landing';
    return window.location.hash === '#app' ||
      new URLSearchParams(window.location.search).get('view') === 'app'
      ? 'app'
      : 'landing';
  });
  const [editorEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('edit') === '1';
  });
  const [content, setContent] = useState<LandingContent>(() =>
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('edit') === '1'
      ? loadSavedContent()
      : DEFAULT_LANDING_CONTENT
  );
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [email, setEmail] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTab>('hero');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [toast, setToast] = useState('');

  const paths = content.pathsSection.items;
  const tiers = content.gearSection.tiers;
  const checkoutReady = isCheckoutReady(content.offer);

  useEffect(() => {
    if (editorEnabled) {
      saveContent(content);
    }
    document.documentElement.style.setProperty('--lime', content.accentColor);
    document.documentElement.style.setProperty('--primary', content.accentColor);
  }, [content, editorEnabled]);

  useEffect(() => {
    setHeroImgFailed(false);
  }, [content.hero.imageSrc]);

  useEffect(() => {
    if (!checkoutOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCheckoutOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [checkoutOpen]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onHash = () => {
      setViewMode(window.location.hash === '#app' ? 'app' : 'landing');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const openApp = () => {
    window.location.hash = 'app';
    setViewMode('app');
    window.scrollTo({ top: 0 });
  };

  const backToLanding = () => {
    if (window.location.hash === '#app') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setViewMode('landing');
    window.scrollTo({ top: 0 });
  };

  const openCheckout = () => {
    setCheckoutError('');
    setCheckoutOpen(true);
  };

  const openEditorAt = (tab: EditorTab) => {
    if (!editorEnabled) return;
    setEditorTab(tab);
    setEditorOpen(true);
  };

  const handleReset = () => {
    clearSavedContent();
    setContent(DEFAULT_LANDING_CONTENT);
    setToast('Reset to default Gear landing page.');
  };

  function handleCheckoutSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!checkoutReady) return;
    if (!consentChecked) {
      setCheckoutError('Please agree to the purchase terms before continuing.');
      return;
    }
    try {
      const targetUrl = buildCheckoutUrl(content.offer, email);
      const link = document.createElement('a');
      link.href = targetUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setToast('Opened checkout link in a new tab.');
    } catch {
      setCheckoutError('Checkout could not be opened. Please check the URL in the editor.');
    }
  }

  if (viewMode === 'app') {
    return <LuffyLarperApp onBackToLanding={backToLanding} />;
  }

  return (
    <div
      className={`landing-shell ${editorOpen ? 'editor-open edit-mode-on' : ''}`}
      style={{ '--lime': content.accentColor } as CSSProperties}
    >
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="site-header wrap">
        <a className="brand" href="#" aria-label="Luffy Larper home">
          <img
            src={LOGO_CREST_SRC}
            alt="Luffy Larper logo"
            className="h-10 w-10 rounded-lg border border-[#2b3a55] object-cover"
            referrerPolicy="no-referrer"
          />
          <span>
            {content.brandTop}
            <br />
            {content.brandBottom}
            <span className="brand-dot">.</span>
          </span>
        </a>
        <ClickSpark className="shrink-0">
          <button type="button" className="btn-base nav-cta rb-glare-btn" onClick={openCheckout}>
            <span className="hidden sm:inline">{content.navCta}</span>
            <span className="sm:hidden">Get access</span>
            <span>· {content.offer.priceLabel}</span>
            <ArrowUpRight size={16} />
          </button>
        </ClickSpark>
      </header>

      <main id="main">
        {/* Hero */}
        <div className="hero-stage">
          <EmberParticles />
          <section className="hero wrap edit-region">
            {editorEnabled && (
              <button type="button" className="edit-jump-btn" onClick={() => openEditorAt('hero')}>
                <Pencil size={12} /> Edit hero
              </button>
            )}
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="live-dot" /> {content.hero.eyebrow}
              </div>
              <h1>
                <BlurText text={content.hero.headlineLine1} delay={20} stepMs={45} />
                <br />
                <BlurText text={content.hero.headlineLine2Prefix} delay={160} stepMs={45} />{' '}
                <ShinyText className="serif lime">{content.hero.headlineAccent}</ShinyText>
              </h1>
              <p className="hero-description">
                {content.hero.descriptionLine1}
                {content.hero.descriptionLine2 && (
                  <>
                    <br />
                    {content.hero.descriptionLine2}
                  </>
                )}
              </p>
              <p className="support-copy">{content.hero.supportCopy}</p>
              <div className="hero-actions">
                <ClickSpark className="hero-cta-spark">
                  <button
                    type="button"
                    className="btn-base cta rb-glare-btn"
                    onClick={openCheckout}
                  >
                    {content.hero.primaryCtaPrefix} · {content.offer.priceLabel}{' '}
                    <ArrowUpRight size={19} />
                  </button>
                </ClickSpark>
              </div>
              <div className="hero-note">
                <LockKeyhole size={13} />
                <span>{content.hero.noteLeft}</span>
                <i />
                <span>{content.hero.noteRight}</span>
                <i />
                <button
                  type="button"
                  onClick={openApp}
                  className="bg-transparent border-0 p-0 text-xs font-semibold text-[#f5c542] underline underline-offset-4 hover:text-[#ffe082]"
                >
                  Try the app
                </button>
              </div>
            </div>

            <TiltedCard className="hero-art" maxTiltDeg={5}>
              {!heroImgFailed ? (
                <img
                  src={content.hero.imageSrc}
                  alt={content.hero.imageAlt}
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  width={960}
                  height={1280}
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#231018] via-[#0d1424] to-[#0a0e17] p-8 text-center">
                  <Flame size={42} className="mb-3 text-[var(--lime)]" />
                  <p className="m-0 text-sm font-medium text-[#f5efe2]">
                    {content.hero.artCaptionBottom}
                  </p>
                </div>
              )}
              {(content.hero.artCaptionTop || content.hero.artCaptionBottom) && (
                <div className="art-caption">
                  <span className="caption-cross">✳</span>
                  <span>
                    {content.hero.artCaptionTop}
                    <br />
                    <b>{content.hero.artCaptionBottom}</b>
                  </span>
                </div>
              )}
            </TiltedCard>
          </section>
        </div>

        {/* Manifesto strip */}
        {content.visibility.manifesto && (
          <div className="manifesto-strip edit-region">
            {editorEnabled && (
              <button type="button" className="edit-jump-btn" onClick={() => openEditorAt('style')}>
                <Pencil size={12} /> Edit strip
              </button>
            )}
            <ScrollVelocity items={content.manifestoWords} baseSpeed={42} />
          </div>
        )}

        {/* Gear Ladder Progression */}
        {content.visibility.gears && tiers.length > 0 && (
          <section className="wrap section gear-section edit-region" id="gears">
            {editorEnabled && (
              <button type="button" className="edit-jump-btn" onClick={() => openEditorAt('gears')}>
                <Pencil size={12} /> Edit gears
              </button>
            )}
            <div className="section-heading">
              <div>
                <p className="eyebrow">{content.gearSection.eyebrow}</p>
                <h2>
                  {content.gearSection.headingLine1}
                  <br />
                  <span className="serif lime">{content.gearSection.headingAccent}</span>
                </h2>
              </div>
              <p>{content.gearSection.intro}</p>
            </div>

            <div className="gear-ladder" role="list" aria-label="Gear XP progression ladder">
              {tiers.map((tier, idx) => {
                const isPeak = idx === tiers.length - 1;
                const card = (
                  <SpotlightCard
                    role={isPeak ? undefined : 'listitem'}
                    className={`gear-card h-full ${isPeak ? 'gear-card-peak gear-card-peak-framed' : ''}`}
                    spotlightColor={
                      isPeak
                        ? 'rgba(230, 57, 70, 0.24)'
                        : 'color-mix(in srgb, var(--lime) 18%, transparent)'
                    }
                  >
                    <div className="gear-card-top">
                      <span className="gear-code tabular-nums">{tier.code}</span>
                      <span className="gear-xp tabular-nums">{tier.xp}</span>
                    </div>
                    {GEAR_TIERS[idx]?.rankBadge && (
                      <div className="gear-rank-emblem">
                        <img
                          src={GEAR_TIERS[idx].rankBadge}
                          alt={`${tier.name} rank emblem`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                        />
                      </div>
                    )}
                    <h3 className={isPeak ? 'lime' : ''}>{tier.name}</h3>
                    <div className="gear-bar-track" aria-hidden="true">
                      <div
                        className="gear-bar-fill"
                        style={{ width: `${Math.max(8, Math.min(100, tier.progress))}%` }}
                      />
                    </div>
                    <p>{tier.summary}</p>
                  </SpotlightCard>
                );

                return (
                  <AnimatedContent key={tier.id} delayMs={idx * 65} className="flex">
                    {isPeak ? (
                      <div role="listitem" className="w-full">
                        <StarBorder radiusPx={10} speedSec={5.5} className="h-full">
                          {card}
                        </StarBorder>
                      </div>
                    ) : (
                      <div className="w-full">{card}</div>
                    )}
                  </AnimatedContent>
                );
              })}
            </div>
          </section>
        )}

        {/* 4 XP Pillars */}
        {content.visibility.paths && paths.length > 0 && (
          <section className="wrap section edit-region" id="the-app">
            {editorEnabled && (
              <button type="button" className="edit-jump-btn" onClick={() => openEditorAt('paths')}>
                <Pencil size={12} /> Edit pillars
              </button>
            )}
            <div className="section-heading">
              <div>
                <p className="eyebrow">{content.pathsSection.eyebrow}</p>
                <h2>
                  {content.pathsSection.headingLine1}
                  <br />
                  <span className="serif">{content.pathsSection.headingAccent}</span>
                </h2>
              </div>
              <p>{content.pathsSection.introLine1}</p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {paths.map((p, idx) => (
                <AnimatedContent key={p.id} delayMs={idx * 70}>
                  <SpotlightCard
                    spotlightColor={`${p.color}28`}
                    className="flex h-full flex-col gap-4 rounded-xl border border-[#263248] bg-[#111827] p-7"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#32415c]"
                        style={{ color: p.color, borderColor: `${p.color}66` }}
                      >
                        <PathIcon name={p.icon} size={20} />
                      </span>
                      <div className="flex items-center gap-2 text-xs text-[#9fb0c8] tabular-nums">
                        <span>{p.time}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold" style={{ color: p.color }}>
                          {p.xpLabel}
                        </span>
                      </div>
                    </div>
                    <div>
                      <h3 className="m-0 text-xl font-semibold tracking-tight text-[#faf6ee]">
                        {p.name}
                      </h3>
                      <p className="m-0 mt-1 text-sm text-[#9fb0c8]">{p.subtitle}</p>
                    </div>
                    <p className="m-0 text-sm leading-relaxed text-[#d6dfec]">{p.description}</p>
                  </SpotlightCard>
                </AnimatedContent>
              ))}
            </div>

            <div className="mt-12 flex justify-center">
              <ClickSpark>
                <button
                  type="button"
                  className="btn-base cta rb-glare-btn"
                  onClick={openCheckout}
                >
                  {content.offer.offerButtonLabel} · {content.offer.priceLabel}{' '}
                  <ArrowUpRight size={19} />
                </button>
              </ClickSpark>
            </div>
          </section>
        )}

        {/* 3 Steps */}
        {content.visibility.howItWorks && (
          <section className="how-section section edit-region" id="how-it-works">
            {editorEnabled && (
              <button type="button" className="edit-jump-btn" onClick={() => openEditorAt('steps')}>
                <Pencil size={12} /> Edit steps
              </button>
            )}
            <div className="wrap">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">{content.howSection.eyebrow}</p>
                  <h2>
                    {content.howSection.headingLine1}
                    <br />
                    <span className="serif">{content.howSection.headingAccent}</span>
                  </h2>
                </div>
                <span className="large-asterisk" aria-hidden="true">
                  ✳
                </span>
              </div>
              <div className="steps">
                {content.howSection.steps.map((step, idx) => (
                  <AnimatedContent key={step.id} delayMs={idx * 85}>
                    <article>
                      <span className="step-number">
                        {step.number}
                        <ArrowRight size={20} />
                      </span>
                      <h3>{step.title}</h3>
                      <p>{step.text}</p>
                    </article>
                  </AnimatedContent>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Founding Lifetime Access Offer */}
        {content.visibility.access && (
          <section className="access-section wrap section edit-region" id="access">
            {editorEnabled && (
              <button type="button" className="edit-jump-btn" onClick={() => openEditorAt('offer')}>
                <Pencil size={12} /> Edit offer
              </button>
            )}
            <div className="access-copy">
              <p className="eyebrow">{content.accessSection.eyebrow}</p>
              <h2>
                {content.accessSection.headingLine1}
                <br />
                {content.accessSection.headingPrefix}{' '}
                <ShinyText className="serif lime">{content.accessSection.headingAccent}</ShinyText>
              </h2>
              <p>
                {content.accessSection.copyLine1}
                <br />
                {content.accessSection.copyLine2}
              </p>
              <div className="access-tag">
                <Camera size={19} />
                <span>
                  {content.accessSection.tagLine1}
                  <br />
                  <b>{content.accessSection.tagLine2}</b>
                </span>
              </div>
            </div>

            <AnimatedContent delayMs={80}>
              <StarBorder radiusPx={12} speedSec={6.5}>
                <div className="access-card access-card-framed">
                  <div className="offer-label">
                    <span>{content.offer.labelLeft}</span>
                    <span>{content.offer.labelRight}</span>
                  </div>
                  <h3>
                    {content.offer.priceLabel}
                    <span className="price-frequency">{content.offer.priceFrequency}</span>
                  </h3>
                  <p>
                    {content.offer.accessPeriod}, {content.offer.cardDescription}
                  </p>
                  <div className="offer-rule" />
                  {content.offer.includedItems.map((text, idx) => (
                    <div className="included" key={`${text}-${idx}`}>
                      <Check size={17} />
                      <span>{text}</span>
                    </div>
                  ))}
                  <ClickSpark className="w-full">
                    <button
                      type="button"
                      className="btn-base cta offer-cta rb-glare-btn"
                      onClick={openCheckout}
                    >
                      {content.offer.offerButtonLabel} · {content.offer.priceLabel}{' '}
                      <ArrowUpRight size={19} />
                    </button>
                  </ClickSpark>
                  <p className="offer-note">
                    <LockKeyhole size={12} />
                    {checkoutReady
                      ? content.offer.offerReadyNote
                      : `${content.offer.priceLabel} once · ${content.offer.offerPendingNote}`}
                  </p>
                </div>
              </StarBorder>
            </AnimatedContent>
          </section>
        )}

        {/* FAQ */}
        {content.visibility.faq && (
          <section className="faq-section wrap section edit-region">
            {editorEnabled && (
              <button type="button" className="edit-jump-btn" onClick={() => openEditorAt('faq')}>
                <Pencil size={12} /> Edit FAQ
              </button>
            )}
            <div>
              <p className="eyebrow">{content.faqSection.eyebrow}</p>
              <h2>
                {content.faqSection.headingLead}{' '}
                <span className="serif">{content.faqSection.headingAccent}</span>
              </h2>
            </div>
            <div className="faq-list">
              {content.faqSection.items.map((item, i) => {
                const isOpen = openFaq === i;
                const answer = item.usePurchaseTerms
                  ? content.offer.purchaseTerms + (checkoutReady ? '' : ' Checkout is coming soon.')
                  : item.answer;
                return (
                  <div className="faq-item" key={item.id}>
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                    >
                      <span>{item.question}</span>
                      <ChevronDown size={18} />
                    </button>
                    {isOpen && (
                      <div className="faq-content" id={`faq-panel-${item.id}`}>
                        {answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Closing */}
        {content.visibility.closing && (
          <AnimatedContent>
            <section className="closing wrap edit-region">
              {editorEnabled && (
                <button type="button" className="edit-jump-btn" onClick={() => openEditorAt('faq')}>
                  <Pencil size={12} /> Edit closing
                </button>
              )}
              <span>{content.closing.eyebrow}</span>
              <button type="button" onClick={openCheckout}>
                {content.closing.headlineLead}{' '}
                <ShinyText className="serif">{content.closing.headlineAccent}</ShinyText>
                <MoveUpRight />
              </button>
            </section>
          </AnimatedContent>
        )}
      </main>

      <footer className="wrap">
        <a className="footer-brand" href="#">
          {content.footer.brand}
          <span className="lime">.</span>
        </a>
        <span>{content.footer.tagline}</span>
        <span>
          <button
            type="button"
            onClick={openApp}
            className="bg-transparent border-0 p-0 text-xs font-semibold text-[#f5c542] hover:text-[#ffe082] mr-4"
          >
            Open app
          </button>
          © {new Date().getFullYear()} {content.footer.copyright}
        </span>
      </footer>

      <div className="mobile-bar">
        <span>
          {content.mobileBar.label}
          <small>
            {content.offer.priceLabel} · {content.offer.accessPeriod}
          </small>
        </span>
        <button type="button" className="btn-base cta" onClick={openCheckout}>
          {content.mobileBar.cta} <ArrowUpRight size={18} />
        </button>
      </div>

      {/* Checkout Dialog */}
      {checkoutOpen && (
        <div
          className="dialog-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCheckoutOpen(false);
          }}
        >
          <div className="checkout-dialog">
            <button
              type="button"
              className="dialog-close-btn"
              onClick={() => setCheckoutOpen(false)}
              aria-label="Close dialog"
            >
              <X size={18} />
            </button>
            <div className="checkout-scroll">
              <div className="modal-icon">
                <Flame size={24} />
              </div>
              <p className="eyebrow">{content.offer.modalEyebrow}</p>
              <h2 className="modal-title" id="checkout-modal-title">
                {content.offer.modalTitleLead}{' '}
                <span className="serif lime">{content.offer.modalTitleAccent}</span>
              </h2>
              <p className="modal-description">
                {content.offer.priceLabel} · {content.offer.modalDescription}
              </p>

              <div className="checkout-benefits">
                <h3>What you get</h3>
                <ul>
                  {content.offer.modalBenefits.map((benefit, idx) => (
                    <li key={`${benefit}-${idx}`}>
                      <Check size={18} aria-hidden="true" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="checkout-offer-note">{content.offer.modalNote}</p>

              {checkoutReady ? (
                <form onSubmit={handleCheckoutSubmit}>
                  {content.offer.provider === 'stripe' && (
                    <>
                      <label className="field-label" htmlFor="signup-email">
                        Your email
                      </label>
                      <input
                        required
                        type="email"
                        autoComplete="email"
                        id="signup-email"
                        name="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        maxLength={254}
                      />
                    </>
                  )}
                  <label className="consent">
                    <input
                      type="checkbox"
                      checked={consentChecked}
                      onChange={(e) => setConsentChecked(e.target.checked)}
                      required
                    />
                    <span>I agree to the purchase terms above.</span>
                  </label>
                  <button type="submit" className="btn-base cta offer-cta">
                    {content.offer.providerButtonLabel} <ArrowUpRight size={19} />
                  </button>
                  {checkoutError && (
                    <p className="checkout-error" role="alert">
                      {checkoutError}
                    </p>
                  )}
                </form>
              ) : (
                <div className="checkout-unavailable">
                  <LockKeyhole size={19} />
                  <div>
                    <b>{content.offer.unavailableTitle}</b>
                    <p>{content.offer.unavailableText}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Edit Page toggle & drawer (hidden from visitors; enable via ?edit=1) */}
      {editorEnabled && !editorOpen && (
        <button
          type="button"
          className="edit-chip"
          onClick={() => setEditorOpen(true)}
          aria-label="Open landing page editor"
        >
          <Pencil size={13} /> Edit page
        </button>
      )}

      {editorEnabled && (
        <EditorDrawer
          open={editorOpen}
          tab={editorTab}
          onTabChange={setEditorTab}
          content={content}
          onChange={setContent}
          onClose={() => setEditorOpen(false)}
          onReset={handleReset}
          onNotify={(msg) => setToast(msg)}
        />
      )}

      {toast && (
        <div className="editor-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
