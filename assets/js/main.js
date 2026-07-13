// Scroll reveal — respects prefers-reduced-motion via CSS fallback.
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }
  },
  { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
);

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Folder gallery (Range builds) — progressive enhancement, desktop + motion only.
const folder = document.querySelector('.folder-gallery');
if (
  folder &&
  window.matchMedia('(min-width: 901px)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches
) {
  const trigger = folder.querySelector('.folder-gallery__folder');
  const hint = folder.querySelector('.folder-gallery__hint');
  const stack = folder.querySelector('.folder-gallery__stack');

  folder.classList.add('is-enhanced');
  trigger.hidden = false;
  hint.hidden = false;
  stack.setAttribute('inert', '');

  const setOpen = (open) => {
    folder.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', String(open));
    if (open) stack.removeAttribute('inert');
    else stack.setAttribute('inert', '');
  };

  trigger.addEventListener('click', () => setOpen(true));
  if (location.hash === '#range-open') setOpen(true);
  folder.querySelector('[data-folder-close]').addEventListener('click', () => {
    setOpen(false);
    trigger.focus();
  });
  folder.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && folder.classList.contains('is-open')) {
      setOpen(false);
      trigger.focus();
    }
  });
}

// Mark current page in nav.
const here = location.pathname.replace(/index\.html$/, '');
document.querySelectorAll('.nav a').forEach((a) => {
  const path = new URL(a.href).pathname.replace(/index\.html$/, '');
  if (path === here && !a.classList.contains('nav__cta')) {
    a.setAttribute('aria-current', 'page');
  }
});

// Theme toggle — curtain wipe ported from a React donor component (D8).
// Initial theme is resolved by the inline <head> script (stored choice wins,
// then OS preference); this only handles the switch.
const CURTAIN_MS = 550;
let curtainBusy = false;

document.querySelectorAll('.theme-toggle').forEach((btn) => {
  btn.setAttribute(
    'aria-pressed',
    String(document.documentElement.dataset.theme === 'dark')
  );
  btn.addEventListener('click', () => {
    if (curtainBusy) return;
    const next =
      document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';

    const apply = () => {
      document.documentElement.dataset.theme = next;
      btn.setAttribute('aria-pressed', String(next === 'dark'));
      try {
        localStorage.setItem('theme', next);
      } catch {}
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply();
      return;
    }

    curtainBusy = true;
    const curtain = document.createElement('div');
    curtain.className = 'theme-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    // Curtain drops in the destination theme's canvas colour, swaps the
    // theme while fully covered, then retracts.
    curtain.style.background = next === 'dark' ? '#121412' : '#fefffc';
    document.body.appendChild(curtain);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => curtain.classList.add('is-falling'));
    });

    setTimeout(() => {
      apply();
      curtain.classList.replace('is-falling', 'is-rising');
      setTimeout(() => {
        curtain.remove();
        curtainBusy = false;
      }, CURTAIN_MS + 60);
    }, CURTAIN_MS);
  });
});

// Writing index — live search + tag facets. Progressive enhancement: the
// list is fully readable with JS off; this only filters what's shown.
const blogSearch = document.getElementById('blog-search');
const blogList = document.querySelector('[data-blog-list]');
if (blogSearch && blogList) {
  const cards = Array.from(blogList.querySelectorAll('.post-card'));
  const countEl = document.querySelector('[data-blog-count]');
  const emptyEl = document.querySelector('[data-blog-empty]');
  const tagButtons = blogList.querySelectorAll('.chip--tag');
  const total = cards.length;
  let activeTag = null;

  const apply = () => {
    const q = blogSearch.value.trim().toLowerCase();
    let shown = 0;
    for (const card of cards) {
      const haystack = card.dataset.search || '';
      const cardTags = Array.from(card.querySelectorAll('.chip--tag'), (b) => b.dataset.tag);
      const matchQuery = !q || haystack.includes(q);
      const matchTag = !activeTag || cardTags.includes(activeTag);
      const visible = matchQuery && matchTag;
      card.hidden = !visible;
      if (visible) shown++;
    }
    if (countEl) {
      countEl.textContent =
        shown === total ? `${total} posts` : `${shown} of ${total}`;
    }
    if (emptyEl) emptyEl.hidden = shown !== 0;
  };

  tagButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tag = btn.dataset.tag;
      activeTag = activeTag === tag ? null : tag;
      // Reflect pressed state across all instances of every tag
      blogList.querySelectorAll('.chip--tag').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.tag === activeTag));
      });
      apply();
    });
  });

  blogSearch.addEventListener('input', apply);

  const clearBtn = document.querySelector('[data-blog-clear]');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      blogSearch.value = '';
      activeTag = null;
      blogList.querySelectorAll('.chip--tag').forEach((b) =>
        b.setAttribute('aria-pressed', 'false')
      );
      apply();
      blogSearch.focus();
    });
  }

  apply();
}

// Console easter egg — for the people who open DevTools first.
try {
  console.log(
    '%c' +
      ' ____  _   _ _  _  ____  _  __\n' +
      '| ___|| |_| | || || __ )| |/ /\n' +
      "|___ \\|  _  |__   _|  _ \\| ' / \n" +
      ' ___) | | | |  | | | |_) | . \\ \n' +
      '|____/|_| |_|  |_| |____/|_|\\_\\\n',
    'color:#0f7a5c;font-family:monospace'
  );
  console.log(
    '%cInspecting the console? That’s the spirit.\n' +
      'No trackers, no analytics, no framework — just HTML, CSS, and this file.\n' +
      'If you break something interesting, tell me how: kilaru.gocharan@gmail.com',
    'color:#888;font-family:monospace'
  );
} catch {}

// Hero terminal — types the kspect scan output on load. The markup stays
// complete in the HTML (SEO, JS-off, reduced-motion all see the full text);
// this only animates its appearance.
const heroPre = document.querySelector('.hero--cinematic .terminal-card pre');
if (
  heroPre &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches
) {
  // Freeze the fully-rendered height first so the card doesn't collapse
  // and re-grow while the text types in.
  heroPre.style.minHeight = heroPre.offsetHeight + 'px';
  const walker = document.createTreeWalker(heroPre, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    nodes.push({ node: walker.currentNode, text: walker.currentNode.nodeValue });
    walker.currentNode.nodeValue = '';
  }
  heroPre.classList.add('is-typing');
  let ni = 0;
  let ci = 0;
  const tick = () => {
    // 2–3 chars per frame ≈ fast human terminal, whole card in ~2.5s
    let budget = 2 + (Math.random() < 0.5 ? 1 : 0);
    while (budget-- > 0 && ni < nodes.length) {
      const cur = nodes[ni];
      cur.node.nodeValue = cur.text.slice(0, ++ci);
      if (ci >= cur.text.length) {
        ni++;
        ci = 0;
      }
    }
    if (ni < nodes.length) {
      requestAnimationFrame(tick);
    } else {
      heroPre.classList.remove('is-typing');
      heroPre.classList.add('is-typed');
    }
  };
  requestAnimationFrame(tick);
}

// Post-card thumbnails — reveal each image once it decodes, over the skeleton.
document.querySelectorAll('.post-card__thumb').forEach((thumb) => {
  const img = thumb.querySelector('img');
  if (!img) return;
  const reveal = () => thumb.classList.add('is-loaded');
  if (img.complete && img.naturalWidth > 0) {
    reveal();
  } else {
    img.addEventListener('load', reveal, { once: true });
    img.addEventListener('error', reveal, { once: true }); // don't pulse forever on a broken src
  }
});
