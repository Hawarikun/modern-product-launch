import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;
let activeCtx: gsap.Context | null = null;
let cleanupListeners: Array<() => void> = [];
let lifecycleBound = false;
let isInitialBoot = true;
let loaderTimeoutId: number | null = null;

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function addManagedListener(
  target: EventTarget,
  type: string,
  handler: EventListenerOrEventListenerObject,
  options?: AddEventListenerOptions | boolean
): void {
  target.addEventListener(type, handler, options);
  cleanupListeners.push(() => target.removeEventListener(type, handler, options));
}

/**
 * Tears down Lenis, GSAP context, ScrollTriggers, and DOM event listeners
 * before Astro swaps pages or re-initializes motion.
 */
export function cleanupPageMotion(): void {
  if (loaderTimeoutId !== null) {
    window.clearTimeout(loaderTimeoutId);
    loaderTimeoutId = null;
  }

  for (const off of cleanupListeners) {
    off();
  }
  cleanupListeners = [];

  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }

  if (activeLenis) {
    activeLenis.destroy();
    activeLenis = null;
  }

  if (activeCtx) {
    activeCtx.revert();
    activeCtx = null;
  }

  for (const trigger of ScrollTrigger.getAll()) {
    trigger.kill();
  }
}

/**
 * Splits plain text headings into masked word spans while preserving
 * an unsplit accessible label for screen readers.
 */
function splitHeadingWords(el: HTMLElement): HTMLElement[] {
  if (el.dataset.splitDone === 'true') {
    return Array.from(el.querySelectorAll<HTMLElement>('.split-word'));
  }

  // Guard against splitting elements that contain links or meaningful inline markup.
  if (el.querySelector('a, button, svg, img')) {
    return [];
  }

  const rawText = el.textContent?.trim() ?? '';
  if (!rawText) {
    return [];
  }

  el.setAttribute('aria-label', rawText);
  el.dataset.splitDone = 'true';

  const words = rawText.split(/\s+/);
  const fragment = document.createDocumentFragment();
  const wordEls: HTMLElement[] = [];

  words.forEach((word, index) => {
    const mask = document.createElement('span');
    mask.className = 'split-word-mask';
    mask.setAttribute('aria-hidden', 'true');

    const inner = document.createElement('span');
    inner.className = 'split-word';
    inner.textContent = word;

    mask.appendChild(inner);
    fragment.appendChild(mask);
    wordEls.push(inner);

    if (index < words.length - 1) {
      fragment.appendChild(document.createTextNode(' '));
    }
  });

  el.textContent = '';
  el.appendChild(fragment);
  return wordEls;
}

function initMobileDrawer(): void {
  const toggle = document.querySelector<HTMLButtonElement>('.nav-mobile__toggle');
  const drawer = document.querySelector<HTMLElement>('[data-nav-drawer]');
  if (!toggle || !drawer) return;

  const closeBtn = drawer.querySelector<HTMLButtonElement>('[data-nav-drawer-close]');
  const backdrop = drawer.querySelector<HTMLElement>('[data-nav-drawer-backdrop]');
  const links = drawer.querySelectorAll<HTMLAnchorElement>('a');

  const setOpen = (open: boolean) => {
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('is-drawer-open', open);

    if (activeLenis) {
      if (open) {
        activeLenis.stop();
      } else {
        activeLenis.start();
      }
    }

    if (open) {
      closeBtn?.focus();
    } else {
      toggle.focus();
    }
  };

  addManagedListener(toggle, 'click', () => {
    const isOpen = drawer.classList.contains('is-open');
    setOpen(!isOpen);
  });

  if (closeBtn) {
    addManagedListener(closeBtn, 'click', () => setOpen(false));
  }

  if (backdrop) {
    addManagedListener(backdrop, 'click', () => setOpen(false));
  }

  links.forEach((link) => {
    addManagedListener(link, 'click', () => {
      if (drawer.classList.contains('is-open')) {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('is-drawer-open');
        activeLenis?.start();
      }
    });
  });

  addManagedListener(document, 'keydown', (event) => {
    if ((event as KeyboardEvent).key === 'Escape' && drawer.classList.contains('is-open')) {
      setOpen(false);
    }
  });
}

