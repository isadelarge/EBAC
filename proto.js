/* Protótipo navegável: dados, regras e telas.
   Usado pelo teste (index.html) e pelo painel de resultados (painel.html). */
(function () {
  'use strict';

  const CONFIG = {};

  const NAMES = { eu: 'Você', lucas: 'Lucas', maria: 'Maria', ana: 'Ana', bia: 'Bia', caio: 'Caio', duda: 'Duda', luana: 'Luana', rafa: 'Rafa', joao: 'João' };
  const FULL = { bia: 'Bia Souza', lucas: 'Lucas Lima', luana: 'Luana Reis' };
  const PIX = { bia: 'bia.souza@email.com' };
  const CONTACTS = ['luana', 'lucas', 'maria', 'ana', 'bia', 'caio', 'duda', 'rafa', 'joao'];
  const CATS = [['moradia', 'Moradia'], ['alimentacao', 'Alimentação'], ['transporte', 'Transporte'], ['lazer', 'Lazer'], ['outro', 'Outro']];
  const METHODS = {
    igual: ['Igualitária', 'Cada um paga a mesma parte'],
    prop: ['Proporcional à renda', 'Cada um paga uma porcentagem combinada'],
    valor: ['Por valor', 'Cada um paga o que consumiu'],
  };
  const SEG = { igual: 'Igualitária', prop: 'Proporcional', valor: 'Por valor' };

  const I = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ic = {
    back: I('<path d="M19 12H5m6-7-7 7 7 7"/>'),
    close: I('<path d="M6 6l12 12M18 6 6 18"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    bell: I('<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
    home: I('<path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9 21v-6h6v6"/>'),
    clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
    dots: I('<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>'),
    chev: I('<path d="m6 9 6 6 6-6"/>'),
    right: I('<path d="m9 6 6 6-6 6"/>'),
    check: I('<path d="m5 12.5 4.5 4.5L19 7"/>'),
    copy: I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
    qr: I('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>'),
    moradia: I('<path d="M3 10.5 12 3l9 7.5V21H3z"/>'),
    alimentacao: I('<path d="M4 3v8a3 3 0 0 0 6 0V3M7 3v18M17 3c-2 2-3 5-3 8h3v10"/>'),
    transporte: I('<path d="M5 17h14v-5l-2-5H7l-2 5zM5 12h14"/><circle cx="8" cy="17" r="1.6"/><circle cx="16" cy="17" r="1.6"/>'),
    lazer: I('<path d="M12 3v3M4.2 6.2l2.1 2.1M3 14h3M18 14h3M17.7 8.3l2.1-2.1"/><path d="M7 18a5 5 0 0 1 10 0z"/>'),
    outro: I('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>'),
    whats: I('<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z"/>'),
  };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const r2 = (v) => Math.round(v * 100) / 100;
  const brl = (v) => {
    const [i, d] = Math.abs(v).toFixed(2).split('.');
    return 'R$ ' + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + d;
  };
  const parse = (s) => {
    s = String(s || '').replace(/[^\d,.]/g, '');
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    return parseFloat(s) || 0;
  };
  const nm = (p) => NAMES[p] || p;
  const low = (p) => (p === 'eu' ? 'você' : nm(p));
  const av = (p, cls = '') => `<span class="av ${cls} ${p === 'eu' ? 'me' : ''}" aria-hidden="true">${p === 'eu' ? 'V' : nm(p)[0]}</span>`;
  const equal = (members, val) => {
    const o = {}, base = Math.floor((val / members.length) * 100) / 100;
    members.forEach((m) => (o[m] = base));
    o[members[0]] = r2(val - base * (members.length - 1));
    return o;
  };

  /* ---------- Estado ---------- */
  function seed() {
    const rep = ['eu', 'lucas', 'maria', 'ana'], via = ['eu', 'bia', 'caio', 'duda'];
    return {
      groups: [
        { id: 'g1', name: 'República', members: rep, method: 'igual' },
        { id: 'g2', name: 'Viagem Floripa', members: via, method: 'igual' },
      ],
      exps: [
        { id: 'e3', g: 'g2', desc: 'Hospedagem', val: 320, payer: 'bia', cat: 'lazer', when: 'há 6 dias', parts: equal(via, 320) },
        { id: 'e2', g: 'g1', desc: 'Mercado', val: 80, payer: 'eu', cat: 'alimentacao', when: 'há 5 dias', parts: equal(rep, 80) },
        { id: 'e1', g: 'g1', desc: 'Internet', val: 120, payer: 'eu', cat: 'moradia', when: 'há 3 dias', parts: equal(rep, 120), rec: true, venc: 10 },
      ],
      pays: [], rems: [], auto: { on: false, when: '3d' },
      log: [
        { t: 'Bia adicionou Hospedagem', s: 'Viagem Floripa • há 6 dias' },
        { t: 'Você adicionou Mercado', s: 'República • há 5 dias' },
        { t: 'Você adicionou Internet', s: 'República • há 3 dias' },
      ],
      seq: 10, nav: ['home'], ui: { sheet: null, toast: null, banner: false }, draft: null, gdraft: null,
    };
  }

  const grp = (st, id) => st.groups.find((g) => g.id === id);
  function net(st, gid) {
    const g = grp(st, gid), n = {};
    if (!g) return n;
    g.members.forEach((m) => (n[m] = 0));
    st.exps.filter((e) => e.g === gid).forEach((e) => {
      n[e.payer] = (n[e.payer] || 0) + e.val;
      for (const m in e.parts) n[m] = (n[m] || 0) - e.parts[m];
    });
    st.pays.filter((p) => p.g === gid).forEach((p) => { n[p.from] += p.val; n[p.to] -= p.val; });
    return n;
  }
  function settle(n) {
    const cr = [], db = [], out = [];
    for (const m in n) { const v = r2(n[m]); if (v > 0.004) cr.push([m, v]); else if (v < -0.004) db.push([m, -v]); }
    const ord = (a, b) => (a[0] === 'eu' ? -1 : b[0] === 'eu' ? 1 : b[1] - a[1]);
    cr.sort(ord); db.sort(ord);
    let i = 0, j = 0;
    while (i < db.length && j < cr.length) {
      const v = Math.min(db[i][1], cr[j][1]);
      out.push({ from: db[i][0], to: cr[j][0], val: r2(v) });
      db[i][1] -= v; cr[j][1] -= v;
      if (db[i][1] < 0.005) i++;
      if (cr[j][1] < 0.005) j++;
    }
    return out;
  }
  const debts = (st, gid) => settle(net(st, gid)).map((d) => ({ ...d, g: gid }));
  const allDebts = (st) => st.groups.flatMap((g) => debts(st, g.id));
  const mine = (st) => { const a = allDebts(st); return { owe: a.filter((d) => d.from === 'eu'), owed: a.filter((d) => d.to === 'eu') }; };
  const sum = (a) => r2(a.reduce((s, d) => s + d.val, 0));
  const reminded = (st, p, g) => st.rems.some((r) => r.to === p && r.g === g);

  /* ---------- Peças de interface ---------- */
  function hdr(title, o = {}) {
    const left = o.left === 'back' ? `<button class="ib" data-a="back" aria-label="Voltar">${ic.back}</button>`
      : o.left === 'close' ? `<button class="ib" data-a="back" aria-label="Fechar">${ic.close}</button>` : '<span></span>';
    return `<header class="hdr">${left}<h1>${esc(title)}</h1>${o.right || '<span></span>'}</header>`;
  }
  const tabbar = (on) => `<nav class="tabs">${[['home', 'Grupos', ic.home], ['atividade', 'Atividade', ic.clock], ['perfil', 'Perfil', ic.user]]
    .map(([k, l, i]) => `<button class="tab ${on === k ? 'on' : ''}" data-a="tab" data-to="${k}" ${on === k ? 'aria-current="page"' : ''}>${i}${l}</button>`).join('')}</nav>`;
  const remindBtn = (st, p, g) => reminded(st, p, g)
    ? `<span class="okline">${ic.check} Lembrado</span>`
    : `<button class="btn2 xs" data-a="remind" data-p="${p}" data-g="${g}" data-fc="t5">Lembrar</button>`;
  const autoCard = (st) => `<div class="tglrow" style="margin-top:24px"><div><b>Lembretes automáticos</b><span>${st.auto.on ? (st.auto.when === '3d' ? 'Ligados, 3 dias depois da despesa' : 'Ligados, na véspera do vencimento') : 'Desligados'}</span></div><button class="btn2 xs" data-a="sheet" data-s="rem" data-fc="t5">Configurar</button></div>`;

  /* ---------- Telas ---------- */
  const S = {};

  S.home = (st) => {
    const m = mine(st), n = m.owe.length + m.owed.length;
    const bell = `<button class="ib" data-a="go" data-to="pend" data-fc="t2 t3 t5" aria-label="Pendências, ${n} itens">${ic.bell}${n ? `<span class="badge">${n}</span>` : ''}</button>`;
    const rows = st.groups.map((g) => {
      const v = r2(net(st, g.id).eu || 0);
      const fc = g.id === 'g1' ? 't1 t2 t5' : g.id === 'g2' ? 't3' : '';
      return `<button class="grow" data-a="go" data-to="group:${g.id}" data-fc="${fc}">
        <span class="av">${esc(g.name[0])}</span>
        <span><span class="t">${esc(g.name)}</span><br><span class="s">${g.members.length} pessoas</span></span>
        <span class="r">${v > 0 ? `Te devem<b>${brl(v)}</b>` : v < 0 ? `Você deve<b>${brl(v)}</b>` : 'Tudo certo'}</span></button>`;
    }).join('');
    return {
      body: `${hdr('', { right: bell })}<div class="pad"><h2 class="h1">Seus grupos</h2>
        <button class="card sum" data-a="go" data-to="pend" data-fc="t2 t3 t5">
          <span><span class="lbl">Você deve</span><b>${brl(sum(m.owe))}</b></span><span class="vsep"></span>
          <span><span class="lbl">Te devem</span><b>${brl(sum(m.owed))}</b></span></button>
        <div class="list">${rows}</div>
        <button class="btn2 sm" data-a="newGroup" data-fc="t4">${ic.plus} Criar grupo</button></div>`,
      foot: `<button class="fab" data-a="newExp" data-fc="t1">${ic.plus} Nova despesa</button>${tabbar('home')}`,
    };
  };

  S.group = (st, id) => {
    const g = grp(st, id);
    if (!g) return S.missing();
    const my = r2(net(st, id).eu || 0);
    const ex = st.exps.filter((e) => e.g === id).slice().reverse();
    const list = ex.length ? ex.map((e) => `<button class="erow" data-a="go" data-to="expense:${e.id}">
        <span class="ico">${ic[e.cat] || ic.outro}</span>
        <span><span class="t">${esc(e.desc)}</span>${e.rec ? '<span class="tag">Mensal</span>' : ''}<br><span class="s">Pago por ${low(e.payer)} • ${esc(e.when)}</span></span>
        <span class="v">${brl(e.val)}</span></button>`).join('')
      : `<div class="empty"><p>Nenhuma despesa ainda. Adicione a primeira para começar a dividir.</p><button class="btn2" data-a="newExp" data-g="${id}">${ic.plus} Adicionar despesa</button></div>`;
    return {
      body: `${hdr(g.name, { left: 'back', right: `<button class="ib" data-a="sheet" data-s="gmenu" aria-label="Mais opções do grupo">${ic.dots}</button>` })}
        <div class="pad"><div class="avs">${g.members.map((p) => av(p, 'sm')).join('')}</div>
        <p class="muted">${g.members.length} pessoas • divisão ${METHODS[g.method][0].toLowerCase()}</p>
        <div class="card bal"><span class="lbl">${my > 0 ? 'Te devem' : my < 0 ? 'Você deve' : 'Seu saldo'}</span>
          <span class="big">${my === 0 ? 'Tudo certo' : brl(my)}</span>
          <button class="btn2 sm" data-a="go" data-to="saldos:${id}" data-fc="t2 t5">Ver quem deve</button></div>
        <span class="lbl">Despesas</span>${list}</div>`,
      foot: ex.length ? `<button class="fab solo" data-a="newExp" data-g="${id}" data-fc="t1">${ic.plus} Nova despesa</button>` : '',
    };
  };

  S.saldos = (st, id) => {
    const g = grp(st, id);
    if (!g) return S.missing();
    const d = debts(st, id), my = r2(net(st, id).eu || 0);
    const toMe = d.filter((x) => x.to === 'eu'), fromMe = d.filter((x) => x.from === 'eu'), rest = d.filter((x) => x.to !== 'eu' && x.from !== 'eu');
    const sec = (title, arr, fn) => (arr.length ? `<span class="lbl">${title}</span>${arr.map(fn).join('')}` : '');
    return {
      body: `${hdr('Quem deve', { left: 'back' })}<div class="pad"><p class="muted" style="margin:0">${esc(g.name)}</p>
        <p class="big2">${my === 0 ? 'Tudo certo' : brl(my)}</p><p class="muted" style="margin:0">${my > 0 ? 'é o total que te devem neste grupo' : my < 0 ? 'é o total que você deve neste grupo' : 'Ninguém deve nada a você'}</p>
        ${sec('Quem te deve', toMe, (x) => `<div class="prow">${av(x.from)}<span><span class="n">${nm(x.from)}</span><br><span class="s">te deve ${brl(x.val)}</span></span>${remindBtn(st, x.from, id)}</div>`)}
        ${toMe.length ? '<p class="note">O lembrete é enviado pelo app. Você não precisa cobrar ninguém.</p>' : ''}
        ${sec('Você deve', fromMe, (x) => `<div class="prow">${av(x.to)}<span><span class="n">Para ${nm(x.to)}</span><br><span class="s">${brl(x.val)}</span></span><button class="btn2 xs" data-a="go" data-to="pay:${id}:${x.to}" data-fc="t3">Pagar com Pix</button></div>`)}
        ${sec('Entre os outros', rest, (x) => `<div class="prow">${av(x.from)}<span><span class="n">${nm(x.from)} deve para ${nm(x.to)}</span></span><span class="v">${brl(x.val)}</span></div>`)}
        ${!d.length ? '<div class="empty"><p>Ninguém deve nada neste grupo.</p></div>' : ''}
        ${autoCard(st)}</div>`,
      foot: '',
    };
  };

  // Versão original da tela de saldos, usada só no teste de preferência A/B
  S.saldosV1 = (st, id) => {
    const d = debts(st, id), my = r2(net(st, id).eu || 0);
    const pill = 'style="height:22px;padding:0 7px;border:1px solid #1a1a1a;border-radius:4px;font-size:10px;font-weight:700"';
    return {
      body: `${hdr('Saldos', { left: 'back', right: `<span class="ib">${ic.dots}</span>` })}<div class="pad center"><p class="big2" style="margin-top:8px">${brl(my)}</p><p class="muted" style="color:#8a8a8a">te devem</p></div>
        <div class="pad"><span class="lbl" style="color:#9a9a9a">Resumo das dívidas</span>
        ${d.map((x) => `<div class="prow">${av(x.from, 'sm')}<span><b>${nm(x.from)}</b> <span style="color:#9a9a9a">→ ${nm(x.to)}</span></span><span style="text-align:right"><b>${brl(x.val)}</b><br><span ${pill}>${x.to === 'eu' ? 'Cobrar via Pix' : 'Pagar via Pix'}</span></span></div>`).join('')}
        <div style="margin-top:20px;border:1px solid #e2e2e2;border-radius:10px;padding:12px"><span class="lbl" style="margin:0 0 4px;color:#9a9a9a">Sugestão de quitação</span><p style="margin:0;font-size:13px;color:#9a9a9a">Lucas, Maria e Ana podem pagar Você diretamente para zerar as dívidas.</p></div></div>`,
      foot: `<div class="foot"><button class="btn2">Marcar tudo como pago</button><button class="btn" style="margin-top:10px">Pagar via Pix</button></div>`,
    };
  };

  S.pend = (st) => {
    const m = mine(st), gn = (g) => esc(grp(st, g).name);
    return {
      body: `${hdr('Pendências', { left: 'back' })}<div class="pad">
        <span class="lbl" style="margin-top:6px">Você deve</span>
        ${m.owe.length ? m.owe.map((x) => `<div class="prow">${av(x.to)}<span><span class="n">Para ${nm(x.to)} • ${brl(x.val)}</span><br><span class="s">${gn(x.g)}</span></span><button class="btn2 xs" data-a="go" data-to="pay:${x.g}:${x.to}" data-fc="t3">Pagar</button></div>`).join('') : '<p class="muted">Você não deve nada.</p>'}
        <span class="lbl">Te devem</span>
        ${m.owed.length ? m.owed.map((x) => `<div class="prow">${av(x.from)}<span><span class="n">${nm(x.from)} • ${brl(x.val)}</span><br><span class="s">${gn(x.g)}</span></span>${remindBtn(st, x.from, x.g)}</div>`).join('') + '<p class="note">O lembrete é enviado pelo app. Você não precisa cobrar ninguém.</p>' : '<p class="muted">Ninguém te deve.</p>'}
        ${autoCard(st)}</div>`,
      foot: '',
    };
  };

  S.expense = (st, id) => {
    const e = st.exps.find((x) => x.id === id);
    if (!e) return S.missing();
    const open = debts(st, e.g);
    const rows = Object.keys(e.parts).map((p) => {
      const tag = p === e.payer ? '<span class="tag">Pagou a conta</span>'
        : open.some((d) => d.from === p && d.to === e.payer) ? '<span class="tag pend">Pendente</span>' : '<span class="tag ok">Pago</span>';
      return `<div class="prow">${av(p)}<span class="n">${nm(p)}${tag}</span><span class="v">${brl(e.parts[p])}</span></div>`;
    }).join('');
    return {
      body: `${hdr(e.desc, { left: 'back' })}<div class="pad center"><p class="big2">${brl(e.val)}</p>
        <p class="muted">${esc(e.when)} • ${CATS.find((c) => c[0] === e.cat)?.[1] || 'Outro'}${e.rec ? ` • todo mês, vence dia ${e.venc}` : ''}</p></div>
        <div class="pad"><span class="lbl">Quem pagou</span><div class="prow">${av(e.payer)}<span class="n">${e.payer === 'eu' ? 'Você pagou' : nm(e.payer) + ' pagou'} ${brl(e.val)}</span><span></span></div>
        <span class="lbl">Parte de cada um</span>${rows}
        <button class="btn2" style="margin-top:24px" data-a="toast" data-m="Editar não faz parte deste teste.">Editar despesa</button></div>`,
      foot: '',
    };
  };

  S.nx1 = (st) => {
    const d = st.draft, g = grp(st, d.g);
    const payers = g ? g.members : ['eu'];
    return {
      body: `${hdr('Nova despesa', { left: 'close' })}<div class="pad">
        <label class="lbl" for="f-val" style="text-align:center;margin-top:6px">Valor</label>
        <input id="f-val" class="money" inputmode="decimal" placeholder="R$ 0,00" autocomplete="off" data-f="val" value="${esc(d.val)}">
        <label class="lbl" for="f-desc">Descrição</label>
        <input id="f-desc" class="inp" placeholder="Ex.: Conta de luz" autocomplete="off" data-f="desc" value="${esc(d.desc)}">
        <span class="lbl">Grupo</span>
        <button class="sel ${g ? '' : 'empty'}" data-a="sheet" data-s="gpick">${g ? esc(g.name) : 'Escolha o grupo'}${ic.chev}</button>
        <div class="two"><div><label class="lbl" for="f-payer">Quem pagou</label><select id="f-payer" class="inp" data-f="payer">${payers.map((p) => `<option value="${p}" ${d.payer === p ? 'selected' : ''}>${nm(p)}</option>`).join('')}</select></div>
        <div><label class="lbl" for="f-date">Data</label><select id="f-date" class="inp" data-f="date">${['Hoje', 'Ontem', 'Anteontem'].map((x) => `<option ${d.date === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>
        <span class="lbl">Categoria</span><div class="chips" role="radiogroup" aria-label="Categoria">${CATS.map(([k, l]) => `<button class="chip ${d.cat === k ? 'on' : ''}" role="radio" aria-checked="${d.cat === k}" data-a="cat" data-c="${k}">${ic[k]}${l}</button>`).join('')}</div>
        <div class="tglrow"><div><b>Conta fixa</b><span>Repete todo mês e o app lembra antes do vencimento</span></div><button class="tgl ${d.rec ? 'on' : ''}" role="switch" aria-checked="${!!d.rec}" aria-label="Conta fixa" data-a="rec"></button></div>
        ${d.rec ? `<label class="lbl" for="f-venc">Vence todo dia</label><select id="f-venc" class="inp" data-f="venc">${Array.from({ length: 28 }, (_, i) => `<option ${+d.venc === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select>` : ''}
        <p class="err" id="nx-err" role="alert">${esc(st.ui.err || '')}</p></div>`,
      foot: `<div class="foot"><button class="btn" data-a="nx1next">Continuar</button></div>`,
    };
  };

  function shares(st) {
    const d = st.draft, sp = d.split, val = parse(d.val);
    const inc = Object.keys(sp.inc).filter((p) => sp.inc[p]);
    const out = {};
    let ok = inc.length > 0, msg = '';
    if (sp.mode === 'igual') { if (inc.length) Object.assign(out, equal(inc, val)); }
    else if (sp.mode === 'prop') {
      const tot = inc.reduce((s, p) => s + (+sp.pct[p] || 0), 0);
      inc.forEach((p) => (out[p] = r2((val * (+sp.pct[p] || 0)) / 100)));
      if (Math.abs(tot - 100) > 0.01) { ok = false; msg = `As porcentagens somam ${tot}%. Precisam somar 100%.`; }
    } else {
      inc.forEach((p) => (out[p] = parse(sp.custom[p])));
    }
    const tot = r2(Object.values(out).reduce((s, v) => s + v, 0));
    if (ok && Math.abs(tot - val) > 0.01) { ok = false; msg = tot < val ? `Faltam ${brl(val - tot)} para fechar o total.` : `Passou ${brl(tot - val)} do total.`; }
    if (!inc.length) msg = 'Escolha pelo menos uma pessoa.';
    return { out, ok, msg, tot, val };
  }

  S.nx2 = (st) => {
    const d = st.draft, g = grp(st, d.g), sp = d.split, sh = shares(st);
    const row = (p) => {
      const on = !!sp.inc[p];
      let right = `<span class="v" id="amt-${p}">${on ? brl(sh.out[p] || 0) : 'fora'}</span>`;
      if (on && sp.mode === 'valor') right = `<input class="mini" inputmode="decimal" data-f="cust:${p}" value="${esc(sp.custom[p] ?? '')}" placeholder="0,00" aria-label="Valor de ${nm(p)}">`;
      if (on && sp.mode === 'prop') right = `<span style="display:flex;align-items:center;gap:6px"><input class="mini" style="width:64px" inputmode="numeric" data-f="pct:${p}" value="${esc(sp.pct[p] ?? '')}" aria-label="Porcentagem de ${nm(p)}">%</span>`;
      return `<div class="prow"><button data-a="inc" data-p="${p}" style="display:flex;align-items:center;gap:10px;grid-column:1/3;min-height:56px" role="checkbox" aria-checked="${on}">
        <span class="chk ${on ? 'on' : ''}">${on ? ic.check : ''}</span>${av(p, 'sm')}<span><span class="n">${nm(p)}</span>${p === d.payer ? '<span class="tag">Pagou</span>' : ''}${sp.mode === 'prop' && on ? `<br><span class="s" id="amt-${p}">${brl(sh.out[p] || 0)}</span>` : ''}</span></button>${right}</div>`;
    };
    return {
      body: `${hdr('Dividir ' + brl(parse(d.val)), { left: 'back' })}<div class="pad"><p class="muted center" style="margin:0">Pago por ${low(d.payer)} • ${esc(g.name)}</p>
        <div class="seg" role="tablist" aria-label="Forma de dividir">${Object.keys(SEG).map((k) => `<button role="tab" aria-selected="${sp.mode === k}" class="${sp.mode === k ? 'on' : ''}" data-a="mode" data-m="${k}">${SEG[k]}</button>`).join('')}</div>
        <p class="note">${METHODS[sp.mode][1]}.${sp.mode === g.method ? ' É o padrão deste grupo.' : ''}</p>
        <span class="lbl">Quem participa</span>${g.members.map(row).join('')}
        <div class="total ${sh.ok ? '' : 'bad'}" id="nx-total" role="status">${sh.ok ? `<span>Total</span><b>${brl(sh.tot)} ${'✓'}</b>` : `<span>${esc(sh.msg)}</span>`}</div></div>`,
      foot: `<div class="foot"><button class="btn" data-a="nx2ok">Confirmar divisão</button></div>`,
    };
  };

  S.expdone = (st) => {
    const e = st.exps.find((x) => x.id === st.lastExp);
    if (!e) return S.missing();
    const others = Object.keys(e.parts).filter((p) => p !== e.payer);
    return {
      body: `${hdr('', { right: `<button class="ib" data-a="go" data-to="group:${e.g}" data-replace="1" aria-label="Fechar">${ic.close}</button>` })}
        <div class="pad center"><div class="okc">${ic.check}</div><h2 class="h2">Despesa adicionada</h2><p class="muted">${esc(e.desc)} • ${brl(e.val)}</p>
        <div class="card" style="text-align:left;margin-top:20px"><div class="kv"><span>${e.payer === 'eu' ? 'Você pagou' : nm(e.payer) + ' pagou'}</span><b>${brl(e.val)}</b></div>
        ${others.map((p) => `<div class="kv"><span>${p === 'eu' ? 'Você deve' : nm(p) + ' deve'}</span><b>${brl(e.parts[p])}</b></div>`).join('')}</div>
        <p class="note">${others.filter((p) => p !== 'eu').map(nm).join(', ').replace(/, ([^,]*)$/, ' e $1')} ${others.filter((p) => p !== 'eu').length > 1 ? 'recebem' : 'recebe'} um aviso no app.</p></div>`,
      foot: `<div class="foot"><button class="btn" data-a="go" data-to="saldos:${e.g}" data-replace="1">Ver quem deve</button><button class="btn2" data-a="newExp" data-g="${e.g}">Adicionar outra despesa</button></div>`,
    };
  };

  S.pay = (st, arg) => {
    const [g, to] = arg.split(',');
    const d = debts(st, g).find((x) => x.from === 'eu' && x.to === to);
    if (!d) return { body: `${hdr('Pagar', { left: 'back' })}<div class="pad"><div class="empty"><p>Você não deve nada para ${nm(to)} neste grupo.</p></div></div>`, foot: '' };
    const ref = st.exps.filter((e) => e.g === g && e.payer === to && e.parts.eu).map((e) => e.desc).join(', ');
    return {
      body: `${hdr('Pagar para ' + nm(to), { left: 'back' })}<div class="pad center">${av(to).replace('class="av', 'style="width:56px;height:56px;font-size:20px;margin:8px auto 8px" class="av')}
        <b>${FULL[to] || nm(to)}</b><p class="muted" style="margin:0">${esc(grp(st, g).name)}</p>
        <span class="lbl" style="margin-top:24px">Valor a pagar</span><p class="big2" style="margin:0">${brl(d.val)}</p>
        <p class="muted">Referente a ${esc(ref || 'despesas do grupo')}</p></div>
        <div class="pad" style="margin-top:14px">
        <button class="linkrow" data-a="copypix" data-k="${PIX[to] || to + '@email.com'}">${ic.copy}<span><b>Copiar chave Pix</b><span>${PIX[to] || to + '@email.com'}</span></span></button>
        <button class="linkrow" data-a="sheet" data-s="qr">${ic.qr}<span><b>Ver QR Code</b><span>Para pagar pelo app do seu banco</span></span></button>
        <p class="note">Pague no app do seu banco e depois registre aqui. ${nm(to)} recebe um aviso para confirmar.</p></div>`,
      foot: `<div class="foot"><button class="btn" data-a="pay" data-g="${g}" data-to="${to}" data-v="${d.val}">Já paguei, registrar pagamento</button></div>`,
    };
  };

  S.paydone = (st) => {
    const p = st.lastPay;
    if (!p) return S.missing();
    return {
      body: `${hdr('', { right: `<button class="ib" data-a="home" aria-label="Fechar">${ic.close}</button>` })}<div class="pad center"><div class="okc">${ic.check}</div>
        <h2 class="h2">Pagamento registrado</h2><p class="muted">${brl(p.val)} para ${nm(p.to)}</p>
        <div class="card" style="text-align:left;margin-top:20px"><div class="kv"><span>De</span><b>Você</b></div><div class="kv"><span>Para</span><b>${nm(p.to)}</b></div>
        <div class="kv"><span>Referente a</span><b>${esc(p.ref)}</b></div><div class="kv"><span>Situação</span><b>Aguardando ${nm(p.to)} confirmar</b></div></div>
        <span class="lbl" style="margin-top:24px">Seu saldo em ${esc(grp(st, p.g).name)}</span><p style="font-size:20px;margin:0"><s style="color:#777">${brl(p.val)}</s> → <b>${brl(0)}</b></p></div>`,
      foot: `<div class="foot"><button class="btn" data-a="home">Voltar ao início</button></div>`,
    };
  };

  const steps = (n) => `<div class="steps" aria-label="Passo ${n} de 2"><i class="on">1</i><em class="${n > 1 ? 'on' : ''}"></em><i class="${n > 1 ? 'on' : ''}">2</i></div>`;

  S.cg1 = (st) => {
    const d = st.gdraft;
    return {
      body: `${hdr('Novo grupo', { left: 'close' })}<div class="pad">${steps(1)}
        <label class="lbl" for="f-gname">Nome do grupo</label><input id="f-gname" class="inp" placeholder="Ex.: Apê" autocomplete="off" data-f="gname" value="${esc(d.name)}">
        <span class="lbl">Quem participa</span><div class="chips">
        <span class="chip on">Você</span>
        ${d.members.map((p) => `<button class="chip" data-a="unpick" data-p="${p}" aria-label="Remover ${nm(p)}">${nm(p)}<span class="x">${ic.close}</span></button>`).join('')}
        </div><button class="btn2 sm" data-a="sheet" data-s="contacts">${ic.plus} Adicionar pessoas</button>
        <p class="err" role="alert">${esc(st.ui.err || '')}</p></div>`,
      foot: `<div class="foot"><button class="btn" data-a="cg1next">Continuar</button></div>`,
    };
  };

  S.cg2 = (st) => {
    const d = st.gdraft, mem = ['eu', ...d.members];
    const tot = mem.reduce((s, p) => s + (+d.pct[p] || 0), 0);
    return {
      body: `${hdr('Como vocês dividem?', { left: 'back' })}<div class="pad">${steps(2)}
        <div role="radiogroup" aria-label="Forma de dividir">${Object.keys(METHODS).map((k) => `<button class="radio" role="radio" aria-checked="${d.method === k}" data-a="gmethod" data-m="${k}"><span class="dot ${d.method === k ? 'on' : ''}"></span><span><b>${METHODS[k][0]}</b><span>${METHODS[k][1]}</span></span></button>`).join('')}</div>
        ${d.method === 'prop' ? `<span class="lbl">Quanto cada um paga</span>${mem.map((p) => `<div class="prow">${av(p, 'sm')}<span class="n">${nm(p)}</span><span style="display:flex;align-items:center;gap:6px"><input class="mini" style="width:64px" inputmode="numeric" data-f="gpct:${p}" value="${esc(d.pct[p] ?? '')}" aria-label="Porcentagem de ${nm(p)}">%</span></div>`).join('')}
          <div class="total ${tot === 100 ? '' : 'bad'}" id="cg-total" role="status">${tot === 100 ? `<span>Total</span><b>100% ${'✓'}</b>` : `<span>As porcentagens somam ${tot}%. Precisam somar 100%.</span>`}</div>` : ''}
        <p class="note">Você pode mudar isso depois nas opções do grupo.</p></div>`,
      foot: `<div class="foot"><button class="btn" data-a="cgok">Criar grupo</button></div>`,
    };
  };

  S.atividade = (st) => ({
    body: `${hdr('Atividade')}<div class="pad">${st.log.slice().reverse().map((l) => `<div class="feed"><b>${esc(l.t)}</b><span>${esc(l.s)}</span></div>`).join('')}</div>`,
    foot: tabbar('atividade'),
  });

  S.perfil = (st) => ({
    body: `${hdr('Perfil')}<div class="pad center">${av('eu').replace('class="av', 'style="width:72px;height:72px;font-size:26px;margin:8px auto 10px" class="av')}<b>Você</b></div>
      <div class="pad" style="margin-top:12px"><button class="linkrow" data-a="toast" data-m="Esta opção não faz parte do teste.">${ic.copy}<span><b>Minha chave Pix</b><span>voce@email.com</span></span></button>
      <button class="linkrow" data-a="sheet" data-s="rem">${ic.bell}<span><b>Lembretes</b><span>${st.auto.on ? 'Ligados' : 'Desligados'}</span></span></button></div>`,
    foot: tabbar('perfil'),
  });

  S.missing = () => ({ body: `${hdr('', { left: 'back' })}<div class="pad"><div class="empty"><p>Tela não encontrada.</p></div></div>`, foot: '' });

  /* ---------- Folhas (bottom sheets) ---------- */
  const SH = {};
  SH.gpick = (st) => `<h3>Em qual grupo?</h3>${st.groups.map((g) => `<button class="grow" data-a="gpick" data-g="${g.id}"><span class="av">${esc(g.name[0])}</span><span><span class="t">${esc(g.name)}</span><br><span class="s">${g.members.length} pessoas</span></span><span class="r">${st.draft && st.draft.g === g.id ? ic.check : ''}</span></button>`).join('')}`;
  SH.contacts = (st) => `<h3>Adicionar pessoas</h3><p class="muted">Quem vai dividir as contas com você?</p>
    ${CONTACTS.map((p) => { const on = st.gdraft.members.includes(p); return `<button class="prow" data-a="cpick" data-p="${p}" role="checkbox" aria-checked="${on}">${av(p, 'sm')}<span class="n">${FULL[p] || nm(p)}</span><span class="chk ${on ? 'on' : ''}">${on ? ic.check : ''}</span></button>`; }).join('')}
    <button class="linkrow" data-a="toast" data-m="Link de convite copiado. É só colar no WhatsApp.">${ic.whats}<span><b>Convidar pelo WhatsApp</b><span>Para quem ainda não usa o app</span></span></button>
    <button class="btn" data-a="closesheet">Pronto</button>`;
  SH.rem = (st) => {
    const t = st.ui.remTmp || st.auto;
    return `<h3>Lembretes automáticos</h3><p class="muted">O app avisa quem está devendo, assim você não precisa cobrar ninguém.</p>
    <div class="tglrow"><div><b>Lembrar quem não pagou</b><span>${t.on ? 'Ligado' : 'Desligado'}</span></div><button class="tgl ${t.on ? 'on' : ''}" role="switch" aria-checked="${t.on}" aria-label="Lembrar quem não pagou" data-a="remtgl" data-fc="t5"></button></div>
    ${t.on ? `<div role="radiogroup" aria-label="Quando lembrar">${[['3d', '3 dias depois da despesa'], ['vespera', 'Na véspera do vencimento das contas fixas']].map(([k, l]) => `<button class="radio" role="radio" aria-checked="${t.when === k}" data-a="remwhen" data-w="${k}"><span class="dot ${t.when === k ? 'on' : ''}"></span><span><b>${l}</b></span></button>`).join('')}</div>` : ''}
    <button class="btn" data-a="remsave">Salvar</button>`;
  };
  SH.gmenu = () => `<h3>Opções do grupo</h3>
    <button class="linkrow" data-a="sheet" data-s="rem">${ic.bell}<span><b>Lembretes automáticos</b><span>Avisar quem não pagou</span></span></button>
    <button class="linkrow" data-a="toast" data-m="Link de convite copiado. É só colar no WhatsApp.">${ic.whats}<span><b>Convidar pessoas</b><span>Enviar link pelo WhatsApp</span></span></button>
    <button class="linkrow" data-a="toast" data-m="Esta opção não faz parte do teste.">${ic.outro}<span><b>Forma de dividir</b><span>Mudar o padrão do grupo</span></span></button>`;
  SH.qr = () => {
    let cells = '';
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
      const fin = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      const on = fin ? (x % 14 === 0 || y % 14 === 0 || x % 14 === 6 || y % 14 === 6 || (x % 14 > 1 && x % 14 < 5 && y % 14 > 1 && y % 14 < 5)) : ((x * 7 + y * 13 + x * y) % 3 === 0);
      if (on) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
    return `<h3 class="center">QR Code Pix</h3><svg class="qr" viewBox="-1 -1 23 23" fill="#1a1a1a" aria-label="QR Code de exemplo">${cells}</svg><p class="muted center">Abra o app do seu banco e escaneie. Depois volte e registre o pagamento.</p><button class="btn" data-a="closesheet">Fechar</button>`;
  };

  /* ---------- Montagem ---------- */
  function route(st) { const r = st.nav[st.nav.length - 1]; const i = r.indexOf(':'); return i < 0 ? [r, ''] : [r.slice(0, i), r.slice(i + 1).replace(':', ',')]; }
  function render(st) {
    const [name, arg] = route(st);
    const v = (S[name] || S.missing)(st, arg);
    const sheet = st.ui.sheet && SH[st.ui.sheet] ? `<div class="dimmer" data-a="closesheet"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${SH[st.ui.sheet](st)}</div>` : '';
    const banner = st.ui.banner ? `<button class="banner" data-a="banner" data-fc="t3"><span class="ai">${ic.bell}</span><span><small>agora</small><b>Lembrete de pagamento</b><p>Você ainda deve ${brl(80)} para a Bia na Viagem Floripa. Toque para pagar.</p></span></button>` : '';
    const toast = st.ui.toast ? `<div class="toast" role="status">${esc(st.ui.toast)}</div>` : '';
    return `<div class="scr ${v.foot ? '' : 'nofoot'}">${v.body}</div>${v.foot}${sheet}${banner}${toast}`;
  }

  // chave da tela para o mapa de calor (ids criados durante o teste viram "novo")
  function screenKey(st) {
    let r = st.nav[st.nav.length - 1];
    r = r.replace(/^(group|saldos):g(\d+)$/, (m, a, n) => (+n > 2 ? `${a}:novo` : m)).replace(/^expense:e(\d+)$/, (m, n) => (+n > 3 ? 'expense:nova' : m));
    if (st.ui.sheet) r += '+' + st.ui.sheet;
    return r;
  }

  // estado de demonstração para desenhar qualquer tela no painel
  function demoState(key) {
    const st = seed();
    st.groups.push({ id: 'novo', name: 'Apê', members: ['eu', 'luana'], method: 'prop', pct: { eu: 60, luana: 40 } });
    st.exps.push({ id: 'nova', g: 'g1', desc: 'Conta de luz', val: 200, payer: 'eu', cat: 'moradia', when: 'agora', parts: equal(['eu', 'lucas', 'maria', 'ana'], 200) });
    st.lastExp = 'nova';
    st.lastPay = { g: 'g2', from: 'eu', to: 'bia', val: 80, ref: 'Hospedagem' };
    st.draft = { g: 'g1', val: '200', desc: 'Conta de luz', payer: 'eu', date: 'Hoje', cat: 'moradia', rec: false, venc: 10, split: { mode: 'igual', inc: { eu: 1, lucas: 1, maria: 1, ana: 1 }, custom: {}, pct: { eu: 25, lucas: 25, maria: 25, ana: 25 } } };
    st.gdraft = { name: 'Apê', members: ['luana'], method: 'prop', pct: { eu: 60, luana: 40 } };
    let [r, sheet] = key.split('+');
    r = r.replace(':novo', ':novo').replace('expense:nova', 'expense:nova');
    if (r === 'pay:g2:bia') st.exps = st.exps.filter((e) => e.id !== 'nova');
    st.nav = [r];
    st.ui = { sheet: sheet && sheet !== 'banner' ? sheet : null, banner: sheet === 'banner' };
    return st;
  }

  window.Proto = { CONFIG, NAMES, seed, render, screenKey, demoState, net, debts, shares, parse, brl, r2, grp, equal };
})();
