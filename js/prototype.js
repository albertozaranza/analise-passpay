/*
 * Protótipo PassPay — JavaScript puro.
 * Estado único → render do ecrã atual → delegação de eventos por [data-action].
 * O log de eventos é local; só vai ao GA4 se o visitante aceitar (js/analytics.js).
 */
window.PP = window.PP || {};

(function () {
  const I = (n, c) => PP.icon(n, c);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const MASK = 'R$ ••••••';
  const FILTERS = [
    ['all', 'Todas'], ['in', 'Entradas'], ['out', 'Saídas'], ['pix', 'Pix'], ['transfer', 'Transferências'], ['refund', 'Estornos']
  ];
  const TITLES = { home: 'PassPay', statement: 'Extrato', receive: 'Receber via Pix', accounts: 'Contas', transfer: 'Transferir' };
  const MAX_CENTS = 99999999999;

  /* ---------- formatação ---------- */
  const money = (cents, hidden) => (hidden ? MASK : brl.format(cents / 100).replace(/ /g, ' '));
  const signed = (cents, hidden) => (hidden ? MASK : (cents > 0 ? '+ ' : '− ') + money(Math.abs(cents)));
  const toDate = (iso) => new Date(iso + 'T12:00:00');
  const shortDate = (iso) => toDate(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const longDate = (iso) => toDate(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }).replace('-feira', '');
  function dayLabel(iso, today) {
    const diff = Math.round((toDate(today) - toDate(iso)) / 864e5);
    if (diff === 0) return 'Hoje';
    if (diff === 1) return 'Ontem';
    if (diff === -1) return 'Amanhã';
    return longDate(iso);
  }
  const middle = (s, head = 13, tail = 9) => s.slice(0, head) + '…' + s.slice(-tail);

  /* ---------- aplicação ---------- */
  function createApp(root, options = {}) {
    const onTrack = options.onTrack || function () {};
    const onScenario = options.onScenario || function () {};
    let S;
    let timers = [];
    let sheetOpener = null;

    function initialState() {
      return {
        data: PP.createData(),
        route: [{ name: 'home' }],
        hidden: false,
        scenario: 'normal',
        nextResult: 'success',
        statement: { tab: 'done', filter: 'all', query: '' },
        transfer: null,
        sheet: null,
        copied: false,
        updated: 'Atualizado às 14:32'
      };
    }

    const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
    const track = (name, props) => onTrack(name, props || {});
    const current = () => S.route[S.route.length - 1];
    const isEmpty = () => S.scenario === 'empty';
    const txs = () => (isEmpty() ? [] : S.data.transactions);
    const receivables = () => (isEmpty() ? [] : S.data.receivables);
    const accounts = () => (isEmpty() ? [] : S.data.accounts);
    const balance = () => (isEmpty() ? 0 : S.data.balance);
    const receivableTotal = () => receivables().reduce((a, r) => a + r.cents, 0);
    const account = (id) => S.data.accounts.find((a) => a.id === id);
    const canTransfer = () => S.scenario === 'normal' && balance() > 0;

    /* ---------- blocos reutilizáveis ---------- */
    const skeleton = (cls) => `<span class="pp-skel ${cls}"></span>`;
    const skeletonRows = (n) => Array.from({ length: n }, () => `
      <div class="pp-row pp-row--skel">${skeleton('pp-skel--dot')}<span class="pp-row-text">${skeleton('pp-skel--l')}${skeleton('pp-skel--s')}</span>${skeleton('pp-skel--v')}</div>`).join('');

    const stateBlock = ({ icon, title, text, action, label, tone = '' }) => `
      <div class="pp-state ${tone}">
        <span class="pp-state-icon">${I(icon)}</span>
        <h3>${title}</h3>
        <p>${text}</p>
        ${action ? `<button type="button" class="pp-btn pp-btn--soft" data-action="${action}">${label}</button>` : ''}
      </div>`;

    const badge = (status) => {
      const s = PP.txStatus[status];
      return `<span class="pp-badge pp-badge--${s.tone}">${I(s.icon)}${s.label}</span>`;
    };

    function txRow(t) {
      const type = PP.txTypes[t.type || 'receivable'];
      const status = t.status || 'scheduled';
      const incoming = t.cents > 0;
      const tone = status === 'failed' ? 'bad' : status === 'scheduled' ? 'info' : incoming ? 'in' : 'out';
      const value = status === 'scheduled' ? money(t.cents, S.hidden) : signed(t.cents, S.hidden);
      const sub = status === 'scheduled' ? `Venda #${t.sale} · previsão` : `${type.label}${t.time ? ' · ' + t.time : ''}`;
      return `
        <button type="button" class="pp-row" data-action="open-tx" data-id="${t.id}">
          <span class="pp-row-icon pp-row-icon--${tone}">${I(status === 'failed' ? 'x' : type.icon)}</span>
          <span class="pp-row-text">
            <span class="pp-row-title">${esc(t.party)}</span>
            <span class="pp-row-sub">${sub}</span>
            ${status === 'pending' || status === 'failed' ? badge(status) : ''}
          </span>
          <span class="pp-row-value ${incoming && status === 'completed' ? 'is-in' : ''} ${status === 'failed' ? 'is-void' : ''}">${value}</span>
        </button>`;
    }

    function grouped(list) {
      const days = [...new Set(list.map((t) => t.date))];
      return days.map((d) => `
        <section class="pp-group">
          <h4>${dayLabel(d, S.data.today)}</h4>
          <div class="pp-list">${list.filter((t) => t.date === d).map(txRow).join('')}</div>
        </section>`).join('');
    }

    const pixButton = (origin, cls = '') => `
      <button type="button" class="pp-btn pp-btn--copy ${S.copied ? 'is-done' : ''} ${cls}" data-action="copy-pix" data-origin="${origin}">
        ${I(S.copied ? 'check' : 'copy')}<span>${S.copied ? 'Copiada' : origin === 'receive' ? 'Copiar chave' : 'Copiar'}</span>
      </button>`;

    /* ---------- telas ---------- */
    function balanceCard() {
      if (S.scenario === 'loading') {
        return `<section class="pp-balance" aria-busy="true"><span class="sr-only">Carregando saldo</span>
          <p class="pp-balance-label">Saldo disponível</p>${skeleton('pp-skel--hero')}${skeleton('pp-skel--s pp-skel--dark')}
          <div class="pp-balance-next">${skeleton('pp-skel--l pp-skel--dark')}</div></section>`;
      }
      if (S.scenario === 'error') {
        return `<section class="pp-error-card" role="alert">
          <span class="pp-state-icon">${I('wifi-off')}</span>
          <div><h3>Não conseguimos atualizar o saldo</h3>
          <p>Por segurança, não mostramos um valor que pode estar desatualizado. Transferências ficam pausadas.</p>
          <button type="button" class="pp-btn pp-btn--primary" data-action="retry">${I('refresh-cw')}Tentar novamente</button></div></section>`;
      }
      const cents = balance();
      const [int, dec] = money(cents).replace('R$ ', '').split(',');
      const next = receivables()[0];
      return `
        <section class="pp-balance">
          <div class="pp-balance-top">
            <p class="pp-balance-label">Saldo disponível</p>
            <button type="button" class="pp-eye" data-action="toggle-hidden" aria-pressed="${S.hidden}" aria-label="${S.hidden ? 'Mostrar valores' : 'Ocultar valores'}">${I(S.hidden ? 'eye-off' : 'eye')}</button>
          </div>
          <p class="pp-amount" data-testid="balance">
            ${S.hidden ? '<span aria-hidden="true">R$ ••••••</span><span class="sr-only">Valor oculto</span>' : `<span class="pp-cur">R$</span> ${int}<span class="pp-dec">,${dec}</span>`}
          </p>
          <button type="button" class="pp-updated" data-action="refresh">${S.updated}${I('refresh-cw')}<span class="sr-only">Atualizar saldo</span></button>
          <button type="button" class="pp-balance-next" data-action="nav-upcoming">
            <span><span class="pp-next-label">A receber</span>
              <span class="pp-next-sub">${next ? `Próxima: ${shortDate(next.date)} · ${money(next.cents, S.hidden)}` : 'Nenhuma entrada prevista'}</span></span>
            <span class="pp-next-value">${money(receivableTotal(), S.hidden)}${I('chevron-right')}</span>
          </button>
        </section>`;
    }

    function actions() {
      const items = [
        ['nav-transfer', 'send', 'Transferir', true],
        ['nav-receive', 'qr-code', 'Receber', false],
        ['nav-statement', 'receipt-text', 'Extrato', false],
        ['nav-accounts', 'landmark', 'Contas', false]
      ];
      return `<nav class="pp-actions" aria-label="Ações rápidas">${items.map(([a, ic, label, primary]) => {
        const off = a === 'nav-transfer' && !canTransfer();
        return `<button type="button" class="pp-action ${primary ? 'is-primary' : ''} ${off ? 'is-off' : ''}" data-action="${a}" data-origin="quick_actions" ${off ? 'aria-disabled="true"' : ''}>
          <span class="pp-action-icon">${I(ic)}</span><span>${label}</span></button>`;
      }).join('')}</nav>`;
    }

    function pixCard() {
      return `
        <section class="pp-pix" aria-label="Chave Pix da agência">
          <div class="pp-pix-text">
            <p class="pp-pix-label">Chave Pix · aleatória</p>
            <p class="pp-pix-key" title="${S.data.pixKey}">${middle(S.data.pixKey, 9, 8)}</p>
          </div>
          ${pixButton('home')}
        </section>`;
    }

    function recent() {
      let body;
      if (S.scenario === 'loading') body = `<div class="pp-list" aria-busy="true"><span class="sr-only">Carregando movimentações</span>${skeletonRows(4)}</div>`;
      else if (S.scenario === 'error') body = stateBlock({ icon: 'triangle-alert', title: 'Movimentações indisponíveis', text: 'Seu dinheiro não é afetado. Tente atualizar em instantes.', action: 'retry', label: 'Tentar novamente' });
      else if (!txs().length) body = stateBlock({ icon: 'inbox', title: 'Nenhuma movimentação ainda', text: 'Envie a chave Pix a um cliente para receber o primeiro pagamento.', action: 'copy-pix', label: 'Copiar chave Pix' });
      else body = grouped(txs().slice(0, 6));
      return `
        <section class="pp-recent">
          <div class="pp-section-head"><h3>Últimas movimentações</h3>
            <button type="button" class="pp-link" data-action="nav-statement">Ver extrato</button></div>
          ${body}
        </section>`;
    }

    const screens = {
      home: () => `<div class="pp-home"><div class="pp-col">${balanceCard()}${actions()}${pixCard()}</div><div class="pp-col">${recent()}</div></div>
        <p class="pp-disclaimer">Protótipo de estudo · dados fictícios</p>`,

      statement: () => {
        const tab = S.statement.tab;
        return `
          <div class="pp-narrow">
          <div class="pp-segment" role="tablist" aria-label="Período">
            ${[['done', 'Realizadas'], ['upcoming', 'Previstas']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${tab === k}" data-action="tab" data-tab="${k}">${l}</button>`).join('')}
          </div>
          ${tab === 'done' ? `
            <label class="pp-search">${I('search')}<span class="sr-only">Buscar por nome, valor ou identificador</span>
              <input type="search" data-input="query" value="${esc(S.statement.query)}" placeholder="Nome, valor ou identificador" autocomplete="off"></label>
            <div class="pp-chips" role="group" aria-label="Filtrar por categoria">
              ${FILTERS.map(([k, l]) => `<button type="button" class="pp-chip" aria-pressed="${S.statement.filter === k}" data-action="filter" data-filter="${k}">${l}</button>`).join('')}
            </div>
            <div data-region="results">${results()}</div>` : upcoming()}
          </div>`;
      },

      receive: () => `
        <div class="pp-narrow">
          <p class="pp-lead">Quem for pagar a agência pode usar esta chave.</p>
          <section class="pp-card pp-key-card">
            <span class="pp-key-icon">${I('qr-code')}</span>
            <p class="pp-pix-label">Chave aleatória · ${esc(S.data.agency.name)}</p>
            <p class="pp-key-full">${S.data.pixKey}</p>
            ${pixButton('receive', 'pp-btn--block')}
            <button type="button" class="pp-btn pp-btn--soft pp-btn--block" data-action="share-pix">${I('share-2')}Compartilhar</button>
          </section>
          <section class="pp-card pp-note">${I('info')}<p>O pagamento aparece no extrato quando for confirmado.</p></section>
          <section class="pp-demo">
            <p>${I('flask-conical')}Demonstração</p>
            <button type="button" class="pp-btn pp-btn--ghost pp-btn--block" data-action="simulate-in" ${S.scenario !== 'normal' ? 'disabled' : ''}>Simular um Pix recebido de R$ 350,00</button>
          </section>
        </div>`,

      accounts: () => {
        let body;
        if (S.scenario === 'loading') body = `<div class="pp-list">${skeletonRows(3)}</div>`;
        else if (S.scenario === 'error') body = stateBlock({ icon: 'triangle-alert', title: 'Não foi possível carregar as contas', text: 'Verifique a conexão e tente novamente.', action: 'retry', label: 'Tentar novamente' });
        else if (!accounts().length) body = stateBlock({ icon: 'landmark', title: 'Nenhuma conta cadastrada', text: 'Cadastre uma conta de destino para fazer a primeira transferência.', action: 'add-account', label: 'Cadastrar conta' });
        else body = `<div class="pp-list">${accounts().map((a) => accountRow(a, 'account-transfer')).join('')}</div>
          <button type="button" class="pp-btn pp-btn--soft pp-btn--block" data-action="add-account">${I('plus')}Cadastrar conta</button>`;
        return `<div class="pp-narrow"><p class="pp-lead">Contas de destino cadastradas. Toque em uma para transferir.</p>${body}</div>`;
      },

      transfer: () => `<div class="pp-narrow">${transferStep()}</div>`
    };

    function accountRow(a, action) {
      return `
        <button type="button" class="pp-row" data-action="${action}" data-id="${a.id}">
          <span class="pp-avatar">${a.initials}</span>
          <span class="pp-row-text"><span class="pp-row-title">${esc(a.name)}</span><span class="pp-row-sub">${a.bank} · ${a.detail}</span></span>
          ${I('chevron-right', 'pp-chev')}
        </button>`;
    }

    function filtered() {
      const { filter, query } = S.statement;
      const q = query.trim().toLocaleLowerCase('pt-BR');
      return txs().filter((t) => {
        const group = PP.txTypes[t.type].group;
        const byFilter = filter === 'all' || (filter === 'in' && t.cents > 0) || (filter === 'out' && t.cents < 0) || filter === group;
        if (!byFilter) return false;
        if (!q) return true;
        const haystack = [t.party, t.id, PP.txTypes[t.type].label, S.hidden ? '' : money(Math.abs(t.cents))].join(' ').toLocaleLowerCase('pt-BR');
        return haystack.includes(q);
      });
    }

    function results() {
      if (S.scenario === 'loading') return `<div class="pp-list" aria-busy="true"><span class="sr-only">Carregando extrato</span>${skeletonRows(6)}</div>`;
      if (S.scenario === 'error') return stateBlock({ icon: 'wifi-off', title: 'Extrato indisponível', text: 'Não foi possível buscar as movimentações. Seu dinheiro não é afetado.', action: 'retry', label: 'Tentar novamente' });
      if (!txs().length) return stateBlock({ icon: 'inbox', title: 'Seu extrato está vazio', text: 'As entradas e saídas aparecerão aqui.', action: 'nav-receive', label: 'Receber via Pix' });
      const list = filtered();
      if (!list.length) return stateBlock({ icon: 'search', title: 'Nada encontrado', text: 'Nenhuma movimentação corresponde à busca ou ao filtro.', action: 'clear-filters', label: 'Limpar filtros' });
      const done = list.filter((t) => t.status === 'completed');
      const sum = (f) => done.filter(f).reduce((a, t) => a + t.cents, 0);
      return `
        <dl class="pp-summary">
          <div><dt>Entradas</dt><dd class="is-in">${money(sum((t) => t.cents > 0), S.hidden)}</dd></div>
          <div><dt>Saídas</dt><dd>${money(Math.abs(sum((t) => t.cents < 0)), S.hidden)}</dd></div>
        </dl>
        <p class="pp-count" aria-live="polite">${list.length} ${list.length === 1 ? 'movimentação' : 'movimentações'} · totais só de concluídas</p>
        ${grouped(list)}`;
    }

    function upcoming() {
      if (S.scenario === 'loading') return `<div class="pp-list" aria-busy="true"><span class="sr-only">Carregando previsões</span>${skeletonRows(4)}</div>`;
      if (S.scenario === 'error') return stateBlock({ icon: 'wifi-off', title: 'Previsões indisponíveis', text: 'Não foi possível buscar os valores a receber.', action: 'retry', label: 'Tentar novamente' });
      const list = receivables();
      if (!list.length) return stateBlock({ icon: 'calendar-days', title: 'Nada a receber por enquanto', text: 'Quando houver entradas previstas, elas aparecerão aqui com a data.', action: 'nav-receive', label: 'Receber via Pix' });
      return `
        <section class="pp-card pp-total"><p>Total a receber</p><strong>${money(receivableTotal(), S.hidden)}</strong><span>Ainda não disponível para transferência</span></section>
        ${grouped(list)}`;
    }

    function transferStep() {
      const t = S.transfer;
      const stepIndex = { dest: 1, amount: 2, review: 3 }[t.step];
      const progress = stepIndex ? `<div class="pp-steps" role="img" aria-label="Passo ${stepIndex} de 3">${[1, 2, 3].map((n) => `<span class="${n <= stepIndex ? 'on' : ''}"></span>`).join('')}</div>` : '';

      if (t.step === 'dest') {
        return `${progress}<h3 class="pp-h">Para quem?</h3><div class="pp-list">${accounts().map((a) => accountRow(a, 'pick-account')).join('')}</div>`;
      }
      const a = account(t.accountId);
      if (t.step === 'amount') {
        return `${progress}
          <button type="button" class="pp-recipient" data-action="back"><span class="pp-avatar">${a.initials}</span><span><small>Para</small>${esc(a.name)}</span><em>Trocar</em></button>
          <label class="pp-amount-field"><span>Quanto?</span>
            <input type="text" inputmode="numeric" data-input="amount" value="${money(t.cents)}" aria-describedby="pp-amount-help" autocomplete="off"></label>
          <div class="pp-chips pp-chips--center">${[10000, 50000, 100000].map((v) => `<button type="button" class="pp-chip" data-action="add-amount" data-cents="${v}">+ ${money(v).replace(',00', '')}</button>`).join('')}</div>
          <div data-region="amount-info">${amountInfo()}</div>`;
      }
      if (t.step === 'review') {
        return `${progress}<h3 class="pp-h">Confira antes de enviar</h3>
          <section class="pp-card">
            <p class="pp-review-value">${money(t.cents)}</p>
            <dl class="pp-fields">
              <div><dt>Para</dt><dd>${esc(a.name)}</dd></div>
              <div><dt>Instituição</dt><dd>${a.bank}</dd></div>
              <div><dt>Dados</dt><dd>${a.detail}</dd></div>
              <div><dt>Quando</dt><dd>Agora</dd></div>
              <div><dt>Saldo atual</dt><dd>${money(balance(), S.hidden)}</dd></div>
              <div class="is-strong"><dt>Saldo após</dt><dd>${money(balance() - t.cents, S.hidden)}</dd></div>
            </dl>
          </section>
          <p class="pp-hint">${I('shield-check')}Nada é enviado até você confirmar.</p>`;
      }
      if (t.step === 'processing') {
        return `<div class="pp-result" role="status"><span class="pp-spinner">${I('loader-circle')}</span><h3>Enviando transferência</h3><p>Aguarde. Não é preciso tocar novamente.</p></div>`;
      }
      if (t.step === 'success') {
        return `<div class="pp-result pp-result--ok" role="status"><span class="pp-result-icon">${I('check')}</span>
          <h3>Transferência enviada</h3><p class="pp-review-value">${money(t.cents)}</p><p>para <strong>${esc(a.name)}</strong></p>
          <p class="pp-result-sub">Saldo disponível agora: <strong>${money(balance(), S.hidden)}</strong></p></div>`;
      }
      return `<div class="pp-result pp-result--bad" role="alert"><span class="pp-result-icon">${I('x')}</span>
        <h3>Transferência não concluída</h3><p>A instituição de destino não respondeu (falha simulada).</p>
        <p class="pp-result-sub"><strong>Nenhum valor foi debitado.</strong> A tentativa ficou registrada no extrato.</p></div>`;
    }

    function amountInfo() {
      const t = S.transfer;
      const over = t.cents > balance();
      return `
        ${over ? `<p class="pp-field-error" role="alert">${I('circle-alert')}Valor acima do saldo disponível.</p>` : ''}
        <dl class="pp-fields pp-card" id="pp-amount-help">
          <div><dt>Disponível</dt><dd>${money(balance(), S.hidden)}</dd></div>
          <div class="is-strong"><dt>Saldo após</dt><dd class="${over ? 'is-bad' : ''}">${over ? '—' : money(balance() - t.cents, S.hidden)}</dd></div>
        </dl>
        ${receivableTotal() ? `<p class="pp-hint">${I('info')}Os ${money(receivableTotal(), S.hidden)} a receber ainda não contam.</p>` : ''}
        <button type="button" class="pp-link pp-link--center" data-action="toggle-hidden">${S.hidden ? 'Mostrar saldos' : 'Ocultar saldos'}</button>`;
    }

    function dock() {
      const r = current().name;
      if (r === 'home') {
        return `<div class="pp-dock pp-dock--home" data-region="dock" inert>
          <button type="button" class="pp-btn pp-btn--primary ${canTransfer() ? '' : 'is-off'}" data-action="nav-transfer" data-origin="sticky_bar">${I('send')}Transferir</button>
          <button type="button" class="pp-btn pp-btn--soft" data-action="nav-receive" data-origin="sticky_bar">${I('qr-code')}Receber</button></div>`;
      }
      if (r !== 'transfer') return '';
      const t = S.transfer;
      const buttons = {
        amount: `<button type="button" class="pp-btn pp-btn--primary pp-btn--block" data-action="review" data-region="review" ${t.cents > 0 && t.cents <= balance() ? '' : 'disabled'}>Revisar transferência</button>`,
        review: `<button type="button" class="pp-btn pp-btn--primary pp-btn--block" data-action="confirm">Transferir ${money(t.cents)}</button><button type="button" class="pp-btn pp-btn--text pp-btn--block" data-action="back">Voltar e editar</button>`,
        success: `<button type="button" class="pp-btn pp-btn--primary pp-btn--block" data-action="done">Concluir</button><button type="button" class="pp-btn pp-btn--text pp-btn--block" data-action="open-tx" data-id="${t.txId}">Ver comprovante</button>`,
        error: `<button type="button" class="pp-btn pp-btn--primary pp-btn--block" data-action="retry-transfer">Tentar novamente</button><button type="button" class="pp-btn pp-btn--text pp-btn--block" data-action="edit-transfer">Alterar dados</button>`
      }[t.step];
      return buttons ? `<div class="pp-dock">${buttons}</div>` : '';
    }

    /* ---------- folha inferior (detalhe / ajuda) ---------- */
    function sheetContent() {
      if (S.sheet.type === 'help') {
        return `<h3 id="pp-sheet-title">O que significam os valores</h3>
          <dl class="pp-help">
            <div><dt>Saldo disponível</dt><dd>O que pode ser transferido agora.</dd></div>
            <div><dt>A receber</dt><dd>Entradas previstas, com data. Ainda não podem ser usadas.</dd></div>
            <div><dt>Ocultar valores</dt><dd>Esconde saldos e movimentações, útil quando há clientes por perto.</dd></div>
          </dl>`;
      }
      const t = S.data.transactions.find((x) => x.id === S.sheet.id) || S.data.receivables.find((x) => x.id === S.sheet.id);
      const status = t.status || 'scheduled';
      const type = PP.txTypes[t.type || 'receivable'];
      const date = `${shortDate(t.date)}/${t.date.slice(0, 4)}${t.time ? ' às ' + t.time : ''}`;
      const timeline = {
        completed: [['Solicitada', 'done'], ['Processada', 'done'], ['Concluída', 'done']],
        pending: [['Solicitada', 'done'], ['Em processamento', 'now'], ['Concluída', 'todo']],
        failed: [['Solicitada', 'done'], ['Não concluída · nenhum valor debitado', 'bad']],
        scheduled: [['Venda registrada', 'done'], [`Entrada prevista para ${shortDate(t.date)}`, 'now'], ['Disponível no saldo', 'todo']]
      }[status];
      return `
        <p class="pp-sheet-kicker">${type.label}</p>
        <h3 id="pp-sheet-title" class="pp-sheet-value">${status === 'scheduled' ? money(t.cents, S.hidden) : signed(t.cents, S.hidden)}</h3>
        ${badge(status)}
        <ol class="pp-timeline">${timeline.map(([l, s]) => `<li class="is-${s}">${l}</li>`).join('')}</ol>
        <dl class="pp-fields">
          <div><dt>${status === 'scheduled' ? 'Origem' : t.cents > 0 ? 'De' : 'Para'}</dt><dd>${esc(t.party)}</dd></div>
          <div><dt>${status === 'scheduled' ? 'Previsão' : 'Data'}</dt><dd>${date}</dd></div>
          ${t.sale ? `<div><dt>Venda</dt><dd>#${t.sale}</dd></div>` : ''}
          <div><dt>Identificador</dt><dd class="pp-mono">${t.id}</dd></div>
        </dl>
        <div class="pp-sheet-actions">
          ${status === 'completed' ? `<button type="button" class="pp-btn pp-btn--primary pp-btn--block" data-action="share-receipt">${I('share-2')}Compartilhar comprovante</button>` : ''}
          <button type="button" class="pp-btn pp-btn--soft pp-btn--block" data-action="copy-id" data-id="${t.id}">${I('copy')}Copiar identificador</button>
        </div>`;
    }

    function renderSheet(animate) {
      const layer = q('[data-region="sheet"]');
      const main = [q('.pp-main'), q('.pp-side')];
      main.forEach((el) => { el.inert = !!S.sheet; });
      if (!S.sheet) { layer.innerHTML = ''; return; }
      layer.innerHTML = `
        <div class="pp-backdrop" data-action="close-sheet"></div>
        <div class="pp-sheet ${animate ? 'is-entering' : ''}" role="dialog" aria-modal="true" aria-labelledby="pp-sheet-title" tabindex="-1">
          <button type="button" class="pp-close" data-action="close-sheet" aria-label="Fechar">${I('x')}</button>
          ${sheetContent()}
        </div>`;
      if (animate) q('.pp-sheet').focus({ preventScroll: true });
    }

    function openSheet(sheet, opener) {
      sheetOpener = opener ? { action: opener.dataset.action, id: opener.dataset.id } : null;
      S.sheet = sheet;
      renderSheet(true);
    }

    function closeSheet() {
      if (!S.sheet) return;
      S.sheet = null;
      renderSheet();
      if (sheetOpener) {
        const sel = `[data-action="${sheetOpener.action}"]${sheetOpener.id ? `[data-id="${sheetOpener.id}"]` : ''}`;
        const el = q(sel);
        if (el) el.focus({ preventScroll: true });
      }
    }

    /* ---------- render ---------- */
    const q = (s) => root.querySelector(s);

    function shell() {
      root.innerHTML = `
        <div class="pp-app">
          <div class="pp-status" aria-hidden="true"><span>14:32</span><span class="pp-island"></span><span class="pp-status-icons"><i></i><i></i><i></i><b></b></span></div>
          <aside class="pp-side"></aside>
          <div class="pp-main">
            <header class="pp-header" data-region="header"></header>
            <div class="pp-scroll" data-region="scroll"></div>
            <div data-region="dockwrap"></div>
          </div>
          <div data-region="sheet"></div>
          <div class="pp-toast-wrap" role="status" aria-live="polite" data-region="toast"></div>
          <div class="pp-indicator" aria-hidden="true"></div>
        </div>`;
      q('.pp-scroll').addEventListener('scroll', updateDock, { passive: true });
    }

    function side() {
      const r = current().name;
      const items = [['nav-home', 'house', 'Início', 'home'], ['nav-statement', 'receipt-text', 'Extrato', 'statement'], ['nav-receive', 'qr-code', 'Receber', 'receive'], ['nav-accounts', 'landmark', 'Contas', 'accounts']];
      q('.pp-side').innerHTML = `
        <p class="pp-side-brand"><span class="pp-avatar pp-avatar--brand">${S.data.agency.initials}</span><span><strong>PassPay</strong><small>${S.data.agency.name}</small></span></p>
        <button type="button" class="pp-btn pp-btn--primary pp-btn--block ${canTransfer() ? '' : 'is-off'}" data-action="nav-transfer" data-origin="sidebar">${I('send')}Transferir</button>
        <nav aria-label="PassPay">${items.map(([a, ic, l, name]) => `<button type="button" data-action="${a}" ${r === name ? 'aria-current="page"' : ''}>${I(ic)}${l}</button>`).join('')}</nav>
        <p class="pp-disclaimer">Dados fictícios</p>`;
    }

    function header() {
      const r = current().name;
      const t = S.transfer;
      const locked = r === 'transfer' && ['processing', 'success'].includes(t.step);
      const left = r === 'home'
        ? `<span class="pp-avatar pp-avatar--brand">${S.data.agency.initials}</span>`
        : locked ? '<span class="pp-spacer"></span>' : `<button type="button" class="pp-icon-btn" data-action="back" aria-label="Voltar">${I('arrow-left')}</button>`;
      q('[data-region="header"]').innerHTML = `
        ${left}
        <div class="pp-title"><h2 tabindex="-1">${TITLES[r]}</h2>${r === 'home' ? `<p>${S.data.agency.name}</p>` : ''}</div>
        <button type="button" class="pp-icon-btn" data-action="help" aria-label="Ajuda sobre os valores">${I('circle-help')}</button>`;
    }

    function render(direction) {
      const scroll = q('.pp-scroll');
      const top = scroll.scrollTop;
      header();
      side();
      scroll.innerHTML = `<div class="pp-screen pp-screen--${current().name} ${direction ? 'enter-' + direction : ''}">${screens[current().name]()}</div>`;
      scroll.scrollTop = direction ? 0 : top;
      q('[data-region="dockwrap"]').innerHTML = dock();
      updateDock();
      renderSheet();
      if (direction) q('.pp-header h2').focus({ preventScroll: true });
    }

    // Mantém o foco no controle acionado quando a tela é redesenhada.
    function rerender(selector) {
      render();
      if (selector) { const el = q(selector); if (el) el.focus({ preventScroll: true }); }
    }

    function updateDock() {
      const bar = q('.pp-dock--home');
      if (!bar) return;
      const anchor = q('.pp-actions');
      const scroll = q('.pp-scroll');
      const show = anchor && scroll.scrollTop > anchor.offsetTop + anchor.offsetHeight - 8;
      bar.classList.toggle('is-visible', !!show);
      bar.inert = !show;
    }

    function toast(message, icon = 'circle-check') {
      const region = q('[data-region="toast"]');
      region.innerHTML = `<div class="pp-toast">${I(icon)}<span>${message}</span></div>`;
      clearTimeout(toast.t);
      toast.t = later(() => { region.innerHTML = ''; }, 2600);
    }

    /* ---------- navegação ---------- */
    function go(name, params = {}) {
      S.sheet = null;
      if (name === 'home') { S.route = [{ name: 'home' }]; render('back'); return; }
      if (current().name === name) Object.assign(current(), params);
      else S.route = [{ name: 'home' }, { name, ...params }];
      render('forward');
    }

    function startTransfer(origin, accountId) {
      if (!canTransfer()) {
        const why = { empty: 'Sem saldo disponível para transferir.', loading: 'Aguarde o saldo carregar.' };
        toast(why[S.scenario] || 'Transferências pausadas até atualizar o saldo.', 'circle-alert');
        return;
      }
      S.transfer = { step: accountId ? 'amount' : 'dest', accountId: accountId || null, cents: 0, fromAccount: !!accountId };
      track('transfer_started', { origin });
      if (accountId) track('transfer_destination_selected', { origin });
      go('transfer');
    }

    function back() {
      if (S.sheet) return closeSheet();
      const r = current().name;
      if (r === 'transfer') {
        const t = S.transfer;
        if (t.step === 'processing' || t.step === 'success') return;
        if (t.step === 'review') { t.step = 'amount'; return render('back'); }
        if (t.step === 'amount' && !t.fromAccount) { t.step = 'dest'; return render('back'); }
        if (t.step === 'error') { t.step = 'review'; return render('back'); }
        if (t.fromAccount) { S.route = [{ name: 'home' }, { name: 'accounts' }]; return render('back'); }
      }
      go('home');
    }

    function submitTransfer() {
      const t = S.transfer;
      t.step = 'processing';
      render('forward');
      later(() => {
        const a = account(t.accountId);
        const id = 'TX-' + Math.random().toString(16).slice(2, 8).toUpperCase();
        const fail = S.nextResult === 'failure';
        S.data.transactions.unshift({ id, type: 'transfer_out', party: a.name, date: S.data.today, time: '14:33', cents: -t.cents, status: fail ? 'failed' : 'completed' });
        t.txId = id;
        t.step = fail ? 'error' : 'success';
        if (fail) {
          S.nextResult = 'success'; // a falha vale para uma tentativa, para permitir a recuperação
          track('transfer_failed', { reason: 'destination_timeout' });
          onScenario({ nextResult: 'success' });
        } else {
          S.data.balance -= t.cents;
          S.updated = 'Atualizado agora';
          track('transfer_succeeded', {});
        }
        if (current().name === 'transfer') render('forward');
      }, 1700);
    }

    async function copy(text) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(area);
        area.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
        area.remove();
        return ok;
      }
    }

    function retry() {
      track('error_retry_tapped', {});
      setScenario('loading');
      later(() => { if (S.scenario === 'loading') { setScenario('normal'); toast('Dados atualizados.'); } }, 1200);
    }

    /* ---------- ações ---------- */
    const handlers = {
      'nav-home': () => go('home'),
      'nav-statement': () => { track('quick_action_tapped', { action: 'statement' }); S.statement.tab = 'done'; go('statement'); },
      'nav-upcoming': () => { track('receivables_opened', {}); S.statement.tab = 'upcoming'; go('statement'); },
      'nav-receive': () => { track('quick_action_tapped', { action: 'receive' }); go('receive'); },
      'nav-accounts': () => { track('quick_action_tapped', { action: 'accounts' }); go('accounts'); },
      'nav-transfer': (el) => startTransfer(el.dataset.origin || 'other'),
      back,
      help: (el) => { track('help_opened', { screen: current().name }); openSheet({ type: 'help' }, el); },
      'close-sheet': closeSheet,
      'toggle-hidden': () => {
        S.hidden = !S.hidden;
        track('balance_visibility_toggled', { hidden: S.hidden });
        rerender('[data-action="toggle-hidden"]');
      },
      refresh: () => {
        track('balance_refreshed', {});
        S.updated = 'Atualizando…';
        rerender('[data-action="refresh"]');
        later(() => { S.updated = 'Atualizado agora'; if (current().name === 'home') rerender(); toast('Saldo atualizado.'); }, 900);
      },
      'copy-pix': async (el) => {
        const origin = el.dataset.origin || 'empty_state';
        const ok = await copy(S.data.pixKey);
        if (!ok) { toast('Não foi possível copiar. Selecione a chave manualmente.', 'circle-alert'); return; }
        S.copied = true;
        track('pix_key_copied', { origin });
        rerender(`[data-action="copy-pix"][data-origin="${origin}"]`);
        toast('Chave Pix copiada.');
        later(() => { S.copied = false; if (['home', 'receive'].includes(current().name)) { const f = document.activeElement && root.contains(document.activeElement) && document.activeElement.dataset.action; rerender(f ? `[data-action="${f}"]` : null); } }, 2400);
      },
      'share-pix': async () => {
        const message = `Chave Pix (fictícia) da ${S.data.agency.name}: ${S.data.pixKey}`;
        track('pix_key_shared', {});
        if (navigator.share) {
          try { await navigator.share({ text: message }); return; } catch (e) { if (e.name === 'AbortError') return; }
        }
        toast((await copy(message)) ? 'Mensagem com a chave copiada.' : 'Compartilhamento indisponível.', 'share-2');
      },
      'simulate-in': () => {
        const id = 'TX-' + Math.random().toString(16).slice(2, 8).toUpperCase();
        S.data.transactions.unshift({ id, type: 'pix_in', party: 'Cliente de demonstração', date: S.data.today, time: '14:34', cents: 35000, status: 'completed' });
        S.data.balance += 35000;
        S.updated = 'Atualizado agora';
        track('pix_received_simulated', {});
        toast('Pix de R$ 350,00 recebido. Saldo atualizado.');
      },
      'add-account': () => toast('Cadastro de conta fica fora deste protótipo.', 'info'),
      'account-transfer': (el) => startTransfer('accounts', el.dataset.id),
      'pick-account': (el) => { S.transfer.accountId = el.dataset.id; S.transfer.step = 'amount'; track('transfer_destination_selected', { origin: 'flow' }); render('forward'); },
      'add-amount': (el) => { setAmount(S.transfer.cents + Number(el.dataset.cents)); },
      review: () => { S.transfer.step = 'review'; track('transfer_reviewed', {}); render('forward'); },
      confirm: () => { track('transfer_confirmed', {}); submitTransfer(); },
      'retry-transfer': () => { track('error_retry_tapped', { context: 'transfer' }); submitTransfer(); },
      'edit-transfer': () => { S.transfer.step = 'amount'; render('back'); },
      done: () => go('home'),
      tab: (el) => { S.statement.tab = el.dataset.tab; track('statement_tab_changed', { tab: el.dataset.tab }); rerender(`[data-tab="${el.dataset.tab}"]`); },
      filter: (el) => { S.statement.filter = el.dataset.filter; track('statement_filtered', { filter: el.dataset.filter }); rerender(`[data-filter="${el.dataset.filter}"]`); },
      'clear-filters': () => { S.statement.filter = 'all'; S.statement.query = ''; rerender('[data-filter="all"]'); },
      'open-tx': (el) => {
        const t = S.data.transactions.find((x) => x.id === el.dataset.id);
        track('transaction_detail_opened', { status: t ? t.status : 'scheduled' });
        openSheet({ type: 'tx', id: el.dataset.id }, el);
      },
      'copy-id': async (el) => { const ok = await copy(el.dataset.id); toast(ok ? 'Identificador copiado.' : 'Não foi possível copiar.', ok ? 'circle-check' : 'circle-alert'); },
      'share-receipt': () => { track('receipt_shared', {}); toast('Comprovante preparado (simulação).', 'file-text'); },
      retry
    };

    function setAmount(cents) {
      S.transfer.cents = Math.min(cents, MAX_CENTS);
      const input = q('[data-input="amount"]');
      input.value = money(S.transfer.cents);
      q('[data-region="amount-info"]').innerHTML = amountInfo();
      q('[data-region="review"]').disabled = !(S.transfer.cents > 0 && S.transfer.cents <= balance());
    }

    root.addEventListener('click', (e) => {
      const el = e.target.closest('[data-action]');
      if (!el || !root.contains(el) || el.disabled) return;
      const fn = handlers[el.dataset.action];
      if (fn) fn(el);
    });

    root.addEventListener('input', (e) => {
      const kind = e.target.dataset.input;
      if (kind === 'amount') setAmount(Number(e.target.value.replace(/\D/g, '').slice(0, 11)));
      if (kind === 'query') {
        S.statement.query = e.target.value;
        q('[data-region="results"]').innerHTML = results();
        clearTimeout(root._searchT);
        root._searchT = setTimeout(() => { if (S.statement.query) track('statement_searched', { length: S.statement.query.length }); }, 700);
      }
    });

    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && S.sheet) { e.preventDefault(); e.stopPropagation(); closeSheet(); }
      if (e.key === 'Enter' && e.target.dataset.input === 'amount' && !q('[data-region="review"]').disabled) handlers.review();
      if (e.key === 'Tab' && S.sheet) {
        const items = [...q('.pp-sheet').querySelectorAll('button')];
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === q('.pp-sheet'))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
      }
    });

    /* ---------- API externa (controles do estudo) ---------- */
    function setScenario(name) {
      S.scenario = name;
      S.sheet = null;
      if (name !== 'normal' && current().name === 'transfer') S.route = [{ name: 'home' }];
      onScenario({ scenario: name });
      render();
    }

    function reset() {
      timers.forEach(clearTimeout);
      timers = [];
      S = initialState();
      shell();
      render();
      onScenario({ scenario: 'normal', nextResult: 'success' });
    }

    S = initialState();
    shell();
    render();

    return {
      reset,
      setScenario: (name) => { track('demo_scenario_selected', { scenario: name }); setScenario(name); },
      setNextResult: (r) => { S.nextResult = r; },
      // Carregamento inicial breve, disparado quando o protótipo entra na tela.
      boot() {
        if (S.scenario !== 'normal' || current().name !== 'home') return;
        setScenario('loading');
        track('passpay_opened', {});
        later(() => { if (S.scenario === 'loading') setScenario('normal'); }, 900);
      },
      relayout: updateDock
    };
  }

  PP.createApp = createApp;
})();
