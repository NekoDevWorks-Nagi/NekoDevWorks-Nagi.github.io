import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/noto-sans-sc';
import '@fontsource-variable/noto-sans-tc';
import './styles/main.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import {
  SUPPORTED_LANGS,
  DEFAULT_LANG,
  STUDIO_COMMON,
  HERO_ACTORS,
  getLocaleData,
} from './data/studio.js';
import { HeroScene } from './scene/HeroScene.js';
import { TraversalScene } from './scene/TraversalScene.js';
import { LanyardScene } from './scene/LanyardScene.js';

gsap.registerPlugin(ScrollTrigger);

const LANG_STORAGE_KEY = 'nekodevworks_lang';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

let currentLang = DEFAULT_LANG;
let activeMemberIdx = 0;
let profileTl = null;
let watermarkTl = null;
let lanyardScene = null;
let traversalScene = null;
let orbitalSpins = null;
let studioWordTween = null;
let isMobileMenuOpen = false;
let worksRenderedOnce = false;
let copyResetTimer = null;
let langSwitchTimer = null;
let morphStudioOrbital = null;

function normalizeLang(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (trimmed === 'en') return 'en';
  if (trimmed === 'zh-tw' || trimmed === 'zh-hk' || trimmed === 'zh-hant') return 'zh-TW';
  if (trimmed === 'zh-cn' || trimmed === 'zh-hans' || trimmed === 'zh') return 'zh-CN';
  return null;
}

/**
 * Always defaults to English (`en`), including for zh-CN / zh-TW browser locales,
 * unless explicitly requested via URL query (`?lang=zh-CN`) or a saved manual switch.
 */
function resolveInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = normalizeLang(params.get('lang'));
  if (fromQuery) return fromQuery;

  try {
    const saved = normalizeLang(window.localStorage.getItem(LANG_STORAGE_KEY));
    if (saved) return saved;
  } catch {
    // Ignore storage restriction
  }

  return DEFAULT_LANG;
}

function getCurrentLocale() {
  return getLocaleData(currentLang);
}

function getCurrentMembers() {
  return getCurrentLocale().membersSection.members;
}

function getCurrentWorks() {
  return getCurrentLocale().worksSection.works;
}

function positionLangIndicator(lang = currentLang) {
  const switcher = document.getElementById('lang-switcher');
  const indicator = document.getElementById('lang-indicator');
  if (!switcher || !indicator) return;
  const activeBtn = switcher.querySelector(`.lang-btn[data-lang="${lang}"]`);
  if (!activeBtn || activeBtn.offsetWidth === 0) return;

  indicator.style.width = `${activeBtn.offsetWidth}px`;
  indicator.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
}

function renderStudioStatement(locale) {
  const statementEl = document.getElementById('studio-statement');
  if (!statementEl) return;

  const glue = locale.studio.joinWithSpace ? ' ' : '';
  statementEl.innerHTML = locale.studio.tokens
    .map((tok) => {
      if (tok.mode) {
        return `<span class="word-span word-trigger" data-orbital-mode="${tok.mode}" tabindex="0">${tok.text}</span>`;
      }
      const extraClass = tok.gapAfter ? ' word-span--gap' : '';
      return `<span class="word-span${extraClass}">${tok.text}</span>`;
    })
    .join(glue);

  // Attach interactive orbital triggers to fresh keyword spans
  if (morphStudioOrbital) {
    statementEl.querySelectorAll('.word-trigger').forEach((el) => {
      const mode = el.dataset.orbitalMode;
      el.addEventListener('pointerenter', () => morphStudioOrbital(mode));
      el.addEventListener('pointerleave', () => morphStudioOrbital(null));
      el.addEventListener('focus', () => morphStudioOrbital(mode));
      el.addEventListener('blur', () => morphStudioOrbital(null));
      el.addEventListener('click', () => morphStudioOrbital(mode));
    });
  }
}

function rebuildStudioWordScroll() {
  if (studioWordTween) {
    if (studioWordTween.scrollTrigger) studioWordTween.scrollTrigger.kill();
    studioWordTween.kill();
    studioWordTween = null;
  }

  const studioWords = document.querySelectorAll('#studio-statement .word-span');
  if (!studioWords.length) return;

  if (reduceMotion) {
    gsap.set(studioWords, { opacity: 1, y: 0 });
    return;
  }

  studioWordTween = gsap.fromTo(
    studioWords,
    { opacity: 0.24, y: 8 },
    {
      opacity: 1,
      y: 0,
      stagger: 0.06,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '#studio',
        start: 'top 72%',
        end: 'center 48%',
        scrub: 0.45,
      },
    }
  );
}

