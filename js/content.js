/*
 * Conteúdo editorial do case (análise, benchmark, priorização, decisões).
 * Separado da apresentação para facilitar revisão.
 *
 * IDs rastreáveis: pontos de análise (A1, B1…) → melhorias (M1…) → decisões (D1…).
 */
window.PP = window.PP || {};

PP.content = {
  hypotheses: [
    {
      id: 'H1', icon: 'wallet', area: 'Consulta de saldo',
      belief: 'Quem abre o PassPay quer confirmar em poucos segundos quanto pode usar agora.',
      risk: 'Rótulos genéricos ou de baixo contraste podem deixar dúvida sobre o que o número representa.',
      test: 'Teste de 5 segundos: “quanto a agência pode transferir agora?”'
    },
    {
      id: 'H2', icon: 'calendar-days', area: 'Disponível × a receber',
      belief: 'Separar o disponível do previsto, com data, reduz decisões tomadas com dinheiro que ainda não entrou.',
      risk: 'Um total sem data não ajuda a planejar pagamentos a fornecedores.',
      test: 'Tarefa de planejamento: “você consegue pagar R$ X na sexta-feira?”'
    },
    {
      id: 'H3', icon: 'send', area: 'Transferências',
      belief: 'Ver destino, valor e saldo resultante antes de confirmar aumenta a confiança e reduz erros.',
      risk: 'Sem revisão clara, um erro só é percebido depois que o dinheiro saiu.',
      test: 'Teste moderado com protótipo: taxa de sucesso e erros por etapa.'
    },
    {
      id: 'H4', icon: 'qr-code', area: 'Recebimentos via Pix',
      belief: 'Copiar a chave é uma tarefa recorrente e precisa ser reconhecível e confirmada na hora.',
      risk: 'Ação com aparência desabilitada ou sem confirmação gera cópias repetidas e insegurança.',
      test: 'Observação de uso + frequência do evento de cópia.'
    },
    {
      id: 'H5', icon: 'receipt-text', area: 'Movimentações',
      belief: 'Para conferir o caixa, a pessoa precisa saber quem, quanto, quando e em que situação.',
      risk: 'Linhas visualmente iguais obrigam a abrir uma a uma.',
      test: 'Tarefa: “encontre o pagamento feito a um fornecedor específico”.'
    },
    {
      id: 'H6', icon: 'layers', area: 'Navegação',
      belief: 'Rótulos estáveis e hierarquia entre ações encurtam o caminho até a tarefa.',
      risk: 'Nomes diferentes para destinos semelhantes aumentam o tempo de aprendizado.',
      test: 'Tree testing e tempo até o primeiro toque correto.'
    }
  ],

  journey: [
    { step: 'Receber', icon: 'qr-code', question: 'Qual chave envio ao cliente?', friction: 'Copiar a chave certa, sem erro.' },
    { step: 'Conferir', icon: 'search', question: 'O pagamento entrou?', friction: 'Identificar a movimentação.' },
    { step: 'Planejar', icon: 'calendar-days', question: 'O que ainda vai entrar, e quando?', friction: 'Separar disponível de previsto.' },
    { step: 'Transferir', icon: 'send', question: 'Posso pagar agora?', friction: 'Confirmar destino, valor e saldo.' },
    { step: 'Comprovar', icon: 'file-text', question: 'Como provo que paguei?', friction: 'Achar e compartilhar o comprovante.' }
  ],

  dimensions: ['Hierarquia', 'Densidade', 'Espaço vertical', 'Navegação', 'Acessibilidade', 'Feedback', 'Consistência', 'Priorização'],

  screens: {
    a: {
      name: 'Tela A', subtitle: 'PassPay integrado à Home',
      works: [
        'Saldo em corpo grande e peso forte, com contraste de cerca de 18:1.',
        '“Transferir” fixo no rodapé, em botão preenchido: ação principal evidente e ao alcance do polegar.',
        'Ações com texto (“Copiar chave”, “Ver extrato”, “Contas cadastradas”) em vez de ícones isolados.',
        'Menu, notificações e avatar mantêm o vínculo com a plataforma PassHub.',
        'A área de “Próximos recebimentos” olha para o futuro, não só para o passado.'
      ],
      points: [
        {
          id: 'A1', dims: ['Hierarquia', 'Espaço vertical'], level: 'Médio',
          title: 'Título repetido consome a primeira dobra',
          observed: '“PASSPAY · HOME” e “PassPay” aparecem empilhados, abaixo do cabeçalho PassHub. O breadcrumb tem contraste aproximado de 2,4:1.',
          hypothesis: 'A repetição não orienta mais do que um único título e empurra o conteúdo útil para baixo.',
          opportunity: 'Um cabeçalho único, com contexto e voltar.',
          impact: 'Mais informação financeira visível sem rolagem.'
        },
        {
          id: 'A2', dims: ['Acessibilidade', 'Consistência'], level: 'Médio',
          title: 'Ajuda parece desabilitada; ícones sem rótulo',
          observed: 'O ícone de ajuda é cinza claro (cerca de 2,4:1) ao lado de um ícone de olho escuro. Nenhum dos dois tem texto.',
          hypothesis: 'A diferença de peso pode ser lida como “ajuda indisponível”. O olho está distante do valor que controla.',
          opportunity: 'Aproximar o controle de privacidade do saldo e igualar o peso dos ícones ativos (mínimo 3:1).',
          impact: 'Privacidade mais rápida em ambientes compartilhados, como o balcão da agência.'
        },
        {
          id: 'A3', dims: ['Hierarquia', 'Acessibilidade'], level: 'Alto',
          title: 'Cartão de saldo parece selecionado',
          observed: 'Borda azul com halo, sem seta ou outro sinal de toque. O rótulo “SEU SALDO É” tem cerca de 2,6:1 e não informa se o valor está disponível.',
          hypothesis: 'O destaque pode ser interpretado como foco ou botão. A pessoa pode não saber se há valores bloqueados no total.',
          opportunity: 'Rótulo explícito (“Saldo disponível”) legível e destaque por tamanho e superfície, não por borda de seleção.',
          impact: 'Menos ambiguidade na consulta mais básica do produto.'
        },
        {
          id: 'A4', dims: ['Densidade', 'Priorização'], level: 'Médio',
          title: '“A receber” ocupa um cartão inteiro sem contexto',
          observed: 'O cartão tem cerca de 10% da altura para exibir um rótulo e “R$ 0,00”, sem data, seta ou explicação.',
          hypothesis: 'Não fica claro se o cartão é clicável, a que período o zero se refere ou se há algo a fazer.',
          opportunity: 'Agrupar com o saldo, mostrar a próxima data e indicar o acesso à agenda.',
          impact: 'Previsão de caixa em um relance, com menos altura.'
        },
        {
          id: 'A5', dims: ['Densidade', 'Acessibilidade'], level: 'Médio',
          title: 'Chave e explicação truncadas',
          observed: 'A chave é cortada no final (“…-b7…”) e a explicação termina em “quem paga a a…”.',
          hypothesis: 'Sem o final da chave é mais difícil conferir se é a correta; a explicação cortada não cumpre sua função.',
          opportunity: 'Truncar a chave no meio, encurtar o texto e oferecer a visualização completa.',
          impact: 'Mais segurança ao compartilhar dados de recebimento.'
        },
        {
          id: 'A6', dims: ['Acessibilidade', 'Feedback'], level: 'Alto',
          title: '“Copiar chave” com aparência desabilitada',
          observed: 'Texto cinza claro em maiúsculas (cerca de 2,6:1) e borda quase invisível (cerca de 1,25:1).',
          hypothesis: 'A ação mais ligada a receber dinheiro pode ser ignorada. A confirmação após o toque não é observável na captura.',
          opportunity: 'Botão com contraste AA e estado de sucesso explícito (“Copiada”).',
          impact: 'Recebimento mais rápido e menos toques repetidos.'
        },
        {
          id: 'A7', dims: ['Hierarquia', 'Espaço vertical', 'Navegação'], level: 'Alto',
          title: 'Nenhuma movimentação visível na primeira dobra',
          observed: 'O bloco “Movimentações” mostra apenas controles e o subtítulo “Próximos recebimentos”; o conteúdo fica atrás do rodapé. “Ver todos” é pequeno e claro (cerca de 2,6:1).',
          hypothesis: 'O título sugere histórico, mas o subtítulo fala de futuro: os dois conceitos podem se misturar.',
          opportunity: 'Mostrar lançamentos reais na primeira dobra e separar “Realizadas” de “Previstas”.',
          impact: 'Conferência do caixa sem navegar para outra tela.'
        },
        {
          id: 'A8', dims: ['Espaço vertical', 'Priorização'], level: 'Médio',
          title: 'Rodapé fixo alto, com ações de peso desigual',
          observed: 'A barra inferior usa cerca de 17% da altura. “Contas cadastradas” tem a mesma largura de “Transferir” e um selo “1” sem explicação.',
          hypothesis: 'Gestão de contas deve ser bem menos frequente que transferir; o selo pode sugerir pendência.',
          opportunity: 'Rodapé compacto só para a ação principal; contas como atalho secundário.',
          impact: 'Mais área útil, mantendo a vantagem do alcance do polegar.'
        }
      ]
    },
    b: {
      name: 'Tela B', subtitle: 'PassPay em experiência dedicada',
      works: [
        'Cabeçalho simples, com voltar, título centralizado e botões circulares amplos.',
        'Cartão escuro cria um ponto focal inequívoco; “Disponível” é um rótulo claro, com contraste alto.',
        '“A receber” agrupado ao saldo, com seta indicando acesso a mais detalhes.',
        'Chave Pix truncada no meio: início e fim ficam visíveis para conferência.',
        'Quatro atalhos rotulados e histórico já visível na primeira dobra.'
      ],
      points: [
        {
          id: 'B1', dims: ['Navegação', 'Consistência'], level: 'Baixo',
          title: 'Ajuda e privacidade competem no topo',
          observed: 'Dois botões circulares com o mesmo peso do “voltar”; o olho fica separado do saldo.',
          hypothesis: 'A relação entre o ícone de olho e os valores ocultados depende de familiaridade.',
          opportunity: 'Levar o controle de privacidade para junto do saldo.',
          impact: 'Associação direta entre ação e efeito.'
        },
        {
          id: 'B2', dims: ['Hierarquia', 'Acessibilidade'], level: 'Baixo',
          title: 'Grafismo atravessa a área do valor',
          observed: 'O globo decorativo começa onde os centavos terminam. “R$” e centavos são esmaecidos (cerca de 5,5:1).',
          hypothesis: 'Com saldos mais longos, número e grafismo podem se sobrepor e disputar atenção.',
          opportunity: 'Reservar a área do valor e testar com números grandes e fonte ampliada.',
          impact: 'Leitura robusta para qualquer faixa de saldo.'
        },
        {
          id: 'B3', dims: ['Densidade', 'Priorização'], level: 'Médio',
          title: '“A receber” sem horizonte de tempo',
          observed: 'Há apenas rótulo, valor e seta. Não aparece data nem período.',
          hypothesis: 'O total sozinho não responde “quando esse dinheiro entra?”.',
          opportunity: 'Exibir a próxima entrada prevista (data e valor).',
          impact: 'Planejamento de pagamentos com menos navegação.'
        },
        {
          id: 'B4', dims: ['Acessibilidade', 'Feedback'], level: 'Médio',
          title: 'Textos claros no bloco Pix e cópia só por ícone',
          observed: 'Título do bloco com cerca de 2,7:1 e explicação com 3,3:1, também truncada (“usa esta ch…”). O botão de cópia não tem texto.',
          hypothesis: 'Parte das pessoas pode não reconhecer o ícone; a confirmação após o toque não é observável.',
          opportunity: 'Botão “Copiar” rotulado, texto legível e retorno visual e sonoro (leitor de tela).',
          impact: 'Ação de recebimento reconhecível e verificável.'
        },
        {
          id: 'B5', dims: ['Consistência', 'Acessibilidade'], level: 'Alto',
          title: 'Selo cortado sobre o atalho “Transferir”',
          observed: 'O texto aparece como “eceba na hora”: a primeira letra é cortada e o selo cobre parte do botão.',
          hypothesis: 'Um defeito visual em um produto financeiro pode reduzir confiança. “Receba” em uma ação de envio também pode confundir.',
          opportunity: 'Levar a mensagem para dentro do fluxo, com texto completo e adaptável.',
          impact: 'Percepção de qualidade e clareza sobre o benefício.'
        },
        {
          id: 'B6', dims: ['Priorização', 'Hierarquia'], level: 'Médio',
          title: 'Quatro atalhos com o mesmo peso',
          observed: '“Transferir”, “Extrato”, “Recebimentos” e “Destinos” têm estilo idêntico.',
          hypothesis: 'A ação principal não se distingue das consultas. A captura não permite saber se algo permanece acessível após a rolagem.',
          opportunity: 'Destacar a ação principal e mantê-la acessível ao rolar.',
          impact: 'Menor tempo para iniciar uma transferência.'
        },
        {
          id: 'B7', dims: ['Navegação', 'Consistência'], level: 'Médio',
          title: '“Destinos” é um rótulo ambíguo',
          observed: 'Usa um ícone associado ao Pix e um selo “1” sem contexto. Na Tela A há “Contas cadastradas” também com selo “1”.',
          hypothesis: 'Se forem a mesma função, os dois nomes criam inconsistência; “Destinos” pode ser confundido com destinos de viagem.',
          opportunity: 'Um único nome descritivo (“Contas”) e selo que explique o que há de novo.',
          impact: 'Menos hesitação, especialmente em um produto de turismo.'
        },
        {
          id: 'B8', dims: ['Consistência', 'Feedback'], level: 'Alto',
          title: 'Envio sinalizado em verde',
          observed: 'Transferências enviadas, com valor negativo e seta para cima, usam ícone e fundo verdes.',
          hypothesis: 'Verde costuma ser lido como entrada ou sucesso e pode atrapalhar a varredura de entradas e saídas.',
          opportunity: 'Verde apenas para entradas; saídas neutras; situação em selo textual.',
          impact: 'Leitura do fluxo de caixa sem depender de ler cada linha.'
        },
        {
          id: 'B9', dims: ['Densidade', 'Hierarquia', 'Espaço vertical'], level: 'Alto',
          title: 'Linhas repetem o título e não dizem quem recebeu',
          observed: '“Transferência enviada” aparece como título e de novo no subtítulo, em duas linhas. Não há nome do destinatário nem agrupamento por data.',
          hypothesis: 'Para localizar um pagamento, seria preciso abrir várias movimentações.',
          opportunity: 'Contraparte como título, tipo como apoio e datas como cabeçalhos de grupo.',
          impact: 'Conferência mais rápida e cerca de uma linha a menos por item.'
        }
      ]
    }
  },

  // Distribuição vertical medida nas capturas (altura total: 1600 px).
  vertical: {
    a: [
      { label: 'Status + cabeçalho', px: 218, kind: 'chrome' },
      { label: 'Título', px: 172, kind: 'chrome' },
      { label: 'Saldo', px: 250, kind: 'money' },
      { label: 'A receber', px: 195, kind: 'money' },
      { label: 'Pix', px: 240, kind: 'action' },
      { label: 'Movimentações', px: 260, kind: 'history' },
      { label: 'Rodapé fixo', px: 265, kind: 'chrome' }
    ],
    b: [
      { label: 'Status + cabeçalho', px: 232, kind: 'chrome' },
      { label: 'Saldo + a receber', px: 328, kind: 'money' },
      { label: 'Pix', px: 225, kind: 'action' },
      { label: 'Atalhos', px: 205, kind: 'action' },
      { label: 'Movimentações', px: 610, kind: 'history' }
    ]
  },

  contrast: [
    { screen: 'A', element: 'Breadcrumb “PASSPAY · HOME”', fg: '#9F9FA9', bg: '#F3F2F8', ratio: 2.4, need: 4.5 },
    { screen: 'A', element: 'Ícone de ajuda', fg: '#9C9FA8', bg: '#F2F2FA', ratio: 2.4, need: 3 },
    { screen: 'A', element: 'Rótulo “Seu saldo é”', fg: '#9DA0A7', bg: '#FFFFFF', ratio: 2.6, need: 4.5 },
    { screen: 'A', element: 'Botão “Copiar chave”', fg: '#9DA0A5', bg: '#FFFFFF', ratio: 2.6, need: 4.5 },
    { screen: 'A', element: 'Link “Ver todos”', fg: '#9EA1A6', bg: '#FFFFFF', ratio: 2.6, need: 4.5 },
    { screen: 'B', element: 'Título “Chave Pix para receber”', fg: '#8D8C91', bg: '#E6E5EA', ratio: 2.7, need: 4.5 },
    { screen: 'B', element: 'Título “Últimas movimentações”', fg: '#8D8C92', bg: '#F3F2F8', ratio: 3.0, need: 4.5 },
    { screen: 'B', element: 'Data nas movimentações', fg: '#8E8E8E', bg: '#FFFFFF', ratio: 3.3, need: 4.5 },
    { screen: 'B', element: 'Rótulo “Disponível”', fg: '#B5B5B5', bg: '#000000', ratio: 10.2, need: 4.5 }
  ],

  comparison: [
    { dim: 'Hierarquia visual', a: 'Saldo forte, mas divide atenção com borda de destaque, título duplo e cartões de peso semelhante.', b: 'Cartão escuro concentra o foco; atalhos sem ação principal.' },
    { dim: 'Densidade', a: 'Blocos altos com pouco conteúdo (ex.: “A receber”).', b: 'Mais compacta, porém com repetição de texto na lista.' },
    { dim: 'Espaço vertical', a: 'Nenhuma movimentação visível.', b: 'Três movimentações completas e parte da quarta.' },
    { dim: 'Navegação', a: 'Menu da plataforma + rodapé com duas ações.', b: 'Voltar + quatro atalhos no corpo da tela.' },
    { dim: 'Acessibilidade', a: 'Vários rótulos e ações perto de 2,5:1.', b: 'Saldo legível; textos de apoio entre 2,7:1 e 3,3:1.' },
    { dim: 'Feedback', a: 'Não observável em captura estática.', b: 'Não observável em captura estática.' },
    { dim: 'Consistência', a: 'Caixa alta espaçada, “Seu saldo é”, “Contas cadastradas”.', b: 'Caixa mista, “Disponível”, “Destinos”.' },
    { dim: 'Priorização', a: '“Transferir” claramente principal.', b: 'Quatro atalhos equivalentes.' }
  ],

  sources: [
    { n: 1, label: 'Canaltech — novo visual do app Nubank (jul/2021)', url: 'https://canaltech.com.br/apps/aplicativo-do-nubank-esta-de-visual-novo-saiba-tudo-que-mudou-190302/' },
    { n: 2, label: 'Blog Inter — Super Extrato (atualizado em set/2022)', url: 'https://blog.inter.co/super-extrato-inter' },
    { n: 3, label: 'Wise Help — primeiros passos na conta', url: 'https://wise.com/help/articles/2897234/how-do-i-open-a-balance' },
    { n: 4, label: 'Nubank — página de segurança', url: 'https://nubank.com.br/seguranca/' },
    { n: 5, label: 'Wise Help — como gerenciar atividades', url: 'https://wise.com/help/articles/A7iMgrOPodEJHE6FfMLdo/how-to-manage-your-activities' },
    { n: 6, label: 'Nubank — Pix na conta', url: 'https://www.nubank.com.br/nu/conta/pix' },
    { n: 7, label: 'Blog Nubank — extrato bancário (atualizado em ago/2026)', url: 'https://blog.nubank.com.br/extrato-bancario/' },
    { n: 8, label: 'Wise Help — baixar histórico de transações', url: 'https://wise.com/help/articles/2489458/how-do-i-download-a-list-of-my-transfers' },
    { n: 9, label: 'Wise — enviar dinheiro', url: 'https://wise.com/us/send-money/' },
    { n: 10, label: 'Wise Help — status de transferências', url: 'https://wise.com/help/articles/2452305/how-do-i-check-my-transfers-status' }
  ],

  benchmark: [
    {
      criterion: 'Apresentação do saldo', icon: 'wallet',
      nubank: ['Ícone de olho oculta saldo e fatura na tela inicial.', [1]],
      inter: ['No extrato, saldo em destaque no centro, com transações abaixo.', [2]],
      wise: ['Conta principal com várias moedas, adicionadas a partir da Home.', [3]],
      passpay: 'Valor grande nas duas telas; controle de ocultar no cabeçalho.',
      principle: 'O número vem primeiro, rotulado, com privacidade a um toque.'
    },
    {
      criterion: 'Acesso às ações principais', icon: 'send',
      nubank: ['Botões rápidos junto ao saldo; “Área Pix” logo abaixo dele.', [1, 4]],
      inter: ['“Ver Extrato” na home; o extrato oferece atalhos como Pagar e Receber.', [2]],
      wise: ['“See all” ao lado das transações na Home.', [5]],
      passpay: 'A: rodapé fixo com duas ações. B: quatro atalhos no corpo.',
      principle: 'Poucas ações, perto do saldo, com uma claramente principal.'
    },
    {
      criterion: 'Organização do histórico', icon: 'list',
      nubank: ['Histórico na área “Conta”; extrato mensal pode ser pedido por e-mail.', [6, 7]],
      inter: ['Filtros por data, entrada/saída, tipo e busca livre; aba de agendamentos.', [2]],
      wise: ['Na web, filtros por data, destinatário, tipo, status e direção, além de busca e exportação.', [8]],
      passpay: 'B: lista na home, sem contraparte, filtro ou agrupamento visíveis.',
      principle: 'Encontrar é mais importante que listar: busca, filtros e passado × futuro.'
    },
    {
      criterion: 'Transparência financeira', icon: 'shield-check',
      nubank: ['Informa que o Pix não pode ser cancelado após a confirmação com senha.', [6]],
      inter: ['Agendamentos com “Saldo Futuro”.', [2]],
      wise: ['Taxa total e previsão de chegada antes do envio.', [9]],
      passpay: 'Disponível e a receber separados; sem data prevista visível.',
      principle: 'Mostrar a consequência antes de a pessoa confirmar.'
    },
    {
      criterion: 'Feedback de transações', icon: 'circle-check',
      nubank: ['Ao tocar na transação, opção “Ver comprovante”.', [6]],
      inter: ['Detalhe com identificador e dados das partes; comprovante compartilhável.', [2]],
      wise: ['Rastreador por etapas, status nomeados e comprovante em PDF.', [10]],
      passpay: 'Não observável nas capturas.',
      principle: 'Toda transação tem estado nomeado, linha do tempo e comprovante.'
    }
  ],

  b2b: [
    { icon: 'eye-off', from: 'Privacidade a um toque', to: 'Telas vistas por clientes no balcão pedem ocultação persistente de todos os valores, inclusive no histórico.' },
    { icon: 'search', from: 'Busca e filtros', to: 'Quem cuida do financeiro concilia vendas e fornecedores: contraparte e identificador precisam ser pesquisáveis.' },
    { icon: 'calendar-days', from: 'Passado × futuro', to: 'A agência paga e recebe em datas diferentes; “previstas” deve ter visão própria, com totais.' },
    { icon: 'shield-check', from: 'Consequência antes da ação', to: 'Mostrar saldo após a transferência protege compromissos já assumidos.' },
    { icon: 'file-text', from: 'Comprovante rastreável', to: 'Comprovar um pagamento a um fornecedor não deve exigir captura de tela.' }
  ],

  // Escalas 1–5. Estimativas heurísticas do autor, a calibrar com o time.
  opportunities: [
    { id: 'M1', title: 'Elevar o contraste de rótulos e ações', refs: ['A2', 'A3', 'A6', 'B4'], user: 4, biz: 3, effort: 1, freq: 'Alta', wave: 1, note: 'Ajuste de tokens de cor.' },
    { id: 'M2', title: 'Chave Pix: ação rotulada, confirmação e chave completa', refs: ['A5', 'A6', 'B4'], user: 5, biz: 5, effort: 1.5, freq: 'Alta', wave: 1, note: 'Componente isolado.' },
    { id: 'M3', title: 'Cor e ícone coerentes para entrada e saída', refs: ['B8'], user: 4, biz: 3, effort: 1, freq: 'Alta', wave: 1, note: 'Regra no componente de lista.' },
    { id: 'M4', title: 'Cabeçalho único e mais área útil', refs: ['A1', 'A8'], user: 3, biz: 2, effort: 1.5, freq: 'Alta', wave: 1, note: 'Layout.' },
    { id: 'M5', title: 'Corrigir o selo cortado', refs: ['B5'], user: 2, biz: 3, effort: 1, freq: 'Média', wave: 1, note: 'Correção de defeito.' },
    { id: 'M6', title: 'Histórico identificável e agrupado por data', refs: ['B9', 'A7'], user: 5, biz: 4, effort: 3, freq: 'Alta', wave: 2, note: 'Depende de a API fornecer a contraparte.' },
    { id: 'M7', title: 'Hierarquia de ações com “Transferir” persistente', refs: ['A8', 'B6', 'B7'], user: 4, biz: 4, effort: 2, freq: 'Alta', wave: 2, note: 'Componentes e navegação.' },
    { id: 'M8', title: 'Estados de carregamento, vazio e erro explícitos', refs: ['A4', 'A7'], user: 4, biz: 3, effort: 2.5, freq: 'Média', wave: 2, note: 'Hipótese: estados não visíveis nas capturas.' },
    { id: 'M9', title: 'Revisão com saldo resultante na transferência', refs: [], user: 5, biz: 5, effort: 3.5, freq: 'Alta', wave: 3, note: 'Hipótese: fluxo não visível nas capturas.' },
    { id: 'M10', title: '“A receber” com datas e agenda', refs: ['A4', 'B3'], user: 4, biz: 4, effort: 3.5, freq: 'Média', wave: 3, note: 'Depende de dados de previsão.' },
    { id: 'M11', title: 'Busca e filtros no extrato', refs: ['B9'], user: 4, biz: 3, effort: 3, freq: 'Média', wave: 3, note: 'Cliente + API paginada.' },
    { id: 'M12', title: 'Vocabulário e componentes unificados', refs: ['A2', 'B7'], user: 3, biz: 3, effort: 4, freq: 'Média', wave: 3, note: 'Design system transversal.' }
  ],

  waves: {
    1: { name: 'Onda 1 · Reduzir fricção já', text: 'Baixo esforço em tarefas frequentes: receber e consultar.' },
    2: { name: 'Onda 2 · Núcleo da experiência', text: 'Conferir e transferir com menos passos e mais clareza.' },
    3: { name: 'Onda 3 · Previsibilidade', text: 'Dependem de dados, API ou alinhamento entre times.' }
  },

  decisions: [
    {
      id: 'D1', icon: 'wallet', area: 'Hierarquia do saldo',
      decision: '“Saldo disponível” é o único número em destaque máximo, em superfície escura, com o botão de ocultar ao lado.',
      why: 'Aproveita o ponto focal da Tela B, usa o rótulo mais explícito e aproxima controle e efeito.',
      tradeoff: 'Cartão escuro pesa mais visualmente; por isso nenhum outro bloco usa a mesma superfície.',
      refs: ['A2', 'A3', 'B1', 'B2']
    },
    {
      id: 'D2', icon: 'layers', area: 'Organização das informações',
      decision: 'Ordem fixa: quanto tenho → o que vai entrar → o que posso fazer → como recebo → o que aconteceu.',
      why: 'Segue a sequência de perguntas da jornada e leva o histórico para a primeira dobra.',
      tradeoff: 'A chave Pix desce uma posição, compensada pelo atalho “Receber”.',
      refs: ['A1', 'A4', 'A7']
    },
    {
      id: 'D3', icon: 'send', area: 'Ações rápidas',
      decision: 'Quatro ações com verbo ou substantivo direto; “Transferir” preenchida. Ao rolar, uma barra compacta mantém Transferir e Receber ao alcance.',
      why: 'Combina o rodapé fixo da Tela A com os atalhos da Tela B, sem ocupar espaço antes de ser necessário.',
      tradeoff: 'Comportamento condicional exige teste para confirmar que é percebido.',
      refs: ['A8', 'B6', 'B7']
    },
    {
      id: 'D4', icon: 'calendar-days', area: 'Recebimentos',
      decision: '“A receber” fica no cartão do saldo, com a próxima entrada e acesso à agenda. No extrato, “Realizadas” e “Previstas” alternam a visão.',
      why: 'Na home, saldo e previsão aparecem juntos: um alternador esconderia um deles. A alternância faz sentido apenas nas listas.',
      tradeoff: 'O cartão principal fica um pouco mais alto.',
      refs: ['A4', 'A7', 'B3']
    },
    {
      id: 'D5', icon: 'qr-code', area: 'Chave Pix',
      decision: 'Chave truncada no meio, botão “Copiar” rotulado com estado “Copiada”, anúncio para leitor de tela e tela com a chave completa.',
      why: 'Permite conferir, confirma a ação e não corta explicações.',
      tradeoff: 'O texto explicativo longo sai da home e vai para “Receber”.',
      refs: ['A5', 'A6', 'B4', 'B5']
    },
    {
      id: 'D6', icon: 'receipt-text', area: 'Histórico',
      decision: 'Contraparte como título, tipo como apoio, grupos por data, verde só para entradas e selo textual para pendência ou falha.',
      why: 'Cada linha passa a ser identificável sem abrir o detalhe.',
      tradeoff: 'Depende de a API entregar o nome da contraparte; sem ele, o tipo volta a ser o título.',
      refs: ['B8', 'B9']
    },
    {
      id: 'D7', icon: 'house', area: 'Navegação',
      decision: 'Home como centro, telas em um nível com “voltar”, nomes iguais em todos os pontos e transferência em três passos com revisão.',
      why: 'Menos conceitos para aprender e um caminho previsível para a ação de maior risco.',
      tradeoff: 'Sem barra de abas: se o PassPay ganhar mais áreas, a decisão precisa ser revista.',
      refs: ['A1', 'B1', 'B7']
    }
  ]
};
