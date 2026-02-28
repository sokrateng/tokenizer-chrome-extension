// ============================================================
// popup.js — Popup controller
// ============================================================
let prov = 'openai', model = 'gpt-4.1';

const $ = id => document.getElementById(id);

function renderProviders() {
  $('provRow').innerHTML = Object.entries(PROVIDERS).map(([pid, p]) =>
    `<button class="prov-btn${pid===prov?' active':''}" data-p="${pid}">${p.icon} ${p.name}</button>`
  ).join('');
  
  $('provRow').querySelectorAll('.prov-btn').forEach(btn => {
    btn.onclick = () => {
      prov = btn.dataset.p;
      const models = Object.keys(PROVIDERS[prov].models);
      model = models[0];
      renderProviders();
      renderModels();
      update();
      save();
    };
  });
}

function renderModels() {
  const p = PROVIDERS[prov];
  $('modelRow').innerHTML = Object.entries(p.models).map(([mid, m]) =>
    `<button class="model-btn${mid===model?' active':''}" data-m="${mid}">${m.name}</button>`
  ).join('');
  
  const m = p.models[model];
  $('priceInfo').innerHTML = `<span>Input: $${m.input}/1M</span><span>Output: $${m.output}/1M</span><span>Context: ${Tokenizer.fmtNum(m.ctx)}</span>`;
  
  $('modelRow').querySelectorAll('.model-btn').forEach(btn => {
    btn.onclick = () => {
      model = btn.dataset.m;
      renderModels();
      update();
      save();
    };
  });
}

function update() {
  const m = PROVIDERS[prov].models[model];
  const sysText = $('sysInp').value;
  const usrText = $('usrInp').value;
  
  const sysTk = Tokenizer.countTokens(sysText, m.enc);
  const usrTk = Tokenizer.countTokens(usrText, m.enc);
  const total = sysTk.count + usrTk.count;
  
  $('sysBadge').textContent = Tokenizer.fmtNum(sysTk.count);
  $('usrBadge').textContent = Tokenizer.fmtNum(usrTk.count);
  $('totalTokens').textContent = Tokenizer.fmtNum(total);
  $('charCount').textContent = Tokenizer.fmtNum(sysText.length + usrText.length);
  
  // Cost calculations (input only for this view)
  const cost1 = Tokenizer.calcCost(total, 0, m);
  $('costOne').textContent = Tokenizer.fmtCost(cost1.input);
  $('cost1k').textContent = Tokenizer.fmtCost(cost1.input * 1000);
  $('cost100k').textContent = Tokenizer.fmtCost(cost1.input * 100000);
}

function save() {
  if (chrome?.storage?.local) {
    chrome.storage.local.set({ prov, model, sys: $('sysInp').value, usr: $('usrInp').value });
  }
}

function load() {
  if (chrome?.storage?.local) {
    chrome.storage.local.get(['prov', 'model', 'sys', 'usr'], (data) => {
      if (data.prov) prov = data.prov;
      if (data.model && PROVIDERS[prov]?.models[data.model]) model = data.model;
      if (data.sys) $('sysInp').value = data.sys;
      if (data.usr) $('usrInp').value = data.usr;
      renderProviders();
      renderModels();
      update();
    });
  } else {
    renderProviders();
    renderModels();
    update();
  }
}

// Event listeners
$('sysInp').addEventListener('input', () => { update(); save(); });
$('usrInp').addEventListener('input', () => { update(); save(); });

$('openFull').addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('app.html') });
});

$('compareBtn').addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('app.html#compare') });
});

// Init
load();
