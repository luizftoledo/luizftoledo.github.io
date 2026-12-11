(() => {
  const cover = document.querySelector('#story-intro');
  const stage = cover.querySelector('.si-sticky');
  const chapters = [...cover.querySelectorAll('.si-beat')];
  const tabs = [...cover.querySelectorAll('[aria-controls]')];
  const next = cover.querySelector('.si-next');
  const prompt = next.textContent;
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (max-height: 599px)');
  let active = -1;
  function select(index) {
    if (active === index) return;
    active = index;
    chapters.forEach((chapter, i) => {
      chapter.inert = i !== index;
      chapter.classList.toggle('is-active', i === index);
      tabs[i].setAttribute('aria-pressed', String(i === index));
    });
    next.textContent = index === chapters.length - 1
      ? cover.querySelector('.si-skip').textContent : prompt;
  }
  function stride() {
    return (cover.offsetHeight - stage.offsetHeight) / (chapters.length - 1);
  }
  function jump(index) {
    select(index);
    const start = scrollY + cover.getBoundingClientRect().top;
    window.scrollTo({top: start + index * stride(), behavior:'instant'});
  }
  tabs.forEach((tab, i) => tab.addEventListener('click', () => jump(i)));
  next.addEventListener('click', () => {
    if (active < chapters.length - 1) jump(active + 1);
    else document.querySelector('#site-nav').scrollIntoView();
  });
  function render() {
    const box = cover.getBoundingClientRect();
    document.body.classList.toggle('in-story-intro', box.bottom > 80);
    if (reduced.matches) return;
    const pos = Math.max(0, Math.min(chapters.length - 1, -box.top / stride()));
    select(Math.round(pos));
  }
  function layout() {
    cover.classList.toggle('pinned', !reduced.matches);
    render();
  }
  select(0);
  layout();
  window.addEventListener('scroll', render, {passive:true});
  window.addEventListener('resize', layout);
  reduced.addEventListener('change', layout);
})();