function renderWorksSection(locale) {
  const worksHeadingEl = document.getElementById('works-heading-inner');
  if (worksHeadingEl) worksHeadingEl.textContent = locale.worksSection.title;

  const lightboxCloseEl = document.getElementById('lightbox-close');
  if (lightboxCloseEl) lightboxCloseEl.textContent = locale.worksSection.closeLightbox;

  const worksBodyEl = document.getElementById('works-body');
  if (!worksBodyEl) return;

  const works = locale.worksSection.works;
  if (!works.length) {
    worksBodyEl.innerHTML = `<p class="works-empty">${locale.worksSection.placeholder}</p>`;
    worksRenderedOnce = false;
    return;
  }

  // Update text & image alts in place after first mount so switching languages NEVER flashes images!
  if (worksRenderedOnce) {
    works.forEach((w) => {
      const article = worksBodyEl.querySelector(`.work-feature[data-work-id="${w.id}"]`);
      if (!article) return;
      const titleEl = article.querySelector('.work-feature-title');
      const medEl = article.querySelector('.work-feature-medium');
      const sumEl = article.querySelector('.work-feature-summary');
      if (titleEl) titleEl.textContent = w.title;
      if (medEl) medEl.textContent = w.medium || '';
      if (sumEl) sumEl.textContent = w.summary || '';

      if (w.links) {
        w.links.forEach((link, idx) => {
          const linkEl = article.querySelector(`.work-feature-link[data-link-idx="${idx}"]`);
          if (linkEl) {
            linkEl.textContent = link.label;
            linkEl.href = link.href;
          }
        });
      }

      if (w.images) {
        w.images.forEach((img, idx) => {
          const btn = article.querySelector(`.work-shot[data-img-idx="${idx}"]`);
          const imgNode = btn?.querySelector('img');
          if (btn) {
            btn.dataset.lightboxAlt = img.alt;
            btn.setAttribute('aria-label', img.alt);
          }
          if (imgNode) imgNode.alt = img.alt;
        });
      }
    });
    return;
  }

  worksBodyEl.innerHTML = works
    .map((w) => {
      const linksHtml =
        w.links && w.links.length
          ? `<div class="work-feature-links">${w.links
              .map(
                (link, idx) =>
                  `<a class="kinetic-link work-feature-link" href="${link.href}" target="_blank" rel="noopener noreferrer" data-link-idx="${idx}">${link.label}</a>`
              )
              .join('')}</div>`
          : '';

      const metaRowHtml =
        w.summary || linksHtml
          ? `<div class="work-feature-meta-row">${
              w.summary ? `<p class="work-feature-summary">${w.summary}</p>` : ''
            }${linksHtml}</div>`
          : '';

      const galleryHtml =
        w.images && w.images.length
          ? `<div class="work-triptych">${w.images
              .map(
                (img, idx) => `
                  <button
                    type="button"
                    class="work-shot${idx === 0 ? ' work-shot--lead' : ''}"
                    data-lightbox-src="${img.src}"
                    data-lightbox-alt="${img.alt}"
                    data-work-id="${w.id}"
                    data-img-idx="${idx}"
                    aria-label="${img.alt}"
                  >
                    <img src="${img.src}" alt="${img.alt}" loading="lazy" decoding="async" />
                  </button>`
              )
              .join('')}</div>`
          : '';

      return `
        <article class="work-feature" data-work-id="${w.id}">
          <div class="work-feature-header">
            <h3 class="work-feature-title">${w.title}</h3>
            <span class="work-feature-medium">${w.medium || ''}</span>
          </div>
          ${metaRowHtml}
          ${galleryHtml}
        </article>`;
    })
    .join('');

  worksRenderedOnce = true;
}

