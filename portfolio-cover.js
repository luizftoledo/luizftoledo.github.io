(() => {
  const cover = document.querySelector('#story-intro');
  if (!cover) return;
  const stage = cover.querySelector('.si-sticky');
  const chapters = [...cover.querySelectorAll('.si-beat')];
  const scene = cover.querySelector('.si-stage');
  const tabs = [...cover.querySelectorAll('[aria-controls]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (max-height: 499px)');
  let active = -1;
  let scheduled = false;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const ease = value => value * value * (3 - 2 * value);
  chapters.forEach((chapter, i) => chapter.style.setProperty('--si-bg-z', i));
  function select(index) {
    if (active === index) return;
    active = index;
    chapters.forEach((chapter, i) => {
      chapter.inert = !reduced.matches && i !== index;
      chapter.classList.toggle('is-active', i === index);
      tabs[i].setAttribute('aria-pressed', String(i === index));
    });
    cover.classList.toggle('is-last', index === chapters.length - 1);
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
  function render() {
    const box = cover.getBoundingClientRect();
    document.body.classList.toggle('in-story-intro', box.bottom > 80);
    if (reduced.matches) return;
    const pos = clamp(-box.top / Math.max(1, stride()), 0, chapters.length - 1);
    select(Math.round(pos));
    const travel = scene.clientHeight * .94;
    chapters.forEach((chapter, i) => {
      const delta = i - pos;
      const fade = 1 - ease(clamp((Math.abs(delta) - .24) / .31, 0, 1));
      const reveal = i === 0 ? 1 : ease(clamp((pos - i + .72) / .44, 0, 1));
      chapter.style.setProperty('--si-shift', `${clamp(delta, -1, 1) * travel}px`);
      chapter.style.setProperty('--si-copy-alpha', fade);
      chapter.style.setProperty('--si-bg-alpha', reveal);
    });
  }
  function layout() {
    cover.classList.toggle('pinned', !reduced.matches);
    chapters.forEach((chapter, i) => { chapter.inert = !reduced.matches && i !== active; });
    render();
  }
  select(0);
  layout();
  window.addEventListener('scroll', () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; render(); });
  }, {passive:true});
  window.addEventListener('resize', layout);
  reduced.addEventListener('change', layout);
})();
