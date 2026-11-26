/*
 * Interações do estudo de caso: renderiza o conteúdo de content.js e liga
 * análise anotada, benchmark, matriz de priorização, design system,
 * abas técnicas e calculadora de amostra.
 */
window.PP = window.PP || {};

(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
  const dec = (n, d = 1) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollTo = (el, block = 'nearest') => el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block });

  /* Padrão de abas acessível: setas, Home/End e roving tabindex. */
  function tabs(list, onSelect) {
    const buttons = $$('[role="tab"]', list);
    const select = (btn, focus) => {
      buttons.forEach((b) => { b.setAttribute('aria-selected', b === btn); b.tabIndex = b === btn ? 0 : -1; });
      if (focus) btn.focus();
      onSelect(btn);
    };
    list.addEventListener('click', (e) => { const b = e.target.closest('[role="tab"]'); if (b) select(b); });
    list.addEventListener('keydown', (e) => {
      const i = buttons.indexOf(document.activeElement);
      const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: buttons.length - 1 }[e.key];
      if (i < 0 || next === undefined) return;
      e.preventDefault();
      select(buttons[(next + buttons.length) % buttons.length], true);
    });
    return select;
  }

  /* ---------- 03 problema ---------- */
  function problem(C) {
    set('journey', C.journey.map((j, i) => `
      <li><span class="step">${i + 1} · ${j.step}${PP.icon(j.icon)}</span><strong>${j.question}</strong><p>${j.friction}</p></li>`).join(''));
    set('hypotheses', C.hypotheses.map((h) => `
      <article class="card hypo">
        <header><h4>${PP.icon(h.icon)}${h.area}</h4><span class="hypo-id">${h.id}</span></header>
        <p><strong>Acreditamos que</strong> ${h.belief.charAt(0).toLowerCase() + h.belief.slice(1)}</p>
        <dl><div><dt>Risco</dt><dd>${h.risk}</dd></div><div><dt>Como validar</dt><dd>${h.test}</dd></div></dl>
      </article>`).join(''));
  }

  /* ---------- 04 análise ---------- */
  function analysis(C) {
    set('comparison', C.comparison.map((r) => `
      <tr><th scope="row">${r.dim}</th><td data-label="Tela A">${r.a}</td><td data-label="Tela B">${r.b}</td></tr>`).join(''));

    let screen = 'a';
    let dim = 'Todas';
    let active = null;
    const visual = $('#annotated-screen');
    const list = $('#points-list');
    const matches = (p) => dim === 'Todas' || p.dims.includes(dim);

    function activate(id) {
      active = id;
      $$('.annot', visual).forEach((g) => g.classList.toggle('is-active', g.dataset.point === id));
      $$('.point', list).forEach((li) => li.classList.toggle('is-active', li.dataset.point === id));
    }

    function draw() {
      const data = C.screens[screen];
      const shown = data.points.filter(matches);
      set('works-list', data.works.map((w) => `<li>${w}</li>`).join(''));
      set('points-count', `${shown.length} de ${data.points.length}`);
      set('analysis-caption', `${data.name} · ${data.subtitle} — reconstrução com dados fictícios`);
      list.innerHTML = shown.length ? shown.map((p) => `
        <li class="point" data-point="${p.id}" id="ponto-${p.id}">
          <button type="button" class="point-head"><span class="point-num">${p.id}</span><span class="point-title">${p.title}</span></button>
          <div class="point-meta"><span class="level-${p.level}">Impacto ${p.level.toLowerCase()}</span>${p.dims.map((d) => `<span>${d}</span>`).join('')}</div>
          <dl>
            <div class="is-observed"><dt>Observado</dt><dd>${p.observed}</dd></div>
            <div><dt>Hipótese de usabilidade</dt><dd>${p.hypothesis}</dd></div>
            <div><dt>Oportunidade</dt><dd>${p.opportunity}</dd></div>
            <div><dt>Impacto potencial</dt><dd>${p.impact}</dd></div>
          </dl>
        </li>`).join('')
        : `<li class="points-empty">Nenhum ponto desta tela nesta dimensão. ${dim === 'Feedback' ? 'Capturas estáticas permitem observar pouco sobre feedback.' : 'Experimente a outra tela.'}</li>`;
      const ids = new Set(shown.map((p) => p.id));
      $$('.annot', visual).forEach((g) => {
        const on = ids.has(g.dataset.point);
        g.classList.toggle('is-dim', !on);
        const pin = $('.annot-pin', g);
        pin.setAttribute('tabindex', on ? '0' : '-1');
      });
      activate(shown.some((p) => p.id === active) ? active : null);
    }

    function showScreen(key) {
      screen = key;
      visual.innerHTML = PP.screens.render(key, { markers: true });
      $('#analysis-panel').setAttribute('aria-labelledby', 'tab-' + key);
      draw();
    }

    const selectScreen = tabs($('#screen-tabs'), (b) => showScreen(b.dataset.screenTab));

    const filters = $('#dim-filters');
    filters.innerHTML = ['Todas', ...C.dimensions].map((d) => `<button type="button" aria-pressed="${d === 'Todas'}" data-dim="${d}">${d}</button>`).join('');
    const setDim = (value) => {
      dim = value;
      $$('button', filters).forEach((b) => b.setAttribute('aria-pressed', b.dataset.dim === value));
      draw();
    };
    filters.addEventListener('click', (e) => { const b = e.target.closest('[data-dim]'); if (b) setDim(b.dataset.dim); });

    const fromPin = (g) => {
      activate(g.dataset.point);
      const card = $(`#ponto-${g.dataset.point}`);
      if (card) scrollTo(card, window.innerWidth < 900 ? 'start' : 'center');
    };
    visual.addEventListener('click', (e) => { const g = e.target.closest('.annot'); if (g && e.target.closest('.annot-pin')) fromPin(g); });
    visual.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.annot-pin')) { e.preventDefault(); fromPin(e.target.closest('.annot')); }
    });
    visual.addEventListener('mouseover', (e) => { const g = e.target.closest('.annot'); if (g && e.target.closest('.annot-pin')) activate(g.dataset.point); });
    visual.addEventListener('focusin', (e) => { const g = e.target.closest('.annot'); if (g) activate(g.dataset.point); });
    list.addEventListener('mouseover', (e) => { const li = e.target.closest('.point'); if (li && li.dataset.point !== active) activate(li.dataset.point); });
    list.addEventListener('focusin', (e) => { const li = e.target.closest('.point'); if (li) activate(li.dataset.point); });
    list.addEventListener('click', (e) => {
      const li = e.target.closest('.point');
      if (!li) return;
      activate(li.dataset.point);
      // Em telas estreitas a imagem fica acima: leva a pessoa até o marcador.
      if (window.innerWidth < 900 && e.target.closest('.point-head')) {
        const pin = $(`.annot[data-point="${li.dataset.point}"] .annot-pin`, visual);
        if (pin) scrollTo(pin, 'center');
      }
    });

    showScreen('a');

    // Usado pelas referências cruzadas das decisões de design.
    PP.showPoint = (id) => {
      const key = id[0].toLowerCase();
      selectScreen($(`#tab-${key}`));
      setDim('Todas');
      activate(id);
      const card = $(`#ponto-${id}`);
      card.closest('[data-reveal]')?.classList.add('is-in');
      scrollTo(card, 'center');
      $('.point-head', card).focus({ preventScroll: true });
    };
  }

  function evidence(C) {
    const kinds = { chrome: 'Navegação e moldura', money: 'Valores', action: 'Pix e ações', history: 'Movimentações' };
    set('vertical-chart', `
      <div class="vchart">${['a', 'b'].map((k) => `
        <div class="vcol"><h4>Tela ${k.toUpperCase()}</h4>
          <ul class="vbar">${C.vertical[k].map((s) => {
            const pct = Math.round((s.px / 1600) * 100);
            return `<li class="vseg vseg--${s.kind}" style="flex:${s.px} 1 0" title="${s.label}: ${s.px} px (${pct}%)"><span>${s.label}</span><b>${pct}%</b></li>`;
          }).join('')}</ul>
        </div>`).join('')}</div>
      <ul class="legend">${Object.entries(kinds).map(([k, l]) => `<li><span class="key key--${k}"></span>${l}</li>`).join('')}</ul>
      <p class="footnote">Na Tela A, a faixa “Movimentações” contém apenas título e controles: nenhum lançamento aparece.</p>`);

    set('contrast-table', C.contrast.map((c) => `
      <tr><td>${c.screen}</td><td><span class="swatch-pair" style="color:${c.fg};background:${c.bg}" aria-hidden="true"></span>${c.element}</td>
      <td class="ratio">${dec(c.ratio)}:1</td>
      <td><span class="result result--${c.ratio >= c.need ? 'ok' : 'bad'}">${c.ratio >= c.need ? 'Atende' : 'Abaixo de ' + String(c.need).replace('.', ',')}</span></td></tr>`).join(''));
  }

  /* ---------- 05 benchmark ---------- */
  function benchmark(C) {
    const ref = (ns) => ns.map((n) => `<sup><a href="#fonte-${n}" aria-label="Fonte ${n}">${n}</a></sup>`).join('');
    set('benchmark-table', C.benchmark.map((r) => `
      <tr><th scope="row">${PP.icon(r.icon)}${r.criterion}</th>
        ${[['nubank', 'Nubank'], ['inter', 'Inter'], ['wise', 'Wise']].map(([k, l]) => `<td data-label="${l}">${r[k][0]}${ref(r[k][1])}</td>`).join('')}
        <td class="own" data-label="PassPay · observado">${r.passpay}</td></tr>`).join(''));

    const line = (w, c = '') => `<i class="${c}" style="width:${w}%"></i>`;
    const dot = (c = '') => `<b class="${c}"></b>`;
    const row = (inner) => `<div>${inner}</div>`;
    const wires = [
      line(34) + row(line(62, 'd') + dot('k')) + line(46),
      line(70, 'd') + row(dot('k') + dot() + dot() + dot()),
      row(line(44, 'k') + line(44)) + row(dot('s') + line(76)) + row(dot('s') + line(76)) + row(dot('s') + line(76)),
      row(line(30) + line(28)) + row(line(40) + line(34, 'k')) + line(100, 'd k'),
      row(dot('k s') + line(70)) + row(dot('k s') + line(55)) + row(dot('s') + line(62))
    ];
    set('patterns', C.benchmark.map((r, i) => `
      <article class="pattern"><div class="wire" aria-hidden="true">${wires[i]}</div><p><small>${r.criterion}</small>${r.principle}</p></article>`).join(''));
    set('b2b', C.b2b.map((b) => `<article>${PP.icon(b.icon)}<h4>${b.from}</h4><p>${b.to}</p></article>`).join(''));
    set('sources', C.sources.map((s) => `<li id="fonte-${s.n}"><a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label}</a></li>`).join(''));

    document.addEventListener('click', (e) => {
      if (e.target.closest('a[href^="#fonte-"]')) $('.sources').open = true;
    });
  }

  /* ---------- 06 priorização ---------- */
  function priority(C) {
    const matrix = $('#matrix');
    const body = $('#priority-table');
    const detail = $('#matrix-detail');
    const slider = $('#weight');
    // Domínio dos eixos centrado nos limites dos quadrantes (esforço 2,5 · impacto 3,5).
    const X = [0.5, 4.5];
    const Y = [1.4, 5.6];

    C.opportunities.forEach((o) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `bubble wave-${o.wave}`;
      b.dataset.op = o.id;
      b.textContent = o.id;
      matrix.appendChild(b);
    });

    function highlight(id) {
      const o = C.opportunities.find((x) => x.id === id);
      $$('.bubble', matrix).forEach((b) => b.classList.toggle('is-active', b.dataset.op === id));
      $$('tr', body).forEach((r) => r.classList.toggle('is-active', r.dataset.op === id));
      detail.innerHTML = `<strong>${o.id} · ${o.title}</strong><br>Onda ${o.wave} · frequência presumida ${o.freq.toLowerCase()} · ${o.note}`;
    }

    function update() {
      const wu = Number(slider.value) / 100;
      set('weight-user', `${Math.round(wu * 100)}%`);
      set('weight-biz', `${Math.round((1 - wu) * 100)}%`);
      const items = C.opportunities.map((o) => {
        const impact = o.user * wu + o.biz * (1 - wu);
        return { ...o, impact, score: impact / o.effort };
      });

      // Posiciona e afasta pontos coincidentes na horizontal.
      const placed = [];
      items.forEach((o) => {
        const x = ((o.effort - X[0]) / (X[1] - X[0])) * 100;
        const y = 100 - ((o.impact - Y[0]) / (Y[1] - Y[0])) * 100;
        let px = x;
        let n = 0;
        while (placed.some((p) => Math.abs(p.x - px) < 8.5 && Math.abs(p.y - y) < 8.5) && n < 8) {
          n += 1;
          px = x + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 9;
        }
        placed.push({ x: px, y });
        const b = $(`[data-op="${o.id}"]`, matrix);
        b.style.left = `${px}%`;
        b.style.top = `${y}%`;
        b.setAttribute('aria-label', `${o.id}: ${o.title}. Impacto ${dec(o.impact)}, esforço ${dec(o.effort)}, onda ${o.wave}`);
      });

      body.innerHTML = items.sort((a, b) => b.score - a.score || b.impact - a.impact).map((o) => `
        <tr data-op="${o.id}">
          <td><span class="id wave-${o.wave}">${o.id}</span></td>
          <td><button type="button">${o.title}</button><small>${o.refs.length ? 'Evidência: ' + o.refs.join(', ') : 'Hipótese, sem evidência nas capturas'}</small></td>
          <td>${o.user}</td><td>${o.biz}</td><td>${dec(o.effort, o.effort % 1 ? 1 : 0)}</td><td><strong>${dec(o.score)}</strong></td>
        </tr>`).join('');
    }

    const pick = (e) => { const el = e.target.closest('[data-op]'); if (el) highlight(el.dataset.op); };
    [matrix, body].forEach((el) => ['click', 'mouseover', 'focusin'].forEach((ev) => el.addEventListener(ev, pick)));
    slider.addEventListener('input', update);
    update();

    set('waves', Object.entries(C.waves).map(([n, w]) => `
      <article class="card wave"><h3><span class="dot dot--${n}"></span>${w.name}</h3><p>${w.text}</p>
        <ul>${C.opportunities.filter((o) => o.wave === Number(n)).map((o) => `<li><b>${o.id}</b>${o.title}</li>`).join('')}</ul></article>`).join(''));
  }

  /* ---------- 07 design ---------- */
  function design(C) {
    set('decisions', C.decisions.map((d) => `
      <article class="card decision" data-reveal>
        <header>${PP.icon(d.icon)}<div><small>${d.id}</small><h4>${d.area}</h4></div></header>
        <p>${d.decision}</p>
        <dl><div><dt>Por quê</dt><dd>${d.why}</dd></div><div><dt>Concessão assumida</dt><dd>${d.tradeoff}</dd></div></dl>
        <div class="refs">Responde a ${d.refs.map((r) => `<button type="button" data-ref="${r}" aria-label="Ver ponto ${r} na análise">${r}</button>`).join('')}</div>
      </article>`).join(''));
    $('#decisions').addEventListener('click', (e) => { const b = e.target.closest('[data-ref]'); if (b) PP.showPoint(b.dataset.ref); });

    // Cores lidas dos próprios tokens do protótipo.
    const probe = $('#ds-components');
    const css = getComputedStyle(probe);
    const lum = (hex) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    const token = (name) => css.getPropertyValue(name).trim();
    const swatches = [
      ['--pp-brand', 'Marca / ação', '#ffffff'], ['--pp-hero', 'Superfície do saldo', '#ffffff'], ['--pp-ink', 'Texto principal', '#ffffff'],
      ['--pp-muted', 'Texto de apoio', '#ffffff'], ['--pp-bg', 'Fundo', '--pp-muted'], ['--pp-surface', 'Superfície', '--pp-ink'],
      ['--pp-in', 'Somente entradas', '#ffffff'], ['--pp-warn', 'Pendência', '--pp-warn-soft'], ['--pp-bad', 'Falha', '#ffffff'], ['--pp-brand-soft', 'Ação secundária', '--pp-brand-strong']
    ];
    set('swatches', swatches.map(([name, use, on]) => {
      const bg = token(name);
      const fg = on.startsWith('--') ? token(on) : on;
      return `<div class="swatch"><span style="background:${bg};color:${fg}">${dec(ratio(bg, fg))}:1</span><div><strong>${use}</strong><code>${name.replace('--pp-', '')} · ${bg.toUpperCase()}</code></div></div>`;
    }).join(''));

    set('icon-set', ['send', 'qr-code', 'receipt-text', 'landmark', 'eye', 'eye-off', 'copy', 'search', 'calendar-days', 'arrow-down-left', 'arrow-up-right', 'circle-check', 'clock', 'circle-alert', 'wifi-off', 'circle-help'].map((n) => `<span title="${n}">${PP.icon(n)}</span>`).join(''));

    probe.innerHTML = `
      <div class="ds-row"><button class="pp-btn pp-btn--primary">Primário</button><button class="pp-btn pp-btn--soft">Secundário</button><button class="pp-btn pp-btn--primary" disabled>Inativo</button></div>
      <div class="ds-row"><button class="pp-btn pp-btn--copy">${PP.icon('copy')}Copiar</button><button class="pp-btn pp-btn--copy is-done">${PP.icon('check')}Copiada</button></div>
      <div class="ds-row"><button class="pp-chip" aria-pressed="true">Todas</button><button class="pp-chip" aria-pressed="false">Saídas</button>
        ${Object.values(PP.txStatus).map((s) => `<span class="pp-badge pp-badge--${s.tone}">${PP.icon(s.icon)}${s.label}</span>`).join('')}</div>
      <div class="pp-list">
        <div class="pp-row"><span class="pp-row-icon pp-row-icon--in">${PP.icon('arrow-down-left')}</span><span class="pp-row-text"><span class="pp-row-title">Marina Duarte</span><span class="pp-row-sub">Pix recebido · 11:42</span></span><span class="pp-row-value is-in">+ R$ 3.890,00</span></div>
        <div class="pp-row"><span class="pp-row-icon">${PP.icon('arrow-up-right')}</span><span class="pp-row-text"><span class="pp-row-title">Operadora Rota Sul</span><span class="pp-row-sub">Transferência enviada · 09:15</span></span><span class="pp-row-value">− R$ 1.850,00</span></div>
      </div>
      <div class="ds-row"><span class="pp-toast">${PP.icon('circle-check')}Chave Pix copiada.</span></div>`;
  }

  /* ---------- 09 calculadora ---------- */
  function calculator() {
    const form = $('#calc');
    const out = $('#calc-out');
    function compute() {
      const v = (n) => Number(form.elements[n].value);
      const p1 = v('base') / 100;
      const p2 = p1 + v('mde') / 100;
      const m = v('cluster');
      const icc = v('icc');
      if (!(p1 > 0 && p2 < 1 && p2 > p1 && m >= 1 && icc >= 0 && icc <= 1)) {
        out.innerHTML = '<span>Revise os valores: a taxa atual somada ao ganho precisa ficar entre 0% e 100%.</span>';
        return;
      }
      const pm = (p1 + p2) / 2;
      const n = (1.959964 * Math.sqrt(2 * pm * (1 - pm)) + 0.841621 * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2 / (p2 - p1) ** 2;
      const design = 1 + (m - 1) * icc;
      const total = Math.ceil(n * design);
      out.innerHTML = `<span>Fluxos iniciados por grupo</span><strong>${total.toLocaleString('pt-BR')}</strong>
        <span>≈ ${Math.ceil(total / m).toLocaleString('pt-BR')} agências por grupo · efeito de desenho ${dec(design, 2)}</span>`;
    }
    form.addEventListener('input', compute);
    form.addEventListener('submit', (e) => e.preventDefault());
    compute();
  }

  /* ---------- 10 técnica ---------- */
  function technical() {
    tabs($('#tech-tabs'), (b) => {
      $$('.tech-panel').forEach((p) => { p.hidden = p.id !== b.getAttribute('aria-controls'); });
    });
    const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const pattern = /(\/\/[^\n]*)|('[^'\n]*')|\b(const|export|function|return|if|type|as|it|new|null|true|false)\b/g;
    $$('.tech-panel:not(#t-components) pre code').forEach((code) => {
      const src = code.textContent;
      let html = '';
      let last = 0;
      for (const m of src.matchAll(pattern)) {
        const cls = m[1] ? 'tk-c' : m[2] ? 'tk-s' : 'tk-k';
        html += escape(src.slice(last, m.index)) + `<span class="${cls}">${escape(m[0])}</span>`;
        last = m.index + m[0].length;
      }
      code.innerHTML = html + escape(src.slice(last));
    });
    $$('.tech pre').forEach((pre) => { pre.tabIndex = 0; });
  }

  PP.initContent = function () {
    const C = PP.content;
    problem(C);
    analysis(C);
    evidence(C);
    benchmark(C);
    priority(C);
    design(C);
    calculator();
    technical();
  };
})();
