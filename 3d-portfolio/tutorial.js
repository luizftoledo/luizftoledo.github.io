// Apresentação da redação: sobrevoo, primeiro passo e primeira tela. Aparece sempre que a página carrega.
(() => {
  const touch = matchMedia('(pointer: coarse)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const text = {
    pt: {
      room: 'Esta é a minha redação.', parts: 'Cada tela mostra uma parte do meu trabalho.',
      walk: touch ? 'Este sou eu. Toque no chão para me fazer andar.' : 'Este sou eu. Clique no chão ou use as setas para me fazer andar.',
      open: touch ? 'Agora toque em uma tela para abrir.' : 'Agora clique em uma tela para abrir.',
      next: touch ? 'Toque para continuar' : 'Clique para continuar', step: 'Continuar', skip: 'Pular', again: 'Como funciona'
    },
    en: {
      room: 'This is my newsroom.', parts: 'Each screen shows a part of my work.',
      walk: touch ? 'This is me. Tap the floor to make me walk.' : 'This is me. Click the floor or use the arrow keys to make me walk.',
      open: touch ? 'Now tap a screen to open it.' : 'Now click a screen to open it.',
      next: touch ? 'Tap to continue' : 'Click to continue', step: 'Continue', skip: 'Skip', again: 'How it works'
    }
  };
  const lang = () => text[window.__newsroom3D.getState().lang] || text.pt;
  let box, line, hand, frame = 0, run = 0, next = false;

  function build() {
    box = document.createElement('div');
    box.id = 'tutorial';
    box.innerHTML = '<div class="tut-say" role="status"><p></p><div class="tut-row"><button type="button" class="tut-next"></button><button type="button" class="tut-skip"></button></div></div><div class="tut-hand" aria-hidden="true" hidden><i></i><svg viewBox="0 0 48 60"><path d="M17 34V9a5 5 0 0 1 10 0v17l2-1a5 5 0 0 1 6 2 5 5 0 0 1 7 4v11c0 10-6 16-15 16-7 0-11-3-15-9L4 38a5 5 0 0 1 8-6z"/></svg></div>';
    document.body.append(box);
    line = box.querySelector('p');
    hand = box.querySelector('.tut-hand');
    box.querySelector('.tut-skip').onclick = event => { event.stopPropagation(); finish(); };
    box.onclick = () => { next = true; };
  }
  // Com `free`, o toque fora da caixa vai para a cena; sem ele, qualquer toque continua.
  function say(value, free) { next = false; box.classList.toggle('free', !!free); box.querySelector('.tut-next').textContent = free ? lang().step : lang().next; line.textContent = value; line.parentElement.classList.remove('in'); void line.offsetWidth; line.parentElement.classList.add('in'); }
  const wait = ms => new Promise(done => setTimeout(done, ms));

  // Procura na imagem um ponto que seja chão ou tela, do centro para fora.
  function find(kind) {
    const spots = kind === 'floor'
      ? [.72, .28, .8, .2, .64, .36, .5].flatMap(x => [.7, .76, .64, .82, .58].map(y => [x, y]))
      : [.5, .38, .62, .28, .72, .18, .82].flatMap(x => [.46, .4, .53, .34, .6].map(y => [x, y]));
    for (const [x, y] of spots) if (window.__newsroom3D.pick(x * innerWidth, y * innerHeight) === kind) return [x * innerWidth, y * innerHeight];
  }
  function point(kind, id) {
    hand.hidden = true;
    let due = 0;
    const loop = now => {
      if (id !== run) return;
      if (now > due) {
        due = now + 350;
        const at = window.__newsroom3D.getState().luizSpeed > .1 ? null : find(kind);
        hand.hidden = !at;
        if (at) hand.style.transform = `translate(${at[0]}px,${at[1]}px)`;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
  }
  async function until(test, id) { while (id === run && !test()) await wait(150); return id === run; }

  function finish() {
    run++;
    cancelAnimationFrame(frame);
    document.body.classList.remove('in-tutorial');
    box?.remove(); box = null;
    const game = window.__newsroom3D;
    if (game.getState().aerialMode) game.aerial(false);
  }

  async function start() {
    if (box) finish();
    const id = ++run, game = window.__newsroom3D, say_ = lang();
    build();
    box.querySelector('.tut-skip').textContent = say_.skip;
    document.body.classList.add('in-tutorial');
    say(say_.room);
    game.aerial(true);
    if (!still) {
      const from = performance.now();
      const spin = now => { if (id !== run || !game.getState().aerialMode) return; game.turn(.28 + (now - from) / 1000 * .13); requestAnimationFrame(spin); };
      requestAnimationFrame(spin);
    }
    if (!await until(() => next, id)) return;
    say(say_.parts);
    if (!await until(() => next, id)) return;

    game.aerial(false);
    game.behind(.3);
    say(say_.walk, true);
    await wait(1300); if (id !== run) return;
    point('floor', id);
    const [x, , z] = game.getState().luizPos;
    if (!await until(() => { const p = game.getState().luizPos; return next || Math.hypot(p[0] - x, p[2] - z) > .3; }, id)) return;
    cancelAnimationFrame(frame); hand.hidden = true;
    await until(() => game.getState().luizSpeed < .1, id); if (id !== run) return;

    game.face();
    say(say_.open, true);
    await wait(900); if (id !== run) return;
    point('screen', id);
    if (await until(() => { const s = game.getState(); return next || s.modalOpen || s.immersiveMode; }, id)) finish();
  }

  function ready() {
    const loader = document.getElementById('loader-overlay');
    if (!window.__newsroom3D?.pick || !loader.classList.contains('hidden')) return setTimeout(ready, 200);
    const again = document.createElement('button');
    again.type = 'button'; again.className = 'action-btn'; again.id = 'btn-tutorial';
    again.onclick = () => { document.getElementById('scene-options').open = false; start(); };
    document.querySelector('.scene-menu').prepend(again);
    document.getElementById('scene-options').addEventListener('toggle', () => { again.textContent = lang().again; });
    again.textContent = lang().again;
    let quiet = false;
    try { quiet = sessionStorage.getItem('sem-tutorial'); sessionStorage.removeItem('sem-tutorial'); } catch {}
    if (!quiet) start();
  }
  ready();
})();
