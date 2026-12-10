// The site guide's logic: what it says, which chips it offers, and how it asks
// the TA Worker. Pill.astro holds the markup and calls initGuide() once; the
// pill persists across page changes, so the conversation follows the visitor.
//
// Layers, so the guide is never broken:
//   no JavaScript  → the pill is a plain row of links (see Pill.astro)
//   AI off         → scripted chips, spotlight cards and an email fallback
//   AI on          → typed questions go to the TA Worker (config.endpoint)
//
// "TA" stays in code identifiers, storage keys, analytics names and the
// Worker. The visible UI uses no name until Taylor picks one.
import { countEvent } from './analytics';
import { setMood, type Mood } from './tangerine-mood';

type CatalogItem = {
  slug: string; url: string; title: string; tag: string; track: string;
  metric: string | null; metricLabel: string | null; teaser: string;
};
export type GuideConfig = {
  base: string;
  email: string;
  endpoint: string;
  turnstileKey: string;
  tracks: Record<string, { label: string; spotlight: string }>;
  catalog: CatalogItem[];
};
// bridge: the "you're on page X" line. Only the latest one is kept.
// asked: a typed question. sources: an AI answer and the files it drew on.
// mood: the tangerine's face for this reply, when it isn't the usual one.
type Message = { from: 'ta' | 'you'; text: string; card?: string; bridge?: boolean; asked?: boolean; sources?: string[]; mood?: Mood };
type View = 'menu' | 'chat';
type State = {
  messages: Message[];
  pageStart: number; // first message said on the current page
  track: string | null;
  preset: string | null;
  presetDone: boolean;
  spotlight: string | null;
  lastPath: string | null; // the page the guide last spoke on
  view: View; // the panel view to show when the pill opens
};
// jump: scrolls the page to a section, so it closes the panel instead of
// switching to the chat.
type Chip = { label: string; primary?: boolean; href?: string; run?: () => void; jump?: boolean };
type Page = {
  kind: 'home' | 'case' | 'track' | 'resume' | 'other';
  caseSlug?: string; caseTitle?: string; caseTrack?: string; trackKey?: string;
};

const STORE_KEY = 'ta-state';
const SESSION_KEY = 'ta-session';
const MAX_MESSAGES = 30;

