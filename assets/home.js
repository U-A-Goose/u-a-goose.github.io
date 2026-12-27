/* The research text and figures remain visible without JavaScript. */
(() => {
  const header = document.querySelector('.site-header');
  const nav = document.querySelector('#main-nav');
  const toggle = document.querySelector('.nav-toggle');
  if (!header || !nav) return;
  const links = Array.from(nav.querySelectorAll('[data-section]'));
  function menu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    header.classList.toggle('menu-open', open);
  }
  toggle.addEventListener('click', () => menu(!header.classList.contains('menu-open')));
  document.addEventListener('click', e => {
    if (!header.contains(e.target) || e.target.closest('a')) menu(false);
  });
  header.addEventListener('focusout', e => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) menu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('menu-open')) {
      menu(false);
      toggle.focus();
    }
  });
  document.documentElement.classList.add('js');
  document.querySelectorAll('a[data-section]').forEach(link => {
    if (document.getElementById(link.dataset.section)) link.href = '#' + link.dataset.section;
  });
  let scheduled = false;
  let marked;
  const sections = links.map(link => document.getElementById(link.dataset.section));
  function highlight() {
    scheduled = false;
    let current = 0;
    sections.forEach((section, i) => {
      if (!section || section.getBoundingClientRect().top > header.offsetHeight + 24) return;
      if (section.id === 'news' && window.matchMedia('(min-width: 841px)').matches && location.hash !== '#news') return;
      current = i;
    });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) current = links.length - 1;
    if (current === marked) return;
    if (marked != null) links[marked].removeAttribute('aria-current');
    links[current].setAttribute('aria-current','location');
    marked = current;
  }
  function update() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(highlight); }
  }
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  window.addEventListener('pageshow',update);
  window.addEventListener('hashchange',update);
  highlight();
})();
