/*
 * Loading screen (Figma: Loading Screen 384:347401) — find the four-leaf clover.
 * A grid of slowly spinning three-leaf clovers fills the screen, with one four-leaf clover hidden among them
 * (never one of the first four). As soon as the page has loaded, the three-leaf
 * clovers fade away to reveal the four-leaf clover, then the loading screen fades out to show the page.
 *
 * Included right after icons.js at the top of <body>, so it covers the page before anything else paints.
 * Always shown before a case study page. The home page skips it when arriving from another page of this site
 * (it fades in instead — see script.js).
 */
(() => {
  const html = document.documentElement;
  const isCaseStudy = /case-study-\d+\.html$/.test(location.pathname);
  if (html.classList.contains('is-entering') && !isCaseStudy) return; // came back to the home page from a case study

  const MAX_WAIT_MS = 6000;   // …but never wait longer than this for slow images
  const REVEAL_MS = 600;      // three-leaf clovers fade out
  const HOLD_MS = 700;        // the four-leaf clover alone on screen
  const OUT_MS = 500;         // the loading screen fades out
  // 60px clovers; the space between them matches the margin around the grid (about 24px).
  // Phones (Figma 508:190073 / 508:188654): 40px clovers 12px from the edges, about 4px apart across and 12px down.
  const PHONE = window.innerWidth < 700;
  const SIZE = PHONE ? 40 : 60.045, EDGE = PHONE ? 12 : 24;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const loader = document.createElement('div');
  loader.className = 'loader';
  loader.setAttribute('role', 'status');
  loader.setAttribute('aria-label', 'Loading');
  document.body.prepend(loader);
  html.classList.add('is-loading');

  let four = -1;
  // n clovers across a length L with n + 1 equal gaps (margin, spacing…, margin), each as close to 24px as fits
  const fit = (L) => {
    const n = Math.max(1, Math.round((L - EDGE) / (SIZE + EDGE)));
    return { n, gap: Math.max(0, (L - n * SIZE) / (n + 1)) };
  };
  // Phones: the first and last clover sit 12px from the edges, the rest share the space between them
  const fitPhone = (L, minGap) => {
    const n = Math.max(1, Math.floor((L - 2 * EDGE + minGap) / (SIZE + minGap)));
    return { n, gap: n > 1 ? (L - 2 * EDGE - n * SIZE) / (n - 1) : 0, edge: EDGE };
  };
  const layout = () => {
    // The spacing stretches a little so the grid always fills the screen evenly
    const cols = PHONE ? fitPhone(window.innerWidth, 4) : fit(window.innerWidth);
    const rows = PHONE ? fitPhone(window.innerHeight, 12) : fit(window.innerHeight);
    const total = cols.n * rows.n;
    // The four-leaf clover: a random spot in the middle of the screen (clear of the edges, where toolbars and
    // rounded corners can hide it), never one of the first four
    if (four < 4 || four >= total) {
      const span = (n) => { const a = Math.floor(n * 0.2), b = Math.max(a, Math.ceil(n * 0.8) - 1); return a + Math.floor(Math.random() * (b - a + 1)); };
      for (let tries = 0; tries < 20 && (four < 4 || four >= total); tries++) four = span(rows.n) * cols.n + span(cols.n);
      if (four < 4 || four >= total) four = Math.min(total - 1, 4);
    }
    let out = '';
    for (let i = 0; i < total; i++) {
      const x = (cols.edge ?? cols.gap) + (i % cols.n) * (SIZE + cols.gap);
      const y = (rows.edge ?? rows.gap) + Math.floor(i / cols.n) * (SIZE + rows.gap);
      out += `<svg class="loader__clover${i === four ? ' loader__clover--four' : ''}" style="left:${x.toFixed(2)}px;top:${y.toFixed(2)}px;width:${SIZE}px;height:${SIZE}px" aria-hidden="true"><use href="#i-clover-${i === four ? 4 : 3}"/></svg>`;
    }
    loader.innerHTML = out;
  };
  layout();
  let resizeTimer = 0;
  const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(layout, 100); };
  window.addEventListener('resize', onResize);

  const loaded = new Promise((res) => {
    if (document.readyState === 'complete') res();
    else window.addEventListener('load', res, { once: true });
    setTimeout(res, MAX_WAIT_MS);
  });
  const wait = (ms) => new Promise((res) => setTimeout(res, ms));
  loaded.then(async () => {
    window.removeEventListener('resize', onResize);
    loader.classList.add('is-found');             // fade out the three-leaf clovers
    await wait(reduceMotion ? 300 : REVEAL_MS + HOLD_MS);
    loader.classList.add('is-done');              // fade out the loading screen
    html.classList.remove('is-loading');
    window.dispatchEvent(new Event('resize'));   // let the page re-measure now it can scroll
    await wait(reduceMotion ? 0 : OUT_MS);
    loader.remove();
  });
})();
