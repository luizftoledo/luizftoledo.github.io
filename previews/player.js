(() => {
  const section = document.querySelector('main');
  if (!section) return;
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
      stopAll();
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
  let current, preferred;
  const visible = new Set();
  const waiting = new Map();
  const ratio = .5;
  const paused = new Set();
  const manual = new Set();
  const blocked = new Set();
  function state(card, on) {
    const button = card.querySelector('button');
    button.classList.toggle('playing',on);
    button.ariaLabel = button.title = on ? (pt?'Pausar prévia':'Pause preview') : (pt?'Reproduzir prévia':'Play preview');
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
      blocked.add(card);
      if (!card.querySelector('.shots')) card.classList.add('poster-only');
      stop();
      choose();
    }
    const timeout = setTimeout(fallback,6500);
    cleanup = () => {
      closed = true;
      clearTimeout(timeout);
      clearInterval(timer);
      player?.destroy();
      if (box) {
        box.replaceChildren();
        box.style.visibility = 'hidden';
      }
      card.classList.remove('streaming');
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
            card.classList.add('streaming');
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
    stop();
    // Rotate the single YouTube player between the visible embeds.
    visible.delete(card);
    visible.add(card);
    preferred = null;
    choose();
  }
  function stop() {
    if (!current) return;
    const card = current;
    current = null;
    cleanup?.();
    cleanup = null;
    state(card,card.classList.contains("cycling"));
  }
  function halt(card) {
    if (current === card) stop();
    card.querySelector('video')?.pause();
    card.classList.remove('cycling');
    state(card,false);
  }
  function stopAll() {
    visible.forEach(halt);
    stop();
  }
  function choose() {
    if (document.hidden || dialog.open) return stopAll();
    const auto = !motion.matches && !navigator.connection?.saveData;
    const streams = [];
    for (const card of visible) {
      if (paused.has(card) || !(auto || manual.has(card))) {
        halt(card);
        continue;
      }
      const video = card.querySelector('video');
      if (video) {
        if (!video.src) video.src = video.dataset.file;
        if (video.paused && !video.error) {
          video.muted = true;
          video.play().catch(() => { if (video.paused) state(card,false); });
        }
        continue;
      }
      if (card.querySelector('.shots')) {
        card.classList.add('cycling');
        state(card,true);
      }
      if (!blocked.has(card)) streams.push(card);
    }
    const next = streams.includes(preferred) ? preferred : streams.includes(current) ? current : streams[0];
    if (next === current) return;
    stop();
    if (next) {
      current = next;
      stream(next);
    }
  }
  function cancelWaiting(card) {
    clearTimeout(waiting.get(card));
    waiting.delete(card);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const card = entry.target.closest('.film');
      if (entry.isIntersecting && entry.intersectionRatio >= ratio) {
        if (visible.has(card) || waiting.has(card)) continue;
        // A preview must remain on screen briefly; passing it during a scroll
        // or initial layout must not start a download or playback.
        waiting.set(card, setTimeout(() => {
          waiting.delete(card);
          visible.add(card);
          choose();
        }, 200));
      } else {
        cancelWaiting(card);
        visible.delete(card);
        manual.delete(card);
        if (card === preferred) preferred = null;
        halt(card);
      }
    }
    choose();
  }, {threshold:[0,ratio]});
  films.forEach(card => {
    const v = card.querySelector('video');
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'film-control';
    card.append(control);
    state(card,false);
    control.onclick = () => {
      if (control.classList.contains('playing')) {
        paused.add(card);
        manual.delete(card);
        halt(card);
      } else {
        paused.delete(card);
        manual.add(card);
        preferred = card;
      }
      choose();
    };
    function prefer() {
      if (!paused.has(card) && visible.has(card)) {preferred = card; choose();}
    }
    card.querySelector('a').addEventListener('focus', prefer);
    card.addEventListener('pointerenter', e => {if(e.pointerType==='mouse') prefer();});
    observer.observe(card.querySelector('.screen'));
    if (!v) return;
    v.loop = true;
    v.onplaying = () => {
      if (!visible.has(card) || paused.has(card) || dialog.open || document.hidden) return v.pause();
      state(card,true);
      card.classList.add('started');
    };
    const bar = card.querySelector('.elapsed');
    v.ontimeupdate = () => {if (v.duration) bar.style.transform = 'scaleX(' + v.currentTime/v.duration + ')';};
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