function renderLocaleDom(locale, { isInitial = false } = {}) {
  document.documentElement.lang = locale.lang;
  document.title = locale.metaTitle;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', locale.metaDescription);

  // Sync switcher buttons (desktop + mobile)
  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.lang === locale.lang ? 'true' : 'false');
  });

  // Navigation labels
  document.querySelectorAll('[data-i18n="nav.studio"]').forEach((el) => {
    el.textContent = locale.nav.studio;
  });
  document.querySelectorAll('[data-i18n="nav.philosophy"]').forEach((el) => {
    el.textContent = locale.nav.philosophy;
  });
  document.querySelectorAll('[data-i18n="nav.members"]').forEach((el) => {
    el.textContent = locale.nav.members;
  });
  document.querySelectorAll('[data-i18n="nav.works"]').forEach((el) => {
    el.textContent = locale.nav.works;
  });

  const mobileTrigger = document.getElementById('mobile-menu-trigger');
  if (mobileTrigger) {
    mobileTrigger.textContent = isMobileMenuOpen ? locale.nav.close : locale.nav.menu;
  }

  // Room 2: Studio statement + orbital keyword triggers
  renderStudioStatement(locale);
  if (!isInitial) {
    rebuildStudioWordScroll();
  }

  // Room 3: Philosophy (Traversing the Fantasy)
  const philWord1 = document.getElementById('phil-word-1-inner');
  const philWord2 = document.getElementById('phil-word-2-inner');
  if (philWord1) philWord1.textContent = locale.philosophy.titleLines[0];
  if (philWord2) philWord2.textContent = locale.philosophy.titleLines[1];

  const philCopyEl = document.getElementById('philosophy-copy');
  if (philCopyEl) {
    let p1 = philCopyEl.querySelector('#phil-line-1');
    let p2 = philCopyEl.querySelector('#phil-line-2');
    if (!p1 || !p2) {
      philCopyEl.innerHTML = `
        <p class="philosophy-line" id="phil-line-1"></p>
        <p class="philosophy-line" id="phil-line-2"><span id="phil-line-2-lead"></span><span class="phil-accent" id="phil-line-2-accent"></span></p>
      `;
      p1 = philCopyEl.querySelector('#phil-line-1');
    }
    p1.textContent = locale.philosophy.line1;
    const p2Lead = philCopyEl.querySelector('#phil-line-2-lead');
    const p2Accent = philCopyEl.querySelector('#phil-line-2-accent');
    if (p2Lead) p2Lead.textContent = locale.philosophy.line2Lead;
    if (p2Accent) p2Accent.textContent = locale.philosophy.line2Accent;
  }

  // Room 4: Members section + active profile
  const membersHeadingEl = document.getElementById('members-heading-inner');
  if (membersHeadingEl) membersHeadingEl.textContent = locale.membersSection.title;

  const flipBtn = document.getElementById('flip-badge-btn');
  if (flipBtn) flipBtn.textContent = locale.membersSection.flipBadge;

  const nextBtn = document.getElementById('next-member-btn');
  if (nextBtn) nextBtn.textContent = locale.membersSection.nextMember;

  const membersNoteEl = document.getElementById('members-note');
  if (membersNoteEl) membersNoteEl.textContent = locale.membersSection.note;

  if (isInitial) {
    const switcherEl = document.getElementById('member-switcher');
    if (switcherEl) {
      const bar = document.getElementById('switcher-bar');
      switcherEl.innerHTML = '';
      if (bar) switcherEl.appendChild(bar);
      locale.membersSection.members.forEach((m, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'member-switch-btn';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', idx === activeMemberIdx ? 'true' : 'false');
        btn.dataset.memberIdx = String(idx);
        btn.textContent = m.name;
        switcherEl.appendChild(btn);
      });
    }
  }

  const activeMember = locale.membersSection.members[activeMemberIdx];
  if (activeMember) {
    writeMemberProfileDom(activeMember);
  }

  // Room 5: Works
  renderWorksSection(locale);

  // Footer & Legal Modal
  const joinHeadingEl = document.getElementById('join-heading');
  if (joinHeadingEl) joinHeadingEl.textContent = locale.footer.joinHeading;

  const copyTextEl = document.getElementById('join-copy-text');
  if (copyTextEl) {
    if (copyResetTimer) {
      clearTimeout(copyResetTimer);
      copyResetTimer = null;
    }
    copyTextEl.textContent = locale.footer.copy;
  }

  const ghLinkEl = document.getElementById('footer-github');
  if (ghLinkEl) {
    ghLinkEl.textContent = locale.footer.github;
    ghLinkEl.href = STUDIO_COMMON.githubUrl;
  }

  const topLinkEl = document.getElementById('footer-top-link');
  if (topLinkEl) topLinkEl.textContent = locale.footer.backToTop;

  const legalTriggerEl = document.getElementById('legal-trigger');
  if (legalTriggerEl) legalTriggerEl.textContent = locale.footer.legalTrigger;

  const copyEl = document.getElementById('footer-copy');
  if (copyEl) copyEl.textContent = locale.footer.copyright;

  const legalTitleEl = document.getElementById('legal-modal-title');
  const legalCloseEl = document.getElementById('legal-modal-close');
  const legalListEl = document.getElementById('legal-modal-list');
  if (legalTitleEl) legalTitleEl.textContent = locale.footer.legal.title;
  if (legalCloseEl) legalCloseEl.textContent = locale.footer.legal.close;
  if (legalListEl) {
    legalListEl.innerHTML = locale.footer.legal.items
      .map(
        (item) => `
        <section class="legal-item">
          <h3 class="legal-item-heading">${item.heading}</h3>
          <p class="legal-item-body">${item.body}</p>
        </section>`
      )
      .join('');
  }

  requestAnimationFrame(() => {
    positionLangIndicator(locale.lang);
    positionSwitcherBar(activeMemberIdx);
  });
}

function setLanguage(nextLang, { animate = true, persist = true } = {}) {
  if (!SUPPORTED_LANGS.includes(nextLang) || nextLang === currentLang) return;
  currentLang = nextLang;

  if (persist) {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage restrictions
    }
  }

  const locale = getLocaleData(nextLang);
  const commit = () => {
    renderLocaleDom(locale, { isInitial: false });
    if (lanyardScene) {
      lanyardScene.setLocale(locale.membersSection.members, nextLang);
    }
    ScrollTrigger.refresh();
  };

  if (langSwitchTimer) {
    clearTimeout(langSwitchTimer);
    langSwitchTimer = null;
  }

  if (!animate || reduceMotion) {
    document.body.classList.remove('is-lang-switching');
    commit();
    return;
  }

  // Silky Emil micro-blur crossfade on text rooms without touching 3D WebGL canvases
  document.body.classList.add('is-lang-switching');
  langSwitchTimer = setTimeout(() => {
    commit();
    requestAnimationFrame(() => {
      document.body.classList.remove('is-lang-switching');
    });
    langSwitchTimer = null;
  }, 110);
}

/**
 * Clever Studio Touch:
 * Hovering or tapping discipline keywords in any language dynamically morphs
 * the right-hand Swiss Kinetic Orbital Sculpture in real time!
 */
