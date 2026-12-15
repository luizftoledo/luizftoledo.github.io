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

  // Reveal destinations before the newsroom's own scroll handlers run.
  function reveal(hash) {
    const target = document.getElementById(hash.slice(1));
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
})();
