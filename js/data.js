/*
 * Dados 100% fictícios usados pelo protótipo. Valores em centavos (inteiros),
 * para evitar erros de ponto flutuante em operações financeiras.
 */
window.PP = window.PP || {};

PP.createData = function () {
  return {
    today: '2026-11-26',
    agency: { name: 'Agência Horizonte', initials: 'AH' },
    pixKey: 'd3m0f1c7-0000-4000-8000-f1c71c10d3m0',
    balance: 4825090,

    accounts: [
      { id: 'acc-1', name: 'Operadora Rota Sul', bank: 'Banco Exemplo', detail: 'Ag. 0001 · Conta ••••42-1', initials: 'RS' },
      { id: 'acc-2', name: 'Hotelaria Serra Clara', bank: 'Banco Modelo', detail: 'Ag. 0001 · Conta ••••18-4', initials: 'SC' },
      { id: 'acc-3', name: 'Conta da própria agência', bank: 'Banco Exemplo', detail: 'Ag. 0001 · Conta ••••07-9', initials: 'AH' }
    ],

    transactions: [
      { id: 'TX-7F3A91', type: 'pix_in', party: 'Marina Duarte', date: '2026-11-26', time: '11:42', cents: 389000, status: 'completed' },
      { id: 'TX-7F3A77', type: 'transfer_out', party: 'Operadora Rota Sul', date: '2026-11-26', time: '09:15', cents: -185000, status: 'pending' },
      { id: 'TX-7F2C18', type: 'pix_in', party: 'Grupo Escolar Aurora', date: '2026-11-25', time: '17:03', cents: 1240000, status: 'completed' },
      { id: 'TX-7F2B90', type: 'transfer_out', party: 'Hotelaria Serra Clara', date: '2026-11-25', time: '14:28', cents: -212040, status: 'completed' },
      { id: 'TX-7F2A04', type: 'pix_out', party: 'Seguros Vale Verde', date: '2026-11-25', time: '10:51', cents: -98015, status: 'completed' },
      { id: 'TX-7F19D2', type: 'pix_in', party: 'Rafael Monteiro', date: '2026-11-24', time: '16:37', cents: 215000, status: 'completed' },
      { id: 'TX-7F18B5', type: 'transfer_out', party: 'Viação Litoral Norte', date: '2026-11-24', time: '11:09', cents: -64000, status: 'failed' },
      { id: 'TX-7F17A1', type: 'transfer_out', party: 'Operadora Rota Sul', date: '2026-11-23', time: '15:22', cents: -735500, status: 'completed' },
      { id: 'TX-7F16C8', type: 'pix_in', party: 'Camila e Bruno Teixeira', date: '2026-11-23', time: '09:48', cents: 876050, status: 'completed' },
      { id: 'TX-7F0E33', type: 'pix_out', party: 'Locadora Ponte Alta', date: '2026-11-20', time: '13:14', cents: -143260, status: 'completed' },
      { id: 'TX-7F0D10', type: 'pix_in', party: 'Associação Caminhos', date: '2026-11-19', time: '10:05', cents: 540000, status: 'completed' }
    ],

    receivables: [
      { id: 'RC-3021', party: 'Marina Duarte', sale: '3021', date: '2026-11-27', cents: 320000 },
      { id: 'RC-3017', party: 'Grupo Escolar Aurora', sale: '3017', date: '2026-11-30', cents: 465000 },
      { id: 'RC-3009', party: 'Rafael Monteiro', sale: '3009', date: '2026-12-04', cents: 188000 },
      { id: 'RC-2998', party: 'Associação Caminhos', sale: '2998', date: '2026-12-11', cents: 275000 }
    ]
  };
};

PP.txTypes = {
  pix_in: { label: 'Pix recebido', icon: 'arrow-down-left', group: 'pix' },
  pix_out: { label: 'Pix enviado', icon: 'arrow-up-right', group: 'pix' },
  transfer_out: { label: 'Transferência enviada', icon: 'arrow-up-right', group: 'transfer' },
  refund: { label: 'Estorno', icon: 'rotate-ccw', group: 'refund' },
  receivable: { label: 'Recebimento previsto', icon: 'calendar-days', group: 'receivable' }
};

PP.txStatus = {
  completed: { label: 'Concluída', tone: 'ok', icon: 'circle-check' },
  pending: { label: 'Em processamento', tone: 'warn', icon: 'clock' },
  failed: { label: 'Não concluída', tone: 'bad', icon: 'circle-alert' },
  scheduled: { label: 'Prevista', tone: 'info', icon: 'calendar-days' }
};