function setupStudioOrbitalInteraction() {
  const outer = document.querySelector('#studio-orbital .orbital-outer');
  const mid = document.querySelector('#studio-orbital .orbital-mid');
  const core = document.querySelector('#studio-orbital .orbital-core');
  const orbitalBtn = document.getElementById('studio-orbital-btn');
  if (!outer || !mid || !core) return;

  const modes = ['software', 'games', 'web', 'experiments'];
  let modeIdx = 0;

  const setSpinSpeeds = (sOuter, sMid, sCore, duration = 0.52) => {
    if (!orbitalSpins) return;
    gsap.to(orbitalSpins.outer, { timeScale: sOuter, duration, ease: 'power3.out', overwrite: 'auto' });
    gsap.to(orbitalSpins.mid, { timeScale: sMid, duration, ease: 'power3.out', overwrite: 'auto' });
    gsap.to(orbitalSpins.core, { timeScale: sCore, duration, ease: 'power3.out', overwrite: 'auto' });
  };

  morphStudioOrbital = (mode) => {
    document.querySelectorAll('.word-trigger').forEach((el) => {
      el.classList.toggle('is-triggered', el.dataset.orbitalMode === mode);
    });
    if (reduceMotion) return;

    const pivot = '230 230';
    if (mode === 'software') {
      gsap.to(outer, { x: 0, y: 0, scale: 0.95, svgOrigin: pivot, duration: 0.48, ease: 'power4.out', overwrite: 'auto' });
      gsap.to(mid, { x: 0, y: 0, scale: 1.07, svgOrigin: pivot, duration: 0.48, ease: 'power4.out', overwrite: 'auto' });
      gsap.to(core, { x: 0, y: 0, scale: 1.16, svgOrigin: pivot, duration: 0.48, ease: 'power4.out', overwrite: 'auto' });
      setSpinSpeeds(0.28, 0.28, 0.3, 0.45);
    } else if (mode === 'games') {
      gsap.to(outer, { x: 0, y: 0, scale: 1.06, svgOrigin: pivot, duration: 0.62, ease: 'back.out(1.7)', overwrite: 'auto' });
      gsap.to(mid, { x: 0, y: 0, scale: 0.93, svgOrigin: pivot, duration: 0.58, ease: 'back.out(1.7)', overwrite: 'auto' });
      gsap.to(core, { x: 0, y: 0, scale: 1.24, svgOrigin: pivot, duration: 0.56, ease: 'back.out(1.9)', overwrite: 'auto' });
      setSpinSpeeds(5.8, 6.8, 4.2, 0.35);
    } else if (mode === 'web') {
      gsap.to(outer, { x: 0, y: 0, scale: 1.12, svgOrigin: pivot, duration: 0.56, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(mid, { x: 0, y: 0, scale: 1.15, svgOrigin: pivot, duration: 0.56, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(core, { x: 0, y: 0, scale: 0.85, svgOrigin: pivot, duration: 0.56, ease: 'power3.out', overwrite: 'auto' });
      setSpinSpeeds(1.9, 2.2, 1.8, 0.5);
    } else if (mode === 'experiments') {
      gsap.to(outer, { x: -14, y: -10, scale: 1.03, svgOrigin: pivot, duration: 0.52, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(mid, { x: 18, y: 12, scale: 1.02, svgOrigin: pivot, duration: 0.52, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(core, { x: -6, y: 14, scale: 1.18, svgOrigin: pivot, duration: 0.52, ease: 'power3.out', overwrite: 'auto' });
      setSpinSpeeds(-2.6, -3.2, -2.4, 0.45);
    } else {
      gsap.to([outer, mid, core], {
        x: 0,
        y: 0,
        scale: 1,
        svgOrigin: pivot,
        duration: 0.62,
        ease: 'power3.out',
        overwrite: 'auto',
      });
      setSpinSpeeds(1, 1, 1, 0.65);
    }
  };

  // Bind triggers already mounted on initial render
  document.querySelectorAll('#studio-statement .word-trigger').forEach((el) => {
    const mode = el.dataset.orbitalMode;
    el.addEventListener('pointerenter', () => morphStudioOrbital(mode));
    el.addEventListener('pointerleave', () => morphStudioOrbital(null));
    el.addEventListener('focus', () => morphStudioOrbital(mode));
    el.addEventListener('blur', () => morphStudioOrbital(null));
    el.addEventListener('click', () => morphStudioOrbital(mode));
  });

  if (orbitalBtn) {
    orbitalBtn.addEventListener('click', () => {
      const next = modes[modeIdx % modes.length];
      modeIdx += 1;
      morphStudioOrbital(next);
      setTimeout(() => morphStudioOrbital(null), 900);
    });
  }
}

function positionSwitcherBar(idx) {
  const switcherEl = document.getElementById('member-switcher');
  const barEl = document.getElementById('switcher-bar');
  if (!switcherEl || !barEl) return;
  const activeBtn = switcherEl.querySelector(`[data-member-idx="${idx}"]`);
  if (!activeBtn) return;

  const members = getCurrentMembers();
  const member = members[idx];
  if (!member) return;
  barEl.style.width = `${activeBtn.offsetWidth}px`;
  barEl.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
  barEl.style.backgroundColor = member.accent;
}

function writeMemberProfileDom(member) {
  const roleDot = document.getElementById('profile-role-dot');
  const roleEl = document.getElementById('profile-role');
  const nameEl = document.getElementById('profile-name');
  const aliasEl = document.getElementById('profile-alias');
  const specsEl = document.getElementById('profile-specs');
  const memArc = document.querySelector('.gm-mem-accent-arc');

  if (roleDot) roleDot.style.backgroundColor = member.accent;
  if (roleEl) roleEl.textContent = member.role;
  if (nameEl) nameEl.textContent = member.name;
  if (aliasEl) aliasEl.textContent = member.alias || '';
  if (memArc) memArc.setAttribute('stroke', member.accent);

  if (specsEl) {
    specsEl.innerHTML = member.fields
      .map(
        (f) => `
      <div class="spec-row">
        <dt>${f.label}</dt>
        <dd>${f.value}</dd>
      </div>
    `
      )
      .join('');
  }
}

function selectMember(nextIdx, animate = true) {
  const members = getCurrentMembers();
  if (nextIdx < 0 || nextIdx >= members.length) return;
  const prevIdx = activeMemberIdx;
  if (animate && nextIdx === prevIdx) return;

  const direction = nextIdx > prevIdx ? 1 : -1;
  activeMemberIdx = nextIdx;
  const member = members[nextIdx];

  document.querySelectorAll('.member-switch-btn').forEach((btn, i) => {
    btn.setAttribute('aria-selected', i === nextIdx ? 'true' : 'false');
  });
  positionSwitcherBar(nextIdx);

  if (animate && lanyardScene) {
    lanyardScene.switchToMember(nextIdx, direction);
  }

  if (animate && !reduceMotion) {
    gsap.to('.gm-mem-wheel-kick', {
      rotation: `+=${70 * direction}`,
      svgOrigin: '330 420',
      duration: 0.72,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }

  const watermarkEl = document.getElementById('members-watermark');
  const profileEl = document.getElementById('member-profile');

  if (!animate || reduceMotion) {
    writeMemberProfileDom(member);
    if (watermarkEl) watermarkEl.textContent = member.watermark;
    return;
  }

  if (profileTl) profileTl.kill();
  if (watermarkTl) watermarkTl.kill();

  if (watermarkEl) {
    watermarkTl = gsap.timeline();
    watermarkTl
      .to(watermarkEl, {
        x: -direction * 52,
        autoAlpha: 0,
        duration: 0.14,
        ease: 'power2.in',
        onComplete: () => {
          watermarkEl.textContent = member.watermark;
        },
      })
      .fromTo(
        watermarkEl,
        { x: direction * 64, autoAlpha: 0 },
        { x: 0, autoAlpha: 1, duration: 0.56, ease: 'power4.out' }
      );
  }

  const roleWrap = profileEl.querySelector('.profile-role-wrap');
  const nameEl = document.getElementById('profile-name');
  const aliasEl = document.getElementById('profile-alias');
  const currentRows = profileEl.querySelectorAll('.spec-row');

  profileTl = gsap.timeline();
  profileTl
    .to([roleWrap, nameEl, aliasEl, currentRows], {
      y: -10,
      autoAlpha: 0,
      duration: 0.12,
      ease: 'power2.in',
      stagger: 0.012,
      onComplete: () => {
        writeMemberProfileDom(getCurrentMembers()[activeMemberIdx]);
      },
    })
    .add(() => {
      const freshRows = profileEl.querySelectorAll('.spec-row');
      const enterTl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      enterTl
        .fromTo(
          roleWrap,
          { x: direction * 20, y: 0, autoAlpha: 0 },
          { x: 0, y: 0, autoAlpha: 1, duration: 0.36 },
          0
        )
        .fromTo(
          nameEl,
          { yPercent: 105, y: 0, autoAlpha: 0.2 },
          { yPercent: 0, y: 0, autoAlpha: 1, duration: 0.46 },
          0.03
        )
        .fromTo(
          aliasEl,
          { yPercent: 85, y: 0, autoAlpha: 0 },
          { yPercent: 0, y: 0, autoAlpha: 1, duration: 0.38 },
          0.08
        );

      const rowDelays = [0.1, 0.142, 0.175, 0.202];
      freshRows.forEach((row, idx) => {
        enterTl.fromTo(
          row,
          { x: direction * 22, y: 0, autoAlpha: 0 },
          { x: 0, y: 0, autoAlpha: 1, duration: 0.42 },
          rowDelays[idx] ?? 0.22
        );
      });
    });
}

function setupLightbox(lenis) {
  const lightbox = document.getElementById('lightbox');
  const imgEl = document.getElementById('lightbox-img');
  const closeBtn = document.getElementById('lightbox-close');
  if (!lightbox || !imgEl || !closeBtn) return;

  let activeWorkId = '';
  let activeIdx = 0;

  const getActiveList = () => {
    const work = getCurrentWorks().find((w) => w.id === activeWorkId);
    return work?.images || [];
  };

  const showIdx = (idx) => {
    const list = getActiveList();
    if (!list.length) return;
    activeIdx = (idx + list.length) % list.length;
    imgEl.src = list[activeIdx].src;
    imgEl.alt = list[activeIdx].alt;
  };

  const open = (workId, idx) => {
    activeWorkId = workId;
    if (!getActiveList().length) return;
    showIdx(idx);
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add('is-open'));
    if (lenis) lenis.stop();
    closeBtn.focus();
  };

  const close = () => {
    if (lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    setTimeout(() => {
      lightbox.hidden = true;
    }, 240);
    if (lenis) lenis.start();
  };

  const worksBodyEl = document.getElementById('works-body');
  if (worksBodyEl) {
    worksBodyEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.work-shot');
      if (!btn) return;
      open(btn.dataset.workId, Number(btn.dataset.imgIdx || 0));
    });
  }

  closeBtn.addEventListener('click', close);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) close();
  });

  window.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') showIdx(activeIdx + 1);
    else if (e.key === 'ArrowLeft') showIdx(activeIdx - 1);
  });
}

function setupLegalModal(lenis) {
  const modal = document.getElementById('legal-modal');
  const trigger = document.getElementById('legal-trigger');
  const closeBtn = document.getElementById('legal-modal-close');
  if (!modal || !trigger || !closeBtn) return;

  const open = () => {
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    if (lenis) lenis.stop();
    closeBtn.focus();
  };

  const close = () => {
    if (modal.hidden) return;
    modal.classList.remove('is-open');
    setTimeout(() => {
      modal.hidden = true;
    }, 220);
    if (lenis) lenis.start();
    trigger.focus();
  };

  trigger.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) close();
  });
}

