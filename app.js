// ============================================================
// app.js — Full-featured page controller
// ============================================================
let prov = 'openai', model = 'gpt-4.1', view = 'visual', srcTab = 'combined', sort = 'total';

const $ = id => document.getElementById(id);

const TC = [
  {bg:'#FF6B6B18',bd:'#FF6B6B',tx:'#FF6B6B'},{bg:'#4ECDC418',bd:'#4ECDC4',tx:'#4ECDC4'},
  {bg:'#45B7D118',bd:'#45B7D1',tx:'#45B7D1'},{bg:'#96E6A118',bd:'#96E6A1',tx:'#96E6A1'},
  {bg:'#DDA0DD18',bd:'#DDA0DD',tx:'#DDA0DD'},{bg:'#F7DC6F18',bd:'#F7DC6F',tx:'#F7DC6F'},
  {bg:'#BB8FCE18',bd:'#BB8FCE',tx:'#BB8FCE'},{bg:'#F0B27A18',bd:'#F0B27A',tx:'#F0B27A'},
  {bg:'#82E0AA18',bd:'#82E0AA',tx:'#82E0AA'},{bg:'#AED6F118',bd:'#AED6F1',tx:'#AED6F1'},
];

// ─── Render providers ───
function renderProv() {
  $('provTabs').innerHTML = Object.entries(PROVIDERS).map(([pid, p]) =>
    `<button class="prov-tab${pid===prov?' active':''}" data-p="${pid}">${p.icon} ${p.name}</button>`
  ).join('');
  $('provTabs').querySelectorAll('.prov-tab').forEach(btn => {
    btn.onclick = () => { prov = btn.dataset.p; model = Object.keys(PROVIDERS[prov].models)[0]; renderProv(); renderModels(); update(); };
  });
}

function renderModels() {
  const p = PROVIDERS[prov];
  $('modelTabs').innerHTML = Object.entries(p.models).map(([mid, m]) =>
    `<button class="model-tab${mid===model?' active':''}" data-m="${mid}">${m.name} <span style="color:#555;font-size:10px">$${m.input}</span></button>`
  ).join('');
  $('modelTabs').querySelectorAll('.model-tab').forEach(btn => {
    btn.onclick = () => { model = btn.dataset.m; renderModels(); update(); };
  });
  const m = p.models[model];
  $('encBadge').textContent = '🔤 ' + m.enc;
  $('provBadge').textContent = p.icon + ' ' + p.name + ' / ' + m.name;
}

// ─── View toggle ───
function renderViewTog() {
  const views = [['visual','🎨 Görsel'],['list','📋 Liste'],['raw','🔤 Ham']];
  $('viewTog').innerHTML = views.map(([v,l]) => 
    `<button class="${v===view?'active':''}" data-v="${v}">${l}</button>`
  ).join('');
  $('viewTog').querySelectorAll('button').forEach(btn => {
    btn.onclick = () => { view = btn.dataset.v; renderViewTog(); renderOutput(); };
  });
}

// ─── Source tabs ───
function renderSrcTabs() {
  const tabs = [['combined','🔗 Birleşik'],['system','🔧 System'],['user','💬 User']];
  $('srcTabs').innerHTML = tabs.map(([t,l]) =>
    `<button class="src-tab${t===srcTab?' active':''}" data-t="${t}">${l}</button>`
  ).join('');
  $('srcTabs').querySelectorAll('.src-tab').forEach(btn => {
    btn.onclick = () => { srcTab = btn.dataset.t; renderSrcTabs(); renderOutput(); };
  });
}

