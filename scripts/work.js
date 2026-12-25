(() => {
  const bar = document.querySelector('.work-bar');
  const filters = bar.querySelectorAll('[data-filter]');
  const sections = document.querySelectorAll('[data-work]');
  function filter(key) {
    filters.forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === key));
    sections.forEach(section => {
      section.hidden = key !== 'all' && !section.dataset.work.split(' ').includes(key);
    });
  }
  filters.forEach(button => button.addEventListener('click', () => filter(button.dataset.filter)));
  bar.hidden = false;

  document.querySelectorAll('.impact-card dialog').forEach(panel => {
    panel.previousElementSibling.addEventListener('click', () => {
      panel.showModal();
      panel.scrollTop = 0;
    });
    panel.addEventListener('click', event => {
      if (event.target !== panel) return;
      const rect = panel.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientY < rect.top || event.clientY > rect.bottom) panel.close();
    });
  });

  // On phones, long lists start folded. Without JavaScript they stay open.
  const portuguese = document.documentElement.lang.toLowerCase().startsWith('pt');
  const folds = new Map();
  [
    ['#investigative .cards', 4],
    ['#investigating-ai .cards', 3],
    ['#osint-investigations .osint-grid', 3],
    ['#initiatives-led .init-cards', 2],
    ['.research-trail', 3],
    ['.grant-list', 3]
  ].forEach(([selector, keep]) => {
    const list = document.querySelector(selector);
    const rest = list ? [...list.children].slice(keep) : [];
    if (!rest.length) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'fold-more';
    button.textContent = (portuguese ? 'Ver mais ' : 'Show more ') + '(' + rest.length + ')';
    const open = () => {
      rest.forEach(item => { item.classList.remove('is-folded'); folds.delete(item); });
      button.hidden = true;
    };
    rest.forEach(item => { item.classList.add('is-folded'); folds.set(item, open); });
    button.addEventListener('click', () => {
      open();
      rest[0].tabIndex = -1;
      rest[0].focus({preventScroll: true});
    });
    list.after(button);
  });
  function unfold(target) {
    for (let node = target; node; node = node.parentElement) folds.get(node)?.();
  }

  // Reveal destinations before the newsroom's own scroll handlers run.
  function reveal(hash) {
    const target = document.getElementById(hash.slice(1));
    unfold(target);
    if (!target?.closest('[data-work][hidden]')) return;
    filter('all');
    return target;
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    link.closest('dialog')?.close();
    reveal(link.hash);
  }, true);
  window.addEventListener('hashchange', () => reveal(location.hash)?.scrollIntoView());
  unfold(document.getElementById(location.hash.slice(1)));
})();

// Menu: fecha com Esc ou com um clique fora dele.
(() => {
  const nav = document.getElementById('site-nav'), list = document.getElementById('navLinks'), button = document.getElementById('menuToggle');
  if (!nav || !list || !button) return;
  const close = () => { list.classList.remove('open'); button.setAttribute('aria-expanded', 'false'); };
  document.addEventListener('click', event => { if (!nav.contains(event.target)) close(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && list.classList.contains('open')) { close(); button.focus(); } });
})();