function setupJoinCopy() {
  const btn = document.getElementById('join-copy');
  const textEl = document.getElementById('join-copy-text');
  if (!btn || !textEl) return;

  const swapLabel = (next) => {
    textEl.classList.add('is-morphing');
    setTimeout(() => {
      textEl.textContent = next;
      textEl.classList.remove('is-morphing');
    }, 140);
  };

  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_COMMON.email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = STUDIO_COMMON.email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    const { copied } = getCurrentLocale().footer;
    swapLabel(copied);
    if (copyResetTimer) clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => {
      swapLabel(getCurrentLocale().footer.copy);
      copyResetTimer = null;
    }, 1800);
  });
}

function setupLanguageSwitchers(closeMobileMenu) {
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLanguage(btn.dataset.lang, { animate: true, persist: true });
    });
  });

  document.querySelectorAll('.mobile-lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLanguage(btn.dataset.lang, { animate: true, persist: true });
      if (closeMobileMenu) closeMobileMenu();
    });
  });
}

function setupSmoothScroll() {
  if (reduceMotion) return null;

  const lenis = new Lenis({
    duration: 1.02,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.98,
    touchMultiplier: 1.35,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const el = document.querySelector(targetId);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: 0, duration: 1.05 });
    });
  });

  return lenis;
}

function setupScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;

  const update = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    bar.style.transform = `scaleX(${p})`;
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
}