// ─── Main update ───
function update() {
  const m = PROVIDERS[prov].models[model];
  const sysText = $('sysInp').value;
  const usrText = $('usrInp').value;
  
  window._sysTk = Tokenizer.countTokens(sysText, m.enc);
  window._usrTk = Tokenizer.countTokens(usrText, m.enc);
  const total = window._sysTk.count + window._usrTk.count;
  
  $('sysBadge').textContent = Tokenizer.fmtNum(window._sysTk.count) + ' token';
  $('usrBadge').textContent = Tokenizer.fmtNum(window._usrTk.count) + ' token';
  
  // Stats grid
  $('statsGrid').innerHTML = [
    { v: Tokenizer.fmtNum(total), l: 'Toplam Token' },
    { v: Tokenizer.fmtNum(sysText.length + usrText.length), l: 'Karakter' },
    { v: window._sysTk.words + window._usrTk.words, l: 'Kelime' },
    { v: window._sysTk.lines + window._usrTk.lines, l: 'Satır' }
  ].map(s => `<div class="stat-card"><div class="sv">${s.v}</div><div class="sl">${s.l}</div></div>`).join('');
  
  // Cost calculations
  const cost = Tokenizer.calcCost(total, 0, m);
  $('costSection').innerHTML = `
    <h3>💰 Maliyet Tahmini (sadece input)</h3>
    <div class="cost-row"><span>Bu istek</span><span class="cv">${Tokenizer.fmtCost(cost.input)}</span></div>
    <div class="cost-row"><span>1.000 istek</span><span class="cv">${Tokenizer.fmtCost(cost.input * 1000)}</span></div>
    <div class="cost-row"><span>10.000 istek</span><span class="cv">${Tokenizer.fmtCost(cost.input * 10000)}</span></div>
    <div class="cost-row"><span>100.000 istek</span><span class="cv">${Tokenizer.fmtCost(cost.input * 100000)}</span></div>
    <div class="cost-row"><span>System prompt payı</span><span class="cv">${total > 0 ? ((window._sysTk.count / total) * 100).toFixed(1) : 0}%</span></div>
  `;
  
  renderOutput();
}

// ─── Render output ───
function renderOutput() {
  const m = PROVIDERS[prov].models[model];
  let tokens;
  if (srcTab === 'system') tokens = window._sysTk?.tokens || [];
  else if (srcTab === 'user') tokens = window._usrTk?.tokens || [];
  else tokens = [...(window._sysTk?.tokens || []), ...(window._usrTk?.tokens || [])];
  
  if (view === 'visual') {
    $('outArea').innerHTML = '<div class="token-vis">' + tokens.map((t, i) => {
      const c = TC[i % TC.length];
      const display = t.text.replace(/\n/g, '↵').replace(/ /g, '·');
      return `<span class="token" style="background:${c.bg};border:1px solid ${c.bd}40;color:${c.tx}" title="Token ${i}: '${t.text.replace(/'/g,"\\'")}'">${display}</span>`;
    }).join('') + '</div>';
  } else if (view === 'list') {
    $('outArea').innerHTML = '<table style="width:100%;font-size:11px;font-family:monospace"><tr style="color:#555"><th style="text-align:left;padding:4px">#</th><th style="text-align:left;padding:4px">Token</th><th style="text-align:left;padding:4px">Chars</th></tr>' +
      tokens.map((t, i) => {
        const c = TC[i % TC.length];
        return `<tr><td style="padding:3px;color:#555">${i}</td><td style="padding:3px;color:${c.tx}">${t.text.replace(/</g,'&lt;').replace(/\n/g,'↵').replace(/ /g,'·')}</td><td style="padding:3px;color:#555">${t.text.length}</td></tr>`;
      }).join('') + '</table>';
  } else {
    $('outArea').innerHTML = `<pre style="font-size:11px;color:#888;white-space:pre-wrap">${JSON.stringify(tokens.map(t => t.text), null, 2)}</pre>`;
  }
}

