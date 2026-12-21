/* ==========================================================================
   Amr Khaled Hesseny Mohamed | Portfolio script (vanilla ES6+)
   --------------------------------------------------------------------------
   0.  CONFIG (edit this block)
   1.  Utilities
   2.  Theme (dark / light, persisted)
   3.  Links: CV download + social/contact links
   4.  Mobile menu
   5.  Active section navigation
   6.  Scroll effects (progress bar, header, back-to-top, timeline fill)
   7.  Typing animation
   8.  Scroll reveal
   9.  Animated code background
   10. Hero: mouse glow + photo fallback
   11. Projects: filtering + 3D tilt
   12. Contact form: validation + submission
   13. Boot
   ========================================================================== */

(() => {
  'use strict';

  /* ======================================================================
     0. CONFIG: the only part you need to edit
     ====================================================================== */
  const CONFIG = {
    // Contact details
    email: 'amr547976@gmail.com',
    whatsappNumber: '201277046627', // country code + number, digits only (wa.me format)

    // Social profiles. Leave a value as '' and its icon/card stays hidden.
    socials: {
      linkedin: 'https://www.linkedin.com/in/amr-khaled-750600371',
      github: 'https://github.com/amr547976-pixel',
    },

    // Titles cycled by the hero typing animation.
    typingTitles: [
      'Computer & Systems Engineer',
      'Full-Stack Web Developer',
      'Embedded Systems Engineer',
    ],

    // Contact form delivery.
    //  provider: 'formsubmit'  (default, no account needed)
    //            'emailjs'     (needs a free EmailJS account)
    //
    //  FormSubmit setup:
    //    1. Host the site on a real URL (FormSubmit's AJAX mode does not work from file://).
    //    2. Send one test message. FormSubmit emails you an activation link. Click it once.
    //    3. Done. Later messages arrive in your inbox.
    form: {
      provider: 'formsubmit',
      timeoutMs: 45000,
      formsubmit: {
        endpoint: 'https://formsubmit.co/ajax/amr547976@gmail.com',
      },
      emailjs: {
        serviceId: '',
        templateId: '',
        publicKey: '',
      },
    },
  };

  /* ======================================================================
     1. UTILITIES
     ====================================================================== */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const prefersReducedMotion = () => reducedMotionQuery.matches;

  const removers = [];
  function listen(target, type, handler, options) {
    if (!target) return;
    target.addEventListener(type, handler, options);
    removers.push(() => target.removeEventListener(type, handler, options));
  }
  function cleanup() {
    removers.splice(0).forEach((remove) => remove());
  }

  function rafThrottle(callback) {
    let queued = false;
    return (...args) => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        callback(...args);
      });
    };
  }

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  /* ======================================================================
     2. THEME
     ====================================================================== */
  const THEME_KEY = 'ak-theme';

  function readStoredTheme() {
    try {
      const value = localStorage.getItem(THEME_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (error) {
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      /* ignore */
    }
  }

  function initTheme() {
    const root = document.documentElement;
    const toggle = $('#themeToggle');
    const themeColorMeta = $('meta[name="theme-color"]');
    const systemQuery = window.matchMedia('(prefers-color-scheme: light)');

    const applyTheme = (theme) => {
      root.setAttribute('data-theme', theme);
      if (themeColorMeta) themeColorMeta.setAttribute('content', theme === 'light' ? '#f4f7fc' : '#050a17');
      if (toggle) toggle.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    };

    applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

    listen(toggle, 'click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      storeTheme(next);
    });

    listen(systemQuery, 'change', (event) => {
      if (!readStoredTheme()) applyTheme(event.matches ? 'light' : 'dark');
    });
  }

  /* ======================================================================
     3. LINKS: social & contact links
     ====================================================================== */
  function resolveSocialHref(key) {
    switch (key) {
      case 'email':
        return CONFIG.email ? `mailto:${CONFIG.email}` : '';
      case 'whatsapp':
        return CONFIG.whatsappNumber ? `https://wa.me/${CONFIG.whatsappNumber}` : '';
      default:
        return CONFIG.socials[key] || '';
    }
  }

  function initSocialLinks() {
    $$('[data-social]').forEach((anchor) => {
      const href = resolveSocialHref(anchor.dataset.social);
      const wrapper = anchor.closest('li');
      const hasLink = Boolean(href);

      anchor.hidden = !hasLink;
      if (wrapper) wrapper.hidden = !hasLink;
      if (!hasLink) return;

      anchor.setAttribute('href', href);
      if (/^https?:/i.test(href)) {
        anchor.setAttribute('target', '_blank');
        anchor.setAttribute('rel', 'noopener noreferrer');
      }
    });
  }

  /* ======================================================================
     4. MOBILE MENU
     ====================================================================== */
  function initMobileMenu() {
    const toggle = $('#navToggle');
    const menu = $('#navMenu');
    if (!toggle || !menu) return;

    const root = document.documentElement;

    const setOpen = (open) => {
      menu.classList.toggle('is-open', open);
      toggle.classList.toggle('is-active', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      root.classList.toggle('menu-open', open);
    };
    const isOpen = () => menu.classList.contains('is-open');

    listen(toggle, 'click', () => setOpen(!isOpen()));
    $$('a', menu).forEach((link) => listen(link, 'click', () => setOpen(false)));

    listen(document, 'keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });

    const desktopQuery = window.matchMedia('(min-width: 901px)');
    listen(desktopQuery, 'change', (event) => {
      if (event.matches) setOpen(false);
    });
  }

  /* ======================================================================
     5. ACTIVE SECTION NAVIGATION
     ====================================================================== */
  function initActiveNav() {
    const links = $$('.nav-link');
    const sections = $$('main section[id]');
    if (!links.length || !sections.length || !('IntersectionObserver' in window)) return;

    const setActive = (id) => {
      links.forEach((link) => {
        const isActive = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('is-active', isActive);
        if (isActive) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
    removers.push(() => observer.disconnect());

    setActive('home');
  }

  /* ======================================================================
     6. SCROLL EFFECTS
     ====================================================================== */
  function initScrollEffects() {
    const progressBar = $('#scrollProgress');
    const header = $('#siteHeader');
    const backToTop = $('#backToTop');
    const timeline = $('#timeline');
    const contactLink = $('.nav-link[href="#contact"]');

    const update = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

      if (progressBar) {
        const progress = maxScroll > 0 ? clamp(scrollTop / maxScroll, 0, 1) : 0;
        progressBar.style.transform = `scaleX(${progress})`;
      }
      if (header) header.classList.toggle('is-scrolled', scrollTop > 12);
      if (backToTop) backToTop.classList.toggle('is-visible', scrollTop > 600);

      if (timeline) {
        const rect = timeline.getBoundingClientRect();
        const fill = clamp((window.innerHeight * 0.65 - rect.top) / rect.height, 0, 1);
        timeline.style.setProperty('--fill', fill.toFixed(3));
      }

      if (contactLink && maxScroll > 0 && scrollTop >= maxScroll - 4) {
        $$('.nav-link').forEach((link) => link.classList.toggle('is-active', link === contactLink));
      }
    };

    const onScroll = rafThrottle(update);
    listen(window, 'scroll', onScroll, { passive: true });
    listen(window, 'resize', onScroll);
    update();

    listen(backToTop, 'click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });
  }

  /* ======================================================================
     7. TYPING ANIMATION
     ====================================================================== */
  function initTyping() {
    const target = $('#typedText');
    const titles = CONFIG.typingTitles;
    if (!target || !Array.isArray(titles) || !titles.length) return;

    if (prefersReducedMotion()) {
      target.textContent = titles[0];
      return;
    }

    let titleIndex = 0;
    let charCount = titles[0].length;
    let deleting = true;
    let timerId = 0;

    const step = () => {
      const title = titles[titleIndex];
      charCount += deleting ? -1 : 1;
      target.textContent = title.slice(0, charCount);

      let delay = deleting ? 38 : 80;
      if (!deleting && charCount === title.length) {
        deleting = true;
        delay = 1800;
      } else if (deleting && charCount === 0) {
        deleting = false;
        titleIndex = (titleIndex + 1) % titles.length;
        delay = 350;
      }
      timerId = window.setTimeout(step, delay);
    };

    timerId = window.setTimeout(step, 2200);

    listen(document, 'visibilitychange', () => {
      window.clearTimeout(timerId);
      if (!document.hidden) timerId = window.setTimeout(step, 400);
    });
    removers.push(() => window.clearTimeout(timerId));
  }

  /* ======================================================================
     8. SCROLL REVEAL
     ====================================================================== */
  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    items.forEach((item) => observer.observe(item));
    removers.push(() => observer.disconnect());
  }

  /* ======================================================================
     9. ANIMATED CODE BACKGROUND
     ====================================================================== */
  const CODE_SNIPPETS = [
    `const engineer = {
  name: "Amr Khaled",
  focus: ["Full-Stack", "Embedded", "AI"]
};`,
    `function PIDController(kp, ki, kd) {
  return (error, dt) =>
    kp * error + ki * integral + kd * deriv;
}`,
    `useEffect(() => {
  fetchProjects().then(setProjects);
}, []);`,
    'SELECT * FROM clubs\nORDER BY predicted_rank ASC;',
    'signal clk : std_logic := \'0\';',
    'React',
    'C / C++',
    'VHDL',
    'Laravel',
    'MySQL',
    'PID Control',
    'git push origin main',
    'npm run dev',
  ];

  function initCodeBackground() {
    const container = $('#codeBackground');
    if (!container) return;

    const compactQuery = window.matchMedia('(max-width: 767px)');

    const build = () => {
      container.textContent = '';
      if (prefersReducedMotion()) return;

      const count = compactQuery.matches ? 6 : 14;
      const fragment = document.createDocumentFragment();

      for (let index = 0; index < count; index += 1) {
        const snippet = document.createElement('pre');
        snippet.className = `code-snippet${index % 3 === 0 ? ' alt' : ''}`;
        snippet.textContent = CODE_SNIPPETS[index % CODE_SNIPPETS.length];

        const duration = 45 + Math.random() * 55;
        snippet.style.setProperty('--x', `${Math.round(Math.random() * 82)}%`);
        snippet.style.setProperty('--fs', `${(compactQuery.matches ? 11 : 12) + Math.round(Math.random() * 3)}px`);
        snippet.style.setProperty('--dur', `${duration.toFixed(1)}s`);
        snippet.style.setProperty('--delay', `-${(Math.random() * duration).toFixed(1)}s`);
        fragment.appendChild(snippet);
      }
      container.appendChild(fragment);
    };

    build();
    listen(compactQuery, 'change', build);
    listen(reducedMotionQuery, 'change', build);
  }

  /* ======================================================================
     10. HERO: mouse glow + photo fallback
     ====================================================================== */
  function initHeroGlow() {
    const hero = $('#home');
    const glow = $('#heroGlow');
    if (!hero || !glow || prefersReducedMotion() || !finePointerQuery.matches) return;

    const move = (event) => {
      const rect = hero.getBoundingClientRect();
      glow.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      glow.style.setProperty('--my', `${event.clientY - rect.top}px`);
    };
    listen(hero, 'pointermove', rafThrottle(move));
  }

  function initPhotoFallback() {
    const photo = $('#profilePhoto');
    const frame = $('#photoFrame');
    if (!photo || !frame) return;

    const showFallback = () => frame.classList.add('no-photo');
    if (!photo.getAttribute('src') || (photo.complete && photo.naturalWidth === 0)) showFallback();
    listen(photo, 'error', showFallback);
  }

  /* ======================================================================
     11. PROJECTS: filtering + 3D tilt
     ====================================================================== */
  function initProjectFilters() {
    const bar = $('#projectFilters');
    const cards = $$('#projectGrid .project-card');
    if (!bar || !cards.length) return;

    const buttons = $$('[data-filter]', bar);

    listen(bar, 'click', (event) => {
      const button = event.target.closest('[data-filter]');
      if (!button || !bar.contains(button)) return;

      const filter = button.dataset.filter;
      buttons.forEach((item) => {
        const isSelected = item === button;
        item.classList.toggle('is-active', isSelected);
        item.setAttribute('aria-pressed', String(isSelected));
      });

      cards.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        const matches = filter === 'all' || categories.includes(filter);
        const wasHidden = card.hidden;
        card.hidden = !matches;

        if (matches && wasHidden) {
          card.classList.remove('is-filtering');
          void card.offsetWidth;
          card.classList.add('is-filtering');
        }
      });
    });
  }

  function initTilt() {
    if (prefersReducedMotion() || !finePointerQuery.matches) return;

    $$('.tilt').forEach((card) => {
      let frame = 0;

      const reset = () => {
        cancelAnimationFrame(frame);
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      };

      listen(card, 'pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          card.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`);
          card.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
        });
      });
      listen(card, 'pointerleave', reset);
    });
  }

  /* ======================================================================
     12. CONTACT FORM
     ====================================================================== */
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const FIELD_VALIDATORS = {
    name: (value) => {
      if (!value) return 'Enter your full name.';
      return value.length < 2 ? 'Your name needs at least 2 characters.' : '';
    },
    email: (value) => {
      if (!value) return 'Enter your email address.';
      return EMAIL_PATTERN.test(value) ? '' : 'Enter a valid email address, like name@example.com.';
    },
    subject: (value) => {
      if (!value) return 'Enter a subject.';
      return value.length < 3 ? 'The subject needs at least 3 characters.' : '';
    },
    message: (value) => {
      if (!value) return 'Write a message.';
      return value.length < 20 ? `Write at least 20 characters (${value.length} of 20).` : '';
    },
  };

  class FormError extends Error {}

  async function fetchWithTimeout(url, options, timeoutMs) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  async function sendWithFormSubmit(values) {
    const { endpoint } = CONFIG.form.formsubmit;
    if (!endpoint || endpoint.includes('YOUR_')) {
      throw new FormError('The contact form is not configured yet. Please email me directly instead.');
    }

    const response = await fetchWithTimeout(
      endpoint,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          message: values.message,
          _subject: `Portfolio message: ${values.subject}`,
          _template: 'table',
        }),
      },
      CONFIG.form.timeoutMs
    );

    let payload = {};
    try {
      payload = await response.json();
    } catch (error) {
      /* non-JSON response */
    }

    if (!response.ok || String(payload.success) !== 'true') {
      throw new FormError(payload.message || 'The mail service rejected the message. Please try again later.');
    }
  }

  async function sendWithEmailJs(values) {
    const { serviceId, templateId, publicKey } = CONFIG.form.emailjs;
    if (!serviceId || !templateId || !publicKey) {
      throw new FormError('The contact form is not configured yet. Please email me directly instead.');
    }

    const response = await fetchWithTimeout(
      'https://api.emailjs.com/api/v1.0/email/send',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          template_params: {
            from_name: values.name,
            reply_to: values.email,
            subject: values.subject,
            message: values.message,
          },
        }),
      },
      CONFIG.form.timeoutMs
    );

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new FormError(detail || 'The mail service rejected the message. Please try again later.');
    }
  }

  function describeSubmitError(error) {
    if (error instanceof FormError) return error.message;
    if (error && error.name === 'AbortError') return 'The request timed out. Check your connection and try again.';
    if (!navigator.onLine) return 'You appear to be offline. Reconnect and send the message again.';
    return `The message could not be sent. Try again, or email me at ${CONFIG.email}.`;
  }

  function initContactForm() {
    const form = $('#contactForm');
    const submitButton = $('#submitBtn');
    const statusEl = $('#formStatus');
    if (!form || !submitButton) return;

    const fieldNames = Object.keys(FIELD_VALIDATORS);
    const fields = {};
    fieldNames.forEach((name) => {
      fields[name] = $(`#${name}`, form);
    });
    const honeypot = $('#website', form);
    let isSubmitting = false;

    const setStatus = (message, kind) => {
      if (!statusEl) return;
      statusEl.textContent = message;
      statusEl.classList.toggle('is-success', kind === 'success');
      statusEl.classList.toggle('is-error', kind === 'error');
    };

    const showFieldError = (name, message) => {
      const input = fields[name];
      const errorEl = $(`#${name}-error`);
      if (!input) return;
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (errorEl) errorEl.textContent = message;
    };

    const validateField = (name) => {
      const input = fields[name];
      if (!input) return true;
      const message = FIELD_VALIDATORS[name](input.value.trim());
      showFieldError(name, message);
      return !message;
    };

    const setLoading = (loading) => {
      isSubmitting = loading;
      submitButton.disabled = loading;
      submitButton.classList.toggle('is-loading', loading);
      submitButton.setAttribute('aria-busy', String(loading));
      form.setAttribute('aria-busy', String(loading));
    };

    fieldNames.forEach((name) => {
      const input = fields[name];
      listen(input, 'blur', () => validateField(name));
      listen(input, 'input', () => {
        if (input.getAttribute('aria-invalid') === 'true') validateField(name);
      });
    });

    listen(form, 'submit', async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      setStatus('', null);
      const results = fieldNames.map((name) => ({ name, valid: validateField(name) }));
      const firstInvalid = results.find((result) => !result.valid);
      if (firstInvalid) {
        fields[firstInvalid.name].focus();
        setStatus('Fix the highlighted fields, then send again.', 'error');
        return;
      }

      if (honeypot && honeypot.value) return;

      const values = {};
      fieldNames.forEach((name) => {
        values[name] = fields[name].value.trim();
      });

      setLoading(true);
      setStatus('Sending your message…', null);

      try {
        if (CONFIG.form.provider === 'emailjs') await sendWithEmailJs(values);
        else await sendWithFormSubmit(values);

        form.reset();
        fieldNames.forEach((name) => showFieldError(name, ''));
        fieldNames.forEach((name) => fields[name] && fields[name].removeAttribute('aria-invalid'));
        setStatus('Message sent. Thank you, I will reply as soon as I can.', 'success');
      } catch (error) {
        setStatus(describeSubmitError(error), 'error');
      } finally {
        setLoading(false);
      }
    });
  }

  /* ======================================================================
     13. BOOT
     ====================================================================== */
  function initFooterYear() {
    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  function safeInit(initializer) {
    try {
      initializer();
    } catch (error) {
      console.error(`[portfolio] ${initializer.name} failed:`, error);
    }
  }

  function boot() {
    [
      initTheme,
      initSocialLinks,
      initMobileMenu,
      initActiveNav,
      initScrollEffects,
      initTyping,
      initReveal,
      initCodeBackground,
      initHeroGlow,
      initPhotoFallback,
      initProjectFilters,
      initTilt,
      initContactForm,
      initFooterYear,
    ].forEach(safeInit);

    window.addEventListener('pagehide', cleanup, { once: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