function setupAdaptiveHeader() {
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  if (!header) return;

  const progressColorByTheme = {
    light: '#0A0C10',
    cobalt: '#FFD200',
    dark: '#E83828',
    yellow: '#0A0C10',
  };

  const updateScrollClass = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  updateScrollClass();
  window.addEventListener('scroll', updateScrollClass, { passive: true });

  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.section === sectionId);
    });
  };

  document.querySelectorAll('[data-header-theme]').forEach((section) => {
    const theme = section.getAttribute('data-header-theme') || 'light';
    const secId = section.id || '';
    const apply = () => {
      header.setAttribute('data-theme', theme);
      setActiveNav(secId);
      if (progressBar) {
        progressBar.style.backgroundColor = progressColorByTheme[theme] || '#0A0C10';
      }
    };
    ScrollTrigger.create({
      trigger: section,
      start: 'top 64px',
      end: 'bottom 64px',
      onEnter: apply,
      onEnterBack: apply,
    });
  });
}

function playOpeningChoreography(heroScene) {
  const curtain = document.getElementById('intro-curtain');
  if (reduceMotion) {
    if (curtain) curtain.remove();
    return;
  }

  const master = gsap.timeline({ defaults: { ease: 'power4.out' } });

  if (curtain) {
    master
      .to(
        '.intro-curtain-band--ink',
        {
          yPercent: -102,
          duration: 0.42,
          ease: 'power4.inOut',
        },
        0.04
      )
      .to(
        '.intro-curtain-band--yellow',
        {
          yPercent: -102,
          duration: 0.46,
          ease: 'power4.inOut',
          onComplete: () => curtain.remove(),
        },
        0.11
      );
  }

  if (!heroScene) return;

  const { typeReveal, actors, backdropProps } = heroScene.getAnimationTargets();

  master.to(typeReveal, { x: 1, duration: 0.58 }, 0.2);
  master.to(typeReveal, { y: 1, duration: 0.6 }, 0.27);
  master.to(typeReveal, { z: 1, duration: 0.62 }, 0.34);

  const propDelays = [0.22, 0.27, 0.32, 0.36, 0.4, 0.43, 0.46];
  backdropProps.forEach((p, idx) => {
    master.to(p, { entranceScale: 1, duration: 0.88, ease: 'power3.out' }, propDelays[idx] ?? 0.32);
  });

  const orderedActors = [...actors].sort((a, b) => b.cfg.depth - a.cfg.depth);
  const actorOffsets = [0.34, 0.4, 0.45, 0.5, 0.54, 0.58];
  orderedActors.forEach((actor, idx) => {
    const startAt = actorOffsets[idx] ?? 0.44;
    master.to(actor.uniforms.uReveal, { value: 1, duration: 0.64, ease: 'power3.out' }, startAt);
    master.to(actor, { entranceY: 0, duration: 0.72, ease: 'power3.out' }, startAt);
  });
}

function setupStudioOrbitalPointerTilt() {
  if (reduceMotion || !finePointer) return;
  const studioSec = document.getElementById('studio');
  const orbital = document.getElementById('studio-orbital');
  if (!studioSec || !orbital) return;

  const qx = gsap.quickTo(orbital, 'x', { duration: 0.65, ease: 'power3.out' });
  const qy = gsap.quickTo(orbital, 'y', { duration: 0.65, ease: 'power3.out' });
  studioSec.addEventListener('pointermove', (e) => {
    const r = studioSec.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    qx(nx * 18);
    qy(ny * 14);
  });
  studioSec.addEventListener('pointerleave', () => {
    qx(0);
    qy(0);
  });
}

