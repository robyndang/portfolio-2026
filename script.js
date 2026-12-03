(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The desktop layout scales to fit 700–1460px; tablet text styles divide by this zoom (styles.css)
  const setZoomVar = () => {
    const page = document.querySelector('.page');
    document.documentElement.style.setProperty('--z', String(parseFloat(page && getComputedStyle(page).zoom) || 1));
  };
  setZoomVar();
  window.addEventListener('resize', setZoomVar);

  /* ======================================================================
     Page transitions: opening a case study (or going back home) fades this page out, then the next page fades
     in (the head script on each page adds .is-entering before first paint). Only the page content fades — the
     film grain stays on screen throughout.
     ====================================================================== */
  const LEAVE_MS = 260;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.getAttribute('href'), location.href);
    const samePage = url.pathname === location.pathname && url.search === location.search;
    if (url.origin !== location.origin || samePage || !/(\.html|\/)$/.test(url.pathname)) return;
    e.preventDefault();
    if (isProtected(url) && !isUnlocked()) { openGate(() => goTo(url), a); return; }
    goTo(url);
  });
  function goTo(url) {
    try { sessionStorage.setItem('portfolio.fadeIn', '1'); } catch {}
    document.documentElement.classList.add('is-leaving');
    setTimeout(() => { location.href = url.href; }, reduceMotion ? 0 : LEAVE_MS);
  }

  /* ======================================================================
     NDA gate: the sports betting case study asks for a password before it opens. Clicking any link to it
     shows the modal; visiting the page directly hides it until the password is entered (Cancel goes home).
     Unlocking lasts for the browser tab's session. Client-side only: it keeps casual visitors out, it is
     not real security.
     ====================================================================== */
  const PROTECTED = /\/case-study-3\.html$/;
  const UNLOCK_KEY = 'portfolio.unlocked.cs3';
  const PASSWORD = '0589';
  let unlockedNow = false; // in case storage is blocked
  function isProtected(url) { return PROTECTED.test(url.pathname); }
  function isUnlocked() {
    if (unlockedNow) return true;
    try { return sessionStorage.getItem(UNLOCK_KEY) === '1'; } catch { return false; }
  }
  function openGate(onUnlock, trigger, onCancel) {
    const gate = document.createElement('div');
    gate.className = 'gate';
    gate.innerHTML = `
      <form class="gate__panel" role="dialog" aria-modal="true" aria-labelledby="gate-text" novalidate>
        <p class="gate__text t-md" id="gate-text">This case study is protected under NDA. Please enter the password.</p>
        <label class="sr-only" for="gate-input">Password</label>
        <input class="gate__input t-md" id="gate-input" type="password" inputmode="numeric" autocomplete="off" placeholder="Password" aria-describedby="gate-error">
        <p class="gate__error t-sm" id="gate-error" aria-live="polite"></p>
        <div class="gate__actions">
          <button class="btn t-button" type="button" data-gate-cancel>Cancel</button>
          <button class="btn btn--fill btn--primary t-button" type="submit">Unlock</button>
        </div>
      </form>`;
    document.body.append(gate);
    const form = $('form', gate), input = $('input', gate), error = $('.gate__error', gate);
    requestAnimationFrame(() => { gate.classList.add('is-open'); input.focus(); });
    const close = (cancelled) => {
      gate.classList.remove('is-open');
      setTimeout(() => gate.remove(), reduceMotion ? 0 : 220);
      if (cancelled) { if (onCancel) onCancel(); else trigger?.focus?.(); }
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (input.value.trim() === PASSWORD) {
        unlockedNow = true;
        try { sessionStorage.setItem(UNLOCK_KEY, '1'); } catch {}
        close(false);
        onUnlock();
      } else {
        error.textContent = 'Incorrect password. Please try again.';
        gate.classList.add('has-error');
        input.select();
      }
    });
    input.addEventListener('input', () => { gate.classList.remove('has-error'); error.textContent = ''; });
    $('[data-gate-cancel]', gate).addEventListener('click', () => close(true));
    gate.addEventListener('click', (e) => { if (e.target === gate) close(true); });
    gate.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(true); }
      if (e.key !== 'Tab') return;
      const f = $$('input, button', gate), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  // Opened directly (typed URL, new tab, refresh): ask here, and go home on Cancel
  if (document.documentElement.classList.contains('is-locked')) {
    if (isUnlocked()) document.documentElement.classList.remove('is-locked');
    else openGate(() => document.documentElement.classList.remove('is-locked'), null, () => goTo(new URL('index.html', location.href)));
  }
  // Coming back with the browser's Back button can restore the faded-out page from memory: show it again
  window.addEventListener('pageshow', (e) => { if (e.persisted) document.documentElement.classList.remove('is-leaving'); });
  setTimeout(() => document.documentElement.classList.remove('is-entering'), 700);

  /* ======================================================================
     DP (profile pictures) — Figma "DP" component set
     ====================================================================== */
  const DPS = ['aqua', 'teal', 'lake', 'greenery', 'dark-rock', 'light-rock', 'sky', 'yellow', 'orange', 'olive', 'green',
    '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24']; // Figma DP variants
  const MAX_DPS = 5; // Likes DP Group shows at most 5 (Socials Bar Frame 21)

  /** Random DP that is never the same as its neighbour. */
  const randomDp = (prev) => {
    const pool = DPS.filter((d) => d !== prev);
    return pool[Math.floor(Math.random() * pool.length)];
  };

  /* ======================================================================
     Socials Bar (Figma: Socials Bar — Likes DP Group + Like / Comment Social Count + Link)
     ====================================================================== */
  const socialsBar = () => `
    <div class="socials-bar__left">
      <div class="likes" aria-hidden="true"></div>
      <div class="socials-bar__counts">
        <div class="social-count">
          <button class="icon-btn icon-btn--icon like-btn" type="button" aria-pressed="false" aria-label="Like">
            <svg class="icon icon--outline" aria-hidden="true"><use href="#i-acorn"/></svg>
            <svg class="icon icon--filled" aria-hidden="true"><use href="#i-acorn-filled"/></svg>
          </button>
          <span class="t-strong-md social-count__n" data-likes>0</span>
        </div>
        <div class="social-count">
          <button class="icon-btn icon-btn--icon" type="button" aria-label="Comments" aria-haspopup="dialog" data-comments>
            <svg class="icon" aria-hidden="true"><use href="#i-chat"/></svg>
          </button>
          <span class="t-strong-md social-count__n" data-comments-count>0</span>
        </div>
      </div>
    </div>
    <button class="icon-btn icon-btn--icon" type="button" aria-label="Copy link" data-copy-link
            data-cursor-text="Copy link" data-cursor-done="Link copied">
      <svg class="icon" aria-hidden="true"><use href="#i-link"/></svg>
    </button>`;

  /** Render the Likes DP Group: 2nd DP sits low, 4th sits high (Figma layout). */
  const renderLikes = (bar, { animateLast = false } = {}) => {
    const dps = bar._dps;
    bar.querySelector('.likes').innerHTML = dps.slice(0, MAX_DPS).map((dp, i) => {
      const img = `<img class="dp" src="assets/img/dp-${dp}.png" alt="">`;
      const cls = [i % 4 === 1 ? 'down' : i % 4 === 3 ? 'up' : '', animateLast && i === dps.length - 1 ? 'is-new' : ''].join(' ').trim();
      return cls ? `<span class="${cls}">${img}</span>` : img;
    }).join('');
    bar.querySelector('[data-likes]').textContent = dps.length;
  };

  /* ======================================================================
     Image carousels (Social Media Card / Image Carousel)
     ====================================================================== */
  // Media for each Social Media Card (data-media): [file in assets/media, width, height, alt, caption?, fit?, poster w/h?].
  // Frames are 3:4. Taller media fill the frame (top and bottom cropped); wider media fit the width on
  // base/background/content-bg, unless fit is 'fill'. A caption replaces the card's caption on that slide.
  const PHONE = 'Sometimes I host whimsical events like this funeral I held for my old phone! (16.06.2018 - 28.11.2025 always missed, never forgotten 🕊)';
  const CRAFTS = 'I dabble in arts and crafts now and then';
  const HOT_ONES = 'Last Bite Standing ~ its the event with hot questions (and dares) and even hotter wings 🔥';
  const MEDIA = {
    hosting: [
      ['hosting/1-phone-funeral.mp4', 720, 1280, 'Funeral for my old phone', PHONE, null, 540 / 960],
      ['hosting/2-hot-ones.jpg', 1400, 1050, 'Last Bite Standing', HOT_ONES],
      ['hosting/3-hot-ones.jpg', 1050, 1400, 'Last Bite Standing', HOT_ONES],
    ],
    adventures: [
      ['adventures/1-summer-2026.mp4', 960, 720, 'Summer 2026'],
      ['adventures/3-vancouver.jpg', 1200, 900, 'Vancouver'],
      ['adventures/4-bracebridge.jpg', 1200, 900, 'Bracebridge'],
      ['adventures/5-vancouver.jpg', 1200, 900, 'Vancouver'],
      ['adventures/paddleboarding.jpg', 1200, 900, 'Paddleboarding'],
    ],
    hobbies: [
      ['hobbies/1-cookie-dash.mp4', 720, 1280, 'Cookie Dash', 'Bucket list item complete: delivering cookies to friends by bike 🚴‍♀️🍪'],
      ['hobbies/2-climbing.jpg', 933, 1400, 'Climbing at Castle Climbing Centre', 'Top rope lover sets her beef with bouldering aside to climb at Castle Climbing Centre in London, UK 🧗‍♂️'],
      ['hobbies/3-pottery.jpg', 787, 1400, 'Pottery', CRAFTS],
      ['hobbies/4-queens-gambit.jpg', 1050, 1400, 'Queen’s Gambit', CRAFTS],
      ['hobbies/5-last-blush.jpg', 1050, 1400, 'Last Blush', CRAFTS],
    ],
  };
  const FRAME = { portrait: 491 / 652, landscape: 491 / 368, wide: 16 / 9 };   // Figma 508:186926 (3:4) / 508:186927 (4:3)
  const videoControls = (volume = true, playIcon = 'play') => `
    <button class="vplay" type="button" data-v="play" data-icon="${playIcon}" aria-label="Play"><svg class="icon" aria-hidden="true"><use href="#i-${playIcon}"/></svg></button>${volume ? `
    <div class="vplayer">
      <div class="vplayer__vol">
        <button class="vbtn" type="button" data-v="mute" aria-label="Mute" aria-pressed="false"><svg class="icon" aria-hidden="true"><use href="#i-volume"/></svg></button>
        <input class="vrange vplayer__volume" type="range" min="0" max="100" step="1" value="100" aria-label="Volume" data-v="volume">
      </div>
    </div>` : ''}
    <div class="vseek" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-v="seek">
      <div class="vseek__rail"><div class="vseek__fill"></div></div>
      <div class="vseek__handle"></div>
    </div>`;
  const slideHtml = ([file, w, h, alt, , fit, posterRatio], i, n, shape) => {
    const wide = fit !== 'fill' && w / h > FRAME[shape] + 0.005;
    const label = `${alt} (${i + 1} of ${n})`;
    if (/\.mp4$/.test(file)) {
      const tall = posterRatio && posterRatio <= FRAME[shape] + 0.005;
      return `<div class="carousel__slide${wide ? ' is-wide' : ''}${tall ? ' poster-tall' : ''}" data-video>
        <video src="assets/media/${file}" poster="assets/media/${file.replace(/\.mp4$/, '-poster.jpg')}"
          playsinline preload="metadata" aria-label="${label}"></video>${videoControls()}
      </div>`;
    }
    return `<img${wide ? ' class="is-wide"' : ''} src="assets/media/${file}" alt="${label}" ${i ? 'loading="lazy"' : ''} decoding="async">`;
  };
  const mediaFor = (card) => MEDIA[card.dataset.media || (card.dataset.caption || '').toLowerCase()];
  // custom: ready-made slide HTML (case study media) instead of MEDIA items
  const carousel = (shape, items, custom) => {
    const placeholder = { portrait: 'placeholder-portrait-34.jpg', wide: 'placeholder-landscape-169.jpg' }[shape] || 'placeholder-landscape-43.jpg';
    const n = custom ? custom.length : items ? items.length : 4;
    const slides = custom ? custom.join('') : items
      ? items.map((m, i) => slideHtml(m, i, n, shape)).join('')
      : Array.from({ length: n }, (_, i) => `<img src="${placeholder}" alt="Photo ${i + 1} of ${n}" ${i ? 'loading="lazy"' : ''}>`).join('');
    return `
    <div class="carousel carousel--${shape}" data-carousel>
      <div class="carousel__viewport">
        <div class="carousel__track">${slides}</div>
        <button class="icon-btn icon-btn--white carousel__arrow carousel__arrow--prev" type="button" aria-label="Previous" data-dir="-1" aria-disabled="true">
          <svg class="icon" aria-hidden="true"><use href="#i-caret-left"/></svg>
        </button>
        <button class="icon-btn icon-btn--white carousel__arrow carousel__arrow--next" type="button" aria-label="Next" data-dir="1">
          <svg class="icon is-right" aria-hidden="true"><use href="#i-caret-right"/></svg>
        </button>
      </div>
      <div class="dots" role="group" aria-label="Choose slide">${Array.from({ length: n }, (_, i) =>
        `<button class="dot" type="button" aria-label="Slide ${i + 1}" ${i === 0 ? 'aria-current="true"' : ''} data-index="${i}"></button>`).join('')}
      </div>
    </div>`;
  };
  /** One caption per distinct text; each slide points at its caption (the card's caption by default). */
  const captionsFor = (card, items) => {
    const texts = items && items.every((m) => m[4]) ? [] : [card.dataset.caption];
    const map = (items || []).map((m) => {
      const t = m[4] || card.dataset.caption;
      if (!texts.includes(t)) texts.push(t);
      return texts.indexOf(t);
    });
    return { texts, map };
  };

  /* ---------- Render ---------- */
  $$('[data-carousel-card]').forEach((card) => {
    const items = mediaFor(card);
    const caps = captionsFor(card, items);
    card.innerHTML = `
      ${carousel(card.dataset.shape, items)}
      <div class="social-card__body">
        <div class="socials-bar" data-socials></div>
        <div class="social-card__captions" aria-live="polite">${caps.texts.map((t, k) =>
          `<p class="social-card__caption t-md${(caps.map[0] ?? 0) === k ? ' is-active' : ''}" data-cap="${k}">${t}</p>`).join('')}
        </div>
      </div>`;
    card.querySelector('[data-carousel]').dataset.captions = caps.map.join(',');
  });
  // Media Container (case study pages): data-cs-media="carousel" = Image Carousel (16:9 slides, arrows, dots);
  // "single" = one picture or video. data-glyph="image" | "play" marks the grey placeholder (for now) as a
  // picture or a video, like Figma's ImageSquare / Play.
  // With media: data-items="batch/a.jpg batch/b.mp4 …" (files in assets/media, in carousel order). One file = a single
  // picture or video, no arrows or dots. None of these videos have sound. data-video="controls": play button + seek
  // track (no volume). Otherwise a video plays silently on a loop while the pointer is over it (touch screens: while
  // it's on screen). Alt text: data-alt, else the figure's title. Captions marked data-cap="0|1|…" follow the slide.
  const csSlide = (src, i, n, alt, controls, solo) => {
    const label = n > 1 ? `${alt} (${i + 1} of ${n})` : alt;
    const url = `assets/media/${src}`;
    if (/\.mp4$/.test(src)) {
      const poster = url.replace(/\.mp4$/, '-poster.jpg');
      return controls
        ? `<div class="carousel__slide" data-video data-silent><video src="${url}" poster="${poster}" muted playsinline preload="metadata" aria-label="${label}"></video>${videoControls(false, 'play-circle')}</div>`
        : `<div class="carousel__slide" data-autoplay><video src="${url}" poster="${poster}" muted loop playsinline preload="${solo && i === 0 ? 'auto' : 'metadata'}" aria-label="${label}"></video></div>`;
    }
    return `<img src="${url}" alt="${label}" ${i || !solo ? 'loading="lazy"' : ''} decoding="async">`;
  };
  $$('[data-cs-media]').forEach((el) => {
    const items = (el.dataset.items || '').trim().split(/\s+/).filter(Boolean);
    let html;
    if (items.length) {
      const alt = el.dataset.alt || $('h3', el)?.textContent.trim() || '';
      const controls = el.dataset.video === 'controls';
      if (items.length === 1) {
        html = `<div class="media-still">${csSlide(items[0], 0, 1, alt, controls, true)}</div>`;
      } else {
        html = carousel('wide', null, items.map((src, i) => csSlide(src, i, items.length, alt, controls, false)));
      }
    } else {
      const glyph = `<svg class="media-glyph" aria-hidden="true"><use href="#i-placeholder-${el.dataset.glyph === 'play' ? 'play' : 'image'}"/></svg>`;
      html = el.dataset.csMedia === 'carousel'
        ? carousel('wide', null).replace('<div class="carousel__track">', `${glyph}<div class="carousel__track">`)
        : `<div class="media-still"><img src="placeholder-landscape-169.jpg" alt="${el.dataset.glyph === 'play' ? 'Video' : 'Image'} coming soon">${glyph}</div>`;
    }
    el.insertAdjacentHTML('afterbegin', `<div class="image-carousel__frame">${html}</div>`);
    const caps = $$('[data-cap]', el);
    const root = $('[data-carousel]', el);
    if (caps.length && root) {
      root.dataset.captions = Array.from({ length: items.length }, (_, i) => (caps.some((c) => c.dataset.cap === String(i)) ? i : 0)).join(',');
      caps.forEach((c) => c.classList.toggle('is-active', c.dataset.cap === '0'));
    }
  });
  // Autoplay videos: silent loops that play while at least half on screen (and on the visible slide), and pause
  // when scrolled away. Not with Reduce Motion on. Also the batch case study card's thumbnail (video[data-autoplay]).
  const autoVideos = $$('[data-autoplay] video, video[data-autoplay]');
  if (autoVideos.length) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const shown = (v) => { const s = v.closest('.carousel__track > *'); return !s || !s.inert; };
    const io = 'IntersectionObserver' in window && new IntersectionObserver((entries) => entries.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting && shown(v) && !calm.matches) v.play().catch(() => {}); else v.pause();
    }), { threshold: 0.5 });
    if (io) autoVideos.forEach((v) => io.observe(v));
    // Changing slides: the new slide's video starts if the carousel is on screen
    document.addEventListener('carousel:change', (e) => {
      const root = e.detail.root;
      const v = $('.carousel__track > :not([inert]) video', root);
      if (v && v.closest('[data-autoplay]') && !calm.matches && root._inView !== false) v.play().catch(() => {});
    });
  }

  // Full screen button (case study media): bottom right, lined up with the next arrow; shows on hover.
  // Desktop: the browser's element full screen. Phones and tablets: the media fills the screen inside the page
  // instead, so the phone's own back button stays on screen (and closes it) with no "swipe to exit" toast, and
  // two fingers zoom in (one finger moves the zoomed picture; a double tap zooms back out).
  const TOUCH_FS = matchMedia('(max-width: 1099px), (pointer: coarse)');
  let pseudoFs = null;
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || pseudoFs;
  const zoomTarget = (box) => $('.carousel__track > :not([inert]) :is(img, video), .carousel__track > :not([inert]):is(img, video)', box) || $(':scope > img, :scope > video, .carousel__slide > video', box);
  const resetZoom = (box) => $$(':is(img, video)', box).forEach((m) => { m.style.transform = ''; m.style.transformOrigin = ''; });
  const openPseudoFs = (box) => {
    pseudoFs = box;
    box.classList.add('is-fs');
    document.documentElement.classList.add('has-fs');
    history.pushState({ mediaFs: true }, '');
    fsSync();
  };
  const closePseudoFs = (fromHistory) => {
    const box = pseudoFs;
    if (!box) return;
    pseudoFs = null;
    box.classList.remove('is-fs');
    document.documentElement.classList.remove('has-fs');
    resetZoom(box);
    if (!fromHistory && history.state?.mediaFs) history.back();
    fsSync();
  };
  window.addEventListener('popstate', () => closePseudoFs(true)); // the phone's back button
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pseudoFs) closePseudoFs(); });
  // Pinch to zoom (1–4×) inside the full-screen media; while zoomed, one finger pans instead of swiping slides,
  // and a double tap zooms back out
  const pinch = (box) => {
    const pts = new Map();
    let z = { s: 1, x: 0, y: 0 }, g = null, lastTap = 0;
    const apply = (m) => { m.style.transformOrigin = '0 0'; m.style.transform = z.s === 1 ? '' : `translate(${z.x}px, ${z.y}px) scale(${z.s})`; };
    const begin = (m) => {
      const r = m.getBoundingClientRect(), base = { x: r.left - z.x, y: r.top - z.y };
      const [a, b] = [...pts.values()];
      if (b) {
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        g = { base, s0: z.s, d0: Math.hypot(b.x - a.x, b.y - a.y), fx: (mid.x - base.x - z.x) / z.s, fy: (mid.y - base.y - z.y) / z.s };
      } else if (a) g = { base, a0: a, x0: z.x, y0: z.y };
      else g = null;
    };
    const own = (e) => box === pseudoFs && !e.target.closest('button, .vseek');
    box.addEventListener('pointerdown', (e) => {
      if (!own(e)) return;
      const m = zoomTarget(box);
      if (!m) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) {
        const now = performance.now();
        if (now - lastTap < 300 && z.s > 1) { z = { s: 1, x: 0, y: 0 }; apply(m); }
        lastTap = now;
      }
      begin(m);
      if (pts.size > 1 || z.s > 1) e.stopPropagation();
    }, true);
    box.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId) || box !== pseudoFs) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const m = zoomTarget(box);
      if (!m || !g) return;
      const [a, b] = [...pts.values()];
      if (b && g.d0) {
        const s = clamp(g.s0 * Math.hypot(b.x - a.x, b.y - a.y) / g.d0, 1, 4);
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        z = { s, x: mid.x - g.base.x - g.fx * s, y: mid.y - g.base.y - g.fy * s };
      } else if (z.s > 1 && g.a0) {
        z.x = g.x0 + (a.x - g.a0.x); z.y = g.y0 + (a.y - g.a0.y);
      } else return;
      const w = m.clientWidth, h = m.clientHeight; // keep the picture covering its own box
      z.x = clamp(z.x, w - w * z.s, 0); z.y = clamp(z.y, h - h * z.s, 0);
      if (z.s === 1) z.x = z.y = 0;
      apply(m);
      e.stopPropagation(); e.preventDefault();
    }, true);
    const end = (e) => {
      if (!pts.delete(e.pointerId)) return;
      const m = zoomTarget(box);
      if (m) begin(m);
      if (z.s > 1 || pts.size) e.stopPropagation();
    };
    box.addEventListener('pointerup', end, true);
    box.addEventListener('pointercancel', end, true);
    box._resetPinch = () => { z = { s: 1, x: 0, y: 0 }; pts.clear(); g = null; };
  };
  const fsBtn = '<button class="icon-btn icon-btn--white media-fs" type="button" aria-label="Full screen"><svg class="icon" aria-hidden="true"><use href="#i-expand"/></svg></button>';
  $$('[data-cs-media][data-items]').forEach((el) => {
    const box = $('.carousel__viewport, .media-still', el);
    if (!box) return;
    const canEl = box.requestFullscreen || box.webkitRequestFullscreen;
    if (!canEl && !$('video', box)) return;
    box.insertAdjacentHTML('beforeend', fsBtn);
    pinch(box);
    document.addEventListener('carousel:change', (e) => { if (e.detail?.root?.contains(box) || box.contains(e.detail?.root)) { box._resetPinch?.(); resetZoom(box); } });
    $('.media-fs', box).addEventListener('click', (e) => {
      e.stopPropagation();
      if (pseudoFs === box) return closePseudoFs();
      if (fsEl() === box) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      if (TOUCH_FS.matches) return openPseudoFs(box);
      if (canEl) return canEl.call(box).catch?.(() => {});
      const v = $('.carousel__track > :not([inert]) video', box) || $('video', box);
      v?.webkitEnterFullscreen?.();
    });
  });
  const fsSync = () => {
    fsSyncBtns();
  };
  const fsSyncBtns = () => $$('.media-fs').forEach((b) => {
    const on = fsEl() === b.parentElement;
    b.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
    $('use', b).setAttribute('href', on ? '#i-shrink' : '#i-expand');
  });
  document.addEventListener('fullscreenchange', fsSync);
  document.addEventListener('webkitfullscreenchange', fsSync);

  $$('[data-socials]').forEach((bar) => {
    bar.innerHTML = socialsBar();
    if (bar.closest('[data-carousel-card]')) bar.querySelector('[data-copy-link]').remove();
    // Optional preset: data-likes="3" seeds that many likes with random, non-adjacent-repeating DPs
    const seed = clamp(Number(bar.dataset.likes || 0), 0, 9999); // count can exceed the 5 DPs shown
    bar._dps = [];
    for (let i = 0; i < seed; i++) bar._dps.push(randomDp(bar._dps[i - 1]));
    renderLikes(bar);
  });

  /* ---------- Live region + clipboard helpers ---------- */
  const live = $('#live');
  const announce = (msg) => { if (live) { live.textContent = ''; requestAnimationFrame(() => (live.textContent = msg)); } };
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.append(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    }
  };

  /* ---------- Copied feedback: a text pill shown above the button ---------- */
  function tapLabel(el, msg) {
    if (!el) return;
    document.querySelectorAll('.tap-label').forEach((n) => n.remove());
    const r = el.getBoundingClientRect();
    const pill = Object.assign(document.createElement('span'), { className: 'tap-label t-sm', textContent: msg });
    pill.setAttribute('aria-hidden', 'true');
    document.body.append(pill);
    const w = pill.offsetWidth;
    pill.style.left = `${Math.round(Math.min(window.innerWidth - 8 - w / 2, Math.max(8 + w / 2, r.left + r.width / 2)))}px`;
    pill.style.top = `${Math.round(r.top - 8)}px`;
    requestAnimationFrame(() => pill.classList.add('is-on'));
    setTimeout(() => { pill.classList.remove('is-on'); setTimeout(() => pill.remove(), 200); }, 1400);
  }

  /* ---------- Clicks: like / copy link / copy email ---------- */
  document.addEventListener('click', async (e) => {
    let like = e.target.closest('.like-btn');
    if (like) {
      const shown = like.closest('.socials-bar');
      const bar = shown._proxyOf || shown;
      if (shown !== bar) like = bar.querySelector('.like-btn');
      const on = like.getAttribute('aria-pressed') !== 'true';
      like.setAttribute('aria-pressed', String(on));
      like.setAttribute('aria-label', on ? 'Unlike' : 'Like');
      if (on) bar._dps.push(randomDp(bar._dps[bar._dps.length - 1]));
      else bar._dps.pop();
      renderLikes(bar, { animateLast: on });
      if (shown !== bar) {
        shown.innerHTML = bar.innerHTML; shown._proxyOf = bar;
        $$('[data-comments]', shown).forEach((b) => (b.closest('.social-count') || b).remove());
      }
      return;
    }

    const linkBtn = e.target.closest('[data-copy-link]');
    if (linkBtn) {
      const card = linkBtn.closest('.card');
      const href = card?.querySelector('.card__cover-link')?.getAttribute('href') || '#';
      await copy(new URL(href, location.href).href);
      markDone(linkBtn, 'Link copied');
      return;
    }

    const email = e.target.closest('[data-copy-email]');
    if (email) {
      e.preventDefault();
      await copy(email.dataset.copyEmail);
      markDone(email, 'Email copied');
    }
  });

  /* ---------- Carousels ---------- */
  // No wrap-around: the left arrow is disabled on the first slide, the right arrow on the last.
  // Videos never autoplay; leaving a slide (or scrolling the card away) pauses its video.
  const syncCarousel = (root) => {
    const slides = $('.carousel__track', root).children;
    const n = slides.length;
    const index = clamp(Number(root.dataset.index || 0), 0, n - 1);
    root.dataset.index = index;
    $('.carousel__track', root).style.transform = `translateX(${-100 * index}%)`;
    $('.carousel__track', root).style.setProperty('--i', index); // the phone viewer moves the track with left instead
    $$('.dot', root).forEach((d, j) => (j === index ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    const prev = $('[data-dir="-1"]', root), next = $('[data-dir="1"]', root);
    const focused = document.activeElement;
    // aria-disabled (not disabled): the button still gets mouse events, so the custom cursor keeps tracking over it
    if (prev) prev.setAttribute('aria-disabled', String(index === 0));
    if (next) next.setAttribute('aria-disabled', String(index === n - 1));
    [...slides].forEach((el, j) => {
      const v = el.querySelector?.('video');
      if (v && (j !== index || root._inView === false)) v.pause();
      // controls on hidden slides stay out of the tab order
      el.inert = j !== index;
    });
    const caps = root.dataset.captions;
    if (caps) {
      const k = caps.split(',')[index];
      const host = root.closest('.card, .mviewer, .image-carousel');
      if (host) $$('.social-card__caption, .image-carousel [data-cap]', host).forEach((c) => c.classList.toggle('is-active', c.dataset.cap === k));
    }
  };
  document.addEventListener('click', (e) => {
    const ctl = e.target.closest('[data-carousel] [data-dir], [data-carousel] .dot');
    if (!ctl || ctl.getAttribute('aria-disabled') === 'true') return;
    const root = ctl.closest('[data-carousel]');
    const cur = Number(root.dataset.index || 0);
    root.dataset.index = ctl.dataset.dir ? cur + Number(ctl.dataset.dir) : Number(ctl.dataset.index);
    syncCarousel(root);
    document.dispatchEvent(new CustomEvent('carousel:change', { detail: { root } }));
  });
  const carouselIO = 'IntersectionObserver' in window && new IntersectionObserver((entries) => entries.forEach((en) => {
    en.target._inView = en.isIntersecting;
    syncCarousel(en.target);
  }), { threshold: 0.1 });
  $$('[data-carousel]').forEach((root) => { syncCarousel(root); carouselIO && carouselIO.observe(root); });

  /* ---------- Video player: play / pause, volume + mute, seek track ---------- */
  const paintVideo = (v) => {
    const slide = v.closest('[data-video]');
    if (!slide || !slide.querySelector('[data-v="play"]')) return;
    const ui = slide.querySelector('.vplayer'); // no volume controls on silent videos
    const playing = !v.paused && !v.ended;
    slide.classList.toggle('is-playing', playing);
    const play = $('[data-v="play"]', slide);
    play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    $('use', play).setAttribute('href', playing ? '#i-pause' : `#i-${play.dataset.icon || 'play'}`);
    const silent = v.muted || v.volume === 0;
    const mute = ui && $('[data-v="mute"]', ui);
    if (mute) {
      mute.setAttribute('aria-pressed', String(silent));
      mute.setAttribute('aria-label', silent ? 'Unmute' : 'Mute');
      $('use', mute).setAttribute('href', silent ? '#i-muted' : '#i-volume');
      const vol = $('[data-v="volume"]', ui);
      const vp = silent ? 0 : Math.round(v.volume * 100);
      if (!vol._dragging) vol.value = vp;
      vol.style.setProperty('--p', `${vp}%`);
    }
    const seek = slide.querySelector('[data-v="seek"]');
    const pct = v.duration ? (v.currentTime / v.duration) * 100 : 0;
    if (!seek._dragging) seek.style.setProperty('--p', `${pct}%`);
    seek.setAttribute('aria-valuenow', String(Math.round(pct)));
    const t = (x) => { x = Math.max(0, Math.floor(x || 0)); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; };
    seek.setAttribute('aria-valuetext', `${t(v.currentTime)} of ${t(v.duration)}`);
  };
  // Mute / volume is remembered: changing it on one video applies to every video (and next visit)
  const VPREF_KEY = 'portfolio.videoPrefs.v1';
  let vpref = { muted: false, volume: 1 };
  try { vpref = { ...vpref, ...JSON.parse(localStorage.getItem(VPREF_KEY)) }; } catch {}
  // Silent videos (no sound track) stay muted and don't take part
  const isSilent = (v) => !!v.closest('[data-silent], [data-autoplay]');
  const applyPref = (v) => { if (isSilent(v)) return; if (v.muted !== vpref.muted) v.muted = vpref.muted; if (Math.abs(v.volume - vpref.volume) > 0.001) v.volume = vpref.volume; };
  $$('video').forEach(applyPref);
  document.addEventListener('volumechange', (e) => {
    const v = e.target;
    if (v.tagName !== 'VIDEO' || isSilent(v) || (v.muted === vpref.muted && Math.abs(v.volume - vpref.volume) < 0.001)) return;
    vpref = { muted: v.muted, volume: v.volume };
    try { localStorage.setItem(VPREF_KEY, JSON.stringify(vpref)); } catch {}
    $$('video').forEach((o) => { if (o !== v) { applyPref(o); paintVideo(o); } });
  }, true);
  ['play', 'pause', 'timeupdate', 'loadedmetadata', 'volumechange', 'seeked', 'emptied'].forEach((type) =>
    document.addEventListener(type, (e) => { if (e.target.tagName === 'VIDEO') paintVideo(e.target); }, true));
  // Only one video plays at a time (hover-to-play loops don't stop the others)
  document.addEventListener('play', (e) => {
    if (e.target.tagName !== 'VIDEO' || e.target.closest('[data-autoplay]')) return;
    $$('video').forEach((o) => o !== e.target && !o.paused && o.pause());
    e.target.closest('[data-video]')?.classList.add('is-started');
  }, true);
  // Watched to the end: back to the start with the thumbnail showing
  document.addEventListener('ended', (e) => {
    const v = e.target;
    if (v.tagName !== 'VIDEO') return;
    const { muted, volume } = v;
    v.load(); // resets to the poster
    v.muted = muted; v.volume = volume;
    v.closest('[data-video]')?.classList.remove('is-started', 'is-playing');
    paintVideo(v);
  }, true);
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-video] .vplay, .vplayer [data-v="mute"]');
    const onVideo = !btn && ((e.target.tagName === 'VIDEO' && e.target.closest('.comments-modal [data-video]'))
      || (!e.target.closest('.vseek, .vplayer') && e.target.closest('.cs-page [data-video]')));
    if (!btn && !onVideo) return;
    const v = (btn ? btn.closest('[data-video]') : onVideo).querySelector('video');
    if (!btn || btn.dataset.v === 'play') {
      if (v.paused || v.ended) v.play().catch(() => {}); else v.pause();
    } else {
      if (v.muted || v.volume === 0) { v.muted = false; if (v.volume === 0) v.volume = 1; } else v.muted = true;
    }
    paintVideo(v);
  });
  document.addEventListener('input', (e) => {
    const r = e.target.closest('.vplayer__volume');
    if (!r) return;
    const v = r.closest('[data-video]').querySelector('video');
    r._dragging = true;
    v.volume = r.value / 100;
    v.muted = Number(r.value) === 0;
    r.style.setProperty('--p', `${r.value}%`);
  });
  // Seek track: click or drag anywhere along it; arrow keys step 5s, Home / End jump
  const seekTo = (seek, clientX) => {
    const v = seek.closest('[data-video]').querySelector('video');
    const r = seek.getBoundingClientRect();
    const f = clamp((clientX - r.left) / r.width, 0, 1);
    seek.style.setProperty('--p', `${f * 100}%`);
    if (v.duration) v.currentTime = f * v.duration;
  };
  document.addEventListener('pointerdown', (e) => {
    const seek = e.target.closest('.vseek');
    if (!seek || e.button > 0) return;
    e.preventDefault();
    try { seek.setPointerCapture(e.pointerId); } catch {}
    seek._dragging = true;
    seek.classList.add('is-dragging');
    seekTo(seek, e.clientX);
    const move = (ev) => seekTo(seek, ev.clientX);
    const up = () => {
      seek._dragging = false;
      seek.classList.remove('is-dragging');
      seek.removeEventListener('pointermove', move);
      seek.removeEventListener('pointerup', up);
      seek.removeEventListener('pointercancel', up);
      paintVideo(seek.closest('[data-video]').querySelector('video'));
    };
    seek.addEventListener('pointermove', move);
    seek.addEventListener('pointerup', up);
    seek.addEventListener('pointercancel', up);
  });
  document.addEventListener('keydown', (e) => {
    const seek = e.target.closest && e.target.closest('.vseek');
    if (!seek) return;
    const v = seek.closest('[data-video]').querySelector('video');
    const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (step) v.currentTime = clamp(v.currentTime + step, 0, v.duration || 0);
    else if (e.key === 'Home') v.currentTime = 0;
    else if (e.key === 'End') v.currentTime = Math.max(0, (v.duration || 0) - 0.1);
    else return;
    e.preventDefault();
  });
  document.addEventListener('change', (e) => {
    const r = e.target.closest('.vplayer__volume');
    if (!r) return;
    r._dragging = false;
    paintVideo(r.closest('[data-video]').querySelector('video'));
  });
  $$('[data-video] video').forEach(paintVideo);

  /* ======================================================================
     Comments — the Comment button opens the card (left) beside its comments (right), same height,
     over a blurred overlay. Visitors' own comments are kept in this browser (localStorage), newest
     first, and are the only ones with a Delete button.
     ====================================================================== */
  const PROFANITY = /\b(f+u+c*k+\w*|f+[\W_]*c+k+\w*|motherf\w*|sh+i+t+\w*|bullshit\w*|bitch\w*|cunts?|asshole\w*|arsehole\w*|jackass\w*|dumbass\w*|bastards?|dick(head)?s?|cocks?|cocksucker\w*|puss(y|ies)|slut\w*|whore\w*|fag(got)?s?|n+i+g+g+(a|er)s?|retard(ed|s)?|twats?|wank\w*|pricks?|douche\w*|piss(ed)?|crap|ass(es|hat|hats|wipe|wipes)?|arse|anus|butthole\w*|penis(es)?|peni|vaginas?|vulvas?|labia|clit(oris|s)?|testicles?|scrotums?|ballsacks?|nutsacks?|tits|titties|boobs?|dildos?|cum)\b/i;
  const isProfane = (txt) => {
    const t = String(txt).toLowerCase()
      .replace(/[0@4]/g, (c) => ({ 0: 'o', '@': 'a', 4: 'a' }[c]))
      .replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[$5]/g, 's').replace(/7/g, 't')
      .replace(/(\w)[*.\-_]+(?=\w)/g, '$1');
    return PROFANITY.test(t);
  };
  const COMMENTS_KEY = 'portfolio.comments.v3';
  const LIKES_KEY = 'portfolio.commentLikes.v3';     // ids of comments this visitor liked
  const HIDDEN_KEY = 'portfolio.hiddenComments.v3';  // ids the admin deleted (comments that aren't theirs)
  try { ['portfolio.comments.v2', 'portfolio.commentLikes.v2', 'portfolio.hiddenComments.v2'].forEach((k) => localStorage.removeItem(k)); } catch {}
  const ADMIN_KEY = 'portfolio.admin.v1';
  const ME_KEY = 'portfolio.commenter.v1';
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  };
  const cardsWithSocials = $$('.card').filter((c) => c.querySelector('.socials-bar'));
  cardsWithSocials.forEach((c, i) => (c.dataset.cardId = c.dataset.cardId || `card-${i + 1}`));
  const mineFor = (id) => store.get(COMMENTS_KEY, {})[id] || [];
  const saveMine = (id, list) => { const all = store.get(COMMENTS_KEY, {}); all[id] = list; return store.set(COMMENTS_KEY, all); };
  const hiddenIds = () => new Set(store.get(HIDDEN_KEY, []));
  const likedIds = () => new Set(store.get(LIKES_KEY, []));
  // ?admin=on turns admin mode on in this browser, ?admin=off turns it off
  const adminParam = new URLSearchParams(location.search).get('admin');
  if (adminParam === 'on') store.set(ADMIN_KEY, true);
  if (adminParam === 'off') { try { localStorage.removeItem(ADMIN_KEY); } catch {} }
  const isAdmin = () => store.get(ADMIN_KEY, false) === true;
  /** Threads for a card: top-level comments (newest of yours first, then the samples), each with its
      replies in the order they were written. Deleted comments (and replies under them) are left out. */
  const threadsFor = (id) => {
    const hidden = hiddenIds();
    const mine = mineFor(id).map((c) => ({ ...c, mine: true }));
    const all = mine.filter((c) => !hidden.has(c.id));
    const roots = all.filter((c) => !c.parentId);
    return roots.map((r) => ({
      ...r,
      replies: all.filter((c) => c.parentId === r.id)
        .sort((a, b) => (a.mine ? a.at || 0 : -1) - (b.mine ? b.at || 0 : -1)),
    }));
  };
  const countFor = (id) => threadsFor(id).reduce((n, t) => n + 1 + t.replies.length, 0);
  // Photo/video cards keep a thread per slide ("card-7:2"); a card's count is all of its threads
  const keyFor = (card, index = 0) => (card.matches('.social-card') ? `${card.dataset.cardId}:${index}` : card.dataset.cardId);
  const countForCard = (cardId) => Object.keys(store.get(COMMENTS_KEY, {}))
    .filter((k) => k === cardId || k.startsWith(`${cardId}:`)).reduce((n, k) => n + countFor(k), 0);
  const updateCounts = (id) => {
    const cardId = id ? String(id).split(':')[0] : null;
    cardsWithSocials.filter((c) => !cardId || c.dataset.cardId === cardId).forEach((c) => {
      const n = countForCard(c.dataset.cardId);
      $$('[data-comments-count]', c).forEach((el) => (el.textContent = n));
      // …and the card's copy inside the open comments panel
      if (modal && openCard === c) $$('.comments-modal__card [data-comments-count]', modal).forEach((el) => (el.textContent = n));
    });
    if (modal && openId) $$('[data-viewer-comments]', modal).forEach((el) => (el.textContent = countFor(openId)));
  };

  // The visitor's own profile picture: a DP from the file (default, randomisable) or an uploaded image
  let me = store.get(ME_KEY, null);
  if (!me || (!me.dp && !me.img)) { me = { dp: randomDp() }; store.set(ME_KEY, me); }
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const avatarSrc = (a) => (a.img ? a.img : `assets/img/dp-${a.dp}.png`);

  let modal = null, openCard = null, openId = null, lastTrigger = null;
  let modalPanel = null; // the comments panel inside the modal
  const panels = [];     // every comments panel: the modal's, plus any placed on the page (case study pages)
  const seededDps = new Map(); // comment id → DP (randomised once per visit, never the same as a neighbour)
  updateCounts();

  /* ---- Comments panel: the list + comment box. The modal shows one beside the card; a case study page shows
     one inline (data-inline-comments="card-1"), reading and writing the same comments as that card. ---- */
  const formHtml = () => `
          <form class="comments__form" novalidate>
            <div class="comments__me">
              <button class="comments__avatar" type="button" data-upload aria-label="Use your own profile picture">
                <img class="dp" alt="">
                <span class="comments__avatar-edit" aria-hidden="true"><svg class="icon"><use href="#i-camera"/></svg></span>
              </button>
              <button class="icon-btn icon-btn--icon comments__shuffle" type="button" data-shuffle aria-label="Random profile picture">
                <svg class="icon" aria-hidden="true"><use href="#i-shuffle"/></svg>
              </button>
              <input type="file" accept="image/*" data-file hidden>
            </div>
            <div class="comments__field">
              <input class="comments__name t-strong-sm" type="text" maxlength="40" autocomplete="nickname" spellcheck="false"
                     placeholder="Enter a username" aria-label="Username" data-name>
              <p class="comments__replying t-sm" data-replying hidden><span>Replying to <strong data-reply-name></strong></span>
                <button class="comments__replying-x" type="button" data-reply-cancel aria-label="Cancel reply"><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg></button></p>
              <textarea class="comments__input t-sm" rows="1" maxlength="1000" placeholder="Add a comment…" aria-label="Add a comment"></textarea>
              <p class="comments__error t-sm" role="alert" data-error hidden>Oop, no profanity please.</p>
              <div class="comments__actions">
                <button class="btn t-button" type="button" data-cancel hidden>Cancel</button>
                <button class="btn btn--fill btn--primary t-button" type="submit" data-submit disabled>Comment</button>
              </div>
            </div>
          </form>`;
  const listHtml = () => '<ol class="comments__list" aria-label="Comments"></ol>';

  /** Wire a comments panel. root = the .comments element; getId() = the comment thread it shows. */
  function makePanel(root, getId, { scope = root } = {}) {
    const p = { root, getId, scope, replyTo: null, openThreads: new Set() };
    panels.push(p);
    p.render = (opts) => renderComments(p, opts);
    const form = $('.comments__form', root);
    const input = $('.comments__input', root);
    const submit = $('[data-submit]', root);
    const file = $('[data-file]', root);
    const autosize = () => { input.style.height = 'auto'; input.style.height = `${Math.min(160, input.scrollHeight)}px`; };
    const MAX_WORDS = 85;
    const cancel = $('[data-cancel]', root), errorEl = $('[data-error]', root);
    const nameInput = $('[data-name]', root);
    p.sync = () => sync();
    const sync = () => {
      // Cap at 85 words: anything typed or pasted past the 85th word is dropped
      const re = /\S+/g; let m, n = 0;
      while ((m = re.exec(input.value))) {
        if (++n > MAX_WORDS) { input.value = input.value.slice(0, m.index).replace(/\s+$/, ' '); n = MAX_WORDS; break; }
      }
      const has = !!input.value.trim();
      const rude = isProfane(input.value) || isProfane(nameInput.value);
      errorEl.hidden = !rude;
      input.classList.toggle('is-error', isProfane(input.value));
      nameInput.classList.toggle('is-error', isProfane(nameInput.value));
      submit.disabled = !has || rude;
      cancel.hidden = !has && !root.closest('.is-typing'); // phones: Cancel shows as soon as typing starts
      input.classList.toggle('has-text', !!input.value);
      autosize();
    };
    input.addEventListener('input', sync);
    nameInput.value = me.name || '';
    nameInput.addEventListener('input', () => {
      me = { ...me, name: nameInput.value.trim().slice(0, 40) };
      if (!me.name) delete me.name;
      store.set(ME_KEY, me);
      sync();
      panels.forEach((o) => { if (o !== p) { $('[data-name]', o.root).value = nameInput.value; o.sync(); } }); // one username everywhere
    });
    nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); input.focus(); } });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) form.requestSubmit(); });
    // Replying: Reply under a comment prefills "@name " and threads the comment under it
    const replyingEl = $('[data-replying]', root);
    const setReplyTo = (to) => {
      p.replyTo = to;
      replyingEl.hidden = !to;
      if (to) $('[data-reply-name]', root).textContent = to.name;
      input.placeholder = to ? 'Add a reply…' : 'Add a comment…';
      input.setAttribute('aria-label', to ? `Reply to ${to.name}` : 'Add a comment');
    };
    p.clearReply = () => setReplyTo(null);
    $('[data-reply-cancel]', root).addEventListener('click', () => {
      if (p.replyTo && input.value.startsWith(`@${p.replyTo.name} `)) input.value = input.value.slice(p.replyTo.name.length + 2);
      setReplyTo(null); sync(); input.focus();
    });
    cancel.addEventListener('click', () => { input.value = ''; setReplyTo(null); sync(); input.focus(); });
    p.startReply = (rootId, name) => {
      setReplyTo({ rootId, name });
      const mention = `@${name} `;
      input.value = mention + input.value.replace(/^@[\w.]+\s*/, '');
      sync();
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      const id = getId();
      if (!text || !id || isProfane(text) || isProfane(me.name || '')) return;
      const list = mineFor(id);
      const c = { id: `${id}-m${Date.now().toString(36)}`, name: me.name || '', text, at: Date.now(), avatar: me.img ? { img: me.img } : { dp: me.dp } };
      if (p.replyTo) { c.parentId = p.replyTo.rootId; p.openThreads.add(p.replyTo.rootId); }
      list.unshift(c); // newest at the top
      if (!saveMine(id, list)) announce('Couldn’t save your comment in this browser');
      const wasReply = !!c.parentId;
      input.value = ''; setReplyTo(null); sync();
      p.render({ newId: c.id });
      updateCounts(id);
      if (wasReply) $(`[data-id="${CSS.escape(c.id)}"]`, root)?.scrollIntoView({ block: 'nearest' });
      else $('.comments__list', root).scrollTop = 0;
      announce(wasReply ? 'Reply added' : 'Comment added');
    });

    // Profile picture: click it to upload your own, or randomise a DP
    $('[data-upload]', root).addEventListener('click', () => file.click());
    file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      file.value = '';
      if (!f || !f.type.startsWith('image/')) return;
      const img = new Image();
      const url = URL.createObjectURL(f);
      img.onload = () => { // centre-crop to a small square so it stays light in storage
        const size = 128, cv = document.createElement('canvas');
        cv.width = cv.height = size;
        const s = Math.min(img.naturalWidth, img.naturalHeight);
        cv.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, size, size);
        URL.revokeObjectURL(url);
        me = { img: cv.toDataURL('image/jpeg', 0.85), ...(me.name ? { name: me.name } : {}) };
        store.set(ME_KEY, me);
        renderMe();
        announce('Profile picture updated');
      };
      img.onerror = () => URL.revokeObjectURL(url);
      img.src = url;
    });
    $('[data-shuffle]', root).addEventListener('click', () => {
      me = { dp: randomDp(me.dp), ...(me.name ? { name: me.name } : {}) };
      store.set(ME_KEY, me);
      renderMe();
      announce('Random profile picture chosen');
    });

    // Comment actions: like, reply, show/hide replies, delete (yours — or anyone's in admin mode)
    $('.comments__list', root).addEventListener('click', (e) => {
      const likeBtn = e.target.closest('[data-like-comment]');
      const replyBtn = e.target.closest('[data-reply]');
      const toggle = e.target.closest('[data-thread]');
      const del = e.target.closest('[data-delete]');
      if (!likeBtn && !replyBtn && !toggle && !del) return;
      e.stopPropagation();
      if (likeBtn) {
        const id = likeBtn.dataset.likeComment;
        const liked = likedIds();
        if (liked.has(id)) liked.delete(id); else liked.add(id);
        store.set(LIKES_KEY, [...liked]);
        p.render({ popLike: liked.has(id) ? id : null });
        return;
      }
      if (replyBtn) { p.startReply(replyBtn.dataset.reply, replyBtn.dataset.name); return; }
      if (toggle) {
        const id = toggle.dataset.thread;
        if (p.openThreads.has(id)) p.openThreads.delete(id); else p.openThreads.add(id);
        p.render();
        return;
      }
      const id = del.dataset.delete;
      const thread = getId(), mineList = mineFor(thread);
      if (mineList.some((c) => c.id === id)) {
        saveMine(thread, mineList.filter((c) => c.id !== id && c.parentId !== id)); // a thread goes with its replies
      } else if (isAdmin()) {
        const hidden = hiddenIds(); hidden.add(id); store.set(HIDDEN_KEY, [...hidden]);
      } else return;
      if (p.replyTo && p.replyTo.rootId === id) setReplyTo(null);
      p.render();
      updateCounts(thread);
      announce('Comment deleted');
      // keep focus in the list (the deleted button is gone) without opening the comment box
      const list = $('.comments__list', root);
      list.setAttribute('tabindex', '-1');
      list.focus({ preventScroll: true });
    });
    return p;
  }

  const buildModal = () => {
    modal = document.createElement('div');
    modal.className = 'comments-modal';
    modal.hidden = true;
    modal.innerHTML = `
      <div class="comments-modal__inner" role="dialog" aria-modal="true" aria-labelledby="comments-title">
        <div class="comments-modal__card"></div>
        <section class="comments">
          <header class="comments__head">
            <h2 class="comments__title" id="comments-title"><span class="t-strong-md">Comments</span><span class="comments__count t-sm" data-count>0</span><span class="comments__admin t-sm" data-admin hidden>Admin</span></h2>
            <button class="icon-btn icon-btn--icon" type="button" data-close aria-label="Close comments">
              <svg class="icon" aria-hidden="true"><use href="#i-close"/></svg>
            </button>
          </header>
          ${listHtml()}${formHtml()}
        </section>
      </div>`;
    document.body.append(modal);
    modalPanel = makePanel($('.comments', modal), () => openId);

    // Close: ✕, Esc, or a click on the overlay outside the card and comments
    modal.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]') || e.target === modal || e.target === modal.firstElementChild) closeComments();
    });
    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeComments(); return; }
      if (e.key !== 'Tab') return; // keep focus inside the dialog
      const f = $$('a[href], button:not([disabled]), textarea, input:not([type="file"]), [tabindex]:not([tabindex="-1"])', modal).filter((n) => n.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    window.addEventListener('resize', () => { if (openCard) layoutModal(); });
  };

  const renderMe = () => $$('.comments__avatar .dp').forEach((img) => (img.src = avatarSrc(me)));

  function renderComments(p, { newId, popLike } = {}) {
    const root = p.root;
    const threads = threadsFor(p.getId());
    const flat = threads.flatMap((t) => [t, ...t.replies]);
    // Sample commenters get random DPs that never match the comment above or below them
    flat.forEach((c, i) => {
      if (c.mine) return;
      const dpOf = (x) => x && (x.mine ? x.avatar.dp : seededDps.get(x.id));
      const prev = dpOf(flat[i - 1]);
      const next = flat[i + 1] && flat[i + 1].mine ? flat[i + 1].avatar.dp : null;
      let dp = seededDps.get(c.id);
      if (!dp || dp === prev || dp === next) {
        const pool = DPS.filter((d) => d !== prev && d !== next);
        dp = pool[Math.floor(Math.random() * pool.length)];
        seededDps.set(c.id, dp);
      }
      c.avatar = { dp };
    });
    const liked = likedIds();
    const admin = isAdmin();
    $$('[data-admin]', p.scope).forEach((el) => (el.hidden = !admin));
    const nameOf = (c) => (c.mine ? c.name || 'anonymous' : c.name).replace(/^@/, '');
    const textHtml = (t) => esc(t).replace(/^@([\w.]+)/, '<span class="comment__mention">@$1</span>');
    const item = (c, rootId, isReply) => {
      const n = (c.seedLikes || 0) + (liked.has(c.id) ? 1 : 0);
      const on = liked.has(c.id);
      const canDelete = c.mine || admin;
      return `
      <li class="comment${isReply ? ' comment--reply' : ''}${c.id === newId ? ' is-new' : ''}" data-id="${esc(c.id)}">
        <img class="dp" src="${esc(avatarSrc(c.avatar))}" alt="">
        <div class="comment__body">
          <p class="comment__text t-sm"><span class="comment__name t-strong-sm">${esc(nameOf(c))}</span> ${textHtml(c.text)}</p>
          <div class="comment__meta">
            <button class="comment__action t-strong-sm" type="button" data-reply="${esc(rootId)}" data-name="${esc(nameOf(c))}">Reply</button>
            ${canDelete ? `<button class="icon-btn icon-btn--icon comment__delete" type="button" data-delete="${esc(c.id)}" aria-label="${c.mine ? 'Delete your comment' : `Delete ${esc(nameOf(c))}’s comment`}">
              <svg class="icon" aria-hidden="true"><use href="#i-trash"/></svg></button>` : ''}
          </div>
        </div>
        <div class="comment__like">
          <span class="comment__likes t-sm"${n ? '' : ' hidden'}>${n}</span>
          <button class="comment__like-btn${c.id === popLike ? ' is-pop' : ''}" type="button" data-like-comment="${esc(c.id)}" aria-pressed="${on}" aria-label="${on ? 'Unlike' : 'Like'} comment${n ? ` (${n} like${n === 1 ? '' : 's'})` : ''}">
            <svg class="icon icon--outline" aria-hidden="true"><use href="#i-acorn"/></svg>
            <svg class="icon icon--filled" aria-hidden="true"><use href="#i-acorn-filled"/></svg>
          </button>
        </div>
      </li>`;
    };
    $$('[data-count]', p.scope).forEach((el) => (el.textContent = flat.length));
    $('.comments__list', root).innerHTML = threads.length ? threads.map((t) => {
      const open = p.openThreads.has(t.id);
      const replies = t.replies.length ? `
      <li class="comment__thread">
        <button class="comment__toggle t-strong-sm" type="button" data-thread="${esc(t.id)}" aria-expanded="${open}">
          <span class="comment__toggle-line" aria-hidden="true"></span>${open ? 'Hide replies' : `View replies (${t.replies.length})`}
        </button>
        ${open ? `<ol class="comment__replies">${t.replies.map((r) => item(r, t.id, true)).join('')}</ol>` : ''}
      </li>` : '';
      return item(t, t.id, false) + replies;
    }).join('') : '<li class="comments__empty t-md">No comments yet. Be the first.</li>';
  }

  /** Size the card copy and the comments panel to the same height, fitting the screen. */
  function layoutModal() {
    const holder = $('.comments-modal__card', modal);
    const clone = holder.firstElementChild;
    const panel = $('.comments', modal);
    if (!clone) return;
    const maxH = window.innerHeight - 80;
    const maxW = Math.max(360, Math.min(698, window.innerWidth - 128 - 24 - 521));
    let w = maxW;
    for (let i = 0; i < 4; i++) { // narrow the card until it fits the screen height
      holder.style.width = `${w}px`;
      clone.style.maxHeight = 'none';
      const h = clone.offsetHeight;
      if (h <= maxH || w <= 360) break;
      w = Math.max(360, Math.floor(w * (maxH / h) * 0.98));
    }
    const h = Math.min(clone.offsetHeight, maxH);
    modal.style.setProperty('--panel-h', `${Math.max(h, 360)}px`);
    panel.style.height = '';
  }

  /* ======================================================================
     Phone views (phones ≤ 699px; tablets up to 1099px use the same viewer and sheet) — Figma 286:9372 / 286:8843 / 286:9031 / 286:9165
     - Photo/video cards open a full-screen viewer: media fills the width, centred on
       base/background/content-bg; like / comments / copy link sit bottom-right above the caption
       (one line, tap to expand) and white carousel dots.
     - Comments open as a sheet; the media shrinks above it (still filling that height) and the arrows
       move between posts, switching to that post's comments.
     - Typing: only the comment box shows, above the phone's keyboard, with a dark overlay over the media;
       slides are locked.
     - Case study and AI Build cards keep going to their pages; their comment button opens the sheet.
     ====================================================================== */
  // Phones and tablets (≤ 1099px) share the full-screen viewer and comments sheet
  const root_isMobile = () => document.documentElement.classList.contains('is-mobile') || matchMedia('(max-width: 1099px)').matches;
  let mStage = null, mWired = false, mPlaceVol = null, mTypingAt = 0;

  const ICON = (id, extra = '') => `<svg class="icon ${extra}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

  function wireMobile() {
    if (mWired) return;
    mWired = true;
    const input = $('.comments__input', modal);
    const nameInput = $('[data-name]', modal);
    const enter = () => { if (modal.classList.contains('is-m')) enterTyping(); };
    // Tapping the comment box opens the phone's keyboard straight away (the username field shows above it)
    input.addEventListener('focus', enter);
    nameInput.addEventListener('focus', enter);
    input.addEventListener('pointerdown', enter); // a tap counts even when focus events don't fire
    nameInput.addEventListener('pointerdown', enter);
    // Cancel / Comment leave the typing view (they run after the panel's own handlers)
    $('[data-cancel]', modal).addEventListener('click', () => { if (modal.classList.contains('is-m')) exitTyping(); });
    $('.comments__form', modal).addEventListener('submit', () => { if (modal.classList.contains('is-m')) exitTyping(); });
    // Sheet ✕ closes just the sheet in the viewer; taps on the overlay leave typing first
    modal.addEventListener('click', (e) => {
      if (!modal.classList.contains('is-m')) return;
      if (modal.classList.contains('is-typing') && (e.target === modal || e.target.closest('.mviewer'))) {
        e.stopPropagation(); exitTyping(); return;
      }
      if (modal.classList.contains('is-viewer') && modal.dataset.from === 'viewer' && e.target.closest('.comments [data-close]')) {
        e.stopPropagation(); exitTyping(); modal.classList.remove('sheet-open'); requestAnimationFrame(() => mPlaceVol?.());
      }
    }, true);
    window.visualViewport?.addEventListener('resize', fitKeyboard);
    window.addEventListener('resize', () => mPlaceVol?.());
  }

  // Height of the media above the comments sheet: landscape media fill the screen's width at their own shape;
  // portrait media take a third of the screen's height (the comments fill the rest either way). A carousel keeps
  // one height for all its slides — the shortest any of them needs — so the sheet doesn't jump between slides.
  function fitSheet() {
    if (!modal || !mStage) return;
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const topFor = (w, h) => (!w || !h ? vw * 9 / 16 : w >= h ? Math.min(vw * h / w, vh * 0.6) : vh / 3);
    const car = $('[data-carousel]', mStage);
    const items = car && openCard ? mediaFor(openCard) : null;
    let top;
    if (items?.length) top = Math.min(...items.map((it) => topFor(it[1], it[2])));
    else {
      const m = $('img, video', mStage);
      top = topFor(m?.naturalWidth || m?.videoWidth || 0, m?.naturalHeight || m?.videoHeight || 0);
      if (m && !(m.naturalWidth || m.videoWidth)) m.addEventListener(m.tagName === 'VIDEO' ? 'loadedmetadata' : 'load', fitSheet, { once: true });
    }
    modal.style.setProperty('--sheet-top', `${Math.round(top)}px`);
  }
  window.addEventListener('resize', () => { if (modal?.classList.contains('is-m')) fitSheet(); });

  function openMobile(card, index, { sheet = false } = {}) {
    wireMobile();
    const viewer = card.matches('.social-card');
    modal.classList.add('is-m', viewer ? 'is-viewer' : 'is-sheet');
    modal.classList.toggle('sheet-open', !viewer || sheet);
    // ✕ on the sheet goes back to where they came from: the card (comment button) or the full-screen view
    modal.dataset.from = viewer && !sheet ? 'viewer' : 'card';
    $('.comments-modal__card', modal).replaceChildren();
    if (viewer) buildViewer(card, index);
    else if (card.matches('.case-card, .ai-card')) buildStill(card);
    fitSheet();
    renderMe();
    modalPanel.render();
    updateCounts(openId);
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => modal.classList.add('is-open'));
  }

  function buildViewer(card, index) {
    mStage?.remove();
    mStage = document.createElement('div');
    mStage.className = 'mviewer';
    const car = $('[data-carousel]', card).cloneNode(true);
    $$('[id]', car).forEach((n) => n.removeAttribute('id'));
    car.dataset.index = String(index);
    const bar = $('.socials-bar', card);
    const liked = $('.like-btn', bar)?.getAttribute('aria-pressed') === 'true';
    const bottom = document.createElement('div');
    bottom.className = 'mviewer__bottom';
    bottom.innerHTML = `
      <div class="mviewer__side">
        <button class="mviewer__act" type="button" data-viewer-like aria-pressed="${liked}" aria-label="Like">
          ${ICON('acorn', 'icon--outline')}${ICON('acorn-filled', 'icon--filled')}<span class="t-strong-sm" data-viewer-likes>${$('[data-likes]', bar)?.textContent || 0}</span>
        </button>
        <button class="mviewer__act" type="button" data-viewer-open aria-label="Comments">${ICON('chat')}<span class="t-strong-sm" data-viewer-comments>0</span></button>
      </div>`;
    const dots = $('.dots', car);
    if (dots) bottom.append(dots);
    const cap = document.createElement('div');
    cap.className = 'mviewer__caption';
    cap.setAttribute('role', 'button');
    cap.setAttribute('tabindex', '0');
    cap.setAttribute('aria-expanded', 'false');
    const caps = $('.social-card__captions', card)?.cloneNode(true);
    if (caps) { caps.removeAttribute('aria-live'); cap.append(caps); }
    bottom.append(cap);
    car.append(bottom);
    mStage.innerHTML = `<button class="mviewer__close" type="button" data-viewer-close aria-label="Close">${ICON('close')}</button>`;
    mStage.prepend(car);
    modal.append(mStage);
    syncCarousel(car);
    // Videos carry on from where they were on the page
    const vids = $$('video', car);
    $$('video', card).forEach((ov, i) => {
      const cv = vids[i]; if (!cv) return;
      const t = ov.currentTime, playing = !ov.paused && !ov.ended;
      applyPref(cv); ov.pause();
      if (!t && !playing) return;
      const go = () => { cv.currentTime = t; cv.closest('[data-video]')?.classList.add('is-started'); if (playing) cv.play().catch(() => {}); paintVideo(cv); };
      if (cv.readyState >= 1) go(); else cv.addEventListener('loadedmetadata', go, { once: true });
    });

    const placeVol = () => {
      if (!mStage) return;
      const side = $('.mviewer__side', bottom), sb = mStage.getBoundingClientRect().bottom;
      const ref = side && side.offsetParent ? side.getBoundingClientRect().bottom : (dots ? dots.getBoundingClientRect().top - 8 : sb - 24);
      mStage.style.setProperty('--vp-bottom', `${Math.round(sb - ref)}px`);
    };
    mPlaceVol = placeVol;
    requestAnimationFrame(placeVol);
    mStage.addEventListener('transitionend', placeVol);
    const toggleCap = () => { const on = cap.classList.toggle('is-expanded'); cap.setAttribute('aria-expanded', String(on)); placeVol(); };
    cap.addEventListener('click', toggleCap);
    cap.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleCap(); } });
    mStage.addEventListener('click', async (e) => {
      if (e.target.closest('[data-viewer-close]')) { closeComments(); return; }
      if (e.target.closest('[data-viewer-open]')) { modal.classList.add('sheet-open'); modalPanel.render(); requestAnimationFrame(placeVol); return; }
      const like = e.target.closest('[data-viewer-like]');
      if (like) {
        $('.like-btn', bar)?.click(); // the card's own like (DPs, count) does the work
        const on = $('.like-btn', bar)?.getAttribute('aria-pressed') === 'true';
        like.setAttribute('aria-pressed', String(on));
        $('[data-viewer-likes]', like).textContent = $('[data-likes]', bar)?.textContent || 0;
        if (on) { like.classList.remove('is-pop'); void like.offsetWidth; like.classList.add('is-pop'); }
        return;
      }
    });
  }

  // Case study / AI Build: its picture (a grey placeholder for now) fills the height above the sheet, on content-bg
  function buildStill(card) {
    mStage?.remove();
    mStage = document.createElement('div');
    mStage.className = 'mviewer mviewer--still';
    const img = $('.case-card__img, .ai-card__img', card)?.cloneNode(true);
    if (img) { mStage.append(img); if (img.tagName === 'VIDEO') img.play().catch(() => {}); }
    modal.append(mStage);
    modal.classList.add('has-stage');
  }

  function closeMobile() {
    exitTyping();
    if (mStage && openCard) { // hand the slide and video position back to the card
      const car = $('[data-carousel]', mStage), orig = $('[data-carousel]', openCard);
      if (car && orig) { orig.dataset.index = car.dataset.index || 0; syncCarousel(orig); }
      const ovs = $$('video', openCard);
      $$('video', mStage).forEach((cv, i) => {
        const ov = ovs[i]; if (!ov) return;
        if (cv.currentTime) { ov.currentTime = cv.currentTime; ov.closest('[data-video]')?.classList.add('is-started'); }
        cv.pause(); paintVideo(ov);
      });
    }
  }

  /* ---- Typing view: the comment box sits above the phone's own keyboard ---- */
  function enterTyping() {
    if (modal.classList.contains('is-typing')) return;
    modal.classList.add('is-typing');
    mTypingAt = performance.now();
    setTimeout(fitKeyboard, 320); // the keyboard has slid up by now
  }
  function exitTyping() {
    if (!modal || !modal.classList.contains('is-typing')) return;
    modal.classList.remove('is-typing');
    modal.style.setProperty('--kb', '0px');
    $('.comments__input', modal).style.height = ''; // typing stretched it; back to one line
    if (modal.contains(document.activeElement)) document.activeElement.blur();
  }
  // Keep the comment box above the device keyboard (the part of the window the visual viewport no longer covers)
  function fitKeyboard() {
    if (!modal || !modal.classList.contains('is-typing')) return;
    const vv = window.visualViewport;
    const kb = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;
    modal.style.setProperty('--kb', `${Math.round(kb)}px`);
  }

  function openComments(card, trigger, opts = {}) {
    if (!modal) buildModal();
    const index = Number($('[data-carousel]', card)?.dataset.index || 0);
    openCard = card; openId = keyFor(card, index); lastTrigger = trigger;
    if (root_isMobile()) { openMobile(card, index, opts); return; }
    const clone = card.cloneNode(true);
    clone.classList.remove('reveal', 'is-revealed', 'is-hover', 'is-shrunk');
    clone.style.removeProperty('--reveal-delay');
    clone.removeAttribute('id');
    $$('[id]', clone).forEach((n) => n.removeAttribute('id'));
    clone._original = card;
    const bar = $('.socials-bar', clone);
    if (bar) bar._proxyOf = $('.socials-bar', card);
    $$('[data-comments]', clone).forEach((b) => (b.closest('.social-count') || b).remove());
    $$('video', clone).forEach((v) => { v.removeAttribute('preload'); });
    $('.comments-modal__card', modal).replaceChildren(clone);
    renderMe();
    modalPanel.render();
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    layoutModal();
    $$('[data-carousel]', clone).forEach(syncCarousel);
    const cloneVids = $$('video', clone);
    $$('video', card).forEach((ov, i) => {
      const cv = cloneVids[i];
      if (!cv) return;
      const t = ov.currentTime, playing = !ov.paused && !ov.ended;
      applyPref(cv);
      ov.pause();
      if (!t && !playing) return;
      const go = () => { cv.currentTime = t; cv.closest('[data-video]')?.classList.add('is-started'); if (playing) cv.play().catch(() => {}); paintVideo(cv); };
      if (cv.readyState >= 1) go(); else cv.addEventListener('loadedmetadata', go, { once: true });
    });
    requestAnimationFrame(() => modal.classList.add('is-open'));
    // The caret starts in "Enter a username" until they've given one (optional, but easy to skip otherwise)
    const firstField = () => { const n = $('[data-name]', modal); return n.value.trim() ? $('.comments__input', modal) : n; };
    if (!root_isMobile()) setTimeout(() => firstField().focus({ preventScroll: true }), 60);
  }

  function closeComments() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    const copy = $('.comments-modal__card > .card', modal);
    if (copy && openCard) {
      const cr = $('[data-carousel]', copy), orr = $('[data-carousel]', openCard);
      if (cr && orr) orr.dataset.index = cr.dataset.index || 0;
      const ovs = $$('video', openCard);
      $$('video', copy).forEach((cv, i) => {
        const ov = ovs[i];
        if (!ov) return;
        const playing = !cv.paused && !cv.ended;
        if (cv.currentTime) { ov.currentTime = cv.currentTime; ov.closest('[data-video]')?.classList.add('is-started'); }
        cv.pause();
        if (playing) ov.play().catch(() => {});
        paintVideo(ov);
      });
    }
    if (modal.classList.contains('is-m')) closeMobile();
    const done = () => { modal.hidden = true; $('.comments-modal__card', modal).replaceChildren(); $('.mviewer', modal)?.remove(); modal.classList.remove('is-m', 'is-viewer', 'is-sheet', 'sheet-open', 'is-typing', 'has-stage'); };
    if (reduceMotion) done(); else setTimeout(done, 220);
    const was = openCard;
    openCard = openId = null;
    if (was) $$('[data-carousel]', was).forEach(syncCarousel);
    lastTrigger?.focus({ preventScroll: true });
  }

  document.addEventListener('carousel:change', (e) => {
    const root = e.detail.root;
    if (!modal || modal.hidden || !openCard || !modal.contains(root) || !openCard.matches('.social-card')) return;
    openId = keyFor(openCard, Number(root.dataset.index || 0));
    modalPanel.openThreads.clear();
    modalPanel.clearReply();
    modalPanel.render();
    updateCounts(openId);
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-comments]');
    if (!btn) return;
    const card = btn.closest('.card');
    if (!card) return;
    openComments(card, btn, { sheet: true });
  });
  // AI Build cards ("TBD: Comment your ideas"): the card itself opens its comments
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-opens-comments]');
    if (!link) return;
    e.preventDefault();
    const card = link.closest('.card');
    if (card) openComments(card, $('[data-comments]', card) || link, { sheet: true });
  });

  /* ---- Comments placed on a page (case study pages): the same thread as that case study's card ---- */
  $$('[data-inline-comments]').forEach((host) => {
    const id = host.dataset.inlineComments;
    host.insertAdjacentHTML('beforeend', `<div class="comments comments--inline">${formHtml()}${listHtml()}</div>`);
    makePanel($('.comments', host), () => id, { scope: host.closest('section') || host }).render();
  });
  if (panels.length) renderMe();
  // Another tab (e.g. the home page) added, liked or deleted a comment: show it here too
  window.addEventListener('storage', (e) => {
    if (![COMMENTS_KEY, LIKES_KEY, HIDDEN_KEY].includes(e.key)) return;
    panels.forEach((p) => { if (p.getId()) p.render(); });
    updateCounts();
  });

  /* ======================================================================
     Case study page: sticky Page Navigation Menu — the section you're reading is selected. A section is
     "current" once its top passes the line 140px below the top of the screen (just under the menu's top).
     ====================================================================== */
  /* Case study menu (phones): the icon at the top right opens a full-width drop-down back to the home page's
     Work, AI Builds and About. Closes on Escape, on a tap outside, when a link is chosen, or past phone width. */
  // See more work (phones): Case Study card details in one row when they fit, else two per row, as on the home page
  const moreMeta = $$('.cs-more .case-card__meta');
  if (moreMeta.length) {
    const fitMoreMeta = () => moreMeta.forEach((m) => {
      m.classList.remove('is-wrapped');
      if (window.innerWidth < 700 && m.scrollWidth > m.clientWidth + 1) m.classList.add('is-wrapped');
    });
    requestAnimationFrame(fitMoreMeta);
    document.fonts?.ready.then(fitMoreMeta);
    window.addEventListener('resize', fitMoreMeta);
  }
  const csMenu = $('[data-cs-menu]');
  if (csMenu) {
    const btn = $('[data-cs-menu-btn]', csMenu), panel = $('.cs-menu__panel', csMenu);
    const setOpen = (open, focusBtn = false) => {
      btn.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      if (open) $('a', panel)?.focus({ preventScroll: true });
      else if (focusBtn) btn.focus();
    };
    btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('click', (e) => { if (!csMenu.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) setOpen(false, true); });
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    matchMedia('(max-width: 699px)').addEventListener('change', () => setOpen(false));
  }

  const csNav = $('[data-cs-nav]');
  if (csNav) {
    const links = $$('a[href^="#"]', csNav);
    const targets = links.map((a) => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    const setCurrent = (id) => links.forEach((a) => {
      const on = a.getAttribute('href') === `#${id}`;
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      // phones: keep the selected item in view in the scrolling menu
      if (on && csNav.scrollWidth > csNav.clientWidth) csNav.scrollTo({ left: a.offsetLeft - 16, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    let current = null;
    const spy = () => {
      const line = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cs-spy')) || 140;
      let id = targets[0]?.id;
      targets.forEach((t) => { if (t.getBoundingClientRect().top <= line) id = t.id; });
      // the last section can be too short to reach the line: select it once the page is scrolled to the end
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        const last = targets.filter((t) => t.getBoundingClientRect().top < window.innerHeight).pop();
        if (last) id = last.id;
      }
      if (id !== current) { current = id; setCurrent(id); }
    };
    window.addEventListener('scroll', () => requestAnimationFrame(spy), { passive: true });
    window.addEventListener('resize', spy);
    spy();
    // Overview (the first item) takes you back to the very top of the page, title included
    links[0]?.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', location.pathname + location.search);
    });
  }

  /* ======================================================================
     Card hover: every card but the About card shrinks 10%. Hover is judged against the card's
     full-size box, so the edge pulling inwards doesn't flicker it; clicks in that margin still count.
     ====================================================================== */
  const SHRINK_SEL = '.content .card:not(.about-card), .cs-more .card';
  let shrunk = null, lastPt = null;
  const fullBoxHas = (card, x, y) => {
    const r = card.getBoundingClientRect();
    const k = parseFloat(getComputedStyle(card).scale) || 1;
    const hw = r.width / k / 2, hh = r.height / k / 2, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    return Math.abs(x - cx) <= hw && Math.abs(y - cy) <= hh;
  };
  const setShrunk = (card) => {
    if (shrunk === card) return;
    shrunk?.classList.remove('is-shrunk');
    shrunk = card;
    card?.classList.add('is-shrunk');
  };
  const checkShrink = () => {
    if (!lastPt) return;
    if (shrunk && !fullBoxHas(shrunk, lastPt.x, lastPt.y)) setShrunk(null);
    if (!shrunk) {
      const el = document.elementFromPoint(lastPt.x, lastPt.y);
      const card = el && el.closest(SHRINK_SEL);
      if (card) setShrunk(card);
    }
  };
  if (!reduceMotion) {
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      lastPt = { x: e.clientX, y: e.clientY };
      checkShrink();
    }, { passive: true });
    window.addEventListener('scroll', () => requestAnimationFrame(checkShrink), { passive: true });
    document.addEventListener('pointerleave', () => { lastPt = null; setShrunk(null); });
  }
  const INTERACTIVE = 'a, button, input, textarea, select, label, [role="slider"], .vplayer, .vseek, .dots, .carousel__arrow';
  document.addEventListener('click', (e) => {
    if (e.target.closest('.comments-modal')) return;
    // a click in the margin a shrunk card pulled away from still belongs to that card
    let card = e.target.closest('.card');
    if (!card && shrunk && fullBoxHas(shrunk, e.clientX, e.clientY)) {
      card = shrunk;
      const link = card.querySelector('.card__cover-link');
      if (link) { link.click(); return; }
    }
    if (!card || e.target.closest(INTERACTIVE)) return;
    // About section cards with photos and videos open their comments
    if (card.matches('.social-card')) openComments(card, card.querySelector('[data-comments]') || card);
  });

  /* ---------- "Link copied" feedback: a small text pill above the button, and read out by screen readers ---------- */
  function markDone(el, msg) {
    if (el.hasAttribute('aria-label')) el.setAttribute('aria-label', msg);
    tapLabel(el, msg);
    announce(msg);
    clearTimeout(el._doneTimer);
    if (el.matches('[data-copy-link]')) el._doneTimer = setTimeout(() => el.setAttribute('aria-label', 'Copy link'), 1600);
  }

  /* ======================================================================
     Card reveal — every card except Case Study 1 fades + pushes in from the bottom.
     Cards sharing a row stagger left → right.
     ====================================================================== */
  const revealCards = $$('.content .card').slice(1);
  if (revealCards.length && !reduceMotion) {
    const ROW_DELAY = 140; // ms between the left and right card of a row
    const assignDelays = () => {
      const rows = new Map();
      revealCards.forEach((c) => {
        const top = Math.round(c.offsetTop + c.offsetParent.offsetTop);
        if (!rows.has(top)) rows.set(top, []);
        rows.get(top).push(c);
      });
      rows.forEach((row) => row.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)
        .forEach((c, i) => c.style.setProperty('--reveal-delay', `${i * ROW_DELAY}ms`)));
    };
    assignDelays();
    revealCards.forEach((c) => c.classList.add('reveal'));
    // A row is revealed once its top passes 88% of the viewport height (whole row at once, staggered L → R)
    let pending = revealCards.slice();
    const checkReveal = () => {
      const line = window.innerHeight * 0.88;
      pending = pending.filter((c) => {
        if (c.getBoundingClientRect().top - 48 > line) return true; // −48: ignore the push-in offset
        c.classList.add('is-revealed');
        return false;
      });
      if (!pending.length) window.removeEventListener('scroll', checkReveal);
    };
    window.addEventListener('scroll', checkReveal, { passive: true });
    window.addEventListener('resize', checkReveal);
    checkReveal();
  }

  /* ======================================================================
     Elevation Graph stats — sampled from the Figma Elevation Line
     ====================================================================== */
  // Elevation Graph handle x-positions (px across the 202px chart) for Start / Work / AI Builds / About / End.
  // Proportional to the distance walked along the route at each page state, so the stop icons
  // (positioned at the same x in styles.css) line up with where Current Position actually is.
  const X = [0, 0.04, 78.35, 112.26, 201.69];
  const X_MAX = X[X.length - 1];

  /* ---- Elevation profile → stats (sampled from the Figma Elevation Line) ---- */
  const TOTAL_KM = 9.9, MAX_ELEV = 2408, START_ELEV = 20, MAX_HR = 167, AVG_HR = 99;
  const ELEV_D = 'M0.661366 110.653C4.65772 107.129 6.95171 102.488 7.97229 99.6434C9.60963 95.0794 11.4526 98.1905 12.5813 99.729C13.4412 100.901 15.0756 96.0958 17.5181 87.0848C19.0783 81.3284 19.8568 75.5771 20.2924 74.5601C21.0981 72.6793 21.9461 80.427 22.8161 81.0767C26.0938 83.5242 29.7566 80.1236 30.4434 81.5226C30.7762 82.2007 31.1839 80.9089 31.5564 80.6254C32.2901 80.0672 32.489 85.1744 32.8176 85.4554C34.4203 86.8262 35.7851 72.3609 36.2741 72.1542C37.3953 71.6803 38.0109 77.6579 38.4356 78.1766C38.9457 78.7997 39.4751 78.198 39.8824 77.629C40.2766 77.0785 40.6507 71.4382 41.1887 64.6088C41.4582 61.1882 42.2135 61.1025 42.6779 60.3109C42.9008 59.931 43.1344 60.2051 43.323 60.5769C44.0434 61.9972 44.5961 65.7215 45.4519 68.5597C46.2872 71.3299 47.104 61.9882 47.7943 58.3529C48.5974 54.1239 50.5787 59.9285 51.3373 61.7193C52.6233 64.7552 54.6071 52.6531 55.5164 50.1592C56.5124 47.4279 56.8558 42.3697 57.5446 37.0997C57.9053 34.3399 58.5648 34.1727 58.9204 34.3091C59.9757 34.7139 60.3542 41.9469 60.701 42.7503C61.6088 44.8533 63.0216 40.3772 64.0128 39.0776C65.4716 37.1651 65.6752 31.2274 66.5691 25.1299C67.8653 16.2882 68.9881 15.6612 69.4361 11.6662C69.6442 9.81034 70.3704 6.08479 71.4496 1.97558C71.8543 0.434892 72.1628 1.07461 72.3819 1.52893L72.3932 1.55238C73.3453 3.52345 74.0865 11.3134 74.7908 14.4043C75.3767 16.9757 76.2835 19.6534 77.1185 22.0257C77.7344 23.7753 78.1315 17.6096 78.8433 12.5989C79.3822 8.80589 80.4144 7.33421 81.9321 3.33097C82.4629 1.93102 82.8887 1.34376 83.3106 1.42828C84.3709 1.64071 84.7028 9.24016 85.5442 16.3304C85.9989 20.1624 86.8529 22.7098 87.543 24.9207C88.1394 26.8317 88.6564 29.5271 89.195 34.2821C89.4406 36.4511 89.7877 37.427 90.136 37.746C91.0716 38.603 92.1441 36.0183 92.8635 34.1319C93.7255 31.8718 94.7355 38.566 95.1428 41.2813C95.2483 41.9847 95.4228 42.4635 95.6412 42.6156C96.6711 43.3331 98.9161 32.7234 100.908 27.0562C104.059 18.0908 106.192 17.1557 107.394 13.4822C107.819 12.1851 108.35 9.4142 109.097 6.79873C109.42 5.67071 109.658 5.15518 110.172 6.32976C112.677 12.0592 113.114 17.0615 113.878 18.3971C114.203 18.9646 114.525 20.4149 114.998 21.4043C116.744 25.0549 119.433 17.7152 120.558 17.6255C122.253 17.4903 123.726 30.3025 124.284 33.7798C125.177 39.3533 127.517 42.4356 128.386 45.1889C128.581 45.8083 128.837 46.1666 129.177 45.9293C130.839 44.7717 131.655 39.7935 132.168 38.8703C133.058 37.267 133.427 47.1976 134.863 51.6077C135.65 54.0235 136.537 53.6151 137.635 54.31C138.031 54.5611 138.558 53.6956 138.887 53.7379C139.868 53.8644 140.137 60.9447 140.514 61.4797C141.569 62.9761 143.067 59.5759 144.084 57.7806C145.114 55.9614 145.79 64.0274 146.146 67.513C146.349 69.5003 146.999 69.3602 147.381 70.0962C148.417 72.0926 150.484 64.8242 152.025 63.459C153.221 62.3996 154.1 73.6307 155.063 75.6661C155.775 77.173 156.41 79.4689 157.941 82.011C159.109 83.9505 160.272 81.6044 161.547 79.297C162.358 77.8291 163.255 80.6902 164.172 81.8021C165.145 82.981 165.868 76.4359 166.377 76.2826C168.029 75.7853 168.889 83.98 169.851 85.5885C171.819 88.8797 172.495 94.6351 173.011 94.2819C174.72 93.1113 175.154 88.2388 175.774 86.7104C176.944 83.8311 179.03 89.0822 179.885 90.329C180.772 91.6223 182.307 91.9832 183.609 95.1937C185.04 98.7249 187.419 96.923 188.344 97.3243C189.871 97.9868 192.457 93.8789 193.668 94.1923C194.893 94.5093 195.918 96.8786 197.542 100.835C198.393 102.908 199.283 102.914 200.017 103.535C200.931 104.31 201.997 108.914 202.661 110.653';
  const N = 400;
  const profile = (() => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', ELEV_D);
    svg.append(path); document.body.append(svg);
    const len = path.getTotalLength();
    const pts = [];
    for (let i = 0; i <= 1200; i++) { const p = path.getPointAtLength((len * i) / 1200); pts.push(p); }
    svg.remove();
    pts.sort((a, b) => a.x - b.x);
    const yAt = (sx) => {
      let j = pts.findIndex((p) => p.x >= sx);
      if (j <= 0) return pts[Math.max(0, j)].y;
      const a = pts[j - 1], b = pts[j];
      return lerp(a.y, b.y, (sx - a.x) / ((b.x - a.x) || 1));
    };
    const yBase = pts[0].y; // trail-head sits on the baseline
    const raw = [];
    for (let i = 0; i <= N; i++) raw.push(yBase - yAt((X_MAX * i) / N + 0.667)); // chart x → artwork x
    const top = Math.max(...raw);
    // Elevation: trail-head 20 m, summit of the drawn line = exactly 2,408 m
    const elev = raw.map((h) => START_ELEV + (MAX_ELEV - START_ELEV) * clamp(h / top, 0, 1));

    const avg = (arr, w) => arr.map((_, i) => { let s = 0, c = 0; for (let k = -w; k <= w; k++) { const v = arr[i + k]; if (v != null) { s += v; c++; } } return s / c; });
    const smooth = avg(elev, 6); // smoothed so jagged ridgelines don't spike the numbers
    const stepM = (TOTAL_KM * 1000) / N;

    // Heart rate: effort from climbing, a little from descending, altitude and fatigue drift
    let effort = [];
    for (let i = 0; i <= N; i++) {
      const grade = (smooth[Math.min(N, i + 2)] - smooth[Math.max(0, i - 2)]) / (stepM * 4);
      const climb = clamp(grade / 0.3, 0, 1);
      const descent = clamp(-grade / 0.3, 0, 1);
      const altitude = (smooth[i] - START_ELEV) / (MAX_ELEV - START_ELEV);
      const fatigue = i / N;
      const warmup = clamp(i / (N * 0.05), 0, 1); // first ~700 m
      effort.push((0.6 * climb + 0.12 * descent + 0.2 * altitude + 0.08 * fatigue) * (0.25 + 0.75 * warmup));
    }
    effort = avg(effort, 5); // heart rate lags effort
    const eMax = Math.max(...effort);
    const norm = effort.map((e) => e / eMax);
    // hr = REST + (MAX − REST)·norm^γ, solving γ so the whole route averages exactly 99 bpm (peak = 167)
    const REST = 72;
    const meanFor = (g) => norm.reduce((a, v) => a + REST + (MAX_HR - REST) * v ** g, 0) / norm.length;
    let lo = 0.05, hi = 8;
    for (let it = 0; it < 60; it++) { const mid = (lo + hi) / 2; if (meanFor(mid) > AVG_HR) lo = mid; else hi = mid; }
    const gamma = (lo + hi) / 2;
    const hr = norm.map((v) => REST + (MAX_HR - REST) * v ** gamma);

    // Calories: walking cost (~50 kcal/km) + climbing cost (~0.45 kcal per metre gained), scaled by effort
    const kcal = [0];
    for (let i = 1; i <= N; i++) {
      const up = Math.max(0, smooth[i] - smooth[i - 1]);
      kcal.push(kcal[i - 1] + ((TOTAL_KM / N) * 50 + up * 0.45) * (0.75 + 0.25 * (hr[i] / AVG_HR)));
    }
    // Same cost per km and per metre climbed as before (a 14.7 km version of this profile burned 1,000 kcal),
    // so finishing the full 9.9 km route (Figma Vector 17: 4,711px, at the old route's 13.1 km per 6,242px)
    // burns 729 kcal
    const MAX_KCAL = 729;
    const kScale = MAX_KCAL / kcal[N];
    for (let i = 0; i <= N; i++) kcal[i] *= kScale;
    return { elev, hr, kcal, lineY: (x) => yAt(x + 0.667) };
  })();

  const sample = (arr, f) => { const x = clamp(f, 0, 1) * N, i = Math.min(N - 1, Math.floor(x)); return lerp(arr[i], arr[i + 1], x - i); };
  const fmt = (n) => Math.round(n).toLocaleString('en-US');

  /** Elevation Graph readouts for a handle x-position (0 → 201.69px). */
  const statsAt = (x) => {
    const f = clamp(x / X_MAX, 0, 1);
    return {
      distance: `${(f * TOTAL_KM).toFixed(1)} km`,
      elevation: `${fmt(sample(profile.elev, f))} m`,
      'heart-rate': `${Math.round(sample(profile.hr, f))} bpm`,
      calories: `${fmt(sample(profile.kcal, f))} kcal`,
    };
  };
  // Static Elevation Graphs (component sheet) declare their position with data-progress
  $$('.elevation[data-progress]').forEach((el) => {
    const st = statsAt(Number(el.dataset.progress));
    $$('[data-stat]', el).forEach((n) => (n.textContent = st[n.dataset.stat]));
    el.style.setProperty('--dot-y', `${(14.35 + profile.lineY(Number(el.dataset.progress))).toFixed(2)}px`);
  });

  /* ======================================================================
     Route tracking — Current Position + Nav Menu + Elevation Graph stats
     ====================================================================== */
  const sections = ['work', 'ai-builds', 'about'].map((id) => document.getElementById(id));
  if (sections.some((s) => !s)) return; // component sheet: no scroll-linked UI

  const navItems = $$('[data-nav]');
  const elevation = $('#elevation');
  const stat = Object.fromEntries($$('[data-stat]', elevation).map((el) => [el.dataset.stat, el]));
  const pos = $('#current-position');
  const routePath = $('#route-path');
  const routeOutline = $('#route-path-outline');
  const walkedMaskPath = $('#route-walked-mask');
  const ROUTE_ORIGIN = { x: 45.284, y: 994.874 }; // .route top-left inside .canvas (Figma Vector 19, 508:193073)

  /* ---- Tablet (700–1099px): the cards stack much taller than on desktop, so the route, map pins, state
     points and topographic map are stretched down the page section by section to match the tablet layout:
     each desktop section edge maps to the same edge on the tablet page, and below the last card everything
     moves down by the same amount, so the route still ends in the footer where Current Position can point
     at LinkedIn. Re-run whenever the layout's height changes. ---- */
  const TABLET_MQ = matchMedia('(min-width: 700px) and (max-width: 1099px)');
  TABLET_MQ.addEventListener('change', () => location.reload());
  // canvas y at 1440: top · Work top/bottom · AI Builds top/bottom · About top/bottom · route end (in the
  // footer, level with LinkedIn: 75px left of the link, 6px above its middle)
  const DESK_KNOTS = [0, 493, 2852, 2980, 3434, 3562, 5215, 5422.7];
  const END_X = 1061.66, END_GAP = 75, END_RISE = 37.3; // route end at 1440: x 1061.7, 37.3px above LinkedIn's middle
  let endShift = 0; // how far the route's end moves left to stay clear of LinkedIn (0 when it's already clear)
  let knots = DESK_KNOTS.slice();
  const yMap = (y) => {
    const D = DESK_KNOTS, T = knots, n = D.length - 1;
    if (y >= D[n]) return y + T[n] - D[n];
    for (let i = 0; i < n; i++) if (y <= D[i + 1]) return T[i] + ((y - D[i]) / (D[i + 1] - D[i])) * (T[i + 1] - T[i]);
    return y;
  };
  const routeSvg = routePath.ownerSVGElement;
  const ROUTE_W = routeSvg.viewBox.baseVal.width;
  const srcPath = document.createElementNS('http://www.w3.org/2000/svg', 'path'); // the desktop route, kept for sampling
  srcPath.setAttribute('d', routePath.getAttribute('d'));
  srcPath.setAttribute('fill', 'none');
  routeSvg.querySelector('defs').append(srcPath);
  const routeLines = $$('path', routeSvg).filter((p) => p !== srcPath);
  const PIN_R = 20; // Map Pins are 40px (Figma 421:562978); positions are their centres
  const pins = $$('.map-pin').map((el) => ({ el, top: parseFloat(getComputedStyle(el).top) }));
  const canvasPage = $('.page');
  // Tablet: the About card is as tall as the card that follows it
  const aboutCard = $('.about-card'), afterAbout = aboutCard?.nextElementSibling;
  if (false && TABLET_MQ.matches && afterAbout && window.ResizeObserver) { // tablets: About now hugs its text
    // …except at 768px or narrower (one card per row), where it hugs its own content
    const stacked = matchMedia('(max-width: 768px)');
    const fitAbout = () => { aboutCard.style.height = stacked.matches ? '' : `${afterAbout.offsetHeight}px`; };
    new ResizeObserver(fitAbout).observe(afterAbout);
    stacked.addEventListener('change', fitAbout);
    fitAbout();
  }
  const tabletKnots = () => {
    const top = (el) => { let y = 0; for (let n = el; n && !n.classList.contains('canvas'); n = n.offsetParent) y += n.offsetTop; return y; };
    const k = [0, ...sections.flatMap((sec) => [top(sec), top(sec) + sec.offsetHeight])];
    const li = [...document.querySelectorAll('.footer a')].find((a) => /linkedin/i.test(a.textContent));
    const c = $('.canvas'), cr = c.getBoundingClientRect(), z = cr.width / c.offsetWidth || 1;
    const lr = li ? li.getBoundingClientRect() : null;
    if (!lr) return [...k, k[6] + DESK_KNOTS[7] - DESK_KNOTS[6]];
    // The route keeps its own end (Current Position finishes there, even if it's not right beside LinkedIn);
    // it only moves left when LinkedIn would otherwise sit under it (narrower layouts)
    endShift = Math.min(0, (lr.left - cr.left) / z - END_GAP - END_X);
    return [...k, Math.max(k[6] + 40, (lr.top + lr.height / 2 - cr.top) / z - END_RISE)];
  };
  let topoSrc = null, topoTimer = 0;
  const remapTopo = async () => {
    // Loaded as a script (assets/img/topo-data.js), not fetched: fetch() fails when the page is opened straight
    // from the folder (file://), which left tablets with the un-stretched, desktop-length map
    topoSrc ??= new Promise((res) => {
      if (window.TOPO_SVG) { res(window.TOPO_SVG); return; }
      const s = document.createElement('script');
      s.src = 'assets/img/topo-data.js';
      s.onload = () => res(window.TOPO_SVG || '');
      s.onerror = () => fetch('assets/img/topo.svg').then((r) => (r.ok ? r.text() : '')).then(res, () => res('')); // never draw a 404 page as the map
      document.head.append(s);
    });
    const svg = await topoSrc, mapK = knots.join();
    if (!svg) return; // keep the static background map
    // topo.svg x 0 = canvas x −400, y matches the canvas; paths are M / l / z only
    const out = svg.replace(/ d="([^"]+)"/g, (m, d) => {
      let x = 0, y = 0, x0 = 0, y0 = 0, o = '';
      const tok = d.match(/[Mlz]|-?\d*\.?\d+/g);
      for (let i = 0; i < tok.length;) {
        const t = tok[i];
        if (t === 'z') { x = x0; y = y0; o += 'Z'; i++; continue; }
        let c = 'l';
        if (t === 'M' || t === 'l') { c = t; i++; }
        if (c === 'M') { x = x0 = +tok[i]; y = y0 = +tok[i + 1]; } else { x += +tok[i]; y += +tok[i + 1]; }
        i += 2;
        o += `${c === 'M' ? 'M' : 'L'}${x.toFixed(1)} ${yMap(y).toFixed(1)}`;
      }
      return ` d="${o}"`;
    }).replace(/height="5700" viewBox="0 0 2240 5700"/, () => { const h = Math.ceil(yMap(5700)); return `height="${h}" viewBox="0 0 2240 ${h}"`; });
    if (mapK !== knots.join()) return; // the layout moved on while this was running
    // Drawn inline rather than as a background image: iPad Safari won't draw a background image this tall
    // (over ~16 megapixels on a 2× screen), which left the bottom of the page without a map
    let layer = canvasPage.querySelector(':scope > .topo-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'topo-layer';
      layer.setAttribute('aria-hidden', 'true');
      canvasPage.prepend(layer);
    }
    layer.innerHTML = out;
    canvasPage.style.backgroundImage = 'none';
  };
  // Portrait tablets: the route ends at the About Map Pin (turning the tablet re-fits everything)
  const PORTRAIT_MQ = matchMedia('(orientation: portrait)');
  PORTRAIT_MQ.addEventListener('change', () => { knots = DESK_KNOTS.slice(); window.dispatchEvent(new Event('resize')); });
  const ABOUT_PIN = { x: 216.496, y: 4077.479 }; // canvas px at 1440 (= the About state point)
  const remapRoute = () => {
    const L0 = srcPath.getTotalLength();
    let d = '', maxY = 0, from = 0;
    if (TABLET_MQ.matches && PORTRAIT_MQ.matches) { // the path runs bottom → top, so start drawing at the pin
      let bd = Infinity;
      for (let s = 0; s <= L0; s += 2) {
        const p = srcPath.getPointAtLength(s), dd = (p.x + ROUTE_ORIGIN.x - ABOUT_PIN.x) ** 2 + (p.y + ROUTE_ORIGIN.y - ABOUT_PIN.y) ** 2;
        if (dd < bd) { bd = dd; from = s; }
      }
    }
    for (let s = from; s <= L0 + 2.9; s += 3) {
      const p = srcPath.getPointAtLength(Math.min(s, L0));
      const cy = yMap(p.y + ROUTE_ORIGIN.y), y = cy - ROUTE_ORIGIN.y;
      const t = clamp((cy - knots[6]) / ((knots[7] - knots[6]) || 1), 0, 1);
      p.x += endShift * t * t * (3 - 2 * t); // the last stretch slides over to end beside LinkedIn
      maxY = Math.max(maxY, y);
      d += `${d ? 'L' : 'M'}${p.x.toFixed(2)} ${y.toFixed(2)}`;
    }
    routeLines.forEach((p) => p.setAttribute('d', d));
    const h = Math.ceil(maxY + 4);
    routeSvg.setAttribute('viewBox', `0 0 ${ROUTE_W} ${h}`);
    routeSvg.style.height = `${h}px`;
    routeSvg.querySelector('mask')?.setAttribute('height', String(h + 46));
    pins.forEach(({ el, top }) => { el.style.top = `${(yMap(top + PIN_R) - PIN_R).toFixed(2)}px`; });
  };
  /** Re-fit the map to the layout; true when anything moved. Tablets always need it; on desktop it only moves
      anything when the cards differ in height from the Figma layout (DESK_KNOTS), e.g. a longer card title. */
  const LAYOUT_MQ = matchMedia('(min-width: 700px)');
  /* The cards start at least twice the headline → Currently/Previously gap below Currently/Previously (the
     header text is larger relative to the layout on tablets, e.g. iPad mini, and would otherwise run into them) */
  const layoutEl = $('.layout');
  const fitHero = () => {
    const h1 = $('.hero h1'), cols = $('.hero__cols'), c = $('.canvas');
    if (!layoutEl || !h1 || !cols || !c) return;
    layoutEl.style.marginTop = '';
    if (!LAYOUT_MQ.matches) return;
    const z = c.getBoundingClientRect().width / c.offsetWidth || 1;
    const gap = cols.getBoundingClientRect().top - h1.getBoundingClientRect().bottom;
    const push = (cols.getBoundingClientRect().bottom + 2 * gap - layoutEl.getBoundingClientRect().top) / z;
    if (push > 0) layoutEl.style.marginTop = `${push.toFixed(1)}px`;
    // The sidebar starts at the top of the page (styles.css pulls it up by the layout's top)
    let ly = 0;
    for (let n = layoutEl; n; n = n.offsetParent) ly += n.offsetTop;
    layoutEl.style.setProperty('--layout-top', `${ly.toFixed(1)}px`);
    // The page-colour layer behind the header ends where the first Case Study card begins
    const hero = h1.closest('.hero'), card = $('#work .card');
    if (hero && card) {
      let y = 0;
      for (let n = card; n && n !== c; n = n.offsetParent) y += n.offsetTop; // canvas px, ignores the reveal offset
      hero.style.setProperty('--wash-h', `${Math.max(0, y).toFixed(1)}px`);
    }
  };
  const fitTablet = () => {
    fitHero();
    if (!LAYOUT_MQ.matches) return false;
    const prevShift = endShift;
    const k = tabletKnots(); // also updates endShift (LinkedIn can move sideways without any height changing)
    if (k.every((v, i) => Math.abs(v - knots[i]) < 1) && Math.abs(endShift - prevShift) < 0.5) return false;
    knots = k;
    remapRoute();
    clearTimeout(topoTimer);
    topoTimer = setTimeout(remapTopo, 120);
    return true;
  };

  /* ---- Route geometry (s = distance measured from the top of the route) ---- */
  let L = 0;
  const STEP = 2;
  const route = [];
  const sampleRoute = () => {
    L = routePath.getTotalLength();
    route.length = 0;
    for (let s = 0; s <= L; s += STEP) {
      const p = routePath.getPointAtLength(L - s); // path is drawn bottom → top
      route.push({ x: p.x + ROUTE_ORIGIN.x, y: p.y + ROUTE_ORIGIN.y });
    }
  };
  fitTablet();
  sampleRoute();
  const routeAt = (s) => {
    const f = clamp(s, 0, L) / STEP;
    const i = Math.min(route.length - 2, Math.floor(f));
    const t = f - i;
    return { x: lerp(route[i].x, route[i + 1].x, t), y: lerp(route[i].y, route[i + 1].y, t) };
  };
  const nearestS = (x, y) => {
    let best = 0, bd = Infinity;
    route.forEach((p, i) => { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = i; } });
    return best * STEP;
  };

  /* ---- Figma page states (Homepage section: Start / Work / AI Builds / About / End) ---- */
  const START_POSE = { deg: 0 };                          // Figma: heading straight down the route
  const WORK_PIN = { x: 144.617, y: 996.719 };             // Start: on the Work Map Pin, at the top of the route
  const STATE_POINTS = [
    [WORK_PIN.x, WORK_PIN.y],
    [WORK_PIN.x, WORK_PIN.y], // Work — still on the Work Map Pin when the Nav Menu meets the first card      — where the route crosses below the first Case Study row
    [152.996, 3433.813], // AI Builds — on the AI Builds Map Pin
    [216.496, 4077.479], // About     — on the About Map Pin
  ];
  const S_STATES = [];
  let S_BASE = [];
  const setStates = () => {
    S_STATES.length = 0;
    S_STATES.push(...STATE_POINTS.map(([x, y]) => nearestS(x, yMap(y))), L); // + End
    for (let i = 1; i < S_STATES.length; i++) S_STATES[i] = Math.max(S_STATES[i], S_STATES[i - 1] + 1);
    S_BASE = S_STATES.slice();
  };
  setStates();

  /* ---- Monotone lookup: page y → route distance (running max of route y along s) ---- */
  const env = [];
  const fillEnv = () => { env.length = 0; route.forEach((p, i) => env.push(Math.max(p.y, i ? env[i - 1] : -Infinity))); };
  fillEnv();
  /** Tablet: re-fit the map and rebuild the route lookups when the layout's height changed. */
  const refit = () => { if (!fitTablet()) return false; sampleRoute(); setStates(); fillEnv(); return true; };
  const sAtY = (y, lo = 0, hi = L) => {
    let a = Math.round(lo / STEP), b = Math.round(hi / STEP);
    if (y <= env[a]) return lo;
    if (y >= env[b]) return hi;
    while (b - a > 1) { const m = (a + b) >> 1; if (env[m] < y) a = m; else b = m; }
    return clamp((a + (y - env[a]) / ((env[b] - env[a]) || 1)) * STEP, lo, hi);
  };

  /* ---- Layout (all in canvas px; the page may be CSS-zoomed between 1100 and 1460px wide) ----
     Keys — the scroll positions of each state:
       Work / AI Builds / About: the sticky Nav Menu's top lines up with that section's first card
       (Current Position waits on the Work Map Pin until the Work key, then sets off).
       End: bottom of the page.
     Between keys Current Position moves at a steady pace along the route (see buildPace), kept on screen
     and never closer than 32px below the Elevation Graph. */
  // Current Position's dot (20px radius around the route point) stays at least 32px below the Elevation Graph
  const DOT_R = 20, GAP_BELOW_GRAPH = 32, EDGE = 48;
  const canvas = $('.canvas');
  const sidebar = navItems[0].closest('.sidebar');
  const layout = sidebar.parentElement;
  const pageTop = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; }; // ignores transforms
  const M = { zoom: 1, vh: 800, max: 1, navTop: 40, layoutTop: 0, layoutBottom: 1, sidebarH: 0, graphBottom: 0 };
  let keys = [0, 1, 2, 3, 4], pace = [[0, 0], [1, 0]];
  const graphLow = (sc) => { // lowest y the route point may take: the Elevation Graph's bottom edge + 32px + the dot
    const stuck = Math.min(M.navTop, M.layoutBottom - M.sidebarH - sc);
    return Math.max(M.layoutTop - sc, stuck) + M.graphBottom + (GAP_BELOW_GRAPH + 0.5) / M.zoom + DOT_R; // 32 screen px
  };
  const measure = () => {
    M.zoom = parseFloat(getComputedStyle(canvas.parentElement).zoom) || 1; // .page zoom (1100–1460px)
    M.vh = window.innerHeight / M.zoom;
    M.max = Math.max(1, (document.documentElement.scrollHeight - window.innerHeight) / M.zoom);
    M.navTop = parseFloat(getComputedStyle(sidebar).top) || 0;
    M.layoutBottom = pageTop(layout) + layout.offsetHeight;
    M.layoutTop = pageTop(layout) + (parseFloat(getComputedStyle(sidebar).marginTop) || 0); // where the sidebar starts (before it sticks)
    M.sidebarH = sidebar.offsetHeight;
    // Elevation Graph's bottom edge relative to the top of the (sticky) sidebar
    let gb = elevation.offsetHeight;
    for (let n = elevation; n && n !== sidebar; n = n.offsetParent) gb += n.offsetTop;
    M.graphBottom = gb;
    const firstCard = (sec) => $('.card', sec) || sec;
    keys = [
      0,
      pageTop(firstCard(sections[0])) - M.navTop,
      pageTop(firstCard(sections[1])) - M.navTop,
      pageTop(firstCard(sections[2])) - M.navTop,
      M.max,
    ];
    for (let i = 1; i < keys.length; i++) keys[i] = clamp(keys[i], keys[i - 1] + 1, M.max);
    // AI Builds / About Map Pins: Current Position lands on each one as the Nav Menu changes, so a pin must sit
    // at least 32px below the Elevation Graph at that moment. Where the nav and graph are relatively taller (the
    // tablet layouts), the pin slides further along the route until it does.
    for (const i of [2, 3]) {
      S_STATES[i] = Math.max(S_BASE[i], Math.min(sAtY(keys[i] + graphLow(keys[i])), S_BASE[i + 1] - 1));
      const pin = pins[i - 1];
      if (!pin) continue;
      if (S_STATES[i] > S_BASE[i] + 0.5) {
        const p = routeAt(S_STATES[i]);
        pin.el.style.left = `${(p.x - PIN_R).toFixed(2)}px`;
        pin.el.style.top = `${(p.y - PIN_R).toFixed(2)}px`;
      } else {
        pin.el.style.left = '';
        pin.el.style.top = `${(yMap(pin.top + PIN_R) - PIN_R).toFixed(2)}px`;
      }
    }
    // Where each state's point sits in the viewport when its key is reached (End: as far down the
    // route as can be seen at the bottom of the page)
    buildPace();
  };
  const segment = (sc) => {
    for (let i = 0; i < keys.length - 1; i++) if (sc <= keys[i + 1]) return [i, clamp((sc - keys[i]) / (keys[i + 1] - keys[i]), 0, 1)];
    return [keys.length - 2, 1];
  };
  /* Pacing: route distance is linear in scroll — the same distance along the route for every px of scroll —
     between the stops (Start → Work Map Pin → AI Builds Map Pin → About Map Pin → End; Start and Work are both
     on the Work Map Pin, so Current Position holds there until the Nav Menu lines up with the first card). Where a straight line would carry Current Position off the
     screen (or under the Elevation Graph), a bend is added at the edge, so each stretch is the straightest
     path that stays in view: pace = [scroll, route distance] knots, linear in between. */
  const PACE_STOPS = [0, 1, 2, 3, 4]; // indices into keys / S_STATES
  // Current Position is on each section's Map Pin the moment the Nav Menu lines up with that section's first card
  const buildPace = () => {
    const at = PACE_STOPS.map((i) => keys[i]);
    pace = [[at[0], S_STATES[0]]];
    for (let q = 0; q < PACE_STOPS.length - 1; q++) {
      const i0 = PACE_STOPS[q], i1 = PACE_STOPS[q + 1];
      const a = at[q], b = at[q + 1], n = Math.max(2, Math.ceil((b - a) / 8));
      // where the stops themselves sit on screen — the limits relax towards them when they are outside
      const yA = routeAt(S_STATES[i0]).y - a, yB = routeAt(S_STATES[i1]).y - b;
      const sc = [], lo = [], hi = [];
      for (let j = 0; j <= n; j++) {
        const x = a + ((b - a) * j) / n, y = lerp(yA, yB, j / n);
        // Start sits above the Nav Menu; from the Work state on, the dot never comes within 32px of the
        // Elevation Graph (no relaxing towards the stops: each Map Pin already sits clear of it at its key)
        const top = x < keys[1] ? Math.min(EDGE, y) : graphLow(x);
        const bottom = Math.max(M.vh - EDGE, y);
        sc.push(x);
        lo.push(sAtY(x + top));
        hi.push(Math.max(lo[j], sAtY(x + bottom)));
      }
      const fit = (ja, sa, jb, sb) => {
        let worst = 0.5, wj = -1, wv = 0;
        for (let j = ja + 1; j < jb; j++) {
          const v = lerp(sa, sb, (j - ja) / (jb - ja));
          const d = v > hi[j] ? v - hi[j] : v < lo[j] ? lo[j] - v : 0;
          if (d > worst) { worst = d; wj = j; wv = clamp(v > hi[j] ? hi[j] : lo[j], Math.min(sa, sb), Math.max(sa, sb)); }
        }
        if (wj < 0) return;
        fit(ja, sa, wj, wv);
        pace.push([sc[wj], wv]);
        fit(wj, wv, jb, sb);
      };
      fit(0, S_STATES[i0], n, S_STATES[i1]);
      pace.push([b, S_STATES[i1]]);
    }
  };
  /** Route distance for a scroll position (canvas px). */
  const sFor = (sc) => {
    if (sc <= pace[0][0]) return pace[0][1];
    for (let i = 1; i < pace.length; i++) {
      const [x1, s1] = pace[i];
      if (sc <= x1) { const [x0, s0] = pace[i - 1]; return x1 > x0 ? lerp(s0, s1, (sc - x0) / (x1 - x0)) : s1; }
    }
    return pace[pace.length - 1][1];
  };
  // Elevation Graph handle x for a route distance (the same mapping tools/generate-topo.mjs uses,
  // so the readout matches the terrain under Current Position)
  const xForS = (s) => {
    for (let i = 0; i < 4; i++) if (s <= S_STATES[i + 1]) return lerp(X[i], X[i + 1], clamp((s - S_STATES[i]) / (S_STATES[i + 1] - S_STATES[i]), 0, 1));
    return X_MAX;
  };

  /* ---- route-walked (dashed) vs route-unwalked (solid), each over a 2px page-colour outline ---- */
  const setWalked = (w) => {
    const walked = clamp(w, 0, L);
    const unwalked = L - walked;
    // path runs bottom → top, so the unwalked part is [0, L − walked] and the walked part is the rest
    routePath.style.strokeDasharray = routeOutline.style.strokeDasharray = `${unwalked} ${L + 20}`;
    walkedMaskPath.style.strokeDasharray = `0 ${unwalked} ${walked + 20} 0`;
  };


  /* ======================================================================
     Mobile (≤ 699px, Figma 286:6671 start · 286:7057 cards · 286:7524 About · 286:7800 end)
     A horizontal journey: swipe left from the hero through the cards to the end screen.
     - The hero headline is pushed left and fades; cards slide in from the right, one per swipe.
     - Current Position holds still and the map (turned 90° so the route runs left → right) moves
       under it. The map is enlarged when needed so it always fills the screen.
     - At the end the map turns so Current Position points down at the contact text and buttons.
     - The Elevation Graph folds away in About, and everywhere on screens ≤ 740px tall.
     ====================================================================== */
  const MOBILE_MQ = matchMedia('(max-width: 699px)');
  MOBILE_MQ.addEventListener('change', () => location.reload());
  if (MOBILE_MQ.matches) { initMobile(); return; }

  function initMobile() {
    const root = document.documentElement;
    root.classList.add('is-mobile');
    // 8-point grid
    const G = 8, GUTTER = 12, CP_SCALE = 0.653; // cards sit 12px off the bottom (Figma 508:184449)
    matchMedia('(max-height: 667px)').addEventListener('change', () => location.reload());
    const SHORT = matchMedia('(max-height: 600px)'); // very short screens: no Elevation Graph (Figma 505:183088 keeps it at 667px)

    // ---------- Map world: the phone's own route, topographic map and pins (Figma 300:3361) ----------
    // Drawn across the whole horizontal layout at 390 × 844 ("design px"): x runs with the track, so the map
    // scrolls with the cards, and Current Position rides the route at a steady pace, centred at each stop.
    // Other phones stretch it: x so the hero and end screen centres land on theirs, y by the screen height.
    // tools/generate-topo-mobile.mjs builds assets/img/topo-mobile.svg from this route and the Elevation Graph.
    // Design px: 375-wide screens side by side (end screen at x 3750). The route's height on screen depends on the
    // screen's height: its top is at y 183.76 on a 667px screen and 254.19 on an 800px one (in between and beyond:
    // along the same line). Route y, pins and the map are measured from the route's top.
    const M_W = 375, M_END = 3750;
    // Screens up to 667px tall use the short-screen route; taller screens their own (Figma 538:2388), which starts
    // at the same place on an 800px screen. Its start sits at y 229.2 on a 667px screen and 297.67 on an 800px one.
    const M_TALL = window.innerHeight > 667;
    const M_ROUTE_ORIGIN = { x: M_TALL ? 179.7004 : 183.7004, y: 0 }; // the route vector's top-left (y: from the route top)
    const M_START_Y = M_TALL ? 85.6545 : 45.4448;                 // route start, below the route top
    const mRouteTop = (vh) => 229.2091 + ((vh - 667) * (297.6724 - 229.2091)) / (800 - 667) - M_START_Y;
    const M_ROUTE_D_SHORT = 'M 3757.48974609375 98.30538177490234 C 3757.317133322358 96.89084434509277 3756.9838710427284 96.16966420412064 3756.5888671875 95.37895202636719 C 3754.793775320053 91.94191026687622 3753.2340126037598 88.46376037597656 3750.994873046875 83.70533752441406 C 3748.700094461441 78.50258255004883 3747.20165848732 73.55021262168884 3745.08251953125 70.60358428955078 C 3743.1319172382355 67.89130353927612 3740.983398914337 63.07668924331665 3734.3896484375 55.91932678222656 C 3730.3883476257324 51.576008319854736 3723.004698753357 45.2099027633667 3708.548828125 35.217918395996094 C 3705.1862964630127 32.89371657371521 3698.9906454086304 27.676788806915283 3688.427001953125 22.502595901489258 C 3681.4294848442078 19.075132131576538 3676.4307017326355 16.433026790618896 3672.298583984375 14.823890686035156 C 3664.971534729004 11.970578908920288 3655.2037477493286 7.444993495941162 3649.703857421875 6.333638668060303 C 3638.904272079468 4.151382207870483 3627.0077695846558 2.593545079231262 3612.53857421875 1.0507224798202515 C 3606.6287751197815 0.4205719232559204 3602.861346244812 -0.06440199399366975 3591.857177734375 0.006981824990361929 C 3582.2981386184692 0.06899111857637763 3565.1450338363647 0.2767380475997925 3550.612060546875 1.2230205535888672 C 3536.0790872573853 2.169303059577942 3524.5195384025574 3.8265588879585266 3517.30419921875 4.804645538330078 C 3507.3140029907227 6.15888237953186 3494.147349357605 8.02859878540039 3482.630615234375 8.938643455505371 C 3471.1867904663086 9.842926919460297 3460.8364725112915 10.974346578121185 3453.7392578125 11.34162712097168 C 3444.90025806427 11.799044966697693 3437.467992782593 12.505091607570648 3429.040283203125 13.048044204711914 C 3423.170774459839 13.426185488700867 3414.2474479675293 13.833765864372253 3396.577392578125 15.723902702331543 C 3378.9073371887207 17.614039540290833 3353.2593202590942 20.825029134750366 3339.91357421875 22.6292667388916 C 3325.522770881653 24.574787735939026 3322.6977920532227 24.68323850631714 3319.618896484375 25.14842987060547 C 3317.1918404102325 25.515134572982788 3309.9611988067627 26.3410285115242 3283.586181640625 26.765363693237305 C 3263.233253479004 27.092812329530716 3229.5645694732666 27.386626169085503 3212.405517578125 27.568696975708008 C 3195.2464656829834 27.750767782330513 3194.616249501705 27.819027453660965 3193.986083984375 27.887287139892578 L 3190.95361328125 27.928064346313477 C 3166.0898761749268 28.97135829925537 3160.843660593033 30.456366658210754 3157.19189453125 31.21068000793457 C 3143.0029697418213 34.14156198501587 3120.0606842041016 40.62800121307373 3105.52490234375 39.23227310180664 C 3090.7123699188232 37.80997145175934 3069.928385734558 36.14300101995468 3057.6455078125 35.209835052490234 C 3052.852482318878 34.845694959163666 3025.9489402770996 32.19839072227478 2987.711669921875 34.43781661987305 C 2968.759754180908 35.547765374183655 2959.8623476028442 38.6097149848938 2952.07568359375 40.715309143066406 C 2946.657220363617 42.18051731586456 2922.1689071655273 42.51568269729614 2885.13818359375 45.64087677001953 C 2860.5389366149902 47.71692109107971 2839.6120071411133 50.398160457611084 2817.921630859375 48.03130340576172 C 2798.2309246063232 45.88265061378479 2786.5453095436096 44.3642458319664 2781.75537109375 43.611732482910156 C 2757.535297393799 39.80668807029724 2718.796096801758 34.91427946090698 2710.66064453125 32.14221954345703 C 2703.0142345428467 29.536795139312744 2681.6046447753906 23.899874687194824 2648.30517578125 25.64141082763672 C 2636.27002620697 26.27083969116211 2628.287964820862 28.55292159318924 2617.71533203125 27.667198181152344 C 2608.7369899749756 26.91503667831421 2600.2436752319336 24.584609150886536 2573.047119140625 26.00678253173828 C 2560.649758338928 26.655070304870605 2549.10125541687 30.709787368774414 2535.129638671875 28.218332290649414 C 2515.7844467163086 24.768646955490112 2500.8846368789673 20.66340672969818 2488.99951171875 19.158567428588867 C 2479.334798812866 17.934866428375244 2466.119221687317 13.963910818099976 2455.688232421875 16.12727165222168 C 2446.1130237579346 18.11314570903778 2433.869209289551 25.589576721191406 2376.2802734375 29.366098403930664 C 2355.353126525879 30.738442301750183 2330.585096359253 30.877941131591797 2305.288818359375 33.542999267578125 C 2254.7063064575195 38.87205743789673 2227.233310699463 42.55956017971039 2221.192626953125 43.534934997558594 C 2211.975971221924 45.02312648296356 2202.5559391975403 46.45050060749054 2194.67333984375 47.23600387573242 C 2179.22785282135 48.775151014328 2150.7621994018555 47.72559881210327 2119.025390625 40.15742492675781 C 2098.6346759796143 35.29491710662842 2075.7377529144287 28.58709454536438 2046.1685791015625 26.754718780517578 C 2032.6708154678345 25.918274223804474 2019.6369400024414 22.36981773376465 2003.0693359375 31.946908950805664 C 1990.122272491455 39.431105613708496 1962.6632747650146 56.835025787353516 1933.8817138671875 62.64041519165039 C 1876.1283226013184 74.28957176208496 1865.5436325073242 78.52346765995026 1851.8070068359375 76.7022476196289 C 1824.7916564941406 73.12051653862 1812.2890224456787 71.19030606746674 1799.5838623046875 70.0430908203125 C 1771.2365798950195 67.48346662521362 1738.5669136047363 62.640156269073486 1718.2952880859375 69.1250228881836 C 1704.2923917770386 73.60453128814697 1687.7767715454102 80.0992910861969 1668.5501708984375 83.32259368896484 C 1626.3505325317383 90.39728212356567 1609.669843673706 93.38019624352455 1588.336181640625 93.18993377685547 C 1553.4508094787598 92.87881150841713 1543.324312210083 94.85882425308228 1526.1998291015625 89.88447570800781 C 1510.1659679412842 85.22693252563477 1492.1359746456146 79.71438038349152 1489.8272705078125 78.70238494873047 L 1482.8963623046875 76.35812377929688 C 1469.575927734375 72.09041595458984 1454.2310791015625 64.11626052856445 1443.46875 59.56631088256836 C 1424.042236328125 51.353397369384766 1404.907470703125 44.51793098449707 1394.40185546875 38.421875 C 1386.60400390625 33.89700984954834 1378.381103515625 27.513973712921143 1359.05419921875 30.9892578125 C 1344.1392822265625 33.671202659606934 1333.0865478515625 42.46443176269531 1321.66796875 44.02753829956055 C 1312.7252197265625 45.251726150512695 1300.3604736328125 43.00258255004883 1288.7490234375 52.1411018371582 C 1281.7645263671875 57.63810348510742 1275.173828125 62.13663101196289 1263.5751953125 67.35008239746094 C 1252.218994140625 72.45457458496094 1232.9241943359375 77.527587890625 1216.08984375 76.91609191894531 C 1199.495849609375 76.31332778930664 1176.4661865234375 74.20521545410156 1166.14111328125 70.48478698730469 C 1159.08154296875 67.94102478027344 1152.2705078125 64.57697677612305 1144.263671875 61.64779281616211 C 1134.4951171875 58.07413101196289 1109.82568359375 48.09605407714844 1098.677734375 39.63075256347656 C 1091.8990478515625 34.48325824737549 1082.5438232421875 30.837461471557617 1074.365234375 28.496082305908203 C 1063.6376953125 25.424973011016846 1030.8526000976562 19.503511905670166 1013.31689453125 23.951770782470703 C 1004.3439331054688 26.227928638458252 995.8261108398438 31.720672607421875 986.6640625 30.870315551757812 C 978.0350341796875 30.069432258605957 971.1161499023438 23.510806918144226 960.6552734375 23.685165405273438 C 939.9343872070312 24.030534148216248 919.1618041992188 27.42436122894287 906.69677734375 31.357662200927734 C 892.3088989257812 35.897701263427734 878.6365966796875 40.01063537597656 857.57275390625 52.11865234375 C 845.8895263671875 58.8344612121582 832.7115478515625 61.92852020263672 823.532958984375 67.99378967285156 C 816.283935546875 72.78398513793945 795.9527587890625 77.87569046020508 755.78076171875 66.34794616699219 C 716.403076171875 55.04813003540039 702.1100463867188 48.93327331542969 681.41552734375 50.68165588378906 L 679.818115234375 50.81637954711914 C 666.4735107421875 51.940805435180664 649.2674560546875 53.39058494567871 639.69384765625 55.99467849731445 C 632.2006225585938 58.03289031982422 620.7474365234375 58.211891174316406 597.451171875 61.26308059692383 C 585.5966796875 62.815704345703125 570.868408203125 68.01787185668945 555.294677734375 66.76162719726562 C 545.6465454101562 65.98336791992188 536.56298828125 65.12495422363281 526.66015625 58.6484489440918 C 515.6683349609375 51.45974349975586 509.2357482910156 44.213003158569336 502.036376953125 40.53760528564453 C 490.133056640625 34.46077060699463 471.84100341796875 23.71857738494873 458.37841796875 25.12247085571289 C 443.56201171875 26.667543411254883 426.9596862792969 31.31608295440674 415.799560546875 37.51153564453125 C 407.2117919921875 42.27896976470947 397.0743408203125 44.43490791320801 383.714111328125 47.64399719238281 C 374.5817565917969 49.837562561035156 366.0952453613281 51.995819091796875 353.8642578125 58.4578857421875 C 343.2629089355469 64.05896377563477 337.4859619140625 73.46017074584961 330.426513671875 75.14732360839844 C 321.8294677734375 77.20195007324219 310.9093017578125 81.03678512573242 301.833740234375 79.57559204101562 C 291.4851989746094 77.90944290161133 279.7337341308594 71.76632690429688 270.325927734375 68.7283935546875 C 253.2048797607422 63.19973373413086 234.06796264648438 56.26111602783203 223.462158203125 55.4383659362793 C 192.43711853027344 53.031578063964844 152.66664123535156 53.46856117248535 143.716796875 54.6080322265625 C 135.4723663330078 55.657691955566406 127.010498046875 57.7880859375 115.522216796875 59.26921081542969 C 105.6593246459961 60.5407829284668 96.25440979003906 62.49748611450195 87.280517578125 63.82497787475586 C 78.69864654541016 65.09447860717773 69.47052001953125 65.18719482421875 61.22900390625 63.57437515258789 C 49.38987350463867 61.25752639770508 41.40848731994629 59.34749984741211 31.721923828125 56.85087585449219 C 16.5733585357666 52.946468353271484 3.54534912109375 47.76045227050781 0 45.44484329223633';
    const M_ROUTE_D_TALL = 'M 3757.48974609375 138.5150604248047 C 3757.317138671875 137.10052490234375 3756.98388671875 136.37933349609375 3756.5888671875 135.588623046875 C 3754.793701171875 132.15158081054688 3753.234130859375 128.67343139648438 3750.994873046875 123.91500854492188 C 3748.7001953125 118.71225357055664 3747.20166015625 113.75988388061523 3745.08251953125 110.8132553100586 C 3743.1318359375 108.1009750366211 3740.9833984375 103.28636169433594 3734.3896484375 96.12899780273438 C 3730.388427734375 91.78567886352539 3723.004638671875 85.41957378387451 3708.548828125 75.4275894165039 C 3705.186279296875 73.1033878326416 3698.99072265625 67.88645792007446 3688.427001953125 62.71226501464844 C 3682.6381392478943 59.876834869384766 3678.3408203125 58.439186096191406 3676.130126953125 57.770172119140625 C 3668.810302734375 55.3304328918457 3662.5968017578125 53.336700439453125 3653.8681640625 51.51515579223633 C 3636.376953125 50.650535583496094 3619.78173828125 54.69547653198242 3592.33740234375 50.81903839111328 C 3560.866455078125 46.37385940551758 3534.5872802734375 38.583988189697266 3518.474609375 34.50259017944336 C 3511.4866943359375 32.73251724243164 3503.6026611328125 31.710268020629883 3469.9755859375 31.34845542907715 C 3440.6456298828125 31.032878875732422 3387.8721923828125 30.952070236206055 3359.74853515625 30.1384220123291 C 3328.2215576171875 29.2263126373291 3319.990234375 29.04234504699707 3312.18017578125 28.06507682800293 C 3301.6107788085938 26.742530822753906 3286.8285522460938 27.46070671081543 3276.192138671875 28.864524841308594 C 3268.818359375 29.83773422241211 3254.7432250976562 34.54957580566406 3211.156494140625 24.623924255371094 C 3176.90625 16.824398040771484 3155.1130981445312 10.392992973327637 3145.749267578125 8.56201171875 C 3132.929443359375 6.0552568435668945 3114.0777587890625 1.1309550181031227 3092.34228515625 0.06847766786813736 C 3079.4049682617188 -0.5639243945479393 3058.3519287109375 3.308730125427246 3029.72412109375 6.537195682525635 C 3016.9046630859375 7.982893943786621 2996.4022216796875 10.063937187194824 2976.29638671875 11.184281349182129 C 2956.1905517578125 12.304625511169434 2937.0527954101562 12.743630409240723 2920.083740234375 12.116717338562012 C 2888.7177734375 10.957918167114258 2868.6072998046875 7.980991363525391 2855.94189453125 7.5463643074035645 C 2840.9954223632812 7.033458709716797 2831.1956787109375 7.235934257507324 2827.6806640625 7.490048408508301 C 2817.7672119140625 8.206730842590332 2802.30908203125 13.165788650512695 2788.19677734375 16.735450744628906 C 2773.6009216308594 20.427425384521484 2766.797119140625 22.282028198242188 2741.972412109375 25.93024444580078 C 2718.5445556640625 29.373180389404297 2701.995361328125 32.1638298034668 2692.54736328125 35.25178527832031 C 2665.8905639648438 43.964195251464844 2652.2722778320312 48.0260009765625 2641.440673828125 50.285064697265625 C 2631.0499877929688 52.452171325683594 2616.7890625 55.95838165283203 2603.892333984375 56.47018051147461 C 2585.101837158203 57.21586990356445 2572.7916870117188 56.31367492675781 2540.478515625 51.33013153076172 C 2503.5973205566406 45.6420783996582 2494.7521057128906 43.60940170288086 2486.140625 44.04532241821289 C 2472.927932739258 44.71415710449219 2465.192886352539 46.78528594970703 2458.32470703125 48.51570510864258 C 2447.801803588867 51.16691970825195 2422.7461471557617 57.146175384521484 2395.453125 61.68238830566406 C 2380.5379180908203 64.1613540649414 2369.011787414551 65.54232025146484 2359.456787109375 66.64433288574219 C 2330.2181186676025 70.01654052734375 2336.5834350585938 68.83714628219604 2309.690185546875 71.80712127685547 C 2282.7969360351562 74.77709627151489 2227.2333984375 82.76923179626465 2221.192626953125 83.7446060180664 C 2211.97607421875 85.23279762268066 2202.555908203125 86.66017532348633 2194.67333984375 87.4456787109375 C 2179.227783203125 88.98482513427734 2150.76220703125 87.93527030944824 2119.025390625 80.36709594726562 C 2098.634765625 75.50458812713623 2075.73779296875 68.79676151275635 2046.1685791015625 66.96438598632812 C 2032.6707763671875 66.12794137001038 2019.636962890625 62.57948684692383 2003.0693359375 72.15657806396484 C 1990.122314453125 79.64077472686768 1962.663330078125 97.0447006225586 1933.8817138671875 102.85009002685547 C 1876.1282958984375 114.49924850463867 1865.5435791015625 118.73313903808594 1851.8070068359375 116.91191864013672 C 1824.7916259765625 113.3301887512207 1812.2890625 111.39997863769531 1799.5838623046875 110.25276184082031 C 1771.236572265625 107.6931381225586 1738.56689453125 102.84982681274414 1718.2952880859375 109.3346939086914 C 1704.2923583984375 113.81420135498047 1687.7767333984375 120.30896377563477 1668.5501708984375 123.53226470947266 C 1626.3505859375 130.6069564819336 1609.6697998046875 133.58987426757812 1588.336181640625 133.3996124267578 C 1553.4508056640625 133.08849334716797 1543.3243408203125 135.06849670410156 1526.1998291015625 130.09414672851562 C 1510.166015625 125.43660354614258 1492.135986328125 119.92405319213867 1489.8272705078125 118.91205596923828 L 1482.8963623046875 116.56779479980469 C 1469.575927734375 112.30008697509766 1454.2310791015625 104.32593536376953 1443.46875 99.77598571777344 C 1424.042236328125 91.56307220458984 1404.907470703125 84.72760200500488 1394.40185546875 78.63154602050781 C 1386.60400390625 74.10668087005615 1378.381103515625 67.72364473342896 1359.05419921875 71.19892883300781 C 1344.1392822265625 73.88087368011475 1333.0865478515625 82.67410659790039 1321.66796875 84.23721313476562 C 1312.7252197265625 85.46140098571777 1300.3604736328125 83.2122573852539 1288.7490234375 92.35077667236328 C 1281.7645263671875 97.8477783203125 1275.173828125 102.3463020324707 1263.5751953125 107.55975341796875 C 1252.218994140625 112.66424560546875 1232.9241943359375 117.73725891113281 1216.08984375 117.12576293945312 C 1199.495849609375 116.52299880981445 1176.4661865234375 114.41488647460938 1166.14111328125 110.6944580078125 C 1159.08154296875 108.15069580078125 1152.2705078125 104.78665161132812 1144.263671875 101.85746765136719 C 1134.4951171875 98.28380584716797 1109.82568359375 88.30572509765625 1098.677734375 79.84042358398438 C 1091.8990478515625 74.6929292678833 1082.5438232421875 71.04712867736816 1074.365234375 68.70574951171875 C 1063.6376953125 65.63464021682739 1030.8525390625 59.71317911148071 1013.31689453125 64.16143798828125 C 1004.3439331054688 66.4375958442688 995.8261108398438 71.93034362792969 986.6640625 71.07998657226562 C 978.0350341796875 70.27910327911377 971.1161499023438 63.72047793865204 960.6552734375 63.89483642578125 C 939.9343872070312 64.24020516872406 919.1618041992188 67.63402843475342 906.69677734375 71.56732940673828 C 892.3088989257812 76.10736846923828 878.6365966796875 80.22030639648438 857.57275390625 92.32832336425781 C 845.8895263671875 99.04413223266602 832.7115478515625 102.13819122314453 823.532958984375 108.20346069335938 C 816.283935546875 112.99365615844727 795.9527587890625 118.08536148071289 755.78076171875 106.5576171875 C 716.403076171875 95.2578010559082 702.1100463867188 89.1429443359375 681.41552734375 90.89132690429688 L 679.818115234375 91.02605438232422 C 666.4735107421875 92.15048027038574 649.2674560546875 93.60025978088379 639.69384765625 96.20435333251953 C 632.2006225585938 98.2425651550293 620.7474365234375 98.42156600952148 597.451171875 101.4727554321289 C 585.5966796875 103.0253791809082 570.868408203125 108.22754287719727 555.294677734375 106.97129821777344 C 545.6465454101562 106.19303894042969 536.56298828125 105.33462905883789 526.66015625 98.85812377929688 C 515.6683349609375 91.66941833496094 509.2357482910156 84.42267417907715 502.036376953125 80.74727630615234 C 490.133056640625 74.67044162750244 471.84100341796875 63.92824459075928 458.37841796875 65.33213806152344 C 443.56201171875 66.87721037864685 426.9596862792969 71.52575397491455 415.799560546875 77.72120666503906 C 407.2117919921875 82.48864078521729 397.0743408203125 84.64457893371582 383.714111328125 87.85366821289062 C 374.5817565917969 90.04723358154297 366.0952453613281 92.20549011230469 353.8642578125 98.66755676269531 C 343.2629089355469 104.26863479614258 337.4859619140625 113.66984176635742 330.426513671875 115.35699462890625 C 321.8294677734375 117.41162109375 310.9093017578125 121.24645614624023 301.833740234375 119.78526306152344 C 291.4851989746094 118.11911392211914 279.7337341308594 111.97599792480469 270.325927734375 108.93806457519531 C 253.2048797607422 103.40940475463867 234.06796264648438 96.47079086303711 223.462158203125 95.64804077148438 C 192.43711853027344 93.24125289916992 152.66664123535156 93.67823219299316 143.716796875 94.81770324707031 C 135.4723663330078 95.86736297607422 127.010498046875 97.99775695800781 115.522216796875 99.4788818359375 C 105.6593246459961 100.75045394897461 96.25440979003906 102.70716094970703 87.280517578125 104.03465270996094 C 78.69864654541016 105.30415344238281 69.47052001953125 105.39686965942383 61.22900390625 103.78404998779297 C 49.38987350463867 101.46720123291016 41.408485412597656 99.55717086791992 31.721923828125 97.060546875 C 16.5733585357666 93.1561393737793 3.54534912109375 87.97012710571289 0 85.6545181274414';
    const M_ROUTE_D = M_TALL ? M_ROUTE_D_TALL : M_ROUTE_D_SHORT;
    const M_PINS = { work: [178.82, 16.83], 'ai-builds': [1687.5, 82.31], about: [2814.5, 27.31] }; // pin centres
    const M_START = { x: 178.82, y: 16.83 };                       // Current Position at Start: on the Work pin
    const M_TOPO = { x0: -200, x1: 4325, y0: -500, y1: 700 };       // topo-mobile(-tall).svg extent (y from the route top)
    const M_END_GAP = 68;                                          // contact text under the route's end
    const NS = 'http://www.w3.org/2000/svg';
    const world = document.createElement('div');
    world.className = 'mworld';
    world.setAttribute('aria-hidden', 'true');
    world.innerHTML = `<img class="mworld__topo" src="assets/img/topo-mobile${M_TALL ? '-tall' : ''}.svg" alt="">
      <svg class="mroute" xmlns="${NS}">
        <defs><mask id="mroute-walked" maskUnits="userSpaceOnUse"><path class="mroute__mask"/></mask></defs>
        <path class="mroute__outline mroute__outline--ahead"/>
        <g mask="url(#mroute-walked)"><path class="mroute__outline mroute__outline--walked"/><path class="mroute__line mroute__line--walked"/></g>
        <path class="mroute__line mroute__line--ahead"/>
      </svg>
      ${Object.keys(M_PINS).map((k) => `<img class="mpin" data-mpin="${k}" src="assets/img/pin-${k}.svg" alt="">`).join('')}`;
    document.body.prepend(world);
    document.body.append(pos);
    pos.classList.add('is-mobile');
    const mTopo = $('.mworld__topo', world), mSvg = $('.mroute', world);
    const mPaths = $$('path:not(.mroute__mask)', mSvg), mMask = $('.mroute__mask', mSvg);
    const mAhead = $$('.mroute__line--ahead, .mroute__outline--ahead', mSvg);
    // Route samples in design px, start → end (the vector is drawn end → start)
    const mRoute = (() => {
      const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
      svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      path.setAttribute('d', M_ROUTE_D); svg.append(path); document.body.append(svg);
      const len = path.getTotalLength(), pts = [];
      for (let d = 0; d <= len; d += 2) { const p = path.getPointAtLength(len - d); pts.push([p.x + M_ROUTE_ORIGIN.x, p.y + M_ROUTE_ORIGIN.y]); }
      svg.remove();
      const envX = []; pts.forEach(([x], i) => envX.push(Math.max(x, i ? envX[i - 1] : -Infinity))); // x only moves forward
      return { pts, envX };
    })();
    /** Fractional sample index where the route reaches design x. */
    const mIndexAtX = (x) => {
      const e = mRoute.envX; let a = 0, b = e.length - 1;
      if (x <= e[0]) return 0;
      if (x >= e[b]) return b;
      while (b - a > 1) { const m = (a + b) >> 1; if (e[m] < x) a = m; else b = m; }
      return a + (x - e[a]) / ((e[b] - e[a]) || 1);
    };

    // ---------- Horizontal track: hero → cards → end ----------
    // About cards sit in two columns on desktop; phones show them About, Adventures, Hosting, Hobbies
    const cards = $$('.content .card').sort((a, b) => (sections.findIndex((s) => s.contains(a)) - sections.findIndex((s) => s.contains(b))) || ((Number(a.dataset.mOrder) || 0) - (Number(b.dataset.mOrder) || 0)));
    cards.forEach((c) => { c.dataset.section = String(sections.findIndex((s) => s.contains(c))); c.classList.remove('reveal', 'is-revealed'); });
    const sectionIndex = (c) => Number(c.dataset.section);
    const firstOf = [0, 1, 2].map((k) => cards.findIndex((c) => sectionIndex(c) === k));
    const ABOUT = 2;

    const scroller = document.createElement('div');
    scroller.className = 'htrack';
    scroller.setAttribute('aria-label', 'Portfolio — swipe left to continue');
    const row = document.createElement('div');
    row.className = 'htrack__row';
    const heroPanel = document.createElement('section');
    heroPanel.className = 'hpanel hpanel--hero';
    const hero = $('.hero');
    heroPanel.append(hero);
    // Phones: no logo (the top bar fills the top edge)
    $('.site-logo')?.remove();
    // A page-colour wash over the map behind the headline (Figma "Gradient BG"). It sits in the map layer, right
    // on top of the topographic map, so the route, Map Pins, Current Position and the swipe hint stay above it,
    // and it moves with the map, so it slides away with the first screen.
    const wash = document.createElement('div');
    wash.className = 'hpanel__wash';
    wash.setAttribute('aria-hidden', 'true');
    $('.mworld__topo', world).after(wash);
    // Case Study card details (Date · Status · Platform · Client): one row when they fit, else two per row
    const fitMeta = () => $$('.case-card__meta').forEach((m) => {
      m.classList.remove('is-wrapped');
      if (m.scrollWidth > m.clientWidth + 1) m.classList.add('is-wrapped');
    });
    requestAnimationFrame(fitMeta);
    document.fonts?.ready.then(fitMeta);
    window.addEventListener('resize', fitMeta);
    const hint = document.createElement('div');
    hint.className = 'hswipe';
    hint.setAttribute('aria-hidden', 'true');
    hint.innerHTML = '<span class="hswipe__track"><span class="hswipe__dot"></span></span><span class="hswipe__label t-strong-sm">Swipe left</span>';
    heroPanel.append(hint);
    const footer = $('.footer');
    const liHref = footer.querySelector('a[target="_blank"]')?.getAttribute('href') || '#';
    const email = footer.querySelector('[data-copy-email]')?.dataset.copyEmail || '';
    const endPanel = document.createElement('section');
    endPanel.className = 'hpanel hpanel--end';
    endPanel.setAttribute('aria-label', 'Contact');
    endPanel.innerHTML = `
      <div class="hend">
        <p class="hend__name t-h2">Robyn Dang</p>
        <p class="hend__note t-md">Built with Figma &amp; Claude Code</p>
        <div class="hend__actions">
          <a class="btn btn--fill btn--primary t-button" href="${liHref}" target="_blank" rel="noopener noreferrer">View LinkedIn<span class="sr-only"> (opens in a new tab)</span></a>
          <button class="btn btn--fill btn--primary t-button" type="button" data-copy-email="${email}">Copy Email</button>
        </div>
      </div>`;
    row.append(heroPanel, ...cards, endPanel);
    scroller.append(row);
    $('.page').append(scroller);

    const sidebarEl = $('.sidebar'), navEl = $('.nav-menu', sidebarEl);
    document.body.append(sidebarEl); // the header stays; the rest of the desktop layout is hidden
    // Drag handle under the header: swipe down to open the Elevation Graph (even where it's folded away),
    // swipe up to fold it; a tap toggles. The choice holds until the page changes section.
    const mhandle = document.createElement('button');
    mhandle.className = 'mhandle';
    mhandle.type = 'button';
    mhandle.setAttribute('aria-label', 'Show or hide the Elevation Graph');
    sidebarEl.append(mhandle);
    let manualOpen = null, autoAtManual = null, lastAuto = false;
    const setManual = (open) => { manualOpen = open; autoAtManual = lastAuto; render(); };
    mhandle.addEventListener('pointerdown', (e) => {
      const y0 = e.clientY;
      try { mhandle.setPointerCapture(e.pointerId); } catch {}
      const up = (ev) => {
        mhandle.removeEventListener('pointerup', up);
        mhandle.removeEventListener('pointercancel', up);
        const dy = ev.clientY - y0;
        if (dy > 12) setManual(true); else if (dy < -12) setManual(false); else setManual(compact);
      };
      mhandle.addEventListener('pointerup', up);
      mhandle.addEventListener('pointercancel', up);
    });
    mhandle.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setManual(compact); } });
    const chart = $('.elevation__chart', elevation), layer = $('.elevation__layer', elevation);
    const handle = $('.elevation__handle', elevation);
    const MM = {};

    let compact = null;
    const setCompact = (on) => { if (on !== compact) { compact = on; root.classList.toggle('m-compact', on); } };


    const MEDIA = '.carousel__viewport, .case-card__img, .ai-card__img, .about-card__img';

    // Elevation Graph: the Figma mobile artwork (358 × 34 line) instead of stretching the desktop one
    const [inFill, inStroke] = $$('.elevation__layer:not(.elevation__layer--active) img', elevation);
    const [acFill, acStroke] = $$('.elevation__layer--active img', elevation);
    inFill.src = 'assets/img/elev-m-fill-inactive.svg';
    inStroke.src = 'assets/img/elev-m-stroke-inactive.svg';
    acFill.src = 'assets/img/elev-m-fill-active.svg';
    acStroke.src = 'assets/img/elev-m-stroke-active.svg';
    $('.elevation__handle-line', elevation).src = 'assets/img/elev-m-handle-line.svg';
    // Height of the mobile line at a given x (art px), sampled from its stroke path
    let mLine = null;
    fetch('assets/img/elev-m-stroke-inactive.svg').then((r) => r.text()).then((txt) => {
      const d = (txt.match(/ d="([^"]+)"/) || [])[1];
      if (!d) return;
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
      svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      path.setAttribute('d', d); svg.append(path); document.body.append(svg);
      const len = path.getTotalLength(), pts = [];
      for (let i = 0; i <= 900; i++) pts.push(path.getPointAtLength((len * i) / 900));
      svg.remove();
      pts.sort((p, q) => p.x - q.x);
      mLine = { pts, w: 358.572 };
      render();
    }).catch(() => {});
    const mLineY = (ax) => {
      const p = mLine.pts;
      let j = p.findIndex((q) => q.x >= ax);
      if (j <= 0) return p[Math.max(0, j)].y;
      return lerp(p[j - 1].y, p[j].y, (ax - p[j - 1].x) / ((p[j].x - p[j - 1].x) || 1));
    };

    const measure = () => {
      MM.vw = root.clientWidth;
      MM.vh = window.innerHeight;
      root.style.setProperty('--mvh', `${MM.vh}px`);
      MM.short = SHORT.matches;
      MM.navH = navEl.offsetHeight + mhandle.offsetHeight; // compact header = nav + drag handle
      if (!MM.graphH || !compact) MM.graphH = elevation.offsetHeight || MM.graphH || 112;
      MM.headFull = MM.short ? MM.navH : MM.navH + MM.graphH;
      root.style.setProperty('--mhead', `${MM.headFull}px`);
      const headOf = () => (MM.short ? MM.navH : MM.headFull);

      // Cards: one gutter from the left and the bottom; the next card peeks one gutter in from the right.
      // About card = portrait card height. Cards too tall for the space give up media height.
      cards.forEach((c) => { c.style.height = ''; const m = c.querySelector(MEDIA); if (m) { m.style.height = ''; m.style.aspectRatio = ''; } });
      const portrait = cards.find((c) => c.matches('.social-card') && c.querySelector('.carousel--portrait'));
      const aboutCard = cards.find((c) => c.matches('.about-card'));
      if (aboutCard && portrait) aboutCard.style.height = `${portrait.offsetHeight}px`;
      cards.forEach((c) => {
        const room = MM.vh - GUTTER - (headOf(c) + 8 * G); // keep 64px over the card for Current Position
        const over = c.offsetHeight - room;
        if (over > 0) {
          const m = c.querySelector(MEDIA);
          if (m) { const hgt = Math.max(8 * G, m.offsetHeight - over); m.style.aspectRatio = 'auto'; m.style.height = `${hgt}px`; } // read before unpinning the shape
          if (c === aboutCard) c.style.height = `${room}px`;
        }
      });

      // Snap positions
      MM.snap = cards.map((c) => Math.round(c.offsetLeft - (MM.vw - c.offsetWidth) / 2)); // centred
      MM.endX = endPanel.offsetLeft;
      MM.max = scroller.scrollWidth - MM.vw;

      // Mobile map: design px → track px (x: hero centre → end screen centre; y: screen height)
      MM.ax = MM.endX > 0 ? MM.endX / M_END : MM.ax || 1; // (0 while the page is leaving the phone layout)
      MM.rTop = mRouteTop(MM.vh);
      const tx = (x) => MM.vw / 2 + (x - M_W / 2) * MM.ax, ty = (y) => y + MM.rTop;
      MM.pts = mRoute.pts.map(([x, y]) => [tx(x), ty(y)]);
      MM.cum = [0];
      for (let i = 1; i < MM.pts.length; i++) MM.cum.push(MM.cum[i - 1] + Math.hypot(MM.pts[i][0] - MM.pts[i - 1][0], MM.pts[i][1] - MM.pts[i - 1][1]));
      MM.len = MM.cum[MM.cum.length - 1];
      const d = MM.pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
      mPaths.forEach((p) => p.setAttribute('d', d));
      mMask.setAttribute('d', d);
      const left = tx(M_TOPO.x0), right = tx(M_TOPO.x1);
      mSvg.setAttribute('width', String(Math.ceil(right))); mSvg.setAttribute('height', String(MM.vh));
      mSvg.setAttribute('viewBox', `0 0 ${Math.ceil(right)} ${MM.vh}`);
      const mask = $('mask', mSvg);
      mask.setAttribute('x', '-20'); mask.setAttribute('y', '-20'); mask.setAttribute('width', String(Math.ceil(right) + 40)); mask.setAttribute('height', String(MM.vh + 40));
      Object.assign(mTopo.style, { left: `${left.toFixed(1)}px`, top: `${ty(M_TOPO.y0).toFixed(1)}px`, width: `${(right - left).toFixed(1)}px`, height: `${M_TOPO.y1 - M_TOPO.y0}px` });
      // The headline sits at the bottom of the first screen (CSS); the end text under the route's end
      $('.hend', endPanel).style.top = `${Math.round(MM.pts[MM.pts.length - 1][1] + M_END_GAP)}px`;

      // Route pacing along the track: start → AI Builds pin over the Work cards → About pin over AI Builds → end over About
      MM.sKeys = [0, MM.snap[firstOf[1]], MM.snap[firstOf[2]], MM.snap[cards.length - 1]];
      MM.sVals = [0, S_STATES[2], S_STATES[3], L];
      MM.walkKeys = [0, ...MM.snap, MM.endX].map((x) => [x, mWalkedAt(x)]);
      MM.chartW = chart.offsetWidth;
      MM.layerTop = layer.offsetTop;
      MM.layerH = layer.offsetHeight;
      MM.handleRise = handle.offsetHeight - chart.offsetHeight;
      // Map Pins sit right behind Current Position where their section starts (Start for Work, the first AI Build
      // and About cards), so Current Position hides each pin while its nav item is the current one
      const pinAt = { work: 0, 'ai-builds': MM.snap[firstOf[1]], about: MM.snap[firstOf[2]] };
      $$('.mpin', world).forEach((pin) => {
        const x = pinAt[pin.dataset.mpin] || 0, st = stateAt(x);
        pin.style.left = `${(st.cx + x - 13.33).toFixed(1)}px`; pin.style.top = `${(st.cy - 13.33).toFixed(1)}px`;
      });
    };

    const sFor = (x) => {
      const k = MM.sKeys, v = MM.sVals;
      if (x <= k[0]) return 0;
      for (let i = 0; i < k.length - 1; i++) if (x <= k[i + 1]) return lerp(v[i], v[i + 1], (x - k[i]) / ((k[i + 1] - k[i]) || 1));
      return L;
    };
    const xForSRoute = (s) => {
      const k = MM.sKeys, v = MM.sVals;
      for (let i = 0; i < k.length - 1; i++) if (s <= v[i + 1]) return lerp(k[i], k[i + 1], clamp((s - v[i]) / ((v[i + 1] - v[i]) || 1), 0, 1));
      return k[k.length - 1];
    };
    const frontAt = (x) => { let f = 0; MM.snap.forEach((sx, i) => { if (x >= sx - MM.vw / 2) f = i; }); return f; };

    /** Track point (and distance along the route) at a fractional sample index. */
    const mAt = (f) => {
      if (!Number.isFinite(f)) f = 0;
      const i = clamp(Math.floor(f), 0, MM.pts.length - 2), t = clamp(f - i, 0, 1);
      const a = MM.pts[i], b = MM.pts[i + 1];
      return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), s: lerp(MM.cum[i], MM.cum[i + 1], t) };
    };
    const mAtS = (s) => { // point at a distance along the route
      const c = MM.cum; let a = 0, b = c.length - 1;
      s = clamp(s, 0, MM.len);
      while (b - a > 1) { const m = (a + b) >> 1; if (c[m] < s) a = m; else b = m; }
      return mAt(a + (s - c[a]) / ((c[b] - c[a]) || 1));
    };
    /** Distance along the route under the middle of the screen (at Start: under the Work pin). */
    const mWalkedAt = (x) => mAt(mIndexAtX(x <= 0 ? M_START.x : M_W / 2 + x / MM.ax)).s;
    /** Distance along the route for a scroll position: linear between the stops (Start, every card, end), so
        Current Position moves the same distance for every px of swipe — no speed-ups where the route turns. */
    const mWalkAt = (x) => {
      const k = MM.walkKeys;
      if (x <= k[0][0]) return k[0][1];
      for (let i = 1; i < k.length; i++) if (x <= k[i][0]) return lerp(k[i - 1][1], k[i][1], (x - k[i - 1][0]) / ((k[i][0] - k[i - 1][0]) || 1));
      return k[k.length - 1][1];
    };
    /** Current Position at a scroll position: on the route, centred across the screen at each stop (at Start
        on the Work pin), moving along the route at a steady pace in between. */
    const stateAt = (x) => {
      const p = mAtS(mWalkAt(x));
      const a = mAtS(p.s - 16), b = mAtS(p.s + 16);
      const heading = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90; // cone points down at 0°
      return { s: sFor(x), walked: p.s, cx: p.x - x, cy: p.y, heading, front: frontAt(x) };
    };
    /** Walked (dashed) behind Current Position, solid ahead — each over a 2px page-colour outline. */
    const setMWalked = (w) => {
      const L = MM.len;
      mAhead.forEach((p) => (p.style.strokeDasharray = `0 ${w.toFixed(1)} ${L.toFixed(1)} ${L.toFixed(1)}`));
      mMask.style.strokeDasharray = `${w.toFixed(1)} ${(L + 40).toFixed(1)}`;
    };

    const render = () => {
      const x = scroller.scrollLeft;
      const st = stateAt(x);
      world.style.transform = `translate3d(${(-x).toFixed(1)}px, 0, 0)`; // the map moves with the cards
      pos.style.transform = `translate(${st.cx.toFixed(1)}px, ${st.cy.toFixed(1)}px) rotate(${st.heading.toFixed(2)}deg) scale(${CP_SCALE})`;
      setMWalked(st.walked);
      // Hero: pushed left by the swipe and faded out; the hint goes as soon as the swipe starts
      hero.style.opacity = String(1 - clamp(x / (MM.vw * 0.6), 0, 1));
      hint.style.opacity = String(1 - clamp(x / (5 * G), 0, 1));
      const atEnd = x > MM.snap[cards.length - 1] + MM.vw / 2;
      const auto = MM.short; // the Elevation Graph stays open in every section (folds only on very short screens)
      lastAuto = auto;
      if (manualOpen !== null && auto !== autoAtManual) manualOpen = null; // section changed: back to automatic
      setCompact(manualOpen === null ? auto : !manualOpen);
      mhandle.setAttribute('aria-expanded', String(!compact));
      // Elevation Graph + Nav Menu
      const gx = xForS(st.s);
      elevation.style.setProperty('--progress', `${((gx * MM.chartW) / 202).toFixed(2)}px`);
      const px = (gx * MM.chartW) / 202;
      // stroke art sits 2.92% of the 34.21px line box above it (Figma insets), drawn 1:1 vertically
      const dotY = mLine ? MM.layerTop - 0.999 + mLineY((px * mLine.w) / (MM.chartW * 1.0012)) : MM.layerTop + MM.layerH;
      // the dot is positioned inside the handle, which reaches 85px above the 40px chart
      elevation.style.setProperty('--dot-y', `${(dotY + MM.handleRise).toFixed(2)}px`);
      const stx = statsAt(gx);
      for (const key in stat) stat[key].textContent = stx[key];
      const cur = x < MM.snap[0] - MM.vw / 2 ? 0 : atEnd ? 2 : sectionIndex(cards[st.front]);
      navItems.forEach((n, i) => (i === cur ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current')));
      handle.setAttribute('aria-valuenow', String(Math.round((gx / X_MAX) * 100)));
    };

    let queued = false;
    scroller.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; render(); }); } }, { passive: true });
    const remeasure = () => { measure(); render(); };
    window.addEventListener('resize', remeasure);
    window.addEventListener('load', remeasure);
    document.fonts?.ready.then(remeasure);
    SHORT.addEventListener('change', remeasure);

    // Snap stops: hero, every card, end
    const stops = () => [0, ...MM.snap, MM.endX];
    const goTo = (left, smooth = true) => scroller.scrollTo({ left, behavior: smooth && !reduceMotion ? 'smooth' : 'instant' });
    const step = (dir) => {
      const x = scroller.scrollLeft, st = stops();
      const next = dir > 0 ? st.find((v) => v > x + 4) : [...st].reverse().find((v) => v < x - 4);
      if (next !== undefined) goTo(next);
    };
    // Mouse wheels / trackpads scrolling vertically move one stop at a time
    let wheelLock = 0;
    scroller.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      const now = performance.now();
      if (now < wheelLock || Math.abs(e.deltaY) < 4) return;
      wheelLock = now + 520;
      step(Math.sign(e.deltaY));
    }, { passive: false });
    scroller.addEventListener('keydown', (e) => {
      if (e.target.closest('input, textarea, [role="slider"]')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); step(-1); }
    });

    // Nav Menu → the section's first card
    navItems.forEach((n, i) => n.addEventListener('click', (e) => { e.preventDefault(); goTo(MM.snap[firstOf[i]]); }));
    // Arriving from a case study's menu (index.html#ai-builds…): start at that section's first card
    const hashIdx = navItems.findIndex((n) => n.getAttribute('href') === location.hash);
    if (hashIdx > 0) requestAnimationFrame(() => goTo(MM.snap[firstOf[hashIdx]], false));

    // Elevation Graph: tap or drag along it to move along the track
    const sForX = (gx) => {
      for (let i = 0; i < 4; i++) if (gx <= X[i + 1]) return lerp(S_STATES[i], S_STATES[i + 1], clamp((gx - X[i]) / (X[i + 1] - X[i]), 0, 1));
      return L;
    };
    const scrubTo = (clientX) => {
      const rc = chart.getBoundingClientRect();
      const gx = clamp(((clientX - rc.left) * 202) / rc.width, 0, X_MAX);
      goTo(xForSRoute(sForX(gx)), false);
    };
    chart.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { chart.setPointerCapture(e.pointerId); } catch {}
      elevation.classList.add('is-scrubbing');
      scroller.style.scrollSnapType = 'none';
      scrubTo(e.clientX);
      const move = (ev) => scrubTo(ev.clientX);
      const up = () => {
        elevation.classList.remove('is-scrubbing');
        scroller.style.scrollSnapType = '';
        chart.removeEventListener('pointermove', move);
        chart.removeEventListener('pointerup', up);
        chart.removeEventListener('pointercancel', up);
      };
      chart.addEventListener('pointermove', move);
      chart.addEventListener('pointerup', up);
      chart.addEventListener('pointercancel', up);
    });

    measure();
    render();
  }

  // Current Position's state (follows the scroll exactly)
  const cur = { s: 0, end: 0 };
  const target = { s: 0, end: 0 };
  let heading = START_POSE.deg;
  let raf = 0, rafAt = 0;

  const linkedIn = [...document.querySelectorAll('.footer a')].find((a) => /linkedin/i.test(a.textContent));
  const canvasEl = document.querySelector('.canvas');
  /** Heading (deg, cone-down = 0) from point p to the centre of the footer's LinkedIn link. */
  const aimAtLinkedIn = (p) => {
    if (!linkedIn || !canvasEl) return null;
    const c = canvasEl.getBoundingClientRect(), l = linkedIn.getBoundingClientRect();
    const k = c.width / canvasEl.offsetWidth || 1; // canvas units per screen px (page zoom)
    const tx = (l.left + l.width / 2 - c.left) / k, ty = (l.top + l.height / 2 - c.top) / k;
    return (Math.atan2(ty - p.y, tx - p.x) * 180) / Math.PI - 90;
  };

  const render = () => {
    const blend = 1 - clamp((cur.s - S_STATES[0]) / 80, 0, 1); // Start pose for the first few px
    const r = routeAt(cur.s);
    const p = { x: lerp(r.x, WORK_PIN.x, blend), y: lerp(r.y, yMap(WORK_PIN.y), blend) }; // (stretched with the layout on tablets)
    const a = routeAt(cur.s - 24), b = routeAt(cur.s + 24); // heading from ±24px of route
    if (Math.hypot(b.x - a.x, b.y - a.y) > 0.5) {
      let want = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90; // cone points down the route at 0°
      want += ((((START_POSE.deg - want + 540) % 360) - 180) * blend);
      // At the bottom of the page, turn to point straight at LinkedIn
      const aim = cur.end > 0 ? aimAtLinkedIn(p) : null;
      if (aim !== null) want += ((((aim - want + 540) % 360) - 180) * cur.end);
      heading = want;
    }
    pos.style.transform = `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px) rotate(${heading.toFixed(2)}deg)`;
    setWalked(cur.s);

    // Elevation Graph — End completes at the bottom of the page even if the last few metres of the
    // route sit below the fold
    const x = lerp(xForS(cur.s), X_MAX, cur.end);
    elevation.style.setProperty('--progress', `${x.toFixed(2)}px`);
    elevation.style.setProperty('--dot-y', `${(14.35 + profile.lineY(x)).toFixed(2)}px`);
    const st = statsAt(x);
    for (const k in stat) stat[k].textContent = st[k];
  };

  /* Current Position eases after the scroll: a critically damped spring, so it speeds up gently when
     scrolling starts and glides to a stop when it ends (≈ 0.35s to settle). Big jumps (a nav click,
     page load mid-scroll) snap. Reduced motion follows the scroll exactly. */
  const EASE_W = 14;            // spring stiffness (rad/s)
  let vS = 0, vE = 0, lastT = 0, snapNext = true;
  const tick = (now) => {
    raf = 0;
    const dt = Math.min(0.05, lastT ? (now - lastT) / 1000 : 0.016);
    lastT = now;
    if (snapNext || reduceMotion || Math.abs(target.s - cur.s) > 1500) {
      cur.s = target.s; cur.end = target.end; vS = vE = 0; snapNext = false;
    } else {
      const step = (x, v, to) => { const a = EASE_W * EASE_W * (to - x) - 2 * EASE_W * v; v += a * dt; return [x + v * dt, v]; };
      [cur.s, vS] = step(cur.s, vS, target.s);
      [cur.end, vE] = step(cur.end, vE, target.end);
      if (Math.abs(target.s - cur.s) < 0.05 && Math.abs(vS) < 0.5) { cur.s = target.s; vS = 0; }
      if (Math.abs(target.end - cur.end) < 0.001 && Math.abs(vE) < 0.01) { cur.end = target.end; vE = 0; }
      // While it catches up, never let it fall behind into the 32px under the Elevation Graph
      const sc = window.scrollY / M.zoom;
      if (sc >= keys[1] && cur.s < target.s) {
        const floor = Math.min(target.s, sAtY(sc + graphLow(sc)));
        if (cur.s < floor) { cur.s = floor; vS = Math.max(vS, 0); }
      }
    }
    render();
    if (cur.s !== target.s || cur.end !== target.end) { rafAt = now; raf = requestAnimationFrame(tick); }
    else lastT = 0;
  };

  const update = () => {
    const sc = window.scrollY / M.zoom;
    const [seg, t] = segment(sc);
    target.s = sFor(sc);
    target.end = seg === 3 ? clamp((t - 0.8) / 0.2, 0, 1) : 0;

    // Nav Menu: Work until AI Builds is reached, then AI Builds, then About
    const current = sc >= keys[3] - 1 ? 2 : sc >= keys[2] - 1 ? 1 : 0;
    navItems.forEach((a, i) => (i === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));

    // draw on the next frame (also recovers if a frame was dropped while the tab was hidden)
    if (!raf || performance.now() - rafAt > 250) { cancelAnimationFrame(raf); rafAt = performance.now(); raf = requestAnimationFrame(tick); }
  };

  window.addEventListener('scroll', update, { passive: true });

  /* ---- Elevation Graph handle: drag it (or click the chart) to move along the route ---- */
  const handle = $('.elevation__handle', elevation);
  const chart = $('.elevation__chart', elevation);
  const xForScroll = (sc) => {
    const [seg, t] = segment(sc);
    return lerp(xForS(sFor(sc)), X_MAX, seg === 3 ? clamp((t - 0.8) / 0.2, 0, 1) : 0);
  };
  let scrubTable = null;
  const buildScrub = () => {
    scrubTable = [];
    for (let sc = 0; sc <= M.max; sc += 3) scrubTable.push([sc, xForScroll(sc)]);
    scrubTable.push([M.max, xForScroll(M.max)]);
  };
  const scrollForX = (x) => {
    if (!scrubTable) buildScrub();
    if (x <= scrubTable[0][1]) return 0;
    for (let i = 1; i < scrubTable.length; i++) {
      const [s1, x1] = scrubTable[i], [s0, x0] = scrubTable[i - 1];
      if (x1 >= x) return x1 === x0 ? s1 : lerp(s0, s1, (x - x0) / (x1 - x0));
    }
    return M.max;
  };
  const chartX = (clientX) => {
    const r = chart.getBoundingClientRect();
    return clamp((clientX - r.left) * (chart.offsetWidth / r.width), 0, X_MAX);
  };
  const scrubTo = (clientX) => {
    window.scrollTo({ top: scrollForX(chartX(clientX)) * M.zoom, behavior: 'instant' });
  };
  chart.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    buildScrub();
    elevation.classList.add('is-scrubbing');
    try { chart.setPointerCapture(e.pointerId); } catch {}
    scrubTo(e.clientX);
    const move = (ev) => scrubTo(ev.clientX);
    const up = () => {
      elevation.classList.remove('is-scrubbing');
      chart.removeEventListener('pointermove', move);
      chart.removeEventListener('pointerup', up);
      chart.removeEventListener('pointercancel', up);
    };
    chart.addEventListener('pointermove', move);
    chart.addEventListener('pointerup', up);
    chart.addEventListener('pointercancel', up);
  });
  handle.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: 5, PageUp: -5 }[e.key];
    let top;
    if (step) top = window.scrollY + step * M.max * M.zoom / 40;
    else if (e.key === 'Home') top = 0;
    else if (e.key === 'End') top = M.max * M.zoom;
    else return;
    e.preventDefault();
    window.scrollTo({ top, behavior: reduceMotion ? 'instant' : 'smooth' });
  });
  const paintHandle = () => {
    const x = xForScroll(window.scrollY / M.zoom);
    const pct = Math.round((x / X_MAX) * 100);
    handle.setAttribute('aria-valuenow', String(pct));
    handle.setAttribute('aria-valuetext', `${pct}% along the route`);
  };
  window.addEventListener('scroll', () => requestAnimationFrame(paintHandle), { passive: true });

  window.addEventListener('resize', () => { refit(); measure(); scrubTable = null; update(); });
  window.addEventListener('load', () => { refit(); measure(); update(); });
  // Tablet: fonts, images and text reflow change the page height, so the map follows the layout
  if (LAYOUT_MQ.matches && window.ResizeObserver) new ResizeObserver(() => { if (refit()) { measure(); scrubTable = null; update(); } }).observe(layout);
  measure();
  // Start already in place (no fly-in on load / refresh mid-page)
  update();
  cur.s = target.s; cur.end = target.end;
  render();
})();