// ─── Compare Modal ───
function openCompare() {
  const m = PROVIDERS[prov].models[model];
  const sysText = $('sysInp').value;
  const usrText = $('usrInp').value;
  const allModels = getAllModels();
  
  const results = allModels.map(am => {
    const tk = Tokenizer.countTokens(sysText + usrText, am.enc);
    const cost = Tokenizer.calcCost(tk.count, 0, am);
    return { ...am, tokens: tk.count, costOne: cost.input, cost1k: cost.input * 1000, cost100k: cost.input * 100000 };
  });
  
  // Sort
  const sortKey = sort === 'input' ? 'input' : sort === 'output' ? 'output' : 'costOne';
  results.sort((a, b) => a[sortKey] - b[sortKey]);
  
  const maxCost = Math.max(...results.map(r => r.costOne));
  const minCost = Math.min(...results.map(r => r.costOne));
  
  $('cmpSummary').textContent = `${Tokenizer.fmtNum(results[0].tokens)} token ile ${results.length} model karşılaştırması`;
  
  // Sort buttons
  const sorts = [['total','Toplam'],['input','Input Fiyat'],['output','Output Fiyat']];
  $('sortBtns').innerHTML = sorts.map(([s,l]) =>
    `<button class="sort-btn${s===sort?' active':''}" data-s="${s}">${l}</button>`
  ).join('');
  $('sortBtns').querySelectorAll('.sort-btn').forEach(btn => {
    btn.onclick = () => { sort = btn.dataset.s; openCompare(); };
  });
  
  // Body
  $('cmpBody').innerHTML = 
    '<div class="cmp-row header"><span>Model</span><span>Maliyet Barı</span><span>Bu İstek</span><span>1K İstek</span><span>100K İstek</span></div>' +
    results.map(r => {
      const pct = maxCost > 0 ? (r.costOne / maxCost * 100) : 0;
      const isActive = r.pid === prov && r.mid === model;
      const barColor = r.costOne === minCost ? 'var(--green)' : r.costOne === maxCost ? 'var(--red)' : 'var(--teal)';
      return `<div class="cmp-row" style="${isActive ? 'background:#4ECDC410;border-radius:6px' : ''}">
        <span class="cmp-name">${r.icon} <strong>${r.name}</strong></span>
        <span class="cmp-bar-bg"><span class="cmp-bar" style="width:${pct}%;background:${barColor};display:block"></span></span>
        <span style="color:var(--yellow)">${Tokenizer.fmtCost(r.costOne)}</span>
        <span style="color:#888">${Tokenizer.fmtCost(r.cost1k)}</span>
        <span style="color:#888">${Tokenizer.fmtCost(r.cost100k)}</span>
      </div>`;
    }).join('');
  
  // Footer
  const cheapest = results[0];
  const expensive = results[results.length - 1];
  const savingsPct = expensive.costOne > 0 ? ((1 - cheapest.costOne / expensive.costOne) * 100).toFixed(1) : 0;
  $('cmpFt').innerHTML = `
    <div class="ft-card cheapest"><div class="fv">${cheapest.icon} ${cheapest.name}</div><div class="fl">En Ucuz — ${Tokenizer.fmtCost(cheapest.costOne)}/istek</div></div>
    <div class="ft-card expensive"><div class="fv">${expensive.icon} ${expensive.name}</div><div class="fl">En Pahalı — ${Tokenizer.fmtCost(expensive.costOne)}/istek</div></div>
    <div class="ft-card savings"><div class="fv">${savingsPct}%</div><div class="fl">Tasarruf Potansiyeli</div></div>
  `;
  
  $('overlay').classList.add('show');
}

// ─── Events ───
$('sysInp').addEventListener('input', update);
$('usrInp').addEventListener('input', update);
$('clrSys').addEventListener('click', () => { $('sysInp').value = ''; update(); });
$('clrUsr').addEventListener('click', () => { $('usrInp').value = ''; update(); });
$('compareBtn').addEventListener('click', openCompare);
$('closeCompare').addEventListener('click', () => $('overlay').classList.remove('show'));
$('overlay').addEventListener('click', e => { if (e.target === $('overlay')) $('overlay').classList.remove('show'); });

// ─── Init ───
renderProv();
renderModels();
renderViewTog();
renderSrcTabs();
update();

// Open compare if hash
if (location.hash === '#compare') setTimeout(openCompare, 300);