function setupMagneticElements() {
  if (reduceMotion || !finePointer) return;

  document.querySelectorAll('.magnetic').forEach((el) => {
    const qx = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    const qy = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const relX = (e.clientX - (r.left + r.width / 2)) * 0.22;
      const relY = (e.clientY - (r.top + r.height / 2)) * 0.22;
      qx(gsap.utils.clamp(-7, 7, relX));
      qy(gsap.utils.clamp(-5, 5, relY));
    });

    el.addEventListener('pointerleave', () => {
      qx(0);
      qy(0);
    });
  });
}

function setupPageMotion(heroScene) {
  const mm = gsap.matchMedia();

  mm.add(
    {
      normal: '(prefers-reduced-motion: no-preference)',
      reduced: '(prefers-reduced-motion: reduce)',
      narrow: '(max-width: 680px)',
    },
    (context) => {
      const { reduced, narrow } = context.conditions;
      if (reduced) return;

      // 1) Hero 3D Multiplane Scroll Dolly
      if (heroScene) {
        ScrollTrigger.create({
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.65,
          onUpdate: (self) => heroScene.setScrollProgress(self.progress),
        });
      }

      // 2) Studio — Scroll-Scrubbed Word Illumination + Centered Continuous Orbital Sculpture
      orbitalSpins = {
        outer: gsap.to('.orbital-outer', {
          rotation: 360,
          svgOrigin: '230 230',
          duration: 28,
          repeat: -1,
          ease: 'none',
        }),
        mid: gsap.to('.orbital-mid', {
          rotation: -360,
          svgOrigin: '230 230',
          duration: 19,
          repeat: -1,
          ease: 'none',
        }),
        core: gsap.to('.orbital-core', {
          rotation: 90,
          svgOrigin: '230 230',
          duration: 4.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        }),
      };

      gsap.from('.studio-accent-bar', {
        scaleX: 0,
        duration: 0.72,
        ease: 'power4.out',
        scrollTrigger: { trigger: '#studio', start: 'top 78%', once: true },
      });

      rebuildStudioWordScroll();

      // 3) Philosophy ("Traversing the Fantasy") — Split Title Tension + 3D Gyroscope Scroll Coupling
      if (traversalScene) {
        ScrollTrigger.create({
          trigger: '#philosophy',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
          onUpdate: (self) => traversalScene.setScrollProgress(self.progress),
        });
      }

      const philShift = narrow ? 8 : 18;
      const philTitleScrub = gsap.timeline({
        scrollTrigger: {
          trigger: '#philosophy',
          start: 'top 85%',
          end: 'bottom 20%',
          scrub: 0.6,
        },
      });
      philTitleScrub
        .fromTo('.phil-word-1', { x: -philShift }, { x: philShift * 0.55, ease: 'none' }, 0)
        .fromTo('.phil-word-2', { x: philShift }, { x: -philShift * 0.45, ease: 'none' }, 0);

      gsap.from('.philosophy-rule', {
        scaleX: 0,
        duration: 0.72,
        ease: 'power4.out',
        scrollTrigger: { trigger: '#philosophy', start: 'top 75%', once: true },
      });

      const philLines = document.querySelectorAll('#philosophy-copy .philosophy-line');
      if (philLines.length) {
        gsap.from(philLines, {
          autoAlpha: 0,
          y: 24,
          duration: 0.78,
          ease: 'power3.out',
          stagger: 0.14,
          scrollTrigger: { trigger: '#philosophy', start: 'top 72%', once: true },
        });
      }

      // 4) Members — Continuous Background Kinetic Wheel + Parallax Watermark
      gsap.to('.gm-mem-wheel', {
        rotation: 360,
        svgOrigin: '330 420',
        duration: 42,
        repeat: -1,
        ease: 'none',
      });

      gsap.fromTo(
        '#members-watermark',
        { x: 60 },
        {
          x: -55,
          ease: 'none',
          scrollTrigger: {
            trigger: '#members',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.75,
          },
        }
      );

      gsap.from('.member-profile, .members-note', {
        autoAlpha: 0,
        y: 22,
        duration: 0.68,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '#members', start: 'top 75%', once: true },
      });

      // 5) Works — Continuous Counter-Spin Bauhaus Rotor + Clip-Path Gallery Reveal
      gsap.to('.wr-outer', { rotation: 360, svgOrigin: '110 110', duration: 24, repeat: -1, ease: 'none' });
      gsap.to('.wr-inner', { rotation: -360, svgOrigin: '110 110', duration: 16, repeat: -1, ease: 'none' });

      document.querySelectorAll('.work-feature').forEach((feature) => {
        const shots = feature.querySelectorAll('.work-shot');
        const imgs = feature.querySelectorAll('.work-shot img');
        if (!shots.length) return;

        gsap.fromTo(
          shots,
          { clipPath: 'inset(0% 0% 100% 0%)', autoAlpha: 0.4 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            autoAlpha: 1,
            duration: 0.85,
            ease: 'power4.out',
            stagger: 0.11,
            scrollTrigger: { trigger: feature, start: 'top 78%', once: true },
          }
        );

        gsap.fromTo(
          imgs,
          { scale: 1.09 },
          {
            scale: 1,
            duration: 1.05,
            ease: 'power3.out',
            stagger: 0.11,
            scrollTrigger: { trigger: feature, start: 'top 78%', once: true },
          }
        );
      });

      // Masked display title rises across sections
      document.querySelectorAll('.title-inner').forEach((el) => {
        gsap.from(el, {
          yPercent: 108,
          duration: 0.72,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: el.closest('section'),
            start: 'top 82%',
            once: true,
          },
        });
      });

      gsap.from('#works .works-body', {
        autoAlpha: 0,
        y: 18,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#works', start: 'top 82%', once: true },
      });

      gsap.from('.footer-join', {
        autoAlpha: 0,
        y: 22,
        duration: 0.72,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#join', start: 'top 86%', once: true },
      });
    }
  );
}