function initAnchorLinks(): void {
  const anchors = document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]');
  anchors.forEach((anchor) => {
    addManagedListener(anchor, 'click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href) return;

      const url = new URL(href, window.location.href);
      const samePath =
        url.pathname === window.location.pathname ||
        (url.pathname === '/' && window.location.pathname === '/index.html');

      if (!samePath || !url.hash) return;

      const target = document.querySelector<HTMLElement>(url.hash);
      if (!target) return;

      event.preventDefault();
      if (activeLenis && !prefersReducedMotion()) {
        activeLenis.scrollTo(target, { offset: -88, duration: 1.05 });
      } else {
        target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
      history.replaceState(null, '', url.hash);
    });
  });
}

function scrollToInitialHash(): void {
  const hash = window.location.hash;
  if (!hash) return;

  const target = document.querySelector<HTMLElement>(hash);
  if (!target) return;

  requestAnimationFrame(() => {
    if (activeLenis && !prefersReducedMotion()) {
      activeLenis.scrollTo(target, { offset: -88, immediate: true });
    } else {
      target.scrollIntoView({ behavior: 'auto' });
    }
  });
}

function initMagneticButtons(): void {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const buttons = document.querySelectorAll<HTMLElement>('[data-magnetic]');
  buttons.forEach((btn) => {
    const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });

    const reset = () => {
      xTo(0);
      yTo(0);
    };

    addManagedListener(btn, 'pointermove', (event) => {
      const e = event as PointerEvent;
      const rect = btn.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      xTo(relX * 8);
      yTo(relY * 8);
    });

    addManagedListener(btn, 'pointerleave', reset);
    addManagedListener(window, 'blur', reset);
  });
}

function initHeroPointerParallax(): void {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const stage = document.querySelector<HTMLElement>('[data-motion-role="hero-media"]');
  const screenImg = stage?.querySelector<HTMLElement>('.device-ipad__screen img');
  const greenBg = stage?.querySelector<HTMLElement>('.hero__green-bg');
  if (!stage || !screenImg) return;

  gsap.set(screenImg, { scale: 1.04 });
  const imgX = gsap.quickTo(screenImg, 'x', { duration: 0.55, ease: 'power3.out' });
  const imgY = gsap.quickTo(screenImg, 'y', { duration: 0.55, ease: 'power3.out' });
  const bgX = greenBg ? gsap.quickTo(greenBg, 'x', { duration: 0.7, ease: 'power3.out' }) : null;
  const bgY = greenBg ? gsap.quickTo(greenBg, 'y', { duration: 0.7, ease: 'power3.out' }) : null;

  const reset = () => {
    imgX(0);
    imgY(0);
    bgX?.(0);
    bgY?.(0);
  };

  addManagedListener(stage, 'pointermove', (event) => {
    const e = event as PointerEvent;
    const rect = stage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    imgX(nx * 14);
    imgY(ny * 10);
    bgX?.(nx * -8);
    bgY?.(ny * -5);
  });

  addManagedListener(stage, 'pointerleave', reset);
  addManagedListener(window, 'blur', reset);
  addManagedListener(document, 'visibilitychange', () => {
    if (document.hidden) reset();
  });
}

