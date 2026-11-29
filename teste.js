/* Condução do teste: boas-vindas, teste de 5 segundos, tarefas, SEQ, SUS e envio. */
(function () {
  'use strict';
  const P = window.Proto;
  const root = document.getElementById('root');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const now = () => performance.now();
  const r1 = (v) => Math.round(v * 10) / 10;

  const TASKS = [
    { id: 't1', nome: 'Registrar uma despesa e dividi-la',
      cen: 'Você mora numa república com Lucas, Maria e Ana. Hoje você pagou a conta de luz da casa, que deu R$ 200,00.',
      tar: 'Registre essa conta no app e divida igualmente entre os quatro.' },
    { id: 't2', nome: 'Ver quem pagou e quem ainda deve',
      cen: 'Antes de fechar o mês, você quer saber como estão as contas da república.',
      tar: 'Descubra quanto a Maria ainda te deve. Quando souber, toque em Terminei.', pergunta: true },
    { id: 't3', nome: 'Pagar sem precisar falar nada',
      cen: 'Você voltou de uma viagem para Floripa com Bia, Caio e Duda. Ainda falta acertar a sua parte da hospedagem com a Bia.',
      tar: 'Pague o que você deve para a Bia com Pix e registre o pagamento no app.', banner: true },
    { id: 't4', nome: 'Configurar o grupo e o método de divisão',
      cen: 'Você vai dividir um apartamento com a Luana. Como as rendas são diferentes, vocês combinaram que você paga 60% das contas e ela paga 40%.',
      tar: 'Crie um grupo para as contas do apartamento já com essa divisão.' },
    { id: 't5', nome: 'Lembrete de pagamento pendente',
      cen: 'O Lucas ainda não pagou a parte dele das contas da república, e você não quer ficar cobrando.',
      tar: 'Faça o app lembrar o Lucas por você.' },
  ];
  const SUS = [
    'Eu acho que gostaria de usar este app com frequência.',
    'Eu achei o app desnecessariamente complexo.',
    'Eu achei o app fácil de usar.',
    'Eu acho que precisaria de ajuda de outra pessoa para conseguir usar este app.',
    'Eu achei que as funções do app estão bem integradas.',
    'Eu achei que o app tem muita inconsistência.',
    'Eu imagino que a maioria das pessoas aprenderia a usar este app rapidamente.',
    'Eu achei o app muito complicado de usar.',
    'Eu me senti confiante usando o app.',
    'Eu precisei aprender várias coisas antes de conseguir usar este app.',
  ];
  // Teste de compreensão: os rótulos do app são entendidos antes do uso?
  const COMP = [
    { id: 'lembrar', q: 'No app, aparece um botão "Lembrar" ao lado do nome de quem te deve. O que você acha que acontece ao tocar nele?',
      ok: 'O app manda um aviso para a pessoa por mim', no: ['Abre o WhatsApp para eu escrever a cobrança', 'Cria um lembrete só para mim'] },
    { id: 'tedevem', q: 'No grupo da república aparece "Te devem R$ 150,00". O que isso quer dizer?',
      ok: 'Os outros do grupo me devem R$ 150 no total', no: ['Eu devo R$ 150 para o grupo', 'Cada pessoa me deve R$ 150'] },
    { id: 'proporcional', q: 'Ao criar um grupo, dá para escolher a divisão "Proporcional à renda". O que você espera que aconteça?',
      ok: 'Cada um paga uma porcentagem combinada, de acordo com o que ganha', no: ['Cada um paga só o que consumiu', 'Todo mundo paga a mesma parte'] },
  ];
  // Confiança e transparência: os objetivos centrais da pesquisa
  const CONF = [
    'Eu confio que os valores calculados pelo app estão certos.',
    'Ficou claro quem deve o quê e para quem.',
    'Eu usaria este app sem medo de criar conflito com quem divido as contas.',
  ];
  // Cartões de reação (desirability): metade positivas, metade negativas
  const WORDS = ['Simples', 'Confuso', 'Confiável', 'Lento', 'Claro', 'Complicado', 'Útil', 'Chato', 'Moderno', 'Inseguro', 'Prático', 'Cansativo', 'Transparente', 'Frustrante', 'Amigável', 'Burocrático'];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const qs = new URLSearchParams(location.search);
  const R = {
    v: 1, id: Math.random().toString(36).slice(2, 10), nome: qs.get('p') || '', perfil: {}, inicio: new Date().toISOString(),
    tela: { w: innerWidth, h: innerHeight, mobile: innerWidth < 600 }, cinco: '', compreensao: [], tarefas: [], cliques: [], preferencia: null, sus: Array(10).fill(null), susScore: null, confianca: [null, null, null], palavras: [], nps: null, gostou: '', incomodou: '',
  };
  let st = null, ti = -1, cur = null, base = null, phase = 'welcome', scale = 1, appH = 844, lastKey = '', busy = false, bannerTimer = 0;
  let appEl = null;

  /* ---------- páginas ---------- */
  function page(html) { root.innerHTML = `<div class="page"><div class="in">${html}</div></div>`; root.firstChild.scrollTop = 0; }

  function welcome() {
    phase = 'welcome';
    const opt = (k, v, l) => `<button class="opt ${R.perfil[k] === v ? 'on' : ''}" data-k="${k}" data-v="${v}">${l}</button>`;
    page(`<span class="eyebrow">Teste de usabilidade</span>
      <h1>Obrigada por ajudar a testar este app</h1>
      <p>É um app para dividir despesas entre casais, amigos e repúblicas. O teste leva uns 12 minutos: algumas perguntas rápidas e 5 tarefas curtas no app.</p>
      <p>Quem está sendo testado é o app, não você. Se alguma coisa for difícil, é exatamente isso que queremos descobrir. Nenhum dinheiro de verdade é movimentado e algumas telas podem não funcionar por completo.</p>
      <h2>Seu nome ou apelido</h2><input class="field" id="w-nome" autocomplete="off" value="${esc(R.nome)}" placeholder="Ex.: Ana">
      <h2>Com quem você divide despesas hoje?</h2><div class="opts">${opt('divide', 'parceiro', 'Parceiro(a)')}${opt('divide', 'amigos', 'Amigos ou república')}${opt('divide', 'familia', 'Família')}${opt('divide', 'ninguem', 'Não divido')}</div>
      <h2>Já usou algum app para dividir despesas?</h2><div class="opts">${opt('usouApp', 'sim', 'Sim')}${opt('usouApp', 'nao', 'Não')}</div>
      <button class="consent" id="w-ok" role="checkbox" aria-checked="${!!R.consent}"><span class="chk ${R.consent ? 'on' : ''}">${R.consent ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m5 12.5 4.5 4.5L19 7"/></svg>' : ''}</span><span>Concordo que meus toques e respostas sejam registrados para este estudo, sem gravação de tela ou áudio.</span></button>
      <button class="btn" id="w-go" ${R.consent && R.perfil.divide && R.perfil.usouApp ? '' : 'disabled'}>Começar</button>`);
    const nome = document.getElementById('w-nome');
    nome.oninput = () => (R.nome = nome.value.trim());
    // atualiza no lugar, sem redesenhar a página, para não voltar ao topo
    const go = document.getElementById('w-go'), ok = document.getElementById('w-ok');
    const pronto = () => (go.disabled = !(R.consent && R.perfil.divide && R.perfil.usouApp));
    root.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      R.perfil[b.dataset.k] = b.dataset.v;
      root.querySelectorAll(`.opt[data-k="${b.dataset.k}"]`).forEach((x) => x.classList.toggle('on', x === b));
      pronto();
    }));
    ok.onclick = () => {
      R.consent = !R.consent;
      ok.setAttribute('aria-checked', R.consent);
      const c = ok.querySelector('.chk');
      c.classList.toggle('on', R.consent);
      c.innerHTML = R.consent ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m5 12.5 4.5 4.5L19 7"/></svg>' : '';
      pronto();
    };
    document.getElementById('w-go').onclick = () => { if (!R.nome) R.nome = 'Participante'; fiveIntro(); };
  }

  function fiveIntro() {
    phase = 'five';
    page(`<span class="eyebrow">Aquecimento</span><h1>Primeira impressão</h1>
      <p>Vamos mostrar uma tela do app por 5 segundos. Só observe, não precisa tocar em nada. Depois perguntamos o que você lembra.</p>
      <button class="btn" id="go">Mostrar a tela</button>`);
    document.getElementById('go').onclick = fiveShow;
  }
  function fiveShow() {
    st = P.seed();
    mountApp(false);
    appEl.classList.add('lock');
    const c = document.createElement('div'); c.className = 'count'; c.setAttribute('aria-live', 'polite');
    document.getElementById('vp').appendChild(c);
    let n = 5; c.textContent = n;
    const iv = setInterval(() => { n--; c.textContent = n; if (n <= 0) { clearInterval(iv); fiveAsk(); } }, 1000);
  }
  function fiveAsk() {
    page(`<span class="eyebrow">Aquecimento</span><h1>O que você lembra?</h1>
      <p>Para que você acha que esse app serve? O que chamou sua atenção na tela?</p>
      <textarea class="field" id="t" placeholder="Escreva com suas palavras"></textarea>
      <button class="btn" id="go">Continuar</button>`);
    document.getElementById('go').onclick = () => { R.cinco = document.getElementById('t').value.trim(); compreensao(0); };
  }

  function nextTask() {
    ti++;
    if (ti >= TASKS.length) return preferencia();
    const t = TASKS[ti];
    phase = 'intro';
    page(`<span class="eyebrow">Tarefa ${ti + 1} de ${TASKS.length}</span><h1>${ti === 0 ? 'Vamos começar' : 'Próxima tarefa'}</h1>
      <div class="scen"><p>${esc(t.cen)}</p><b>${esc(t.tar)}</b></div>
      <p class="small">Faça do jeito que você faria no seu celular. Se travar, pode tocar em Pular.</p>
      <button class="btn" id="go">Começar tarefa</button>`);
    document.getElementById('go').onclick = startTask;
  }

  function startTask() {
    const t = TASKS[ti];
    phase = 'task'; busy = false;
    st.nav = ['home']; st.ui = { sheet: null, toast: null, banner: false }; st.draft = null; st.gdraft = null;
    base = { exps: st.exps.length, pays: st.pays.length, groups: st.groups.length, rems: st.rems.length, auto: st.auto.on };
    cur = { id: t.id, nome: t.nome, inicio: now(), tempo: 0, ok: 'nao', cliques: 0, erros: 0, primeiro: null, caminho: [], seq: null, comentario: '', resposta: null, errosDesc: {} };
    lastKey = '';
    mountApp(true);
    if (t.banner) bannerTimer = setTimeout(() => { if (phase === 'task') { st.ui.banner = true; draw(); bannerTimer = setTimeout(() => { if (st.ui.banner) { st.ui.banner = false; draw(); } }, 12000); } }, 1200);
  }

  /* ---------- app dentro da página ---------- */
  function mountApp(withBar) {
    const t = TASKS[ti];
    root.innerHTML = `<div id="run">${withBar ? `<div class="tbar"><span class="tt"><span class="lg">Tarefa </span>${ti + 1}/${TASKS.length}</span>
      <button id="b-ver">Ver tarefa</button>${t.pergunta ? '<button id="b-fim" class="solid">Terminei</button>' : ''}<button id="b-pular">Pular</button></div>` : ''}
      <div id="vp"><div id="app" class="app"></div></div></div>`;
    appEl = document.getElementById('app');
    fit();
    draw();
    if (withBar) {
      document.getElementById('b-ver').onclick = () => modal(`<p class="small" style="margin-bottom:6px">Tarefa ${ti + 1}</p><p>${esc(t.cen)}</p><p><b>${esc(t.tar)}</b></p><button class="btn" data-close>Voltar para o app</button>`);
      document.getElementById('b-pular').onclick = () => modal(`<p><b>Quer pular esta tarefa?</b></p><p class="small">Tudo bem pular. Isso também ajuda a entender onde o app confunde.</p><button class="btn" id="m-pular">Sim, pular</button><button class="btn2" data-close>Continuar tentando</button>`, () => {
        document.getElementById('m-pular').onclick = () => { cur.pulou = true; finishTask('nao'); };
      });
      if (t.pergunta) document.getElementById('b-fim').onclick = askAnswer;
    }
    appEl.addEventListener('pointerdown', track, true);
    appEl.addEventListener('click', onClick);
    appEl.addEventListener('input', onInput);
    appEl.addEventListener('change', onInput);
  }

  function fit() {
    const run = document.getElementById('run');
    if (!run) return;
    const framed = innerWidth >= 640;
    run.classList.toggle('framed', framed);
    const W = framed ? 390 : innerWidth;
    const H = framed ? Math.min(900, innerHeight - 48) : innerHeight;
    if (framed) { run.style.width = W + 'px'; run.style.height = H + 'px'; } else { run.style.width = ''; run.style.height = ''; }
    // mede a área real do app (desconta a barra de tarefas e a barra de gestos do iPhone)
    const vpH = document.getElementById('vp').clientHeight || H;
    scale = W / 390; appH = vpH / scale;
    appEl.style.width = '390px'; appEl.style.height = appH + 'px'; appEl.style.transform = `scale(${scale})`;
  }
  addEventListener('resize', fit);

  function modal(html, after) {
    const vp = document.getElementById('vp');
    const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`;
    vp.appendChild(m);
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) m.remove(); });
    if (after) after(m);
    return m;
  }

  function draw() {
    const key = P.screenKey(st);
    const scr = appEl.querySelector('.scr');
    // mantém a rolagem enquanto for a mesma tela, mesmo abrindo ou fechando uma folha (+sheet)
    const keep = key.split('+')[0] === lastKey.split('+')[0] && scr ? scr.scrollTop : 0;
    appEl.innerHTML = P.render(st);
    const ns = appEl.querySelector('.scr');
    if (ns) ns.scrollTop = keep;
    if (phase === 'task' && key !== lastKey) cur.caminho.push(key);
    lastKey = key;
  }

  function toast(msg) {
    appEl.querySelectorAll('.toast').forEach((x) => x.remove());
    const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = msg;
    appEl.appendChild(d);
    setTimeout(() => d.remove(), 2400);
  }

  function track(e) {
    if (phase !== 'task' || busy) return;
    const rect = appEl.getBoundingClientRect();
    const lx = (e.clientX - rect.left) / scale, ly = (e.clientY - rect.top) / scale;
    const t = e.target, scr = appEl.querySelector('.scr');
    let key = P.screenKey(st), y = ly, b = 0;
    if (t.closest('.banner')) key = key.split('+')[0] + '+banner';
    else if (t.closest('.sheet,.foot,.fab,.tabs,.toast,.dimmer')) { b = 1; y = appH - ly; }
    else if (!t.closest('.hdr') && scr) y = ly + scr.scrollTop;
    const act = t.closest('[data-a],input,select,textarea,label');
    const label = act ? (act.getAttribute('aria-label') || act.innerText || act.placeholder || act.tagName).replace(/\s+/g, ' ').trim().slice(0, 40) : '';
    R.cliques.push({ t: cur.id, s: key, x: r1(lx), y: r1(y), b, h: act ? 1 : 0, ms: Math.round(now() - cur.inicio), l: label });
    cur.cliques++;
    if (!act) { cur.erros++; cur.errosDesc[key] = (cur.errosDesc[key] || 0) + 1; }
    if (!cur.primeiro) {
      const fc = t.closest('[data-fc]');
      cur.primeiro = { s: key, l: label || 'área sem ação', certo: !!(fc && fc.dataset.fc.split(' ').includes(cur.id)) };
    }
  }

  function onInput(e) {
    const f = e.target.dataset && e.target.dataset.f;
    if (!f) return;
    const v = e.target.value, [k, p] = f.split(':');
    if (['val', 'desc', 'payer', 'date', 'venc'].includes(k)) st.draft[k] = v;
    else if (k === 'cust') { st.draft.split.custom[p] = v; refreshSplit(); }
    else if (k === 'pct') { st.draft.split.pct[p] = v; refreshSplit(); }
    else if (k === 'gname') st.gdraft.name = v;
    else if (k === 'gpct') { st.gdraft.pct[p] = v; refreshGroupPct(); }
  }
  function refreshSplit() {
    const sh = P.shares(st), el = appEl.querySelector('#nx-total');
    if (el) { el.className = 'total ' + (sh.ok ? '' : 'bad'); el.innerHTML = sh.ok ? `<span>Total</span><b>${P.brl(sh.tot)} ✓</b>` : `<span>${esc(sh.msg)}</span>`; }
    for (const p in sh.out) { const a = appEl.querySelector('#amt-' + p); if (a) a.textContent = P.brl(sh.out[p]); }
    return sh;
  }
  function refreshGroupPct() {
    const d = st.gdraft, tot = ['eu', ...d.members].reduce((s, p) => s + (+d.pct[p] || 0), 0), el = appEl.querySelector('#cg-total');
    if (el) { el.className = 'total ' + (tot === 100 ? '' : 'bad'); el.innerHTML = tot === 100 ? '<span>Total</span><b>100% ✓</b>' : `<span>As porcentagens somam ${tot}%. Precisam somar 100%.</span>`; }
    return tot;
  }
  const evenPct = (mem) => { const o = {}, b = Math.floor(100 / mem.length); mem.forEach((m) => (o[m] = b)); o[mem[0]] = 100 - b * (mem.length - 1); return o; };
  const top = () => st.nav[st.nav.length - 1];
  const log = (t, s) => st.log.push({ t, s });

  function onClick(e) {
    if (phase !== 'task' && phase !== 'five') return;
    const el = e.target.closest('[data-a]');
    if (!el || busy) return;
    const a = el.dataset.a, d = el.dataset;
    st.ui.err = '';
    switch (a) {
      case 'go': st.ui.sheet = null; if (d.replace) st.nav[st.nav.length - 1] = d.to; else st.nav.push(d.to); break;
      case 'back':
        if (st.ui.sheet) { st.ui.sheet = null; break; }
        if (top() === 'nx1') st.draft = null;
        if (top() === 'cg1') st.gdraft = null;
        if (st.nav.length > 1) st.nav.pop();
        break;
      case 'home': st.nav = ['home']; break;
      case 'tab': st.nav = [d.to]; break;
      case 'newExp': {
        const g = d.g || (top().startsWith('group:') ? top().split(':')[1] : '');
        st.draft = { g, val: '', desc: '', payer: 'eu', date: 'Hoje', cat: null, rec: false, venc: 10 };
        st.nav.push('nx1'); break;
      }
      case 'cat': st.draft.cat = d.c; break;
      case 'rec': st.draft.rec = !st.draft.rec; break;
      case 'sheet': st.ui.sheet = d.s; if (d.s === 'rem') st.ui.remTmp = { ...st.auto }; break;
      case 'closesheet': st.ui.sheet = null; break;
      case 'gpick': if (st.draft.g !== d.g) { st.draft.g = d.g; st.draft.payer = 'eu'; st.draft.split = null; } st.ui.sheet = null; break;
      case 'nx1next': {
        const v = P.parse(st.draft.val), g = P.grp(st, st.draft.g);
        if (!(v > 0)) { st.ui.err = 'Informe o valor da despesa.'; break; }
        if (!g) { st.ui.err = 'Escolha em qual grupo a despesa entra.'; break; }
        if (!st.draft.desc.trim()) st.draft.desc = st.draft.cat ? { moradia: 'Moradia', alimentacao: 'Alimentação', transporte: 'Transporte', lazer: 'Lazer', outro: 'Despesa' }[st.draft.cat] : 'Despesa';
        if (!st.draft.split) { const inc = {}; g.members.forEach((m) => (inc[m] = true)); st.draft.split = { mode: g.method, inc, custom: {}, pct: g.pct ? { ...g.pct } : evenPct(g.members) }; }
        st.nav.push('nx2'); break;
      }
      case 'mode': st.draft.split.mode = d.m; break;
      case 'inc': st.draft.split.inc[d.p] = !st.draft.split.inc[d.p]; break;
      case 'nx2ok': {
        const sh = refreshSplit();
        if (!sh.ok) { const el2 = appEl.querySelector('#nx-total'); if (el2) el2.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 240); return; }
        const dr = st.draft, id = 'e' + (++st.seq), parts = {};
        for (const p in sh.out) if (sh.out[p] > 0) parts[p] = sh.out[p];
        st.exps.push({ id, g: dr.g, desc: dr.desc, val: P.r2(P.parse(dr.val)), payer: dr.payer, cat: dr.cat || 'outro', when: dr.date === 'Hoje' ? 'agora' : dr.date.toLowerCase(), parts, rec: dr.rec, venc: +dr.venc, novo: true, modo: dr.split.mode });
        log(`${dr.payer === 'eu' ? 'Você' : P.NAMES[dr.payer]} adicionou ${dr.desc}`, `${P.grp(st, dr.g).name} • agora`);
        st.lastExp = id; st.draft = null; st.nav = ['home', 'group:' + dr.g, 'expdone']; break;
      }
      case 'remind': st.rems.push({ to: d.p, g: d.g }); log(`Lembrete enviado para ${P.NAMES[d.p]}`, `${P.grp(st, d.g).name} • agora`); draw(); toast(`O app lembrou ${P.NAMES[d.p]} por você`); check(); return;
      case 'copypix': try { navigator.clipboard && navigator.clipboard.writeText(d.k); } catch (_) {} toast('Chave Pix copiada'); return;
      case 'pay': {
        const ref = st.exps.filter((x) => x.g === d.g && x.payer === d.to && x.parts.eu).map((x) => x.desc).join(', ') || 'despesas do grupo';
        const p = { g: d.g, from: 'eu', to: d.to, val: +d.v, ref, status: 'aguardando' };
        st.pays.push(p); st.lastPay = p; log(`Você registrou um pagamento para ${P.NAMES[d.to]}`, `${P.grp(st, d.g).name} • aguardando confirmação`);
        st.nav = ['home', 'paydone']; break;
      }
      case 'newGroup': st.gdraft = { name: '', members: [], method: 'igual', pct: {} }; st.nav.push('cg1'); break;
      case 'cpick': { const m = st.gdraft.members, i = m.indexOf(d.p); if (i < 0) m.push(d.p); else m.splice(i, 1); break; }
      case 'unpick': st.gdraft.members = st.gdraft.members.filter((x) => x !== d.p); break;
      case 'cg1next': {
        const g = st.gdraft;
        if (!g.name.trim()) { st.ui.err = 'Dê um nome ao grupo.'; break; }
        if (!g.members.length) { st.ui.err = 'Adicione pelo menos 1 pessoa.'; break; }
        g.pct = evenPct(['eu', ...g.members]);
        st.nav.push('cg2'); break;
      }
      case 'gmethod': st.gdraft.method = d.m; break;
      case 'cgok': {
        const g = st.gdraft;
        if (g.method === 'prop' && refreshGroupPct() !== 100) return;
        const id = 'g' + (++st.seq), members = ['eu', ...g.members], pct = {};
        members.forEach((m) => (pct[m] = +g.pct[m] || 0));
        st.groups.push({ id, name: g.name.trim(), members, method: g.method, pct: g.method === 'prop' ? pct : null, novo: true });
        log(`Você criou o grupo ${g.name.trim()}`, 'agora');
        st.gdraft = null; st.nav = ['home', 'group:' + id]; draw(); toast('Grupo criado'); check(); return;
      }
      case 'remtgl': st.ui.remTmp.on = !st.ui.remTmp.on; break;
      case 'remwhen': st.ui.remTmp.when = d.w; break;
      case 'remsave': st.auto = { ...st.ui.remTmp }; st.ui.sheet = null; log(st.auto.on ? 'Você ligou os lembretes automáticos' : 'Você desligou os lembretes automáticos', 'agora'); draw(); toast('Lembretes salvos'); check(); return;
      case 'toast': toast(d.m); return;
      case 'banner': clearTimeout(bannerTimer); st.ui.banner = false; st.nav.push('pay:g2:bia'); break;
    }
    draw();
    check();
  }

  /* ---------- critérios de sucesso ---------- */
  function goal(id) {
    const novo = (arr, n) => arr.slice(n);
    if (id === 't1') {
      const e = novo(st.exps, base.exps)[0]; if (!e) return null;
      const rep = ['eu', 'lucas', 'maria', 'ana'];
      const ok = e.g === 'g1' && Math.abs(e.val - 200) < 0.01 && e.payer === 'eu' && rep.every((p) => Math.abs((e.parts[p] || 0) - 50) < 0.02);
      if (!ok) cur.detalhe = `Despesa criada com valor ${P.brl(e.val)}, grupo ${P.grp(st, e.g).name}, pago por ${P.NAMES[e.payer]}, dividida entre ${Object.keys(e.parts).length}`;
      return ok ? 'total' : 'parcial';
    }
    if (id === 't3') {
      const p = novo(st.pays, base.pays)[0]; if (!p) return null;
      return p.to === 'bia' && p.g === 'g2' && Math.abs(p.val - 80) < 0.01 ? 'total' : 'parcial';
    }
    if (id === 't4') {
      const g = novo(st.groups, base.groups)[0]; if (!g) return null;
      const ok = g.members.includes('luana') && g.method === 'prop' && g.pct && +g.pct.eu === 60 && +g.pct.luana === 40;
      if (!ok) cur.detalhe = `Grupo criado com ${g.members.length} pessoas e divisão ${g.method === 'prop' ? 'proporcional ' + JSON.stringify(g.pct) : g.method}`;
      return ok ? 'total' : 'parcial';
    }
    if (id === 't5') {
      const r = novo(st.rems, base.rems);
      if (r.some((x) => x.to === 'lucas') || (!base.auto && st.auto.on)) return 'total';
      if (r.length) { cur.detalhe = 'Lembrou outra pessoa: ' + r.map((x) => P.NAMES[x.to]).join(', '); return 'parcial'; }
      return null;
    }
    return null;
  }
  function check() {
    if (phase !== 'task' || busy) return;
    const res = goal(cur.id);
    if (res) { busy = true; setTimeout(() => finishTask(res), 1100); }
  }

  function askAnswer() {
    const right = P.r2(-(P.net(st, 'g1').maria || 0));
    const opts = [...new Set([50, 100, 150, 200, right].filter((v) => v > 0))].sort((a, b) => a - b);
    modal(`<p><b>Quanto a Maria ainda te deve?</b></p><div class="opts" style="margin:12px 0">${opts.map((v) => `<button class="opt" data-v="${v}">${P.brl(v)}</button>`).join('')}<button class="opt" data-v="nao">Não encontrei</button></div><button class="btn2" data-close>Voltar para o app</button>`, (m) => {
      m.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
        cur.resposta = b.dataset.v === 'nao' ? 'Não encontrei' : P.brl(+b.dataset.v);
        cur.respostaCerta = P.brl(right);
        const ok = b.dataset.v !== 'nao' && Math.abs(+b.dataset.v - right) < 0.01;
        if (!ok) cur.detalhe = `Respondeu ${cur.resposta}, o certo era ${P.brl(right)}`;
        m.remove(); finishTask(ok ? 'total' : 'nao');
      }));
    });
  }

  function finishTask(res) {
    clearTimeout(bannerTimer);
    cur.ok = res; cur.tempo = Math.round(now() - cur.inicio);
    phase = 'seq';
    const scale7 = Array.from({ length: 7 }, (_, i) => `<button data-v="${i + 1}" aria-label="${i + 1}">${i + 1}</button>`).join('');
    page(`<span class="eyebrow">Tarefa ${ti + 1} de ${TASKS.length}</span><h1>${res === 'total' ? 'Tarefa concluída' : res === 'parcial' ? 'Tarefa encerrada' : 'Tudo certo, vamos seguir'}</h1>
      <h2>De modo geral, essa tarefa foi:</h2><div class="scale" role="radiogroup">${scale7}</div><div class="ends"><span>Muito difícil</span><span>Muito fácil</span></div>
      <div id="cbox"></div>
      <p class="err" id="e" role="alert"></p>
      <button class="btn" id="go" disabled>Continuar</button>`);
    // sem moderador, a pergunta "por quê?" vira obrigatória quando a tarefa não foi bem
    const obrigatorio = () => res !== 'total' || cur.pulou || cur.erros >= 3 || (cur.seq && cur.seq <= 3);
    const caixa = () => {
      const txt = (document.getElementById('c') || {}).value || '';
      const ob = obrigatorio();
      cur.comentarioObrigatorio = ob;
      document.getElementById('cbox').innerHTML = ob
        ? `<h2>${cur.pulou ? 'O que fez você pular essa tarefa?' : 'O que te atrapalhou nessa tarefa?'}</h2><p class="small" style="margin:-4px 0 8px">Conte com suas palavras o que você procurou, o que esperava encontrar e onde travou.</p><textarea class="field" id="c" placeholder="Ex.: procurei o botão de dividir e não achei">${esc(txt)}</textarea>`
        : `<h2>Quer comentar algo? <span class="small">(opcional)</span></h2><textarea class="field" id="c" placeholder="O que te ajudou ou atrapalhou?">${esc(txt)}</textarea>`;
    };
    caixa();
    root.querySelectorAll('.scale button').forEach((b) => (b.onclick = () => {
      const antes = obrigatorio();
      cur.seq = +b.dataset.v; root.querySelectorAll('.scale button').forEach((x) => x.classList.toggle('on', x === b));
      if (antes !== obrigatorio()) caixa();
      document.getElementById('go').disabled = false;
    }));
    document.getElementById('go').onclick = () => {
      cur.comentario = document.getElementById('c').value.trim();
      if (obrigatorio() && cur.comentario.length < 3) { document.getElementById('e').textContent = 'Conte rapidinho o que aconteceu. Isso ajuda muito a melhorar o app.'; document.getElementById('c').focus(); return; }
      R.tarefas.push(cur); save(); nextTask();
    };
  }

  function susPage() {
    phase = 'sus';
    const done = R.sus.every((v) => v);
    page(`<span class="eyebrow">Quase acabando</span><h1>O que você achou do app?</h1>
      <p>Marque de 1 a 5 o quanto você concorda com cada frase. Responda pela primeira impressão.</p>
      ${SUS.map((q, i) => `<div class="sus"><p>${i + 1}. ${esc(q)}</p><div class="scale s5" role="radiogroup" aria-label="Frase ${i + 1}">${[1, 2, 3, 4, 5].map((v) => `<button data-q="${i}" data-v="${v}" class="${R.sus[i] === v ? 'on' : ''}">${v}</button>`).join('')}</div><div class="ends"><span>Discordo totalmente</span><span>Concordo totalmente</span></div></div>`).join('')}
      <p class="err" id="e" role="alert"></p>
      <button class="btn" id="go">Continuar</button>`);
    root.querySelectorAll('.sus button').forEach((b) => (b.onclick = () => {
      R.sus[+b.dataset.q] = +b.dataset.v;
      b.parentNode.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    }));
    document.getElementById('go').onclick = () => {
      const miss = R.sus.findIndex((v) => !v);
      if (miss >= 0) { document.getElementById('e').textContent = `Falta responder a frase ${miss + 1}.`; root.querySelectorAll('.sus')[miss].scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      R.susScore = R.sus.reduce((s, v, i) => s + (i % 2 === 0 ? v - 1 : 5 - v), 0) * 2.5;
      save(); percepcao();
    };
  }

  /* ---------- teste de compreensão ---------- */
  function compreensao(i) {
    if (i >= COMP.length) { st = P.seed(); return nextTask(); }
    const c = COMP[i], opts = [...shuffle([c.ok, ...c.no]), 'Não sei'], t0 = now();
    phase = 'comp';
    page(`<span class="eyebrow">Compreensão ${i + 1} de ${COMP.length}</span><h1>O que você entende?</h1>
      <p>${esc(c.q)}</p><p class="small">Não existe resposta errada. Responda com o que você imagina.</p>
      <div style="display:grid;gap:8px;margin-top:14px">${opts.map((o) => `<button class="opt" style="text-align:left;border-radius:12px" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`);
    root.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      R.compreensao.push({ id: c.id, resposta: b.dataset.v, certo: b.dataset.v === c.ok, ms: Math.round(now() - t0) });
      save(); compreensao(i + 1);
    }));
  }

  /* ---------- teste de preferência A/B ---------- */
  function preview(nav, w) {
    const s2 = P.seed(); s2.nav = [nav];
    const k = w / 390;
    return `<div style="width:${w}px;height:${Math.round(720 * k)}px;overflow:hidden;border-radius:16px;box-shadow:0 0 0 1px #d6d6d6,0 8px 24px rgba(0,0,0,.08);margin:12px auto 0;position:relative">
      <div class="app" style="width:390px;height:720px;transform:scale(${k});transform-origin:0 0;pointer-events:none">${P.render(s2)}</div></div>`;
  }
  function preferencia() {
    phase = 'pref';
    const novaPrimeiro = Math.random() < 0.5;
    const v = { A: novaPrimeiro ? 'nova' : 'original', B: novaPrimeiro ? 'original' : 'nova' };
    const nav = { nova: 'saldos:g1', original: 'saldosV1:g1' };
    const pref = { ordem: novaPrimeiro ? 'nova como A' : 'original como A', escolha: null, motivo: '', viu: { A: true, B: false } };
    let aba = 'A', scroll = 0;
    const w = Math.min(340, innerWidth - 60);
    const keep = () => { pref.motivo = document.getElementById('m').value; scroll = root.firstChild.scrollTop; };
    const draw2 = () => {
      page(`<span class="eyebrow">Comparação</span><h1>Qual versão é mais clara?</h1>
        <p>Imagine que você quer saber quem ainda te deve na república. Veja as duas versões da mesma tela.</p>
        <div class="seg" style="margin-top:6px" role="tablist">${['A', 'B'].map((x) => `<button role="tab" aria-selected="${aba === x}" class="${aba === x ? 'on' : ''}" data-tab="${x}">Versão ${x}</button>`).join('')}</div>
        ${preview(nav[v[aba]], w)}
        <h2>Qual delas deixa mais claro quem deve o quê?</h2>
        <div class="opts">${['A', 'B'].map((x) => `<button class="opt ${pref.escolha === v[x] ? 'on' : ''}" data-c="${v[x]}">Versão ${x}</button>`).join('')}<button class="opt ${pref.escolha === 'igual' ? 'on' : ''}" data-c="igual">Tanto faz</button></div>
        <h2>Por quê?</h2><textarea class="field" id="m" placeholder="O que fez você escolher essa?">${esc(pref.motivo)}</textarea>
        <p class="err" id="e" role="alert"></p><button class="btn" id="go">Continuar</button>`);
      root.firstChild.scrollTop = scroll;
      root.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { keep(); aba = b.dataset.tab; pref.viu[aba] = true; draw2(); }));
      root.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => { keep(); pref.escolha = b.dataset.c; draw2(); }));
      document.getElementById('go').onclick = () => {
        pref.motivo = document.getElementById('m').value.trim();
        if (!pref.viu.B) { document.getElementById('e').textContent = 'Toque em Versão B para ver a outra opção antes de escolher.'; return; }
        if (!pref.escolha) { document.getElementById('e').textContent = 'Escolha uma das versões.'; return; }
        R.preferencia = pref; save(); susPage();
      };
    };
    draw2();
  }

  /* ---------- confiança, reação e recomendação ---------- */
  function percepcao() {
    phase = 'perc';
    const words = shuffle(WORDS);
    const lik = (i) => `<div class="sus"><p>${esc(CONF[i])}</p><div class="scale s5">${[1, 2, 3, 4, 5].map((v) => `<button data-cf="${i}" data-v="${v}" class="${R.confianca[i] === v ? 'on' : ''}">${v}</button>`).join('')}</div><div class="ends"><span>Discordo totalmente</span><span>Concordo totalmente</span></div></div>`;
    page(`<span class="eyebrow">Última parte</span><h1>Confiança no app</h1>
      ${CONF.map((_, i) => lik(i)).join('')}
      <h2>Escolha até 5 palavras que descrevem o app</h2>
      <div class="opts">${words.map((w) => `<button class="opt ${R.palavras.includes(w) ? 'on' : ''}" data-w="${w}">${w}</button>`).join('')}</div>
      <h2>De 0 a 10, quanto você recomendaria este app para alguém que divide contas?</h2>
      <div class="scale" style="grid-template-columns:repeat(11,1fr);gap:4px">${Array.from({ length: 11 }, (_, i) => `<button data-n="${i}" style="height:44px;font-size:14px;padding:0" class="${R.nps === i ? 'on' : ''}">${i}</button>`).join('')}</div>
      <div class="ends"><span>Nada provável</span><span>Muito provável</span></div>
      <h2>O que você mais gostou?</h2><textarea class="field" id="g">${esc(R.gostou)}</textarea>
      <h2>O que mais te incomodou ou confundiu?</h2><textarea class="field" id="i">${esc(R.incomodou)}</textarea>
      <p class="err" id="e" role="alert"></p>
      <button class="btn" id="go">Finalizar</button>`);
    root.querySelectorAll('[data-cf]').forEach((b) => (b.onclick = () => { R.confianca[+b.dataset.cf] = +b.dataset.v; b.parentNode.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); }));
    root.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => {
      const w = b.dataset.w, i = R.palavras.indexOf(w);
      if (i >= 0) R.palavras.splice(i, 1); else if (R.palavras.length < 5) R.palavras.push(w);
      root.querySelectorAll('[data-w]').forEach((x) => x.classList.toggle('on', R.palavras.includes(x.dataset.w)));
    }));
    root.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => { R.nps = +b.dataset.n; root.querySelectorAll('[data-n]').forEach((x) => x.classList.toggle('on', x === b)); }));
    document.getElementById('go').onclick = () => {
      R.gostou = document.getElementById('g').value.trim(); R.incomodou = document.getElementById('i').value.trim();
      const e = document.getElementById('e');
      if (R.confianca.some((v) => !v)) { e.textContent = 'Falta responder alguma frase de confiança.'; return; }
      if (!R.palavras.length) { e.textContent = 'Escolha pelo menos uma palavra.'; return; }
      if (R.nps == null) { e.textContent = 'Escolha uma nota de 0 a 10.'; return; }
      R.fim = new Date().toISOString();
      save(); sendPage();
    };
  }

  /* ---------- envio ---------- */
  function save() { try { const k = 'ut-resultados'; const all = JSON.parse(localStorage.getItem(k) || '{}'); all[R.id] = R; localStorage.setItem(k, JSON.stringify(all)); } catch (_) {} }
  const fileName = () => `teste-${(R.nome || 'participante').normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase()}-${R.id}.json`;
  async function code() {
    const s = JSON.stringify(R);
    try {
      if ('CompressionStream' in window) {
        const buf = await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
        let bin = ''; new Uint8Array(buf).forEach((b) => (bin += String.fromCharCode(b)));
        return 'UT1:' + btoa(bin);
      }
    } catch (_) {}
    return 'UT0:' + btoa(unescape(encodeURIComponent(s)));
  }

  function sendPage() {
    phase = 'send';
    page(`<span class="eyebrow">Fim do teste</span><h1>Muito obrigada!</h1>
      <p>Seu feedback ajuda muito a melhorar o app.</p>
      <p id="st" role="status"><b>Enviando suas respostas...</b></p>
      <div id="reserva" hidden>
        <button class="btn2" id="retry">Tentar enviar de novo</button>
        <p class="small" style="margin-top:18px">Se continuar sem enviar, mande o arquivo para quem te convidou:</p>
        <button class="btn" id="share">Enviar respostas pelo WhatsApp</button>
        <button class="btn2" id="dl" style="margin-top:10px">Baixar arquivo</button>
        <button class="btn2" id="cp" style="margin-top:10px">Copiar código das respostas</button>
        <p class="small" id="msg" role="status" style="margin-top:14px"></p>
      </div>`);
    const msg = (t) => (document.getElementById('msg').textContent = t);
    const blob = () => new Blob([JSON.stringify(R)], { type: 'application/json' });
    const enviar = async () => {
      const stEl = document.getElementById('st');
      stEl.innerHTML = '<b>Enviando suas respostas...</b>';
      try {
        if (R.enviado) throw 0;
        const fb = await import('./fb.js');
        await Promise.race([fb.salvar(R), new Promise((_, no) => setTimeout(() => no(new Error('tempo')), 15000))]);
        R.enviado = true; save();
        stEl.innerHTML = '<b>Respostas enviadas.</b> Pode fechar esta página.';
        document.getElementById('reserva').hidden = true;
      } catch (e) {
        if (R.enviado) { stEl.innerHTML = '<b>Respostas enviadas.</b> Pode fechar esta página.'; return; }
        stEl.innerHTML = '<b>Não consegui enviar automaticamente.</b> Verifique a internet e tente de novo.';
        document.getElementById('reserva').hidden = false;
      }
    };
    document.getElementById('retry').onclick = enviar;
    enviar();
    document.getElementById('share').onclick = async () => {
      const f = new File([blob()], fileName(), { type: 'application/json' });
      try {
        if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Respostas do teste' }); msg('Pronto, obrigado!'); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      try { const c = await code(); if (navigator.share) { await navigator.share({ text: c }); msg('Pronto, obrigado!'); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      download(); msg('Baixei o arquivo. Mande ele para quem te convidou.');
    };
    const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob()); a.download = fileName(); document.body.appendChild(a); a.click(); a.remove(); };
    document.getElementById('dl').onclick = () => { download(); msg('Arquivo baixado.'); };
    document.getElementById('cp').onclick = async () => {
      const c = await code();
      try { await navigator.clipboard.writeText(c); msg('Código copiado. Cole numa conversa com quem te convidou.'); }
      catch (_) { const t = document.createElement('textarea'); t.value = c; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); msg('Código copiado. Cole numa conversa com quem te convidou.'); }
    };
  }

  welcome();
})();
