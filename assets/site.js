/* Behaviour for the glass layer: the section lens, the collapsing title and edge refraction.
   Everything here is an enhancement; the page reads the same without it. */
(() => {
  const root = document.documentElement;
  root.classList.add('js');

  const init = () => {
    // Keep section links local on the homepage and return to it from other pages.
    for (const link of document.querySelectorAll('a[data-section]')) {
      if (document.getElementById(link.dataset.section)) link.setAttribute('href', '#' + link.dataset.section);
    }
    const header = document.querySelector('.site-header');
    if (!header) return;
    const nav = header.querySelector('nav');
    if (document.querySelector('.pub-shell')) header.querySelector('.publications-link')?.setAttribute('aria-current', 'page');
    const lens = setupLens(nav);
    setupSections(header, lens);
    setupRefraction([...header.querySelectorAll('.glass-capsule')]);
  };

  /* The lens rests on the current section and slides to whatever the pointer or keyboard focus is on. */
  function setupLens(nav) {
    const lens = nav && nav.querySelector('.nav-lens');
    if (!lens) return { sync() {} };
    const track = lens.parentElement; // the row of links; on a phone it scrolls sideways inside the capsule
    let shown = null;
    let preview = null;
    const place = (link, animate = true) => {
      if (!link || !link.offsetWidth) { nav.classList.remove('has-lens'); shown = null; return; }
      const left = link.offsetLeft;
      const right = track.clientWidth - left - link.offsetWidth;
      const instant = !animate || !shown;
      if (instant) lens.style.transition = 'none';
      lens.dataset.dir = left >= (parseFloat(lens.style.getPropertyValue('--lens-l')) || 0) ? 'right' : 'left';
      lens.style.setProperty('--lens-l', `${left}px`);
      lens.style.setProperty('--lens-r', `${right}px`);
      if (instant) { void lens.offsetWidth; lens.style.transition = ''; }
      nav.classList.add('has-lens');
      shown = link;
    };
    const sync = (animate = true) => place(preview || nav.querySelector('a[aria-current]'), animate);
    nav.addEventListener('pointerover', event => {
      const link = event.pointerType === 'mouse' && event.target.closest('a');
      if (link && link !== preview) { preview = link; sync(); }
    });
    nav.addEventListener('pointerleave', () => { if (preview) { preview = null; sync(); } });
    nav.addEventListener('focusin', event => {
      const link = event.target.closest('a');
      if (link && link.matches(':focus-visible')) { preview = link; sync(); }
    });
    nav.addEventListener('focusout', () => { if (preview) { preview = null; sync(); } });
    // On a phone the navigation may scroll sideways; mark that so its far end can fade out.
    const measure = () => {
      const room = track.scrollWidth - track.clientWidth;
      track.classList.toggle('more-start', room > 1 && track.scrollLeft > 2);
      track.classList.toggle('more-end', room > 1 && track.scrollLeft < room - 2);
    };
    track.addEventListener('scroll', measure, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); sync(false); }).observe(track);
    // Keep the current label in view when the navigation scrolls sideways on a phone.
    const reveal = smooth => {
      const link = nav.querySelector('a[aria-current]');
      if (!link || !link.offsetWidth || track.scrollWidth <= track.clientWidth) return;
      const target = link.offsetLeft - (track.clientWidth - link.offsetWidth) / 2;
      track.scrollTo({ left: Math.max(0, target), behavior: smooth ? 'smooth' : 'auto' });
    };
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => sync(false));
    sync(false);
    reveal(false);
    return { sync() { sync(); reveal(true); } };
  }

  /* Homepage: mark the section in view, and let the group's name condense into the header once it scrolls away. */
  function setupSections(header, lens) {
    const links = [...header.querySelectorAll('nav [data-section]')];
    const sections = links.map(link => document.getElementById(link.dataset.section)).filter(Boolean);
    if (!sections.length) return;
    const title = document.getElementById('page-title');
    let scheduled = false;
    let last = null;
    const update = () => {
      const edge = header.getBoundingClientRect().bottom;
      const threshold = edge + 42;
      let current = sections[0].id;
      sections.forEach(section => { if (section.getBoundingClientRect().top <= threshold) current = section.id; });
      if (title) root.classList.toggle('past-title', title.getBoundingClientRect().bottom < edge - 6);
      if (current !== last) {
        links.forEach(link => {
          if (link.dataset.section === current) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
        lens.sync();
        last = current;
      }
      scheduled = false;
    };
    const schedule = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    update();
  }

  /* Refraction: at the rim of a capsule the page behind is bent inward, as it would be through a convex edge.
     Only Chromium can run an SVG filter on the backdrop; other browsers keep the frosted glass from the stylesheet. */
  function setupRefraction(capsules) {
    const chromium = !!(navigator.userAgentData && navigator.userAgentData.brands.some(brand => /chromium/i.test(brand.brand)))
      || (/\bChrome\/\d+/.test(navigator.userAgent) && !/\b(CriOS|FxiOS|EdgiOS)\b/.test(navigator.userAgent));
    const capable = chromium && window.CSS && CSS.supports('backdrop-filter', 'url(#a)')
      && window.matchMedia('(hover: hover) and (pointer: fine)').matches
      && !window.matchMedia('(prefers-reduced-transparency: reduce)').matches;
    if (!capable || !capsules.length || !('ResizeObserver' in window)) return;

    const SVG = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    document.body.appendChild(svg);

    const BEZEL = 15;   // width of the curved rim, px
    const THROW = 16;   // how far the rim reaches into the capsule for what it shows, px
    const INDEX = 1.5;  // refractive index of glass
    // How strongly a ray is bent at depth t into the rim (0 = outer edge, 1 = where the surface turns flat).
    const limit = Math.tan(Math.PI / 2 - Math.asin(1 / INDEX));
    const bend = t => {
      const s = 1 - t;
      const incidence = Math.atan(s / Math.sqrt(Math.max(1 - s * s, 1e-4)));
      return Math.tan(incidence - Math.asin(Math.sin(incidence) / INDEX)) / limit;
    };

    const displacementMap = (width, height) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      const image = context.createImageData(width, height);
      const data = image.data;
      const halfW = width / 2, halfH = height / 2, radius = Math.min(halfW, halfH);
      const bezel = Math.min(BEZEL, radius);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const px = x + .5 - halfW, py = y + .5 - halfH;
          const qx = Math.abs(px) - (halfW - radius), qy = Math.abs(py) - (halfH - radius);
          const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
          const outer = Math.hypot(ox, oy);
          const depth = radius - outer - Math.min(Math.max(qx, qy), 0);
          let nx = 0, ny = 0; // unit vector pointing into the capsule
          if (qx > 0 && qy > 0) { nx = -Math.sign(px) * ox / outer; ny = -Math.sign(py) * oy / outer; }
          else if (qx > qy) nx = -Math.sign(px);
          else ny = -Math.sign(py);
          const strength = depth <= 0 ? 1 : depth >= bezel ? 0 : bend(depth / bezel);
          const i = (y * width + x) * 4;
          data[i] = 128 + 127 * strength * nx;
          data[i + 1] = 128 + 127 * strength * ny;
          data[i + 2] = 128;
          data[i + 3] = 255;
        }
      }
      context.putImageData(image, 0, 0);
      return canvas.toDataURL();
    };

    capsules.forEach((capsule, index) => {
      const id = `glass-rim-${index}`;
      const filter = document.createElementNS(SVG, 'filter');
      filter.setAttribute('id', id);
      filter.setAttribute('color-interpolation-filters', 'sRGB');
      const map = document.createElementNS(SVG, 'feImage');
      map.setAttribute('result', 'map');
      map.setAttribute('preserveAspectRatio', 'none');
      const displace = document.createElementNS(SVG, 'feDisplacementMap');
      displace.setAttribute('in', 'SourceGraphic');
      displace.setAttribute('in2', 'map');
      displace.setAttribute('scale', THROW * 2);
      displace.setAttribute('xChannelSelector', 'R');
      displace.setAttribute('yChannelSelector', 'G');
      filter.append(map, displace);
      svg.appendChild(filter);
      let size = '';
      const render = () => {
        const width = Math.round(capsule.offsetWidth), height = Math.round(capsule.offsetHeight);
        if (!width || !height || size === `${width}x${height}`) return;
        size = `${width}x${height}`;
        map.setAttribute('href', displacementMap(width, height));
        map.setAttribute('x', 0);
        map.setAttribute('y', 0);
        map.setAttribute('width', width);
        map.setAttribute('height', height);
        capsule.style.backdropFilter = `blur(3px) url(#${id}) saturate(160%)`;
      };
      new ResizeObserver(render).observe(capsule);
      render();
    });
    root.classList.add('refracts');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
