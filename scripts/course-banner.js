/* Datafixers: aviso de curso, sem rastreamento ou bloqueio da ferramenta. */
(() => {
  'use strict';
  if (window.top !== window.self || window.__dfCourseBannerLoaded) return;
  window.__dfCourseBannerLoaded = true;
  const portfolio = document.currentScript.hasAttribute('data-portfolio');
  const key = 'df_portfolio_waitlist_2027';
  const form = 'https://docs.google.com/forms/d/e/1FAIpQLSepI2SLGVb9_Jizwzn9kq5rbafKfXpSLDOe7Cu3KGglP6znlQ/viewform';
  const english = /^en(?:-|$)/i.test(document.documentElement.lang);
  const copy = english ? {
    label: 'Course in Portuguese', title: 'Applying for journalism jobs and fellowships',
    text: 'Portfolio, CV and cover letter. Recorded class in Portuguese for R$ 180. R$ 250 includes a 20-minute one-on-one Google Meet session scheduled in advance.',
    join: 'Join the waitlist', close: 'Close', info: 'Course details', region: 'Journalism course'
  } : {
    label: 'Curso de jornalismo', title: 'Como se candidatar a vagas e bolsas em jornalismo',
    text: 'Portfólio, currículo e carta de apresentação. Aula gravada por R$ 180. Por R$ 250, inclui também mentoria individual de 20 minutos pelo Google Meet, com horário combinado previamente.',
    join: 'Lista de espera', close: 'Fechar', info: 'Ver o curso', region: 'Curso de jornalismo'
  };
  function dismissed() {
    try { return sessionStorage.getItem(key) === '1'; } catch { return false; }
  }
  function remember() {
    try { sessionStorage.setItem(key, '1'); } catch { /* O botão funciona sem armazenamento. */ }
  }
  function mount() {
    if (dismissed() || document.querySelector('[data-df-course-banner]')) return;
    const host = document.createElement('df-course-banner');
    host.dataset.dfCourseBanner = portfolio ? 'portfolio' : 'datafixers';
    host.setAttribute('role', 'complementary');
    host.setAttribute('aria-label', copy.region);
    const root = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = `
      :host{all:initial;--bg-card:var(--card,#fff);--fg:var(--ink,#102b28);--lead:var(--ink-soft,#365450);--tone:var(--accent,#20695b);--button:var(--tone);--on-button:var(--accent-ink,#fff);--edge:var(--rule-strong,#b8d7cd);position:fixed;z-index:9100;right:20px;bottom:max(20px,env(safe-area-inset-bottom));width:min(380px,calc(100vw - 24px));display:block;font:14px/1.45 var(--sans,system-ui,sans-serif);color:var(--fg)}
      :host([data-df-course-banner="portfolio"]){--bg-card:var(--paper);--lead:var(--muted);--tone:var(--red);--button:var(--ink);--on-button:var(--paper);--edge:var(--line);bottom:calc(76px + env(safe-area-inset-bottom))}
      :host([hidden]){display:none!important}*{box-sizing:border-box;margin:0}
      .card{background:var(--bg-card);padding:18px 21px;border:1px solid var(--edge);border-top:3px solid var(--tone);box-shadow:0 8px 26px #0002;max-height:calc(100svh - 150px);overflow:auto}
      .label{display:flex;align-items:center;gap:9px;font:600 13px/1.3 var(--sans,system-ui);color:var(--tone);padding-right:30px}
      img{width:23px;height:23px}
      .title{margin:13px 0 7px;font:550 27px/1.08 var(--serif,Georgia,serif);letter-spacing:-.03em;text-wrap:balance}
      .text{color:var(--lead)}
      .actions{display:flex;align-items:center;gap:20px;margin-top:14px;flex-wrap:wrap}
      a{color:inherit;font-weight:600;text-underline-offset:4px;text-decoration-color:var(--tone);font-size:14px;padding-block:10px}
      .info{background:var(--button);color:var(--on-button);padding:11px 16px;text-decoration:none}
      a:hover{text-decoration:underline}
      .close{position:absolute;top:4px;right:3px;display:grid;place-items:center;width:44px;height:44px;background:none;border:0;color:inherit;cursor:pointer}
      .close svg{width:24px}.close:hover{color:var(--tone)}
      @media(max-width:550px){:host{right:12px;bottom:max(12px,env(safe-area-inset-bottom))}.card{padding:12px 15px}.title{font-size:21px;margin:7px 0}.text{display:none}.actions{margin-top:6px;gap:16px}.actions a{font-size:13px}.info{padding:10px 12px}}
      @media print{:host{display:none!important}}
    `;
    const card = document.createElement('section'); card.className = 'card';
    const content = document.createElement('div');
    const label = document.createElement('p'); label.className = 'label';
    if (!portfolio) label.innerHTML = '<img alt="" src="/images/datafixers-icon.svg">';
    label.append(document.createTextNode(copy.label));
    const title = document.createElement('h2'); title.className = 'title'; title.textContent = copy.title;
    const body = document.createElement('p'); body.className = 'text'; body.textContent = copy.text;
    content.append(label, title, body);
    const actions = document.createElement('div'); actions.className = 'actions';
    const join = document.createElement('a'); join.className = 'join'; join.href = form; join.target = '_blank'; join.rel = 'noopener noreferrer'; join.textContent = copy.join;
    const info = document.createElement('a');
    info.className = 'info'; info.href = 'https://datafixers.org/curso-portfolio/';
    info.textContent = copy.info;
    const close = document.createElement('button'); close.type = 'button'; close.className = 'close'; close.setAttribute('aria-label', copy.close);
    close.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    const escape = event => { if (event.key === 'Escape' && !event.defaultPrevented) dismiss(); };
    function dismiss() {
      remember(); host.remove();
      document.removeEventListener('keydown', escape);
      cleanup();
    }
    close.addEventListener('click', dismiss);
    info.addEventListener('click', dismiss);
    join.addEventListener('click', dismiss);
    actions.append(info, join); card.append(content, actions, close); root.append(style, card); document.body.append(host);
    document.addEventListener('keydown', escape);
  }
  let cleanup = () => {};
  function start() {
    if (dismissed() || /^\/(curso-portfolio|ia-criatividade)(\/|$)/.test(location.pathname)) return;
    const cover = document.querySelector(portfolio ? '#story-intro' : '.df-home .cover');
    const course = document.querySelector('#cursos');
    const consent = document.querySelector('#visit-notice');
    const busy = [consent, document.querySelector('#navLinks'), document.querySelector('.nr-panel')].filter(Boolean);
    const observer = new MutationObserver(update);
    function update() {
      const bounds = course?.getBoundingClientRect();
      const hide = !!(document.fullscreenElement || (cover && cover.getBoundingClientRect().bottom > 90) ||
        (bounds && bounds.top < innerHeight && bounds.bottom > 0) ||
        busy.some(el => el.id === 'navLinks' ? el.classList.contains('open') : !el.hidden) ||
        document.querySelector('dialog[open]'));
      const notice = document.querySelector('df-course-banner');
      if (notice) notice.hidden = hide;
      else if (!hide) mount();
    }
    function watch() {
      busy.forEach(el => observer.observe(el,{attributes:true,attributeFilter:['hidden','class']}));
      addEventListener('scroll',update,{passive:true});
      addEventListener('resize',update);
      document.addEventListener('fullscreenchange',update);
      document.addEventListener('toggle',update,true);
      cleanup = () => {
        observer.disconnect();
        removeEventListener('scroll',update);
        removeEventListener('resize',update);
        document.removeEventListener('fullscreenchange',update);
        document.removeEventListener('toggle',update,true);
      };
      update();
    }
    if (cover) watch(); else setTimeout(watch,3500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
})();
