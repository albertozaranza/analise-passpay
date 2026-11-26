/*
 * Reconstrução vetorial das duas telas analisadas, na mesma grade das capturas
 * (735 × 1600). Todos os valores, a chave Pix e o avatar são fictícios:
 * as capturas originais não são publicadas.
 */
window.PP = window.PP || {};

(function () {
  let uid = 0;

  // Região destacada e posição do marcador de cada ponto de análise.
  const MARKS = {
    a: {
      A1: { box: [16, 238, 250, 110], at: [278, 262] },
      A2: { box: [570, 282, 134, 62], at: [540, 313] },
      A3: { box: [26, 388, 683, 226], at: [690, 408] },
      A4: { box: [26, 637, 683, 170], at: [690, 656] },
      A5: { box: [56, 916, 354, 90], at: [56, 916] },
      A6: { box: [414, 919, 257, 81], at: [684, 916] },
      A7: { box: [26, 1071, 683, 260], at: [420, 1141] },
      A8: { box: [18, 1348, 699, 180], at: [367, 1348] }
    },
    b: {
      B1: { box: [534, 118, 184, 94], at: [510, 165] },
      B2: { box: [32, 233, 671, 214], at: [690, 262] },
      B3: { box: [38, 450, 659, 84], at: [370, 492] },
      B4: { box: [26, 558, 683, 200], at: [690, 580] },
      B5: { box: [46, 871, 148, 49], at: [34, 880] },
      B6: { box: [54, 778, 638, 180], at: [368, 782] },
      B7: { box: [552, 774, 132, 182], at: [704, 770] },
      B8: { box: [52, 1088, 90, 380], at: [40, 1100] },
      B9: { box: [146, 1080, 300, 258], at: [458, 1090] }
    }
  };

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  function text(x, y, str, size, o = {}) {
    const attrs = [
      `x="${x}"`, `y="${y}"`, `font-size="${size}"`,
      `fill="${o.fill || '#111723'}"`,
      `font-weight="${o.weight || 400}"`,
      o.anchor ? `text-anchor="${o.anchor}"` : '',
      o.ls ? `letter-spacing="${o.ls}"` : '',
      o.len ? `textLength="${o.len}" lengthAdjust="spacingAndGlyphs"` : ''
    ].filter(Boolean).join(' ');
    return `<text ${attrs}>${esc(str)}</text>`;
  }

  const rect = (x, y, w, h, r, fill, extra = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
  const circle = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
  const line = (x1, y1, x2, y2, stroke, w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}"/>`;
  const icon = (name, cx, cy, size, color, sw = 1.8) =>
    `<svg x="${cx - size / 2}" y="${cy - size / 2}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${PP.iconPaths[name]}</svg>`;
  const badge = (cx, cy, r, label) => circle(cx, cy, r, '#1f2fc3') + text(cx, cy + 7, label, 20, { fill: '#fff', weight: 700, anchor: 'middle' });

  function statusBar(time) {
    return [
      text(79, 71, time, 32, { weight: 700, fill: '#000', len: 80 }),
      icon('bell', 178, 60, 28, '#000', 2.4), line(168, 48, 190, 72, '#000', 3),
      rect(253, 26, 229, 67, 33.5, '#000'),
      [532, 543, 554].map((x) => circle(x, 67, 3.5, '#b9b9bf')).join(''),
      circle(565, 67, 3.5, '#b9b9bf'),
      `<path d="M578 56 q14 -13 28 0 M584 63 q8 -7 16 0" fill="none" stroke="#000" stroke-width="4.5" stroke-linecap="round"/>`,
      circle(592, 69, 3.5, '#000'),
      rect(622, 49, 44, 21, 6, '#000'), rect(668, 55, 3, 9, 1.5, '#555')
    ].join('');
  }

  function globe(clip, cx, cy, r, color, w) {
    return `<g clip-path="url(#${clip})" fill="none" stroke="${color}" stroke-width="${w}">
      <circle cx="${cx}" cy="${cy}" r="${r}"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${r * 0.48}" ry="${r}" transform="rotate(-24 ${cx} ${cy})"/>
      <line x1="${cx - r}" y1="${cy + r * 0.34}" x2="${cx + r}" y2="${cy - r * 0.34}"/>
    </g>`;
  }

  function screenA(id) {
    const clip = `clip-a-${id}`;
    return `
      <defs><clipPath id="${clip}"><rect x="36" y="396" width="663" height="208" rx="31"/></clipPath></defs>
      ${rect(0, 0, 735, 1600, 0, '#f3f2f8')}
      ${statusBar('14:37')}
      ${text(54, 182, 'PassHub', 48, { weight: 500, fill: '#000', len: 189 })}
      ${icon('bell', 487, 166, 44, '#1c2433', 1.7)}${badge(501, 151, 14, '1')}
      ${[154, 165, 176].map((y) => line(551, y, 583, y, '#374151', 3.5)).join('')}
      ${circle(647, 165, 32, '#c9d3ea', 'stroke="#000" stroke-width="2"')}${text(647, 174, 'AG', 25, { weight: 700, anchor: 'middle', fill: '#26315c' })}
      ${line(0, 216, 735, 216, '#e2e2e8')}
      ${text(29, 270, 'PASSPAY · HOME', 21, { fill: '#9f9fa9', ls: 2, len: 207 })}
      ${text(29, 332, 'PassPay', 48, { weight: 500, len: 165 })}
      ${icon('circle-help', 600, 313, 38, '#9c9fa8', 1.6)}${icon('eye', 672, 313, 40, '#111723', 1.7)}

      ${rect(31, 391, 673, 218, 36, '#dcdef7')}
      ${rect(36, 396, 663, 208, 31, '#fff', 'stroke="#2634bd" stroke-width="2"')}
      ${globe(clip, 600, 478, 212, '#f0f0fa', 20)}
      ${text(80, 467, 'SEU SALDO É', 25, { fill: '#9da0a7', ls: 2, len: 182 })}
      ${text(79, 538, 'R$ 48.250,90', 64, { weight: 700, len: 368 })}

      ${rect(30, 641, 675, 162, 28, '#fff', 'stroke="#e4e4ea" stroke-width="2"')}
      ${circle(108, 722, 40, '#f3f4f6')}${icon('calendar-days', 108, 722, 36, '#111723')}
      ${text(174, 701, 'A RECEBER', 21, { fill: '#9da0a5', ls: 1, len: 119 })}
      ${text(174, 752, 'R$ 0,00', 45, { weight: 700, len: 162 })}

      ${rect(30, 835, 675, 194, 28, '#e6e7eb')}
      ${text(62, 879, 'CHAVE PIX PARA RECEBER', 20, { fill: '#6a707e', ls: 0.5, len: 284 })}
      ${rect(40, 900, 655, 119, 22, '#fff')}
      ${text(69, 953, 'd3m0f1c7-0000-4000-80...', 28, { weight: 500, len: 328 })}
      ${text(69, 990, 'Chave aleatória · quem paga a a...', 22, { fill: '#9ea1a6', len: 322 })}
      ${rect(420, 926, 245, 68, 14, '#fff', 'stroke="#e6e6e8" stroke-width="2"')}
      ${text(439, 967, 'COPIAR CHAVE', 19, { fill: '#9da0a5', ls: 1.5, len: 158 })}
      ${icon('copy', 631, 960, 28, '#9da0a5')}

      ${rect(30, 1075, 675, 320, 28, '#fff', 'stroke="#e4e4ea" stroke-width="2"')}
      ${text(67, 1152, 'Movimentações', 30, { weight: 700, len: 222 })}
      ${rect(480, 1113, 187, 57, 28.5, '#fff', 'stroke="#e4e4ea" stroke-width="2"')}
      ${text(504, 1150, 'Ver extrato →', 23, { weight: 500, len: 138 })}
      ${line(31, 1193, 704, 1193, '#eeeef2')}
      ${text(67, 1236, 'PRÓXIMOS RECEBIMENTOS', 20, { fill: '#9da0a9', len: 288 })}
      ${text(367, 1236, '·', 20, { fill: '#b8bac0', anchor: 'middle' })}
      ${text(383, 1236, 'VER TODOS', 20, { fill: '#9da0a5', len: 122 })}${line(383, 1241, 505, 1241, '#9da0a5', 1.5)}
      ${line(31, 1264, 704, 1264, '#eeeef2')}

      ${rect(0, 1335, 735, 265, 0, '#fff')}${line(0, 1335, 735, 1335, '#e4e4ea')}
      ${rect(29, 1358, 329, 158, 24, '#111828')}
      ${icon('banknote', 193, 1414, 44, '#fff')}
      ${text(193, 1473, 'Transferir', 24, { fill: '#fff', anchor: 'middle', len: 107, weight: 500 })}
      ${rect(374, 1359, 331, 156, 24, '#fff', 'stroke="#e4e4ea" stroke-width="2"')}
      ${icon('landmark', 540, 1414, 44, '#111723')}${badge(569, 1396, 14, '1')}
      ${text(539, 1473, 'Contas cadastradas', 24, { anchor: 'middle', len: 216, weight: 500 })}
    `;
  }

  function screenB(id) {
    const clip = `clip-b-${id}`;
    const pill = `clip-pill-${id}`;
    const roundButton = (cx, name) => circle(cx, 165, 37, '#fff') + icon(name, cx, 165, 34, '#111');
    const pixIcon = `<g transform="translate(616 842)" fill="none" stroke="#000" stroke-width="3" stroke-linejoin="round">
      <path d="M-7-13 0-20 7-13 0-6Z M-7 13 0 6 7 13 0 20Z M-20 0-13-7-6 0-13 7Z M6 0 13-7 20 0 13 7Z"/></g>`;
    const rows = [['05/11/2026', '-R$ 1.850,00'], ['05/11/2026', '-R$ 2.120,40'], ['04/11/2026', '-R$ 980,15'], ['04/11/2026', '-R$ 640,00']]
      .map(([date, value], i) => {
        const y = i * 146.4;
        return `
          ${circle(95, 1131 + y, 37, '#e1f8e6')}${icon('banknote', 95, 1131 + y, 36, '#34925d')}
          ${circle(120, 1156 + y, 14, '#fff')}${icon('arrow-up', 120, 1156 + y, 20, '#222', 2.2)}
          ${text(154, 1111 + y, 'Transferência enviada', 29, { weight: 500, fill: '#000', len: 277 })}
          ${text(154, 1147 + y, `${date} · Transferência`, 22, { fill: '#8e8e8e', len: 257 })}
          ${text(154, 1176 + y, 'enviada', 22, { fill: '#8e8e8e', len: 77 })}
          ${text(628, 1143 + y, value, 29, { weight: 600, fill: '#000', anchor: 'end' })}
          ${icon('chevron-right', 663, 1132 + y, 36, '#c4c4c8')}
          ${line(154, 1205 + y, 695, 1205 + y, '#ececef')}`;
      }).join('');
    const actions = [[119, 'Transferir', 104], [285, 'Extrato', 78], [450, 'Recebimentos', 155], [616, 'Destinos', 93]]
      .map(([cx, label, len]) => circle(cx, 842, 57, '#fff') + text(cx, 940, label, 24, { anchor: 'middle', fill: '#2d2d31', len }))
      .join('');

    return `
      <defs>
        <clipPath id="${clip}"><rect x="37" y="237" width="661" height="210" rx="38"/></clipPath>
        <clipPath id="${pill}"><rect x="52" y="877" width="135" height="37" rx="18.5"/></clipPath>
      </defs>
      ${rect(0, 0, 735, 1600, 0, '#f3f2f8')}
      ${statusBar('14:25')}
      ${roundButton(66, 'arrow-left')}
      ${text(367, 177, 'PassPay', 32, { weight: 500, anchor: 'middle', fill: '#000', len: 119 })}
      ${roundButton(581, 'circle-help')}${roundButton(669, 'eye')}

      ${rect(30, 231, 675, 307, 44, '#141414')}
      ${rect(37, 237, 661, 210, 38, '#000')}
      ${globe(clip, 622, 400, 182, '#1d1d1d', 13)}
      ${text(73, 298, 'Disponível', 28, { fill: '#b5b5b5', len: 131 })}
      ${text(73, 394, 'R$', 44, { fill: '#838383', weight: 500, len: 50 })}
      ${text(138, 399, '48.250', 70, { fill: '#fff', weight: 600, len: 214 })}
      ${text(353, 399, ',90', 70, { fill: '#838383', weight: 500, len: 87 })}
      ${text(66, 502, 'A receber', 28, { fill: '#bcbcbc', len: 124 })}
      ${text(625, 502, 'R$ 0,00', 31, { fill: '#fff', weight: 500, anchor: 'end', len: 112 })}
      ${icon('chevron-right', 657, 492, 36, '#8a8a8a')}

      ${rect(30, 562, 675, 192, 44, '#e6e5ea')}
      ${text(62, 609, 'Chave Pix para receber', 23, { fill: '#8d8c91', len: 246 })}
      ${rect(37, 632, 661, 117, 40, '#fff')}
      ${text(66, 685, 'd3m0f1c7-0000-40...8000-f1c71c10d3m0', 28, { weight: 500, fill: '#000', len: 504 })}
      ${text(66, 720, 'Chave aleatória · quem paga a agência usa esta ch...', 22, { fill: '#8e8e8e', len: 499 })}
      ${circle(633, 690, 36, '#e6e5ea')}${icon('copy', 633, 690, 32, '#111')}

      ${actions}
      ${icon('banknote', 119, 842, 46, '#000')}${icon('receipt-text', 285, 842, 46, '#000')}${icon('calendar-days', 450, 842, 44, '#000')}${pixIcon}
      ${rect(52, 877, 135, 37, 18.5, '#1f2fc3')}
      <g clip-path="url(#${pill})">${text(37, 903, 'Receba na hora', 22, { fill: '#fff', weight: 500, len: 136 })}</g>
      ${badge(660, 800, 20, '1')}

      ${text(36, 1029, 'Últimas movimentações', 24, { fill: '#8d8c92', len: 256 })}
      ${rect(30, 1052, 675, 620, 44, '#fff')}
      ${rows}
    `;
  }

  function markers(screen, id) {
    const points = PP.content.screens[screen].points;
    return points.map((p) => {
      const m = MARKS[screen][p.id];
      const [x, y, w, h] = m.box;
      return `
        <g class="annot" data-point="${p.id}">
          <rect class="annot-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="22"/>
          <g class="annot-pin" role="button" tabindex="0" aria-label="Ponto ${p.id}: ${p.title.replace(/"/g, '&quot;')}" transform="translate(${m.at[0]} ${m.at[1]})">
            <circle class="annot-hit" r="40"/>
            <circle class="annot-dot" r="27"/>
            <text y="8" text-anchor="middle">${p.id}</text>
          </g>
        </g>`;
    }).join('');
  }

  PP.screens = {
    render(screen, opts = {}) {
      const id = ++uid;
      const body = screen === 'a' ? screenA(id) : screenB(id);
      const label = screen === 'a'
        ? 'Reconstrução da Tela A: PassPay integrado à Home, com dados fictícios'
        : 'Reconstrução da Tela B: PassPay em experiência dedicada, com dados fictícios';
      return `<svg class="screen-svg" viewBox="0 0 735 1600" ${opts.markers ? 'role="group"' : 'role="img"'} aria-label="${label}">
        <g aria-hidden="true">${body}</g>
        ${opts.markers ? markers(screen, id) : ''}
      </svg>`;
    }
  };
})();
