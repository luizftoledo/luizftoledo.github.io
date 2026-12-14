(() => {
  const cover = document.querySelector('#story-intro');
  if (!cover || !window.IntersectionObserver) return;
  const sticky = cover.querySelector('.si-sticky');
  const scene = cover.querySelector('.si-stage');
  const top = cover.querySelector('.si-top');
  const foot = cover.querySelector('.si-foot');
  const chapters = [...cover.querySelectorAll('.si-beat')];
  const photos = chapters.map(chapter => chapter.querySelector('.si-bg-layer'));
  const tabs = [...foot.querySelectorAll('[aria-controls]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (max-height: 499px)');
  const flow = document.createElement('div');
  const chrome = document.createElement('div');
  flow.className = 'si-flow';
  chrome.className = 'si-chrome';
  let active = -1;
  let mounted = false;
  let chaptersObserver;
  let line;
  let viewport;

  function select(index) {
    if (active === index) return;
    active = index;
    chapters.forEach((chapter, i) => {
      chapter.classList.toggle('is-active', i === index);
      tabs[i].setAttribute('aria-pressed', String(i === index));
      photos[i].classList.toggle('is-revealed', i <= index);
      photos[i].toggleAttribute('inert', mounted && i !== index);
    });
    cover.classList.toggle('is-last', index === chapters.length - 1);
  }

  function observeChapters() {
    const height = document.documentElement.clientHeight;
    const position = Math.max(0, Math.min(height - 1, Math.floor(chapters[0].offsetHeight / 2)));
    if (chaptersObserver && position === line && height === viewport) return;
    chaptersObserver?.disconnect();
    line = position;
    viewport = height;
    // A one-pixel reading line switches photos only at chapter boundaries.
    // The browser moves all the text by scrolling the document normally.
    chaptersObserver = new IntersectionObserver(entries => {
      const entry = entries.find(item => item.isIntersecting);
      if (entry) select(chapters.indexOf(entry.target));
    }, { rootMargin: `-${line}px 0px -${height - line - 1}px 0px` });
    chapters.forEach(chapter => chaptersObserver.observe(chapter));
  }

  function layout() {
    const enable = !reduced.matches;
    if (mounted !== enable) {
      mounted = enable;
      active = -1;
      if (enable) {
        scene.append(...photos);
        flow.append(...chapters);
        chrome.append(top, foot);
        cover.append(flow, chrome);
        cover.classList.add('pinned');
        select(0);
      } else {
        chaptersObserver?.disconnect();
        chaptersObserver = null;
        cover.classList.remove('pinned');
        chapters.forEach((chapter, i) => chapter.prepend(photos[i]));
        scene.append(...chapters);
        sticky.prepend(top);
        sticky.append(foot);
        flow.remove();
        chrome.remove();
        select(0);
      }
    }
    if (mounted) observeChapters();
  }

  tabs.forEach((tab, i) => tab.addEventListener('click', () => {
    if (!mounted) return;
    const target = chapters[i].getBoundingClientRect().top + window.scrollY;
    window.scrollTo({top:target, behavior:'instant'});
    select(i);
  }));

  const coverObserver = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('in-story-intro', entry.isIntersecting);
  }, {rootMargin:'-80px 0px 0px 0px'});
  coverObserver.observe(cover);
  layout();
  window.addEventListener('resize', layout);
  reduced.addEventListener('change', layout);
})();