export function initGuide(root: HTMLElement) {
  const config: GuideConfig = JSON.parse(root.querySelector('script[type="application/json"]')!.textContent!);
  const aiOn = Boolean(config.endpoint);
  const bySlug = new Map(config.catalog.map((c) => [c.slug, c]));
  const $ = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;

  const toggle = $<HTMLButtonElement>('.pill-toggle');
  const toggleLabel = $<HTMLElement>('.pill-toggle-label');
  const form = $<HTMLFormElement>('.pill-ask');
  const input = $<HTMLInputElement>('.pill-input');
  const sendButton = $<HTMLButtonElement>('.pill-send');
  const closeButton = $<HTMLButtonElement>('.pill-close');
  const panel = $<HTMLElement>('.pill-panel');
  const menuView = $<HTMLElement>('.pill-menu');
  const chatView = $<HTMLElement>('.pill-chat');
  const backButton = $<HTMLButtonElement>('.pill-back');
  const contextLine = $<HTMLElement>('.pill-context');
  const starters = $<HTMLElement>('.pill-starters');
  const thread = $<HTMLElement>('.pill-thread');
  const log = $<HTMLElement>('.pill-log');
  const chipsBox = $<HTMLElement>('.pill-chips');
  const avatar = root.querySelector<HTMLTemplateElement>('template.pill-avatar');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // The tangerine beside the question box. It reacts to what the guide is
  // doing; the one on the closed pill always stays neutral.
  const face = form.querySelector<SVGSVGElement>('svg.tangerine');

  // ---- State -------------------------------------------------------------
  function load(): State {
    const blank: State = { messages: [], pageStart: 0, track: null, preset: null, presetDone: false, spotlight: null, lastPath: null, view: 'menu' };
    try {
      return { ...blank, ...JSON.parse(sessionStorage.getItem(STORE_KEY) ?? '{}') };
    } catch {
      return blank;
    }
  }
  const state = load();
  function save() {
    const extra = state.messages.length - MAX_MESSAGES;
    if (extra > 0) {
      state.messages.splice(0, extra);
      state.pageStart = Math.max(0, state.pageStart - extra);
    }
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      /* private mode: the guide still works, it just forgets on reload */
    }
  }

  // ---- Page context ------------------------------------------------------
  let page: Page = { kind: 'other' };
  let sections: HTMLElement[] = [];
  let currentSection = -1;
  let sectionObserver: IntersectionObserver | null = null;

  function readPage(): Page {
    const article = document.querySelector<HTMLElement>('[data-case-slug]');
    if (article) {
      return { kind: 'case', caseSlug: article.dataset.caseSlug, caseTitle: article.dataset.caseTitle, caseTrack: article.dataset.caseTrack };
    }
    const path = location.pathname.replace(/index\.html$/, '');
    if (path === config.base || path === config.base.replace(/\/$/, '')) return { kind: 'home' };
    const trackPage = document.querySelector<HTMLElement>('[data-track-page]');
    if (trackPage) return { kind: 'track', trackKey: trackPage.dataset.trackPage };
    if (document.querySelector('[data-ta-page="resume"]')) return { kind: 'resume' };
    return { kind: 'other' };
  }

  // ---- Open, close and views ---------------------------------------------
  function isOpen() {
    return root.dataset.state === 'open';
  }

  function showView(view: View) {
    state.view = view;
    save();
    menuView.hidden = view !== 'menu';
    chatView.hidden = view !== 'chat';
    root.dataset.view = view;
    if (view === 'chat') requestAnimationFrame(pinLog);
  }

  function open() {
    if (isOpen()) return;
    countEvent('ta-open', 'TA: opened the pill');
    root.dataset.state = 'open';
    toggle.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    setMood(face, 'attentive');
    showView(state.view);
    input.focus({ preventScroll: true });
  }

  /** returnFocus: put focus back on the pill (Esc and the close button). */
  function close({ returnFocus = false } = {}) {
    if (!isOpen()) return;
    root.dataset.state = 'closed';
    toggle.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
    if (returnFocus) toggle.focus();
  }

  function setLabel() {
    toggleLabel.textContent = page.kind === 'case' ? 'Ask about this project' : 'Taylor';
  }

  // ---- Rendering (DOM nodes only: visitor text is never parsed as HTML) --
  function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function renderCard(slug: string) {
    const item = bySlug.get(slug);
    if (!item) return null;
    const card = el('a', 'pill-card');
    card.href = item.url;
    // Same order as the site's project cards: what it is, then the result.
    card.append(el('span', 'pill-card-tag', item.tag));
    card.append(el('span', 'pill-card-title', item.title));
    if (item.metric) {
      card.append(el('span', 'pill-card-metric', item.metric));
      if (item.metricLabel) card.append(el('span', 'pill-card-label', item.metricLabel));
    } else {
      card.append(el('span', 'pill-card-label', item.teaser));
    }
    card.append(el('span', 'pill-card-open', 'Open the case study →'));
    return card;
  }

  // A one-line link, for cards that are no longer the newest suggestion.
  function renderMiniCard(slug: string) {
    const item = bySlug.get(slug);
    if (!item) return null;
    const reading = page.caseSlug === slug;
    const link = el('a', 'pill-card-mini', reading ? `${item.title} (you're here)` : `${item.title} →`);
    link.href = item.url;
    if (reading) link.setAttribute('aria-current', 'page');
    return link;
  }

  // A reply: the tangerine avatar beside a light tangerine bubble.
  function replyRow(className = '', mood: Mood = 'neutral') {
    const row = el('div', `pill-msg pill-msg--ta ${className}`.trim());
    if (avatar) {
      row.append(avatar.content.cloneNode(true));
      setMood(row.querySelector<SVGSVGElement>('svg.tangerine'), mood);
    }
    const bubble = el('div', 'pill-bubble');
    row.append(bubble);
    return { row, bubble };
  }

  // Each page starts the log fresh: earlier messages wait behind a button, so
  // a visitor who has moved around isn't reading old context first.
  let showEarlier = false;

  function renderLog() {
    log.replaceChildren();
    const earlier = Math.min(state.pageStart, state.messages.length);
    if (earlier > 0) {
      const button = el('button', 'pill-earlier', showEarlier ? 'Hide earlier messages' : `Show earlier messages (${earlier})`);
      button.type = 'button';
      button.setAttribute('aria-expanded', String(showEarlier));
      button.addEventListener('click', () => {
        showEarlier = !showEarlier;
        renderLog();
        if (showEarlier) thread.scrollTop = 0;
        log.querySelector<HTMLButtonElement>('.pill-earlier')?.focus();
      });
      log.append(button);
    }
    // A card shows in full only while it's the guide's latest message and
    // isn't the page on screen. Older ones shrink to a link.
    const newest = state.messages.length - 1;
    const newestReply = state.messages.findLastIndex((m) => m.from === 'ta');
    state.messages.forEach((m, i) => {
      if (i < earlier && !showEarlier) return;
      if (i === earlier && earlier > 0 && showEarlier) log.append(el('p', 'pill-divider', 'On this page'));
      let bubble: HTMLElement;
      if (m.from === 'ta') {
        // Only the newest reply shows a reaction. Older ones settle back.
        const reply = replyRow('', i === newestReply ? replyMood(m) : 'neutral');
        log.append(reply.row);
        bubble = reply.bubble;
      } else {
        const row = el('div', 'pill-msg pill-msg--you');
        bubble = el('div', 'pill-bubble');
        row.append(bubble);
        log.append(row);
      }
      bubble.append(el('p', '', m.text));
      if (m.card) {
        const full = i === newest && m.card !== page.caseSlug;
        const card = full ? renderCard(m.card) : renderMiniCard(m.card);
        if (card) bubble.append(card);
      }
      const sources = renderSources(m.sources);
      if (sources) bubble.append(sources);
    });
    pinLog();
  }

  // "Pulled from" links under an AI answer: the files the answer drew on.
  function renderSources(slugs?: string[]) {
    const links = (slugs ?? [])
      .map((slug) => {
        if (slug === 'resume') return { title: 'Resume', url: `${config.base}resume/` };
        const item = bySlug.get(slug);
        return item ? { title: item.title, url: item.url } : null;
      })
      .filter((x): x is { title: string; url: string } => x !== null);
    if (!links.length) return null;
    const box = el('p', 'pill-sources');
    box.append(el('span', 'pill-sources-label', 'Pulled from'));
    for (const link of links) {
      const a = el('a', 'pill-source', link.title);
      a.href = link.url;
      box.append(a);
    }
    return box;
  }

  // A card means "here's one to look at"; a fallback says how it went.
  function replyMood(m: Message): Mood {
    return m.mood ?? (m.card ? 'presenting' : 'neutral');
  }

  // The question box's tangerine follows the newest reply, and goes back to
  // listening when that reply needs no reaction.
  function settleFace() {
    const last = state.messages.findLast((m) => m.from === 'ta');
    const mood = last ? replyMood(last) : 'neutral';
    setMood(face, mood === 'neutral' ? 'attentive' : mood);
  }

  function say(text: string, card?: string) {
    state.messages.push({ from: 'ta', text, card });
    save();
    renderLog();
    settleFace();
  }

  function heard(text: string) {
    state.messages.push({ from: 'you', text });
    save();
    renderLog();
  }

  // Keep the newest message in view. If it's taller than the space, show
  // its first line so the visitor reads an answer from the start.
  function pinLog() {
    if (chatView.hidden) return;
    const last = log.lastElementChild as HTMLElement | null;
    if (!last) return;
    const lastTop = last.getBoundingClientRect().top - thread.getBoundingClientRect().top + thread.scrollTop;
    thread.scrollTop = last.offsetHeight > thread.clientHeight ? lastTop : thread.scrollHeight;
  }

  function chipNode(chip: Chip, onRun?: () => void) {
    const node = chip.href ? el('a', 'pill-chip', chip.label) : el('button', 'pill-chip', chip.label);
    if (chip.primary) node.classList.add('pill-chip--primary');
    if (chip.href) {
      (node as HTMLAnchorElement).href = chip.href;
      if (chip.href.startsWith('mailto:')) node.addEventListener('click', () => countEvent('ta-email', `TA: email button (${chip.label})`));
    } else {
      (node as HTMLButtonElement).type = 'button';
      node.addEventListener('click', () => {
        onRun?.();
        chip.run?.();
      });
    }
    return node;
  }

  function renderChips(chips: Chip[]) {
    chipsBox.replaceChildren(...chips.map((chip) => chipNode(chip)));
    // The chips changed height, so the conversation did too.
    pinLog();
  }

  // The menu's "Or ask the tangerine" chips. A chip that talks switches the
  // panel to the chat; focus follows to the chat's first chip.
  function renderStarters() {
    const chips = starterChips().slice(0, 3);
    starters.replaceChildren(...chips.map((chip) => chipNode(chip, chip.jump ? undefined : () => showView('chat'))));
    starters.closest<HTMLElement>('.pill-ask-more')!.hidden = chips.length === 0;
  }

  function focusChat() {
    (chipsBox.querySelector<HTMLElement>('.pill-chip') ?? input).focus({ preventScroll: true });
  }

  // ---- Conversation flows -------------------------------------------------
  // A label mid-sentence: lowercase, except acronyms ("AI enablement").
  function inSentence(label: string) {
    return label.replace(/\S+/g, (word) => (word.length > 1 && word === word.toUpperCase() ? word : word.toLowerCase()));
  }

  function trackLabel(key: string | null) {
    return key ? config.tracks[key]?.label ?? null : null;
  }

  function pickTrack(key: string) {
    const track = config.tracks[key];
    countEvent(`ta-track-${key}`, `TA: picked ${track.label}`);
    state.track = key;
    state.spotlight = track.spotlight;
    heard(track.label);
    say(`Here's where I'd start for ${inSentence(track.label)} roles:`, track.spotlight);
    refreshChips();
    focusChat();
  }

  function trackChips(): Chip[] {
    return [
      ...Object.keys(config.tracks).map((key, i) => ({ label: config.tracks[key].label, primary: i === 0, run: () => pickTrack(key) })),
      { label: 'Just browsing', run: () => {
        heard('Just browsing');
        say('Welcome! The work is on the home page. Ask me anything along the way.');
        refreshChips();
        focusChat();
      } },
    ];
  }

  function askForTrack() {
    heard('Help me pick a case study');
    say("Happy to. What are you hiring for? I'll start you with the right case study.");
    renderChips(trackChips());
    focusChat();
  }

  function spotlightChips(): Chip[] {
    const chips: Chip[] = [];
    const spot = state.spotlight ? bySlug.get(state.spotlight) : null;
    if (spot) chips.push({ label: 'Open it', primary: true, href: spot.url });
    if (state.track) chips.push({ label: 'Show me more', href: `${config.base}for/${state.track}/` });
    chips.push({ label: state.track ? 'Different role' : 'What are you hiring for?', run: () => {
      state.track = null;
      state.spotlight = null;
      say('No problem. What are you hiring for?');
      renderChips(trackChips());
      focusChat();
    } });
    return chips;
  }

  function jumpTo(index: number) {
    const heading = sections[index];
    if (!heading) return;
    close();
    heading.setAttribute('tabindex', '-1');
    heading.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    heading.focus({ preventScroll: true });
  }

  function sectionChips(): Chip[] {
    const names = sections.map((h) => (h.textContent ?? '').trim().toLowerCase());
    const find = (...wanted: string[]) => names.findIndex((n) => wanted.includes(n));
    const role = find('my role');
    const results = find('results');
    const learned = find('what i learned', 'next steps');
    const here = Math.max(currentSection, -1);
    const chips: Chip[] = [];

    if (role >= 0 && here < role) chips.push({ label: "What was Taylor's role?", jump: true, run: () => jumpTo(role) });
    if (results >= 0 && here < results) chips.push({ label: 'Skip to results', primary: true, jump: true, run: () => jumpTo(results) });
    const next = here + 1;
    if (next < sections.length && next !== role && next !== results && next !== learned) {
      chips.push({ label: `Next: ${sections[next].textContent?.trim()}`, jump: true, run: () => jumpTo(next) });
    }
    if (results >= 0 && here >= results && learned > here) chips.push({ label: 'What did Taylor learn?', jump: true, run: () => jumpTo(learned) });
    if (results < 0 || here >= results) {
      const track = page.caseTrack ?? state.track;
      chips.push({ label: 'More work like this', primary: chips.length === 0, href: track ? `${config.base}for/${track}/` : `${config.base}#work` });
      chips.push({ label: 'Email Taylor about this', href: emailHref(`About your case study: ${page.caseTitle ?? ''}`, '') });
    }
    return chips;
  }

  function pageChips(): Chip[] {
    if (page.kind === 'case') return sectionChips();
    if (page.kind === 'track' && page.trackKey) {
      const spot = config.tracks[page.trackKey]?.spotlight;
      const item = spot ? bySlug.get(spot) : null;
      return [
        ...(item ? [{ label: `My top pick: ${item.title}`, primary: true, href: item.url }] : []),
        { label: 'All work', href: `${config.base}#work` },
      ];
    }
    if (page.kind === 'resume') {
      const spot = state.spotlight ? bySlug.get(state.spotlight) : null;
      return [
        ...(spot ? [{ label: `My top pick: ${spot.title}`, primary: true, href: spot.url }] : []),
        { label: 'See the case studies', primary: !spot, href: `${config.base}#work` },
        { label: 'Email Taylor', href: emailHref('From your resume', '') },
      ];
    }
    if (state.spotlight || state.messages.some((m) => m.from === 'you')) return spotlightChips();
    return trackChips();
  }

  function refreshChips() {
    renderChips(pageChips());
    renderStarters();
  }

  function starterChips(): Chip[] {
    if (page.kind === 'case') return sectionChips();
    const chips: Chip[] = [{ label: 'Help me pick a case study', run: askForTrack }];
    if (aiOn) chips.push({ label: 'What does Taylor build?', run: () => { void ask('What does Taylor build?'); } });
    const spotKey = page.kind === 'track' && page.trackKey ? config.tracks[page.trackKey]?.spotlight : state.spotlight;
    const spot = spotKey ? bySlug.get(spotKey) : null;
    if (spot && spot.slug !== page.caseSlug) chips.push({ label: `My top pick: ${spot.title}`, href: spot.url });
    return chips;
  }

  function emailHref(subject: string, body: string) {
    return `mailto:${config.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  // ---- Sections on case study pages --------------------------------------
  function watchSections() {
    sectionObserver?.disconnect();
    sections = Array.from(document.querySelectorAll<HTMLElement>('.case-content h2'));
    currentSection = -1;
    if (page.kind !== 'case' || !sections.length) return;

    sectionObserver = new IntersectionObserver(
      () => {
        // The current section is the last heading above 40% of the screen.
        const line = window.innerHeight * 0.4;
        let index = -1;
        sections.forEach((h, i) => { if (h.getBoundingClientRect().top <= line) index = i; });
        if (index !== currentSection) {
          currentSection = index;
          const name = index >= 0 ? sections[index].textContent?.trim() : 'Overview';
          contextLine.textContent = `Reading: ${name}`;
          contextLine.hidden = false;
          root.dataset.section = name ?? '';
          refreshChips();
        }
      },
      { rootMargin: '0px 0px -60% 0px', threshold: [0, 1] },
    );
    sections.forEach((h) => sectionObserver!.observe(h));
    contextLine.textContent = 'Reading: Overview';
    contextLine.hidden = false;
  }

  // ---- Presets (need the Worker) -----------------------------------------
  async function loadPreset(key: string) {
    if (!config.endpoint) return null;
    try {
      const res = await fetch(`${config.endpoint}/preset?for=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  // ---- Greeting per page ---------------------------------------------------
  async function greet() {
    const params = new URLSearchParams(location.search);
    const presetKey = params.get('for');

    if (page.kind === 'home' && presetKey && !state.presetDone) {
      state.preset = presetKey;
      state.presetDone = true;
      const preset = await loadPreset(presetKey);
      // A key the Worker doesn't know comes back with no track. That visitor
      // gets the regular welcome below, never an error.
      if (preset?.track && config.tracks[preset.track] && preset.featured?.length) {
        state.track = preset.track;
        state.spotlight = bySlug.has(preset.featured[0]) ? preset.featured[0] : config.tracks[preset.track].spotlight;
        state.messages = [];
        state.lastPath = location.pathname;
        // The home grid puts this preset's case studies first (FilterPills.astro).
        document.dispatchEvent(new CustomEvent('ta:preset', { detail: { track: preset.track, featured: preset.featured } }));
        say(typeof preset.greeting === 'string' && preset.greeting ? preset.greeting : "Hi! Here's where I'd start:", state.spotlight ?? undefined);
        return;
      }
      state.preset = null;
    }

    // Same page as last time (a reload): the conversation already fits it.
    const path = location.pathname;
    if (state.lastPath === path && state.messages.length) return;
    state.lastPath = path;

    if (state.messages.length === 0) {
      state.pageStart = 0;
      if (page.kind === 'case') say(`Hi! You're reading “${page.caseTitle}.” Ask me anything about it, or I can jump you to a section.`);
      else if (page.kind === 'resume') say("Hi! You're on Taylor's resume. Want the story behind a result? The case studies have the details.");
      else if (page.kind === 'home') say("Hi! Ask me anything about Taylor's work, or tell me what you're hiring for and I'll pick a case study.");
      else say("Hi! Ask me about Taylor's work anytime.");
      return;
    }

    // A new page mid-conversation: say where they are, so the last line
    // always matches the chips below it. Older "where you are" lines go, so
    // they don't pile up as the visitor moves around.
    state.messages = state.messages.filter((m) => !m.bridge);
    state.pageStart = state.messages.length;
    const [text, card] = bridgeLine();
    state.messages.push({ from: 'ta', text, card, bridge: true });
    save();
    renderLog();
  }

  function bridgeLine(): [string, string?] {
    if (page.kind === 'case') return [`You're reading “${page.caseTitle}.” I'll follow along. Ask me anything about it.`];
    if (page.kind === 'track' && page.trackKey) {
      const label = trackLabel(page.trackKey);
      return [label ? `Here's Taylor's ${inSentence(label)} work. My top pick is first.` : "Here's more of Taylor's work."];
    }
    if (page.kind === 'resume') return ["You're on Taylor's resume. Want the story behind a result? The case studies have the details."];
    if (page.kind === 'home') {
      const label = trackLabel(state.track);
      if (label && state.spotlight) return [`Welcome back. For ${inSentence(label)} roles, I'd still start here:`, state.spotlight];
      return ["Welcome back. Ask me anything, or tell me what you're hiring for."];
    }
    return ["Ask me anything about Taylor's work while you're here."];
  }

  // ---- Questions -----------------------------------------------------------
  // With no Worker address, a typed question goes to Taylor by email. With
  // one, the guide asks the Worker and streams the answer. Every way that
  // can fail (Worker down, AI switched off, daily limit, too many questions,
  // no connection) ends at the same email fallback, and never at an error.

  function fallbackChips(question: string): Chip[] {
    const subject = page.caseTitle ? `Question about ${page.caseTitle}` : 'Question from your portfolio';
    return [{ label: 'Email it to Taylor', primary: true, href: emailHref(subject, question) }, ...(page.kind === 'case' ? sectionChips() : spotlightChips()).slice(0, 2)];
  }

  // Sleepy when the AI is off or done for the day; sheepish when it slipped.
  function emailFallback(question: string, line = "I'll pass this to Taylor. Tap the button to send it from your email.", mood: Mood = 'sleepy') {
    state.messages.push({ from: 'ta', text: line, mood });
    save();
    renderLog();
    settleFace();
    renderChips(fallbackChips(question));
  }

  // Why the Worker said no, in the guide's voice. Each offers the email button.
  const FALLBACK_LINES: Record<string, string> = {
    slow_down: "I'm answering a lot of questions right now. Give me a minute and ask again, or send this one to Taylor.",
    message_too_long: "That one's too long for me. Try a shorter question, or send the full version to Taylor.",
    daily_cap: "I've answered all the questions I can for today. Taylor can take this one by email.",
    llm_off: "I'm away from my desk right now, so Taylor is taking questions by email.",
  };
  const DEFAULT_FALLBACK = "I couldn't reach my notes just now. Taylor can answer this one by email.";
  const SLEEPY_REASONS = new Set(['llm_off', 'daily_cap']);

  // --- Bot check and session. One invisible check, then a short-lived pass.
  let turnstileLoading: Promise<void> | null = null;
  function loadTurnstile() {
    turnstileLoading ??= new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => { turnstileLoading = null; reject(new Error('bot check unavailable')); };
      document.head.append(script);
    });
    return turnstileLoading;
  }

  async function botCheckToken(): Promise<string | null> {
    if (!config.turnstileKey) return null; // local testing: the Worker decides
    await loadTurnstile();
    const turnstile = (window as any).turnstile;
    const holder = $<HTMLElement>('.pill-botcheck');
    holder.hidden = false;
    let widget: string | undefined;
    return new Promise<string>((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error('bot check timed out')), 15000);
      // Invisible for almost everyone. If Cloudflare needs a click, the
      // checkbox appears at the bottom of the chat.
      widget = turnstile.render(holder, {
        sitekey: config.turnstileKey,
        appearance: 'interaction-only',
        callback: (token: string) => { clearTimeout(timer); resolve(token); },
        'error-callback': () => { clearTimeout(timer); reject(new Error('bot check failed')); },
      });
    }).finally(() => {
      try { if (widget) turnstile.remove(widget); } catch { /* already gone */ }
      holder.replaceChildren();
      holder.hidden = true;
    });
  }

  function savedSession(): string | null {
    try {
      const token = sessionStorage.getItem(SESSION_KEY);
      const expires = Number(token?.split('.')[0]);
      // Leave a minute's margin so it can't expire mid-question.
      return token && expires * 1000 > Date.now() + 60_000 ? token : null;
    } catch {
      return null;
    }
  }

  async function getSession(fresh = false): Promise<string> {
    if (!fresh) {
      const saved = savedSession();
      if (saved) return saved;
    }
    const turnstileToken = await botCheckToken();
    const res = await fetch(`${config.endpoint}/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ turnstileToken }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error('no session');
    const { session } = await res.json();
    try { sessionStorage.setItem(SESSION_KEY, session); } catch { /* private mode */ }
    return session;
  }

  // Earlier typed questions and AI answers, oldest first. Scripted lines,
  // cards and "where you are" notes stay out of what the model sees.
  function chatHistory() {
    return state.messages
      .filter((m) => (m.from === 'you' && m.asked) || (m.from === 'ta' && m.sources))
      .slice(-6)
      .map((m) => ({ role: m.from === 'you' ? 'user' : 'assistant', content: m.text }));
  }

  function splitSources(raw: string): { text: string; sources: string[] | null } {
    const at = raw.lastIndexOf('\nSOURCES:');
    if (at < 0) return { text: raw.trim(), sources: null };
    const list = raw.slice(at + '\nSOURCES:'.length).trim();
    return { text: raw.slice(0, at).trim(), sources: list && list !== 'none' ? list.split(',').map((x) => x.trim()).filter(Boolean) : [] };
  }

  let asking = false;
  function setAsking(on: boolean) {
    asking = on;
    sendButton.toggleAttribute('disabled', on);
    root.toggleAttribute('data-thinking', on);
  }

  async function askWorker(question: string, history: { role: string; content: string }[]) {
    // The thinking line and the streaming text sit outside the screen
    // reader's live updates. The finished answer is announced once.
    const { row, bubble } = replyRow('pill-msg--live', 'thinking');
    const liveFace = row.querySelector<SVGSVGElement>('svg.tangerine');
    setMood(face, 'thinking');
    row.setAttribute('aria-hidden', 'true');
    const line = el('p', 'pill-thinking', 'Checking my notes');
    bubble.append(line);
    log.append(row);
    thread.scrollTop = thread.scrollHeight;
    const status = el('p', 'sr-only', 'Checking the notes on Taylor\'s work.');
    status.setAttribute('role', 'status');
    root.append(status);

    const send = async (session: string) =>
      fetch(`${config.endpoint}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-TA-Session': session },
        body: JSON.stringify({
          message: question,
          history,
          preset: state.preset,
          track: state.track,
          context: page.caseSlug ? { slug: page.caseSlug, section: root.dataset.section ?? '' } : undefined,
        }),
        signal: AbortSignal.timeout(45000),
      });

    try {
      let res = await send(await getSession());
      if (res.status === 401) res = await send(await getSession(true)); // the pass ran out: get a new one, once
      if (!res.ok || !res.body) {
        const reason = await res.json().then((j) => j.error, () => null);
        return { ok: false as const, reason: typeof reason === 'string' ? reason : null };
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let raw = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        raw += value;
        const shown = splitSources(raw).text;
        if (shown) {
          setMood(liveFace, 'talking');
          setMood(face, 'talking');
          line.className = '';
          line.textContent = shown;
          thread.scrollTop = thread.scrollHeight;
        }
      }
      const { text, sources } = splitSources(raw);
      // No SOURCES line means the answer was cut off before the Worker
      // finished checking it, so don't show it as an answer.
      if (!text || sources === null) return { ok: false as const, reason: null };
      return { ok: true as const, text, sources };
    } catch {
      return { ok: false as const, reason: null };
    } finally {
      row.remove();
      status.remove();
    }
  }

  async function ask(question: string) {
    if (asking) return;
    showView('chat');
    // Counts that a question was asked, never what it said.
    countEvent('ta-question', 'TA: question asked');
    const history = chatHistory();
    state.messages.push({ from: 'you', text: question, asked: true });
    save();
    renderLog();

    if (!config.endpoint) return emailFallback(question);

    setAsking(true);
    renderChips([]);
    const answer = await askWorker(question, history);
    setAsking(false);
    if (!answer.ok) {
      countEvent('ta-fallback', `TA: fell back to email (${answer.reason ?? 'unreachable'})`);
      const mood = answer.reason && SLEEPY_REASONS.has(answer.reason) ? 'sleepy' : 'sheepish';
      return emailFallback(question, (answer.reason && FALLBACK_LINES[answer.reason]) || DEFAULT_FALLBACK, mood);
    }
    state.messages.push({ from: 'ta', text: answer.text, sources: answer.sources });
    save();
    renderLog();
    settleFace();
    const first = answer.sources.map((slug) => bySlug.get(slug)).find((item) => item && item.slug !== page.caseSlug);
    renderChips([
      ...(first ? [{ label: `Open: ${first.title}`, primary: true, href: first.url }] : []),
      { label: 'Ask Taylor directly', href: emailHref(page.caseTitle ? `Question about ${page.caseTitle}` : 'Question from your portfolio', question) },
      ...(page.kind === 'case' ? sectionChips() : spotlightChips()).slice(0, 1),
    ]);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || asking) return input.focus();
    input.value = '';
    void ask(question).then(() => {
      if (isOpen()) input.focus({ preventScroll: true });
    });
  });

  toggle.addEventListener('click', open);
  closeButton.addEventListener('click', () => close({ returnFocus: true }));
  backButton.addEventListener('click', () => {
    showView('menu');
    menuView.querySelector<HTMLElement>('a, button')?.focus();
  });

  // Menu links and chip links leave the panel behind them.
  panel.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('a[href]')) close();
  });

  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      close({ returnFocus: true });
    }
  });

  // A click anywhere else closes the panel. Focus stays where they clicked.
  document.addEventListener('pointerdown', (event) => {
    if (isOpen() && !root.contains(event.target as Node)) close();
  });

  // "Skip to the site guide" at the top of every page.
  document.addEventListener('click', (event) => {
    const skip = (event.target as HTMLElement).closest?.('[data-ta-skip]');
    if (!skip) return;
    event.preventDefault();
    if (isOpen()) input.focus();
    else toggle.focus();
  });

  // ---- Page lifecycle (works with page transitions) -----------------------
  async function onPage() {
    page = readPage();
    root.dataset.page = page.kind;
    showEarlier = false;
    setLabel();
    contextLine.hidden = page.kind !== 'resume';
    if (page.kind === 'resume') contextLine.textContent = 'Reading: Resume';
    watchSections();
    renderLog();
    await greet();
    refreshChips();
  }

  // The panel doesn't follow the visitor to the next page; the conversation does.
  document.addEventListener('astro:after-swap', () => close());
  document.addEventListener('astro:page-load', onPage);
  menuView.hidden = state.view !== 'menu';
  chatView.hidden = state.view !== 'chat';
  root.dataset.view = state.view;
  root.dataset.ready = '';
}
