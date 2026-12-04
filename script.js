(function () {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Theme toggle
  const themeBtn = document.getElementById('theme-toggle');
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
  });

  // Mobile menu
  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('nav-links');
  const setMenu = (open) => {
    navLinks.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
  navLinks.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Nav background, scroll progress, active link
  const nav = document.querySelector('.nav');
  const progress = document.querySelector('.progress');
  const sections = [...document.querySelectorAll('main section[id]')];
  const links = [...navLinks.querySelectorAll('a')];
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 20);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    let current = '';
    sections.forEach((s) => { if (y + 120 >= s.offsetTop) current = s.id; });
    links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Typing animation
  const phrases = [
    'Angular platforms.',
    'AI agent orchestration.',
    'developer tooling with Nx.',
    'full-stack apps with Java.',
    'things teams rely on.'
  ];
  const typed = document.getElementById('typed');
  if (reduceMotion) {
    typed.textContent = phrases[0];
  } else {
    let p = 0, i = 0, deleting = false;
    const tick = () => {
      const word = phrases[p];
      i += deleting ? -1 : 1;
      typed.textContent = word.slice(0, i);
      let delay = deleting ? 35 : 75;
      if (!deleting && i === word.length) { deleting = true; delay = 1600; }
      else if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 350; }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 600);
  }

  // Reveal on scroll + counters
  const animateCount = (el) => {
    const target = Number(el.dataset.target);
    if (reduceMotion) { el.textContent = target; return; }
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const pending = [...document.querySelectorAll('.reveal')];
  pending.forEach((el, idx) => { el.style.transitionDelay = (idx % 4) * 80 + 'ms'; });
  const checkReveal = () => {
    const limit = window.innerHeight * 0.92;
    for (let i = pending.length - 1; i >= 0; i--) {
      const el = pending[i];
      if (el.getBoundingClientRect().top < limit) {
        el.classList.add('visible');
        el.querySelectorAll('.num').forEach(animateCount);
        pending.splice(i, 1);
      }
    }
  };
  window.addEventListener('scroll', checkReveal, { passive: true });
  window.addEventListener('resize', checkReveal);
  checkReveal();

  // Passion cards flip
  document.querySelectorAll('.passion').forEach((card) => {
    card.setAttribute('aria-pressed', 'false');
    card.addEventListener('click', () => {
      const flipped = card.classList.toggle('flipped');
      card.setAttribute('aria-pressed', String(flipped));
    });
  });

  // Skills with filters
  const skills = [
    ['Angular', 'frontend'], ['TypeScript', 'frontend'], ['JavaScript', 'frontend'], ['RxJS', 'frontend'],
    ['Angular Signals', 'frontend'], ['Signal Store', 'frontend'], ['Web Components', 'frontend'],
    ['ag-grid', 'frontend'], ['HTML5', 'frontend'], ['SCSS', 'frontend'], ['Angular Material', 'frontend'],
    ['Design Systems', 'frontend'], ['Responsive Design', 'frontend'],
    ['AI Agents', 'ai'], ['LLM Integration', 'ai'], ['Agent Orchestration', 'ai'], ['MCP', 'ai'],
    ['LangChain4j', 'ai'], ['SSE Streaming', 'ai'], ['Java 21', 'ai'], ['Quarkus', 'ai'],
    ['Spring Boot', 'ai'], ['REST APIs', 'ai'], ['OpenAPI', 'ai'], ['OIDC', 'ai'],
    ['Nx Monorepo', 'tooling'], ['Custom Nx Generators', 'tooling'], ['Component Libraries', 'tooling'],
    ['Storybook', 'tooling'], ['Frontend Architecture', 'tooling'], ['Framework Migrations', 'tooling'], ['pnpm', 'tooling'],
    ['GitHub Actions', 'devops'], ['Release Automation', 'devops'], ['Docker', 'devops'], ['Helm', 'devops'],
    ['ArgoCD / GitOps', 'devops'], ['Kubernetes', 'devops'], ['SonarQube', 'devops'], ['OpenTelemetry', 'devops'],
    ['Prometheus', 'devops'], ['Jenkins', 'devops'], ['Ansible', 'devops'],
    ['Jest', 'testing'], ['JUnit', 'testing'], ['Mockito', 'testing'], ['Rest Assured', 'testing'],
    ['Protractor', 'testing'], ['Manual & Automated QA', 'testing']
  ];
  const list = document.getElementById('skills-list');
  list.innerHTML = skills
    .map(([name, cat]) => `<li class="skill" data-cat="${cat}"><span class="dot" aria-hidden="true"></span>${name}</li>`)
    .join('');
  const items = [...list.children];
  const chips = [...document.querySelectorAll('.chip')];
  chips.forEach((chip) => chip.addEventListener('click', () => {
    chips.forEach((c) => {
      const on = c === chip;
      c.classList.toggle('active', on);
      c.setAttribute('aria-selected', String(on));
    });
    const filter = chip.dataset.filter;
    items.forEach((item, idx) => {
      const show = filter === 'all' || item.dataset.cat === filter;
      item.classList.remove('pop');
      item.classList.toggle('hide', !show);
      if (show && !reduceMotion) {
        void item.offsetWidth;
        item.style.animationDelay = (idx % 12) * 25 + 'ms';
        item.classList.add('pop');
      }
    });
  }));

  // Expandable experience cards
  document.querySelectorAll('.job').forEach((job) => {
    const head = job.querySelector('button.job-head');
    const body = job.querySelector('.job-body');
    if (!head || !body) return;
    const inner = document.createElement('div');
    inner.className = 'job-body-inner';
    while (body.firstChild) inner.appendChild(body.firstChild);
    body.appendChild(inner);
    job.classList.toggle('open', head.getAttribute('aria-expanded') === 'true');
    head.addEventListener('click', () => {
      const open = !job.classList.contains('open');
      job.classList.toggle('open', open);
      head.setAttribute('aria-expanded', String(open));
    });
  });

  // Copy email
  const toast = document.getElementById('toast');
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  };
  const copyBtn = document.getElementById('copy-email');
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      showToast('Email copied: ' + email);
    } catch {
      showToast(email);
    }
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