function playHeroIntro(): void {
  const navDesktop = document.querySelector<HTMLElement>('.nav-desktop');
  const navPill = document.querySelector<HTMLElement>('[data-motion-role="nav-pill"]');
  const heroTitle = document.querySelector<HTMLElement>('[data-motion-role="hero-title"]');
  const heroGreen = document.querySelector<HTMLElement>('.hero__green-bg');
  const clipTabletUp = document.querySelector<HTMLElement>('.hero__clip--tablet-up');
  const clipMobile = document.querySelector<HTMLElement>('.hero__clip--mobile');
  const contactHero = document.querySelector<HTMLElement>('[data-motion-role="contact-hero"]');

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (navDesktop) {
    tl.from(navDesktop, { y: -12, opacity: 0, duration: 0.6 }, 0);
  }
  if (navPill) {
    tl.from(navPill, { y: -14, opacity: 0, duration: 0.65 }, 0.06);
  }

  if (heroTitle) {
    const words = splitHeadingWords(heroTitle);
    if (words.length > 0) {
      tl.from(
        words,
        {
          yPercent: 108,
          duration: 0.85,
          stagger: 0.07,
        },
        0.08
      );
    } else {
      tl.from(heroTitle, { y: 24, opacity: 0, duration: 0.7 }, 0.08);
    }
  }

  if (heroGreen) {
    tl.from(heroGreen, { scale: 0.97, opacity: 0, duration: 0.85 }, 0.22);
  }

  const clips = [clipTabletUp, clipMobile].filter(Boolean);
  if (clips.length > 0) {
    tl.from(clips, { y: 42, opacity: 0, duration: 0.95 }, 0.28);
  }

  if (contactHero) {
    const heading = contactHero.querySelector<HTMLElement>('[data-motion-role="split-heading"]');
    if (heading) {
      const words = splitHeadingWords(heading);
      if (words.length > 0) {
        tl.from(words, { yPercent: 108, duration: 0.8, stagger: 0.06 }, 0.1);
      }
    }
    const items = contactHero.querySelectorAll<HTMLElement>('[data-contact-reveal]');
    if (items.length > 0) {
      tl.from(items, { y: 22, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.22);
    }
  }
}

function runEntryLoader(onRevealStart: () => void): void {
  const loader = document.querySelector<HTMLElement>('[data-page-loader]');
  const skip = document.documentElement.dataset.loaderSkip === 'true';

  if (!loader || skip) {
    if (loader) {
      loader.style.display = 'none';
    }
    onRevealStart();
    return;
  }

  try {
    sessionStorage.setItem('area-loader-seen', '1');
  } catch {
    // Ignore storage restrictions
  }
  document.documentElement.dataset.loaderSkip = 'true';

  const counter = loader.querySelector<HTMLElement>('[data-loader-counter]');
  const fill = loader.querySelector<HTMLElement>('[data-loader-fill]');
  const texts = loader.querySelectorAll<HTMLElement>(
    '.page-loader__brand, .page-loader__counter, .page-loader__caption'
  );

  let revealed = false;
  const startRevealOnce = () => {
    if (revealed) return;
    revealed = true;
    onRevealStart();
  };

  // Hard failsafe ensures loader never stalls page content.
  loaderTimeoutId = window.setTimeout(() => {
    loader.style.display = 'none';
    startRevealOnce();
  }, 2400);

  const counterState = { value: 0 };
  const tl = gsap.timeline({
    onComplete: () => {
      if (loaderTimeoutId !== null) {
        window.clearTimeout(loaderTimeoutId);
        loaderTimeoutId = null;
      }
      loader.style.display = 'none';
      ScrollTrigger.refresh();
    },
  });

  tl.from(texts, {
    yPercent: 110,
    duration: 0.55,
    stagger: 0.05,
    ease: 'power3.out',
  })
    .to(
      counterState,
      {
        value: 100,
        duration: 0.78,
        ease: 'power2.inOut',
        onUpdate: () => {
          if (counter) {
            counter.textContent = String(Math.round(counterState.value)).padStart(2, '0');
          }
        },
      },
      0.08
    )
    .to(
      fill,
      {
        scaleX: 1,
        duration: 0.78,
        ease: 'power2.inOut',
      },
      0.08
    )
    .to(
      texts,
      {
        yPercent: -115,
        duration: 0.42,
        stagger: 0.03,
        ease: 'power2.in',
      },
      '>-0.06'
    )
    .to(
      loader,
      {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 0.7,
        ease: 'expo.inOut',
        onStart: () => {
          gsap.delayedCall(0.32, startRevealOnce);
        },
      },
      '>-0.18'
    );
}

function initScrollChoreography(): void {
  activeCtx = gsap.context(() => {
    // Document scroll progress bar
    const progressBar = document.querySelector<HTMLElement>('[data-scroll-progress]');
    if (progressBar) {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.25,
        },
      });
    }

    // Floating nav pill scrolled state & active section highlight
    const navPill = document.querySelector<HTMLElement>('[data-motion-role="nav-pill"]');
    if (navPill) {
      ScrollTrigger.create({
        start: 80,
        end: 'max',
        onEnter: () => navPill.classList.add('is-scrolled'),
        onLeaveBack: () => navPill.classList.remove('is-scrolled'),
      });

      const sectionIds = ['benefits', 'specifications', 'how-to', 'contact'];
      sectionIds.forEach((id) => {
        const sectionEl = document.getElementById(id);
        const link = navPill.querySelector<HTMLAnchorElement>(`a[href$="#${id}"]`);
        if (!sectionEl || !link) return;

        ScrollTrigger.create({
          trigger: sectionEl,
          start: 'top 52%',
          end: 'bottom 48%',
          onToggle: (self) => {
            link.classList.toggle('is-active', self.isActive);
          },
        });
      });
    }

    // Subtle hero stage scroll depth
    const heroStage = document.querySelector<HTMLElement>('[data-motion-role="hero-media"]');
    if (heroStage) {
      gsap.to(heroStage, {
        yPercent: -4,
        ease: 'none',
        scrollTrigger: {
          trigger: heroStage,
          start: 'top 25%',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    // Split headings (exclude hero/contact-hero already handled on entry)
    document.querySelectorAll<HTMLElement>('[data-motion-role="split-heading"]').forEach((heading) => {
      if (heading.closest('[data-motion-role="contact-hero"]')) return;
      const words = splitHeadingWords(heading);
      if (words.length === 0) return;

      gsap.from(words, {
        yPercent: 108,
        duration: 0.78,
        stagger: 0.055,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: heading,
          start: 'top 87%',
          once: true,
        },
      });
    });

    // Stagger groups (logos, benefit cards, feature rows, step cards)
    document.querySelectorAll<HTMLElement>('[data-motion-role="stagger-group"]').forEach((group) => {
      const items = group.querySelectorAll<HTMLElement>(
        '.logo-cloud__item, .benefit-card, .features__item, .step-card'
      );
      if (items.length === 0) return;

      gsap.from(items, {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: group,
          start: 'top 85%',
          once: true,
        },
      });
    });

    // Parallax media inside clipped .media-frame containers
    document.querySelectorAll<HTMLElement>('[data-motion-role="parallax-media"]').forEach((frame) => {
      const img = frame.querySelector<HTMLElement>('img');
      if (!img) return;

      gsap.fromTo(
        img,
        { yPercent: -5, scale: 1.08 },
        {
          yPercent: 5,
          scale: 1.02,
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });

    // Specifications table reveal
    const specsTable = document.querySelector<HTMLElement>('.specs__table');
    if (specsTable) {
      const cols = specsTable.querySelectorAll<HTMLElement>('.specs__col');
      gsap.from(cols, {
        y: 30,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: specsTable,
          start: 'top 84%',
          once: true,
        },
      });
    }

    // Testimonial quote editorial glide
    const quoteBox = document.querySelector<HTMLElement>('.testimonial__quote-box');
    if (quoteBox) {
      const children = quoteBox.querySelectorAll<HTMLElement>('.testimonial__quote, .testimonial__author');
      gsap.from(children, {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: quoteBox,
          start: 'top 82%',
          once: true,
        },
      });
    }

    // Centered CTA & Footer subtle reveal
    const ctaBlock = document.querySelector<HTMLElement>('[data-motion-role="cta-block"]');
    if (ctaBlock) {
      const els = ctaBlock.querySelectorAll<HTMLElement>('.paragraph, .btn-linkout');
      gsap.from(els, {
        y: 20,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: ctaBlock,
          start: 'top 84%',
          once: true,
        },
      });
    }

    const footer = document.querySelector<HTMLElement>('[data-awwwards-section="footer"]');
    if (footer) {
      gsap.from(footer.children, {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: footer,
          start: 'top 92%',
          once: true,
        },
      });
    }
  });
}

