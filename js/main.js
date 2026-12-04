/*
 * Inicialização: navegação, animações de entrada, escala dos dispositivos
 * e controles externos do protótipo.
 */
(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- conteúdo ---------- */
  $$('[data-icon]').forEach((el) => { el.innerHTML = PP.icon(el.dataset.icon); });
  $$('[data-screen]').forEach((el) => { el.innerHTML = PP.screens.render(el.dataset.screen); });
  PP.initContent();
  PP.createApp($('#hero-proposal'));

  /* ---------- navegação ---------- */
  const nav = $('#site-nav');
  const menu = $('#menu-button');
  const closeMenu = () => { nav.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menu.setAttribute('aria-expanded', open);
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('click', (e) => { if (!e.target.closest('#topbar')) closeMenu(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { closeMenu(); menu.focus(); } });

  const sections = $$('main > section');
  const progress = $('#progress-bar');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    const mark = window.innerHeight * 0.35;
    const current = [...sections].reverse().find((s) => s.getBoundingClientRect().top <= mark) || sections[0];
    let label = 'Índice';
    $$('a', nav).forEach((a) => {
      const on = a.getAttribute('href') === '#' + current.id;
      a.setAttribute('aria-current', on);
      if (on) label = a.lastChild.textContent;
    });
    $('#menu-current').textContent = label;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- entrada discreta ---------- */
  const reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting || en.boundingClientRect.top < 0) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('is-in'));

  /* ---------- escala proporcional dos dispositivos ---------- */
  function fit(el) {
    const [w, h] = el.dataset.fit.split('x').map(Number);
    const available = el.parentElement.clientWidth;
    if (!available) return;
    let s = Math.min(1, available / w);
    // No palco do protótipo, o aparelho também tenta caber na altura da janela.
    if (el.hasAttribute('data-fit-height')) s = Math.min(s, Math.max(0.74, (window.innerHeight - 96) / h));
    el.style.width = `${w * s}px`;
    el.style.height = `${h * s}px`;
    el.firstElementChild.style.transform = `scale(${s})`;
  }
  const fits = $$('[data-fit]');
  const refit = () => fits.forEach(fit);
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(refit);
    fits.forEach((el) => ro.observe(el.parentElement));
  }
  window.addEventListener('resize', refit);
  refit();

  /* ---------- protótipo ---------- */
  const proto = $('#proto');
  const root = $('#pp-root');
  const log = $('#event-log');

  const TASKS = [
    { id: 'privacy', title: 'Ocultar e revelar o saldo', hint: 'Botão de olho no cartão.', match: (n, p) => n === 'balance_visibility_toggled' && p.hidden === false },
    { id: 'pix', title: 'Copiar a chave Pix', hint: 'Na tela inicial ou em “Receber”.', match: (n) => n === 'pix_key_copied' },
    { id: 'filter', title: 'Ver somente as saídas', hint: 'Extrato → “Saídas”.', match: (n, p) => n === 'statement_filtered' && p.filter === 'out' },
    { id: 'detail', title: 'Abrir o detalhe de uma movimentação', hint: 'Toque em qualquer linha.', match: (n) => n === 'transaction_detail_opened' },
    { id: 'transfer', title: 'Concluir uma transferência', hint: 'Destino → valor → revisão.', match: (n) => n === 'transfer_succeeded' },
    { id: 'recover', title: 'Recuperar-se de um erro', hint: 'Escolha “Erro” ou “Falha” acima e tente novamente.', match: (n) => n === 'error_retry_tapped' }
  ];
  let done = new Set();
  let startedAt = null;

  function drawTasks() {
    $('#task-list').innerHTML = TASKS.map((t) => `
      <li class="task ${done.has(t.id) ? 'is-done' : ''}"><span class="task-check">${PP.icon('check')}</span>
        <span><strong>${t.title}</strong><small>${done.has(t.id) ? 'Concluída' : t.hint}</small>${done.has(t.id) ? '<span class="sr-only">Tarefa concluída</span>' : ''}</span></li>`).join('');
    $('#task-score').textContent = `${done.size}/${TASKS.length}`;
  }

  function onTrack(name, props) {
    window.PPAnalytics?.track(name, props);
    startedAt = startedAt || performance.now();
    const seconds = ((performance.now() - startedAt) / 1000).toFixed(1).replace('.', ',');
    $('.empty', log)?.remove();
    const li = document.createElement('li');
    const detail = Object.keys(props).length ? JSON.stringify(props) : '';
    li.innerHTML = `<b></b><span></span>`;
    li.firstChild.textContent = name;
    li.lastChild.textContent = `+${seconds}s ${detail}`;
    log.prepend(li);
    while (log.children.length > 12) log.lastElementChild.remove();
    const before = done.size;
    TASKS.forEach((t) => { if (t.match(name, props)) done.add(t.id); });
    if (done.size !== before) drawTasks();
  }

  const press = (attr, value) => $$(`[data-${attr}]`, $('.proto-toolbar')).forEach((b) => b.setAttribute('aria-pressed', b.dataset[attr] === value));

  const app = PP.createApp(root, {
    onTrack,
    onScenario: (s) => {
      if (s.scenario) press('scenario', s.scenario);
      if (s.nextResult) press('result', s.nextResult);
    }
  });
  drawTasks();

  function setView(view) {
    const desktop = view === 'desktop';
    proto.dataset.view = view;
    root.classList.toggle('is-desktop', desktop);
    $('#proto-device').classList.toggle('is-desktop', desktop);
    $('#proto-fit').dataset.fit = desktop ? '1100x748' : '414x868';
    press('view', view);
    requestAnimationFrame(() => { refit(); app.relayout(); });
  }

  $('.proto-toolbar').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.view) setView(b.dataset.view);
    if (b.dataset.scenario) app.setScenario(b.dataset.scenario);
    if (b.dataset.result) { app.setNextResult(b.dataset.result); press('result', b.dataset.result); }
  });

  $('#proto-reset').addEventListener('click', () => {
    done = new Set();
    startedAt = null;
    log.innerHTML = '<li class="empty">Interaja com o protótipo.</li>';
    app.reset();
    drawTasks();
  });

  window.matchMedia('(max-width: 899.98px)').addEventListener('change', (e) => { if (e.matches) setView('phone'); });

  // Carregamento inicial simulado quando o protótipo aparece pela primeira vez.
  if ('IntersectionObserver' in window) {
    const boot = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { app.boot(); boot.disconnect(); }
    }, { threshold: 0.35 });
    boot.observe($('#proto-stage'));
  }

  /* ---------- tela cheia ---------- */
  const overlay = $('#proto-fullscreen');
  const expand = $('#proto-expand');
  document.body.appendChild(overlay);
  const background = () => $$('body > header, body > main, body > footer, body > .skip-link');

  function openFull() {
    $('#proto-fullscreen-body').appendChild(root);
    root.classList.remove('is-desktop');
    overlay.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    background().forEach((el) => { el.inert = true; });
    $('#proto-close').focus();
    app.relayout();
  }
  function closeFull() {
    $('#proto-screen').appendChild(root);
    root.classList.toggle('is-desktop', proto.dataset.view === 'desktop');
    overlay.hidden = true;
    document.documentElement.style.overflow = '';
    background().forEach((el) => { el.inert = false; });
    expand.focus({ preventScroll: true });
    app.relayout();
  }
  expand.addEventListener('click', openFull);
  $('#proto-close').addEventListener('click', closeFull);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !overlay.hidden) closeFull(); });

  /* ---------- tempo de leitura ---------- */
  // Considera o texto editorial; protótipo, código e telas não são leitura corrida.
  const editorial = $('#conteudo').cloneNode(true);
  editorial.querySelectorAll('svg, pre, .pp-app, .proto, .tech-panel pre').forEach((el) => el.remove());
  const words = editorial.textContent.trim().split(/\s+/).length;
  $('#reading-time').textContent = `≈ ${Math.max(5, Math.round(words / 220))} minutos`;
})();
