(() => {
  const section = document.querySelector('main');
  const films = [...section.querySelectorAll('.film')];
  if (!films.length) return;
  const pt = document.documentElement.lang.startsWith('pt');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = document.createElement('dialog');
  dialog.className = 'film-dialog';
  dialog.innerHTML = '<header><a target="_blank" rel="noopener"></a><button type="button">×</button></header>';
  document.body.append(dialog);
  dialog.querySelector('button').ariaLabel = pt ? 'Fechar' : 'Close';
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclick = e => { if(e.target === dialog) dialog.close(); };
  dialog.onclose = () => { dialog.querySelector('iframe')?.remove(); choose(); };
  section.querySelectorAll('a[data-youtube]').forEach(link => {
    link.onclick = e => {
      if(e.ctrlKey || e.metaKey || e.shiftKey || !dialog.showModal) return;
      e.preventDefault();
      stop();
      const player = document.createElement('iframe');
      const url = new URL('https://www.youtube.com/embed/' + link.dataset.youtube);
      url.searchParams.set('autoplay','1');
      url.searchParams.set('rel','0');
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.title = link.ariaLabel || link.querySelector('h4')?.textContent || link.textContent.trim() || 'YouTube';
      player.src = url;
      dialog.setAttribute('aria-label',player.title);
      const original = dialog.querySelector('a');
      original.href = link.href;
      original.textContent = pt ? 'Abrir no YouTube ↗' : 'Open on YouTube ↗';
      dialog.classList.toggle('portrait',!!link.closest('.vertical'));
      dialog.append(player);
      dialog.showModal();
    };
  });
  let current, preferred, paused = false, manual = false;
  const visible = new Set();
  const label = on => on ? (pt?'Pausar prévia':'Pause preview') : (pt?'Reproduzir prévia':'Play preview');
  function state(card, on) {
    const button = card.querySelector('button');
    button.classList.toggle('playing',on);
    button.ariaLabel = button.title = label(on);
  }
  let cleanup, api;
  function loadPlayer() {
    if (window.YT?.Player) return Promise.resolve();
    return api ||= new Promise((resolve,reject) => {
      window.onYouTubeIframeAPIReady = resolve;
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = reject;
      document.head.append(script);
    });
  }
  function stream(card) {
    const box = card.querySelector('.stream');
    const [videoId, query] = card.querySelector('a').dataset.youtube.split('?');
    const start = Number(new URLSearchParams(query).get('start'));
    const bar = card.querySelector('.elapsed');
    let player, timer, closed = false;
    function fallback() {
      if (closed) return;
      card.classList.add('poster-only');
      visible.delete(card);
      observer.unobserve(card.querySelector('.screen'));
      if (preferred === card) preferred = null;
      stop();
      manual = false;
      choose();
    }
    const timeout = setTimeout(fallback,6500);
    cleanup = () => {
      closed = true;
      clearTimeout(timeout);
      clearInterval(timer);
      player?.destroy();
      box.replaceChildren();
      box.style.visibility = 'hidden';
      bar.style.transform = 'scaleX(0)';
    };
    loadPlayer().then(() => {
      if (closed) return;
      const target = document.createElement('div');
      box.append(target);
      player = new YT.Player(target, {
        videoId, playerVars:{start,controls:0,playsinline:1,mute:1,rel:0},
        events:{
          onReady(e) {
            if (closed) return;
            e.target.mute();
            e.target.playVideo();
          },
          onError:fallback, onAutoplayBlocked:fallback,
          onStateChange(e) {
            if (closed) return;
            if (e.data === 0) return advance(card);
            if (e.data !== 1 || timer) return;
            clearTimeout(timeout);
            state(card,true);
            box.style.visibility = 'visible';
            timer = setInterval(() => {
              const time = player.getCurrentTime() - start;
              if (time >= 8) return advance(card);
              bar.style.transform = 'scaleX(' + Math.max(0,time/8) + ')';
            },160);
          }
        }
      });
    }).catch(fallback);
  }
  function advance(card) {
    if (current !== card) return;
    const group = films.filter(f => visible.has(f));
    const following = group[(group.indexOf(card)+1)%group.length];
    stop();
    preferred = null;
    if (manual || (following === card && !card.querySelector('video'))) {
      paused = manual;
      manual = false;
      return;
    }
    play(following);
  }
  function stop() {
    if (!current) return;
    const card = current;
    current = null;
    card.querySelector('video')?.pause();
    cleanup?.();
    cleanup = null;
    state(card,false);
  }
  function play(card) {
    if (current === card) return;
    stop();
    if (!card || document.hidden || dialog.open) return;
    const video = card.querySelector('video');
    current = card;
    if (!video) return stream(card);
    if (!video.src) video.src = video.dataset.file;
    video.muted = true;
    video.play().catch(() => { if (current === card && video.paused) stop(); });
  }
  function choose() {
    if (paused || document.hidden || dialog.open || (!manual && (motion.matches || navigator.connection?.saveData))) return stop();
    if (preferred && visible.has(preferred)) return play(preferred);
    if (current && visible.has(current)) return;
    play(films.find(f => visible.has(f)));
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const card = entry.target.closest('.film');
      if (card.classList.contains('poster-only')) continue;
      if(entry.intersectionRatio >= .62) visible.add(card);
      else {
        visible.delete(card);
        if (card === preferred) {preferred = null; manual = false;}
      }
    }
    choose();
  }, {threshold:[0,.62,1]});
  films.forEach(card => {
    const v = card.querySelector('video');
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'film-control';
    card.append(control);
    state(card,false);
    control.onclick = () => {
      paused = current === card;
      if (paused) return stop();
      preferred = card;
      manual = true;
      play(card);
    };
    function prefer() {
      if (!paused && visible.has(card)) {preferred = card; choose();}
    }
    card.querySelector('a').addEventListener('focus', prefer);
    card.addEventListener('pointerenter', e => { if(e.pointerType === 'mouse') prefer(); });
    observer.observe(card.querySelector('.screen'));
    if (!v) return;
    v.onplaying = () => {
      if (current !== card) return v.pause();
      state(card,true);
      card.classList.add('started');
    };
    const bar = card.querySelector('.elapsed');
    v.ontimeupdate = () => { if (v.duration) bar.style.transform = 'scaleX(' + v.currentTime/v.duration + ')'; };
    v.onended = () => advance(card);
  });
  document.addEventListener('visibilitychange',choose);
  motion.addEventListener('change',choose);
  section.querySelectorAll('.film-row').forEach(row => {
    const strip = row.querySelector('.film-strip');
    const [prev,next] = row.querySelectorAll('[data-step]');
    function update() {
      prev.disabled = strip.scrollLeft < 2;
      next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
    }
    for (const button of [prev,next]) button.onclick = () => {
      const [a,b] = strip.children;
      strip.scrollBy({left:(b.offsetLeft-a.offsetLeft)*Number(button.dataset.step),behavior:motion.matches?'instant':'smooth'});
    };
    strip.addEventListener('scroll',update,{passive:true});
    new ResizeObserver(update).observe(strip);
    update();
  });
})();