function initLenis(): void {
  activeLenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.5,
  });

  activeLenis.on('scroll', ScrollTrigger.update);

  tickerCallback = (time: number) => {
    activeLenis?.raf(time * 1000);
  };
  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);
}

function revealPageTransitionOut(): Promise<void> {
  const curtain = document.querySelector<HTMLElement>('[data-page-transition]');
  if (!curtain) return Promise.resolve();

  const label = curtain.querySelector<HTMLElement>('.page-transition__label');

  return new Promise((resolve) => {
    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(curtain, { transformOrigin: 'bottom center' });
        resolve();
      },
    });

    if (label) {
      tl.to(label, { opacity: 0, y: -10, duration: 0.18, ease: 'power2.in' }, 0);
    }

    tl.to(
      curtain,
      {
        scaleY: 0,
        transformOrigin: 'top center',
        duration: 0.48,
        ease: 'expo.out',
      },
      0.06
    );
  });
}

function initPage(): void {
  cleanupPageMotion();

  initMobileDrawer();
  initAnchorLinks();

  if (prefersReducedMotion()) {
    const loader = document.querySelector<HTMLElement>('[data-page-loader]');
    const curtain = document.querySelector<HTMLElement>('[data-page-transition]');
    if (loader) loader.style.display = 'none';
    if (curtain) {
      gsap.set(curtain, { scaleY: 0 });
    }
    scrollToInitialHash();
    isInitialBoot = false;
    return;
  }

  initLenis();
  initMagneticButtons();
  initHeroPointerParallax();
  initScrollChoreography();

  if (isInitialBoot) {
    isInitialBoot = false;
    runEntryLoader(() => {
      playHeroIntro();
      scrollToInitialHash();
    });
  } else {
    revealPageTransitionOut();
    playHeroIntro();
    scrollToInitialHash();
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
    });
  }

  addManagedListener(window, 'load', () => {
    ScrollTrigger.refresh();
  });
}

function bindLifecycleOnce(): void {
  if (lifecycleBound) return;
  lifecycleBound = true;

  document.addEventListener('astro:before-preparation', (event) => {
    if (prefersReducedMotion()) return;

    const curtain = document.querySelector<HTMLElement>('[data-page-transition]');
    if (!curtain) return;

    const navEvent = event as Event & { loader: () => Promise<void> };
    const originalLoader = navEvent.loader;
    const label = curtain.querySelector<HTMLElement>('.page-transition__label');

    navEvent.loader = async () => {
      const enterAnim = new Promise<void>((resolve) => {
        const tl = gsap.timeline({ onComplete: resolve });
        tl.set(curtain, { transformOrigin: 'bottom center' }).to(curtain, {
          scaleY: 1,
          duration: 0.38,
          ease: 'expo.inOut',
        });
        if (label) {
          tl.fromTo(
            label,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.24, ease: 'power2.out' },
            0.14
          );
        }
      });

      await Promise.all([originalLoader(), enterAnim]);
    };
  });

  document.addEventListener('astro:before-swap', () => {
    cleanupPageMotion();
  });

  document.addEventListener('astro:page-load', () => {
    initPage();
  });
}

bindLifecycleOnce();