function setupMobileMenu(lenis) {
  const trigger = document.getElementById('mobile-menu-trigger');
  const overlay = document.getElementById('mobile-nav-overlay');
  const header = document.getElementById('site-header');
  if (!trigger || !overlay || !header) return () => {};

  const setOpen = (next) => {
    isMobileMenuOpen = next;
    const navLocale = getCurrentLocale().nav;
    trigger.setAttribute('aria-expanded', String(isMobileMenuOpen));
    trigger.textContent = isMobileMenuOpen ? navLocale.close : navLocale.menu;
    overlay.classList.toggle('is-open', isMobileMenuOpen);
    overlay.setAttribute('aria-hidden', String(!isMobileMenuOpen));
    header.classList.toggle('is-menu-active', isMobileMenuOpen);
    document.body.classList.toggle('is-menu-open', isMobileMenuOpen);
    if (lenis) {
      if (isMobileMenuOpen) lenis.stop();
      else lenis.start();
    }
  };

  trigger.addEventListener('click', (e) => {
    setOpen(!isMobileMenuOpen);
    if (e.detail > 0) trigger.blur();
  });

  overlay.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      setOpen(false);
      if (targetId && targetId.startsWith('#')) {
        const el = document.querySelector(targetId);
        if (el) {
          e.preventDefault();
          if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.0 });
          else el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isMobileMenuOpen) setOpen(false);
  });

  window.addEventListener(
    'resize',
    () => {
      if (window.innerWidth > 680 && isMobileMenuOpen) setOpen(false);
    },
    { passive: true }
  );

  return () => setOpen(false);
}

async function init() {
  currentLang = resolveInitialLang();
  const initialLocale = getCurrentLocale();

  renderLocaleDom(initialLocale, { isInitial: true });
  selectMember(0, false);

  const lenis = setupSmoothScroll();
  setupScrollProgress();
  const closeMobileMenu = setupMobileMenu(lenis);
  setupLanguageSwitchers(closeMobileMenu);
  setupLightbox(lenis);
  setupLegalModal(lenis);
  setupJoinCopy();

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  positionLangIndicator(currentLang);
  positionSwitcherBar(activeMemberIdx);
  window.addEventListener(
    'resize',
    () => {
      positionLangIndicator(currentLang);
      positionSwitcherBar(activeMemberIdx);
    },
    { passive: true }
  );

  let heroScene = null;
  const heroCanvas = document.getElementById('hero-canvas');
  const heroEl = document.getElementById('hero');
  const heroDisplay = document.getElementById('hero-display');
  if (heroCanvas && heroEl && heroDisplay) {
    try {
      heroScene = new HeroScene({
        canvas: heroCanvas,
        heroEl,
        displayEl: heroDisplay,
        actors: HERO_ACTORS,
        reduceMotion,
      });
    } catch (err) {
      console.warn('Hero WebGL fallback active:', err);
    }
  }

  playOpeningChoreography(heroScene);

  const traversalCanvas = document.getElementById('traversal-canvas');
  const traversalStage = document.getElementById('traversal-stage');
  if (traversalCanvas && traversalStage) {
    try {
      traversalScene = new TraversalScene({
        canvas: traversalCanvas,
        stageEl: traversalStage,
        reduceMotion,
      });
    } catch (err) {
      console.warn('Traversal WebGL unavailable:', err);
    }
  }

  const lanyardCanvas = document.getElementById('lanyard-canvas');
  const lanyardStage = document.getElementById('lanyard-stage');
  if (lanyardCanvas && lanyardStage) {
    try {
      lanyardScene = new LanyardScene({
        canvas: lanyardCanvas,
        stageEl: lanyardStage,
        members: initialLocale.membersSection.members,
        lang: currentLang,
        reduceMotion,
      });
      await lanyardScene.setLocale(initialLocale.membersSection.members, currentLang);
    } catch (err) {
      console.warn('Lanyard WebGL unavailable:', err);
    }
  }

  document.querySelectorAll('.member-switch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.memberIdx);
      if (!Number.isNaN(idx)) selectMember(idx, true);
    });
  });

  document.getElementById('flip-badge-btn')?.addEventListener('click', () => {
    if (lanyardScene) lanyardScene.triggerFlip(1);
  });

  document.getElementById('next-member-btn')?.addEventListener('click', () => {
    selectMember((activeMemberIdx + 1) % getCurrentMembers().length, true);
  });

  setupAdaptiveHeader();
  setupStudioOrbitalInteraction();
  setupStudioOrbitalPointerTilt();
  setupMagneticElements();
  setupPageMotion(heroScene);
  ScrollTrigger.refresh();
}

init();
