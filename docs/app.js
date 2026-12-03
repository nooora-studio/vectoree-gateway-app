/* VECTOREE GATEWAY — 可点原型（纯前端 · 全部假数据 · 不写文件 · 不发请求） */
(function () {
  'use strict';

  /* ---------- 假数据 ---------- */
  var GW = [
    { id: 'hk-1', url: 'gateway.vectoree.net/v1', lat: 182 },
    { id: 'sg-1', url: 'sg.gateway.vectoree.net/v1', lat: 256 },
    { id: 'us-1', url: 'us.gateway.vectoree.net/v1', lat: 431 }
  ];
  var MODELS = [
    ['claude-sonnet-4.5', ''], ['claude-opus-4.5', '贵'], ['claude-haiku-4.5', '快'],
    ['gpt-5', ''], ['gpt-5-mini', '快'],
    ['gemini-2.5-pro', ''], ['gemini-2.5-flash', '快'],
    ['deepseek-v3.2', '省'], ['deepseek-r1', ''],
    ['kimi-k2', '']
  ];
  /* 模型库：完整 ID 与用量页前 7 个对齐，再补常见模型；vectoree/auto 置顶 */
  var CATALOG = [
    { id: 'vectoree/auto', short: 'vectoree/auto', prov: 'vectoree', vendor: 'Vectoree', auto: true,
      tags: ['自动路由'], inP: null, outP: null, cacheP: null, ctx: '—', ins: null, out: null, reason: null,
      blurb: '自动路由 · 从候选里挑一个。网关在当前可用候选中做路由，具体策略由网关决定。',
      maxOut: '—', about: '不指定具体模型，由网关从当前可用的候选里挑一个。具体落到哪一个由网关决定，这里不承诺策略，也不给出固定价格。' },
    { id: 'anthropic/claude-sonnet-4.5', short: 'claude-sonnet-4.5', prov: 'anthropic', vendor: 'Anthropic',
      tags: ['代码', '推理', '长上下文'], inP: 3, outP: 15, cacheP: 0.3, ctx: '200K', ins: ['文本'], out: '文本',
      reason: [{ label: 'NONE' }, { label: 'MINIMAL' }, { label: 'LOW' }, { label: 'MEDIUM', isDefault: true }, { label: 'HIGH' }],
      blurb: '日常编码与分析的主力，平衡速度与质量。',
      maxOut: '64K', about: '适合日常写代码、改代码、读代码和一般分析。对大多数编程任务够用，速度和效果比较均衡，没有同系列更高档那么贵。' },
    { id: 'anthropic/claude-opus-4.5', short: 'claude-opus-4.5', prov: 'anthropic', vendor: 'Anthropic',
      tags: ['推理', '长上下文', '代码'], inP: 8, outP: 30, cacheP: 0.8, ctx: '200K', ins: ['文本'], out: '文本',
      reason: [{ label: 'NONE' }, { label: 'MINIMAL' }, { label: 'LOW' }, { label: 'MEDIUM' }, { label: 'HIGH', isDefault: true }],
      blurb: '更重的推理与复杂任务，单价更高。',
      maxOut: '32K', about: '更适合需要多步推理、复杂设计或仔细审查的任务。同样能写代码，但单价更高，响应通常也更慢。' },
    { id: 'anthropic/claude-haiku-4.5', short: 'claude-haiku-4.5', prov: 'anthropic', vendor: 'Anthropic',
      tags: ['快速', '代码'], inP: 1, outP: 5, cacheP: 0.1, ctx: '200K', ins: ['文本'], out: '文本', reason: null,
      blurb: '低延迟、适合短轮次与补全。',
      maxOut: '16K', about: '适合补全、短问答和需要更快返回的轮次。复杂推理和长任务不如同系列更高档。' },
    { id: 'openai/gpt-5', short: 'gpt-5', prov: 'openai', vendor: 'OpenAI',
      tags: ['代码', '推理'], inP: 4, outP: 16, cacheP: 0.4, ctx: '256K', ins: ['文本'], out: '文本',
      reason: [{ label: 'MINIMAL' }, { label: 'LOW' }, { label: 'MEDIUM', isDefault: true }, { label: 'HIGH' }, { label: 'XHIGH' }],
      blurb: '通用对话与编码。',
      maxOut: '32K', about: '通用对话、写作和编程都可以。在网关里作为 OpenAI 的主力档使用。' },
    { id: 'openai/gpt-5-mini', short: 'gpt-5-mini', prov: 'openai', vendor: 'OpenAI',
      tags: ['快速'], inP: 0.8, outP: 3.2, cacheP: 0.08, ctx: '128K', ins: ['文本'], out: '文本', reason: null,
      blurb: '更轻量的 GPT-5 档，适合高频短请求。',
      maxOut: '16K', about: '更轻、单价更低的一档，适合高频短请求。重推理或很长的上下文，建议用更高档。' },
    { id: 'google/gemini-2.5-pro', short: 'gemini-2.5-pro', prov: 'google', vendor: 'Google',
      tags: ['多模态', '长上下文', '推理'], inP: 2.5, outP: 15, cacheP: 0.25, ctx: '1M', ins: ['文本', '图像'], out: '文本',
      reason: [{ label: 'NONE' }, { label: 'LOW' }, { label: 'MEDIUM', isDefault: true }, { label: 'HIGH' }],
      blurb: '长上下文与多模态理解。',
      maxOut: '64K', about: '上下文窗口大，能处理很长的材料，也支持图像等输入。适合需要读大量上下文或带图的任务。' },
    { id: 'google/gemini-2.5-flash', short: 'gemini-2.5-flash', prov: 'google', vendor: 'Google',
      tags: ['快速', '多模态', '长上下文'], inP: 0.3, outP: 2.5, cacheP: 0.03, ctx: '1M', ins: ['文本', '图像'], out: '文本', reason: null,
      blurb: '同系列的快速档。',
      maxOut: '64K', about: '同系列的快速档，同样支持长上下文和多模态。效果通常不及 Pro，更看重返回速度和单价。' },
    { id: 'deepseek/deepseek-v3.2', short: 'deepseek-v3.2', prov: 'deepseek', vendor: 'DeepSeek',
      tags: ['代码', '快速'], inP: 0.28, outP: 1.2, cacheP: 0.028, ctx: '128K', ins: ['文本'], out: '文本', reason: null,
      blurb: '编码与通用任务，单价较低。',
      maxOut: '8K', about: '主要用于代码和一般文本，单价较低。不作为多模态模型使用。' },
    { id: 'deepseek/deepseek-r1', short: 'deepseek-r1', prov: 'deepseek', vendor: 'DeepSeek',
      tags: ['推理'], inP: 0.55, outP: 2.2, cacheP: 0.055, ctx: '128K', ins: ['文本'], out: '文本',
      reason: [{ label: 'LOW' }, { label: 'MEDIUM' }, { label: 'HIGH', isDefault: true }],
      blurb: '偏推理的 DeepSeek 档。',
      maxOut: '32K', about: '偏推理，适合需要逐步分析的问题。响应可能更长，不强调多模态。' },
    { id: 'moonshot/kimi-k2', short: 'kimi-k2', prov: 'moonshot', vendor: 'Moonshot',
      tags: ['长上下文', '代码'], inP: 0.6, outP: 2.5, cacheP: 0.06, ctx: '256K', ins: ['文本'], out: '文本', reason: null,
      blurb: '长上下文编码与阅读。',
      maxOut: '16K', about: '适合较长文档的阅读和编码。按文本模型使用，上下文窗口较大。' },
  ];
  var VENDORS = [
    { id: '', name: '全部' },
    { id: 'vectoree', name: 'Vectoree' },
    { id: 'anthropic', name: 'Anthropic' },
    { id: 'openai', name: 'OpenAI' },
    { id: 'google', name: 'Google' },
    { id: 'deepseek', name: 'DeepSeek' },
    { id: 'moonshot', name: 'Moonshot' }
  ];

  function modelSlug(m) { return m.id.replace(/\//g, '-'); }
  function catalogBySlug(slug) {
    slug = decodeURIComponent(slug || '');
    return CATALOG.filter(function (m) { return modelSlug(m) === slug || m.id === slug || m.short === slug; })[0] || null;
  }
  function catalogOf(id) {
    id = id || '';
    return CATALOG.filter(function (m) { return m.short === id || m.id === id; })[0] || null;
  }
  function modelUse(short) {
    var on = onList(), pool = on.length ? on : TOOLS;
    var n = pool.filter(function (t) { return S.tools[t.id].model === short; }).length;
    if (!n) return '';
    return n === pool.length ? 'all' : 'some';
  }
  function filteredCatalog() {
    var q = (S.q || '').trim().toLowerCase(), v = S.vendor || '';
    return CATALOG.filter(function (m) {
      if (v && m.prov !== v) return false;
      if (!q) return true;
      var hay = (m.id + ' ' + m.short + ' ' + m.vendor + ' ' + m.tags.join(' ') + ' ' + (m.blurb || '')).toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }

  var TOOLS = [
    { id: 'cursor', name: 'Cursor', path: '~/.cursor/mcp' },
    { id: 'claude', name: 'Claude Code', path: '~/.claude/settings.json' },
    { id: 'codex', name: 'Codex', path: '~/.codex/config.toml' }
  ];
  var USE = { cursor: 7.1, claude: 5.3, codex: 1.2 };
  var LIMIT_DAY = 50, LIMIT_WEEK = 350, WEEK_K = 5.6;
  var VMAX = 500;

  /* ---------- 状态 ---------- */
  function freshState(empty) {
    return {
      screen: 'gate',
      keyTail: sessionStorage.getItem('vg-key') || 'a3f9',
      tools: {
        cursor: { on: !empty, model: 'claude-sonnet-4.5' },
        claude: { on: !empty, model: 'claude-sonnet-4.5' },
        codex: { on: false, model: 'gpt-5' }
      },
      gw: 0,
      menu: null,
      range: 'today',
      q: '',
      vendor: '',
      openM: null,
      tested: false,
      probe: { cursor: { st: 'idle' }, claude: { st: 'idle' }, codex: { st: 'idle' } },
      speed: { status: 'idle', rows: null, best: 0 },
      lastRows: [
        { id: 'hk-1', ms: 182, st: 'ok' }, { id: 'sg-1', ms: 256, st: 'ok' }, { id: 'us-1', ms: 431, st: 'ok' }
      ]
    };
  }
  var S = freshState(location.search.indexOf('empty') >= 0);
  function loggedIn() { return !!sessionStorage.getItem('vg-in'); }
  function routeFromHash() {
    var h = location.hash || '';
    if (!loggedIn() || h === '#/login') return 'gate';
    if (h === '#/usage') return 'usage';
    if (h.indexOf('#/models/') === 0) return 'model';
    if (h === '#/models') return 'models';
    return 'main';
  }
  function go(h) { if (location.hash === h) { route(); } else { location.hash = h; } }
  function route() {
    var h = location.hash || '';
    if (!loggedIn() && h && h !== '#/login') { sessionStorage.setItem('vg-next', h); history.replaceState(null, '', '#/login'); h = '#/login'; }
    if (loggedIn() && (!h || h === '#/login' && false)) { history.replaceState(null, '', '#/app'); h = '#/app'; }
    if (S.speed.status === 'done' && h !== '#/speed') { S.speed = { status: 'idle', rows: null, best: S.speed.best }; }
    S.screen = routeFromHash(); S.menu = null; render();
    if (S.screen === 'main' && h === '#/speed') {
      var p = $('#p-speed'); if (p) { p.scrollIntoView({ block: 'nearest' }); p.classList.add('flash'); }
    }
    if (S.screen === 'usage' || S.screen === 'models' || S.screen === 'model') window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  var needleV = GW[0].lat;
  var lastTime = '12-03 14:52';
  function nowStr() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }


  /* ---------- 用量数据集（假，但跨维度自洽：先定「工具×模型」花费，再按渠道拆，其余全是汇总） ---------- */
  var UM = [
    { id: 'anthropic/claude-sonnet-4.5', prov: 'anthropic', price: 5.8, avg: 9200, c: '#111111' },
    { id: 'anthropic/claude-opus-4.5', prov: 'anthropic', price: 12, avg: 11500, c: '#3D3D38' },
    { id: 'anthropic/claude-haiku-4.5', prov: 'anthropic', price: 1.6, avg: 3900, c: '#66665E' },
    { id: 'openai/gpt-5', prov: 'openai', price: 5.6, avg: 10200, c: '#85857A' },
    { id: 'openai/gpt-5-mini', prov: 'openai', price: 1.1, avg: 4400, c: '#A8A89C' },
    { id: 'google/gemini-2.5-pro', prov: 'google', price: 4.6, avg: 8400, c: '#C6C6B8' },
    { id: 'deepseek/deepseek-v3.2', prov: 'deepseek', price: 0.65, avg: 6800, c: '#DDDDD1' }
  ];
  var NODE_SHARE = { // hk / sg / us
    anthropic: [60, 25, 15], openai: [45, 20, 35], google: [55, 30, 15], deepseek: [70, 30, 0]
  };
  var NODE_META = [
    { id: 'hk-1', url: 'gateway.vectoree.net/v1', ok: 99.94 },
    { id: 'sg-1', url: 'sg.gateway.vectoree.net/v1', ok: 99.87 },
    { id: 'us-1', url: 'us.gateway.vectoree.net/v1', ok: 99.71 }
  ];
  var UL = { today: 2000, week: 14000, month: 60000 }; // 额度（美分）：$20 / 天 · $140 / 周 · $600 / 月
  var URANGE = { today: '今日', week: '近 7 天', month: '近 30 天' };
  // 花费矩阵（美元）：工具 → 模型 → 金额
  var MX = {
    today: {
      cursor: { 'anthropic/claude-sonnet-4.5': 1.36, 'anthropic/claude-opus-4.5': 0.60, 'google/gemini-2.5-pro': 0.40, 'deepseek/deepseek-v3.2': 0.24, 'anthropic/claude-haiku-4.5': 0.24 },
      claude: { 'anthropic/claude-sonnet-4.5': 1.24, 'anthropic/claude-opus-4.5': 0.68, 'anthropic/claude-haiku-4.5': 0.20 },
      codex: { 'openai/gpt-5': 0.32, 'openai/gpt-5-mini': 0.16 }
    },
    week: {
      cursor: { 'anthropic/claude-sonnet-4.5': 8.52, 'anthropic/claude-opus-4.5': 3.56, 'google/gemini-2.5-pro': 2.48, 'deepseek/deepseek-v3.2': 1.24, 'anthropic/claude-haiku-4.5': 1.12 },
      claude: { 'anthropic/claude-sonnet-4.5': 7.04, 'anthropic/claude-opus-4.5': 3.76, 'anthropic/claude-haiku-4.5': 1.00 },
      codex: { 'openai/gpt-5': 2.72, 'openai/gpt-5-mini': 0.76 }
    },
    month: {
      cursor: { 'anthropic/claude-sonnet-4.5': 36.96, 'anthropic/claude-opus-4.5': 15.24, 'google/gemini-2.5-pro': 11.00, 'deepseek/deepseek-v3.2': 5.68, 'anthropic/claude-haiku-4.5': 4.72 },
      claude: { 'anthropic/claude-sonnet-4.5': 28.48, 'anthropic/claude-opus-4.5': 17.44, 'anthropic/claude-haiku-4.5': 4.16 },
      codex: { 'openai/gpt-5': 12.60, 'openai/gpt-5-mini': 3.32 }
    }
  };
  function modelOf(id) { return UM.filter(function (m) { return m.id === id; })[0]; }
  // 汇总：返回 {cells[], total{cents,tok,req}, byModel{}, byNode[], byTool{}}
  function agg(range) {
    var cells = [], mx = MX[range];
    TOOLS.forEach(function (t) {
      if (range === 'today' && !S.tools[t.id].on) return; // 今日：只算当前已接入的工具
      Object.keys(mx[t.id]).forEach(function (mid) {
        var cents = Math.round(mx[t.id][mid] * 100), m = modelOf(mid), sh = NODE_SHARE[m.prov];
        var sg = Math.round(cents * sh[1] / 100), us = Math.round(cents * sh[2] / 100), hk = cents - sg - us;
        [hk, sg, us].forEach(function (c, ni) {
          if (!c) return;
          var tok = Math.round(c / 100 / m.price * 1e6), req = Math.max(1, Math.round(tok / m.avg));
          cells.push({ tool: t.id, model: mid, node: ni, cents: c, tok: tok, req: req });
        });
      });
    });
    function sum(list) { return list.reduce(function (a, c) { a.cents += c.cents; a.tok += c.tok; a.req += c.req; return a; }, { cents: 0, tok: 0, req: 0 }); }
    var out = { cells: cells, total: sum(cells), byModel: [], byNode: [], byTool: [] };
    UM.forEach(function (m) { var a = sum(cells.filter(function (c) { return c.model === m.id; })); if (a.cents) { a.id = m.id; a.m = m; out.byModel.push(a); } });
    out.byModel.sort(function (a, b) { return b.cents - a.cents; });
    NODE_META.forEach(function (n, i) { var a = sum(cells.filter(function (c) { return c.node === i; })); a.id = n.id; a.meta = n; a.lat = GW[i].lat; out.byNode.push(a); });
    TOOLS.forEach(function (t) {
      var cs = cells.filter(function (c) { return c.tool === t.id; }), a = sum(cs); a.id = t.id; a.t = t;
      a.models = UM.map(function (m) { return { m: m, cents: sum(cs.filter(function (c) { return c.model === m.id; })).cents }; }).filter(function (x) { return x.cents; });
      out.byTool.push(a);
    });
    return out;
  }
  function yuan(c) { return '$' + (c / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fmtTok(n) { return n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n); }
  function fmtNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function pctOf(a, b) { return b ? a / b * 100 : 0; }
  // 趋势：按总花费分摊到各柱（确定性伪随机，合计与总花费一致）
  function trend(range, totalCents) {
    var now = new Date(), n, labels = [], active;
    if (range === 'today') { n = 24; active = now.getHours() + 1; }
    else { n = range === 'week' ? 7 : 30; active = n; }
    for (var i = 0; i < n; i++) {
      if (range === 'today') labels.push((i < 10 ? '0' : '') + i);
      else { var d = new Date(now.getTime() - (n - 1 - i) * 864e5); labels.push((d.getMonth() + 1) + '/' + d.getDate()); }
    }
    var seed = range === 'today' ? 7 : range === 'week' ? 13 : 29, w = [], tw = 0, k;
    for (k = 0; k < active; k++) {
      seed = (seed * 9301 + 49297) % 233280; var r = seed / 233280, base = 0.45 + r;
      if (range === 'today') { var h = k; base *= (h < 7 ? 0.15 : (h >= 9 && h <= 11) || (h >= 14 && h <= 17) ? 1.5 : 0.9); }
      else if (range === 'week' || range === 'month') { var dow = new Date(now.getTime() - (n - 1 - k) * 864e5).getDay(); if (dow === 0 || dow === 6) base *= 0.35; }
      w.push(base); tw += base;
    }
    var vals = [], used = 0;
    for (k = 0; k < n; k++) {
      if (k >= active) { vals.push(0); continue; }
      var v = k === active - 1 ? totalCents - used : Math.round(totalCents * w[k] / tw);
      vals.push(v); used += v;
    }
    return { vals: vals, labels: labels, active: active };
  }

  /* ---------- 小工具 ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var toastTimer;
  function toast(msg) {
    var t = $('#toast'); t.textContent = '> ' + msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }
  function onList() { return TOOLS.filter(function (t) { return S.tools[t.id].on; }); }
  function curLat() { return GW[S.gw].lat; }
  function showLat() { return onList().length > 0 || S.tested; }

  /* ---------- 三个 logo（单色内联 SVG，近似画法） ---------- */
  function logo(id) {
    var I = '#111', b = '';
    if (id === 'cursor') {
      b = '<polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="none" stroke="' + I + '" stroke-width="2"/>' +
        '<polygon points="12,12 21,7 21,17 12,22" fill="' + I + '"/>' +
        '<polyline points="3,7 12,12 21,7" fill="none" stroke="' + I + '" stroke-width="2"/>';
    } else if (id === 'claude') {
      for (var k = 0; k < 12; k++) {
        var a = k * Math.PI / 6, L = k % 2 === 0 ? 10.5 : 8;
        b += '<line x1="' + (12 + 3.2 * Math.cos(a)).toFixed(2) + '" y1="' + (12 + 3.2 * Math.sin(a)).toFixed(2) +
          '" x2="' + (12 + L * Math.cos(a)).toFixed(2) + '" y2="' + (12 + L * Math.sin(a)).toFixed(2) +
          '" stroke="' + I + '" stroke-width="2" stroke-linecap="round"/>';
      }
    } else {
      for (var j = 0; j < 6; j++) {
        b += '<ellipse cx="12" cy="6.6" rx="3.5" ry="5.4" fill="none" stroke="' + I + '" stroke-width="1.7" transform="rotate(' + (j * 60) + ' 12 12)"/>';
      }
    }
    return '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">' + b + '</svg>';
  }

  /* ---------- 唯一的表盘：延迟 0–500ms ---------- */
  var CX = 118, CY = 104, R = 78, BW = 4;
  function pol(r, deg) { var a = deg * Math.PI / 180; return [CX + r * Math.cos(a), CY - r * Math.sin(a)]; }
  function arc(r, v0, v1) {
    var a0 = 180 - 180 * v0 / VMAX, a1 = 180 - 180 * v1 / VMAX, p0 = pol(r, a0), p1 = pol(r, a1);
    return 'M' + p0[0].toFixed(2) + ',' + p0[1].toFixed(2) + ' A' + r + ',' + r + ' 0 0 1 ' + p1[0].toFixed(2) + ',' + p1[1].toFixed(2);
  }
  function pinsSVG(rows) {
    var out = '';
    (rows || []).forEach(function (r) {
      if (r.st !== 'ok' || !/^(hk|sg|us)-1$/.test(r.id)) return;
      var p = pol(R - BW / 2 - 8, 180 - 180 * r.ms / VMAX);
      out += '<rect x="' + (p[0] - 3.5).toFixed(1) + '" y="' + (p[1] - 3.5).toFixed(1) + '" width="7" height="7" fill="' +
        (r.best ? '#D8FF00' : '#F1F1E8') + '" stroke="#111" stroke-width="1.5"/>';
    });
    return out;
  }
  function gaugeSVG(rows) {
    var s = '<svg id="gauge" width="236" height="152" viewBox="0 0 236 152" role="img" aria-label="延迟表盘">';
    s += '<path d="' + arc(R + BW / 2 + 1.5, 0, VMAX) + '" stroke="#111" stroke-width="1" fill="none"/>';
    s += '<path d="' + arc(R - BW / 2 - 1.5, 0, VMAX) + '" stroke="#111" stroke-width="1" fill="none"/>';
    s += '<path d="' + arc(R, 0, VMAX) + '" stroke="#CFCFC2" stroke-width="' + BW + '" fill="none"/>';
    s += '<path d="' + arc(R, 0, 200) + '" stroke="#D8FF00" stroke-width="' + BW + '" fill="none"/>';
    [0, 200].forEach(function (v) {
      var a = 180 - 180 * v / VMAX, p0 = pol(R - BW / 2 - 1.5, a), p1 = pol(R + BW / 2 + 1.5, a);
      s += '<line x1="' + p0[0].toFixed(1) + '" y1="' + p0[1].toFixed(1) + '" x2="' + p1[0].toFixed(1) + '" y2="' + p1[1].toFixed(1) + '" stroke="#111" stroke-width="1.5"/>';
    });
    for (var i = 0; i <= 50; i++) {
      var maj = i % 10 === 0, a2 = 180 - 180 * i / 50, ri = R + BW / 2 + 3, ro = ri + (maj ? 5 : 3);
      var q0 = pol(ri, a2), q1 = pol(ro + (maj ? 4 : 1), a2);
      s += '<line x1="' + q0[0].toFixed(1) + '" y1="' + q0[1].toFixed(1) + '" x2="' + q1[0].toFixed(1) + '" y2="' + q1[1].toFixed(1) + '" stroke="#111" stroke-width="' + (maj ? 1.5 : 1) + '"/>';
    }
    for (var l = 0; l <= 5; l++) {
      var lp = pol(R + BW / 2 + 22, 180 - 36 * l);
      s += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 3).toFixed(1) + '" text-anchor="middle" font-size="9" fill="#85857A" style="font-family:var(--mono)">' + (l * 100) + '</text>';
    }
    s += '<g id="pins">' + pinsSVG(rows) + '</g>';
    var tipLen = R - BW / 2 - 14, deg = needleV / VMAX * 180 - 90;
    s += '<g id="needle" style="transform-origin:' + CX + 'px ' + CY + 'px;transform:rotate(' + deg.toFixed(1) + 'deg)">' +
      '<line x1="' + CX + '" y1="' + (CY + 10) + '" x2="' + CX + '" y2="' + (CY - tipLen) + '" stroke="#111" stroke-width="1.6"/></g>';
    s += '<circle cx="' + CX + '" cy="' + CY + '" r="4" fill="#111"/><circle cx="' + CX + '" cy="' + CY + '" r="1.3" fill="#F1F1E8"/>';
    s += '<text id="gval" x="' + CX + '" y="' + (CY + 30) + '" text-anchor="middle" font-size="19" font-weight="600" fill="#111" style="font-family:var(--mono)">' + Math.round(needleV) + '</text>';
    s += '<text x="' + CX + '" y="' + (CY + 44) + '" text-anchor="middle" font-size="9" fill="#85857A" style="font-family:var(--mono)">ms · 当前网关</text>';
    return s + '</svg>';
  }
  var tweenId = 0;
  function setNeedle(v, text) {
    needleV = v;
    var n = $('#needle'); if (n) n.style.transform = 'rotate(' + (v / VMAX * 180 - 90).toFixed(1) + 'deg)';
    var g = $('#gval'); if (!g) return;
    var from = parseFloat(g.textContent) || 0, to = v, t0 = performance.now(), id = ++tweenId;
    if (text) { g.textContent = text; return; }
    (function step(now) {
      if (id !== tweenId) return;
      var k = Math.min(1, (now - t0) / 520), e = 1 - Math.pow(1 - k, 3);
      var el = $('#gval'); if (!el) return;
      el.textContent = Math.round(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- 视图片段 ---------- */
  function ddMenu(kind, cur) {
    var items = '';
    if (kind === 'gw') {
      GW.forEach(function (g, i) {
        items += '<div data-act="pick-gw" data-v="' + i + '"' + (i === S.gw ? ' class="s"' : '') + '><span>' + g.url + '</span><small>' + g.id + (i === S.gw ? ' ✓' : '') + '</small></div>';
      });
      items += '<div data-act="pick-gw" data-v="custom"><span>自定义地址…</span><small>手填</small></div>';
    } else {
      var seen = {};
      function addM(id, tag) {
        if (seen[id]) return; seen[id] = 1;
        items += '<div data-act="pick-model" data-k="' + kind + '" data-v="' + id + '"' + (id === cur ? ' class="s"' : '') + '><span>' + id + '</span>' +
          (tag ? '<small>' + tag + '</small>' : (id === cur ? '<small>✓</small>' : '')) + '</div>';
      }
      if (cur) addM(cur, cur === 'vectoree/auto' ? '自动' : '');
      MODELS.forEach(function (m) { addM(m[0], m[1]); });
      addM('vectoree/auto', '自动');
      items += '<div data-act="models"><span>浏览全部模型</span><small>模型库 →</small></div>';
    }
    return '<div class="menu mono" role="listbox">' + items + '</div>';
  }
  function globalModel() {
    var on = onList(); if (!on.length) return null;
    var m = S.tools[on[0].id].model;
    return on.every(function (t) { return S.tools[t.id].model === m; }) ? m : '混合 · ' + on.length + ' 个工具';
  }
  function title(acct) {
    return '<div class="title mono"><div class="wm up" data-act="home" style="cursor:pointer"><svg class="vee" width="26" height="28" viewBox="36 10 168 184" aria-label="Vectoree Vee" role="img"><rect x="72" y="82" width="120" height="108" fill="#101010"/><rect x="40" y="112" width="20" height="40" fill="#101010"/><rect x="180" y="112" width="20" height="40" fill="#101010"/><rect x="114" y="40" width="12" height="32" fill="#101010"/><rect x="106" y="16" width="28" height="24" fill="#D8FF00" stroke="#101010" stroke-width="6"/><rect x="60" y="70" width="120" height="108" fill="#D8FF00" stroke="#101010" stroke-width="8"/><rect x="88" y="106" width="20" height="30" fill="#101010"/><rect x="132" y="106" width="20" height="30" fill="#101010"/><rect x="108" y="152" width="24" height="8" fill="#101010"/></svg><b style="font-weight:700">VECTOREE GATEWAY</b> <span>v0.1</span></div><div class="acct">' +
      (acct ? '<span>KEY <b>sk-…' + esc(S.keyTail) + '</b></span><span>员工 · 组织钱包</span><u data-act="logout" style="cursor:pointer">退出</u>' : '') + '</div></div>';
  }
  function statusStrip() {
    var on = onList(), off = on.length === 0, n = on.length, g = GW[S.gw], gm = globalModel();
    var leds = '<span>' + [0, 1, 2].map(function (i) { return '<i' + (i < n ? ' class="on"' : '') + '></i>'; }).join('') + '</span>' +
      '<em style="font-style:normal">' + (off ? '0 / 3' : on.map(function (t) { return t.name.toUpperCase(); }).join(' · ')) + '</em>';
    var showL = showLat();
    var pos = Math.min(100, curLat() / VMAX * 100);
    return '<div class="status">' +
      '<div class="cell" style="width:240px"><div class="lbl mono up">状态</div><div class="big"><span class="led' + (off ? ' off' : '') + '"></span>' + (off ? '未接入' : '已接入 ' + n + '/3') + '</div><div class="sub mono ledrow">' + leds + '</div></div>' +
      '<div class="cell"><div class="lbl mono up">网关</div><div class="dd"><div class="sel mono' + (S.menu === 'gw' ? ' open' : '') + '" data-act="menu" data-m="gw" tabindex="0" style="min-width:210px">' + g.url + '</div>' + (S.menu === 'gw' ? ddMenu('gw') : '') + '</div></div>' +
      '<div class="cell"><div class="lbl mono up">模型 <span class="mlink" data-act="models">模型库 →</span></div><div class="dd"><div class="sel mono' + (S.menu === 'model' ? ' open' : '') + (off ? ' dim' : '') + '" data-act="menu" data-m="model" tabindex="0" style="min-width:190px">' + (gm || '— 未选择 —') + '</div>' + (S.menu === 'model' ? ddMenu('all', gm) : '') + '</div></div>' +
      '<div class="cell lat"><div class="lbl mono up">延迟</div><div class="t"><div class="metric mono">' + (showL ? curLat() + '<small>ms</small>' : '—<small>ms</small>') + '</div></div>' +
      '<div class="scale"><div class="tr"></div>' + (showL ? '<div class="zn"></div>' : '') + '<div class="tk"></div>' + (showL ? '<i class="pt" style="left:' + pos + '%"></i>' : '') + '</div></div>' +
      '<div class="cell end"><button class="btn' + (S.speed.status === 'running' ? ' on' : '') + '" data-act="speed">⚡ 测速</button><button class="btn" data-act="usage">▤ 用量</button></div>' +
      '</div>';
  }
  function card(t) {
    var st = S.tools[t.id], on = st.on;
    var menu = S.menu === 'm-' + t.id ? ddMenu(t.id, st.model) : '';
    var bottom = on
      ? '<div class="row"><div class="state mono up"><span class="led"></span>已接入</div></div>'
      : '<div class="row"><div class="state mono up"><span class="led off"></span>未接入</div><button class="btn pri" data-act="connect" data-t="' + t.id + '">一键接入</button></div>';
    var pb = S.probe[t.id] || { st: 'idle' }, loading = pb.st === 'loading';
    var probeBtn = '<button class="pbtn mono' + (loading ? ' on' : '') + (on ? '' : ' mute') + '" data-act="probe" data-t="' + t.id + '"' + (loading ? ' disabled' : '') +
      ' title="测「' + t.name + ' + 当前模型」到网关这条链路是否通；不同于顶部「测速」（测网关节点）">' + (loading ? '<span class="spin"></span>测试中' : '⚡ 测试<span class="pt2">连接</span>') + '</button>';
    var line;
    if (pb.st === 'loading') line = '<span class="pi lo"></span><span class="pt">探测中 · ' + t.id + ' → ' + st.model + '</span>';
    else if (pb.st === 'ok') line = '<span class="pi ok">✓</span><span class="pt"><b>已连通 · 延迟 ' + pb.ms + ' ms</b><em>' + pb.model + '</em></span>';
    else if (pb.st === 'fail') line = '<span class="pi bad">✕</span><span class="pt"><b>连接失败</b><em>' + esc(pb.msg) + '</em></span>';
    else line = '<span class="pi"></span><span class="pt"><em>链路未测试 · 点右上「测试连接」</em></span>';
    var probeLine = '<div class="probe mono ' + pb.st + '" aria-live="polite">' + line + '</div>';
    return '<div class="card' + (on ? ' on' : '') + '">' +
      '<div class="nm"><span class="nmw">' + logo(t.id) + t.name + '</span><span class="nr">' + probeBtn + '<button class="tog' + (on ? ' on' : '') + '" data-act="toggle" data-t="' + t.id + '" aria-label="' + t.name + ' 接入开关" aria-pressed="' + on + '"></button></span></div>' +
      '<div class="path mono">' + t.path + '</div><div class="grow"></div>' + probeLine +
      '<div class="lbl mono up">模型</div>' +
      '<div class="dd"><div class="sel mono' + (on ? '' : ' dim') + (S.menu === 'm-' + t.id ? ' open' : '') + '" style="min-width:0" data-act="menu" data-m="m-' + t.id + '" tabindex="0">' + st.model + '</div>' + menu + '</div>' +
      bottom + '</div>';
  }
  var RULER = '<div class="ruler mono" style="margin-left:72px"><span>0</span><span>100</span><span>200</span><span>300</span><span>400</span><span>500</span></div>';
  var LEG = '<div class="legend mono" style="margin-left:72px"><span><i style="background:var(--acid)"></i>快 &lt; 200ms</span><span><i style="background:#D2D2C5"></i>一般</span></div>';
  function rowHTML(r, bestId) {
    var tag = '', cls = '', col = '', ms = '', w = 0, pin = '<i class="pin n"></i>', mk = '<div class="mk"></div>';
    if (r.st === 'ok') {
      w = Math.min(100, r.ms / VMAX * 100); ms = r.ms + ' ms';
      var isBest = r.id === bestId;
      if (isBest) { cls = ' class="acid"'; tag = '<span class="best mono">最快</span>'; mk = '<div class="mk"><b style="left:' + w + '%"></b></div>'; }
      else tag = '<span class="mono">✓</span>';
      if (/^(hk|sg|us)-1$/.test(r.id)) pin = '<i class="pin ' + (isBest ? 'f' : '') + '"></i>';
    } else if (r.st === 'meas') { w = 55; ms = '…'; cls = ' class="hatch"'; tag = '<span class="mono">测中</span>'; }
    else if (r.st === 'wait') { ms = '—'; tag = '<span class="mono" style="color:var(--mute)">待测</span>'; }
    else { w = 100; ms = '超时'; col = ' style="color:var(--red)"'; cls = ' class="err"'; tag = '<span class="mono">✕</span>'; }
    return '<div class="line mono" style="grid-template-columns:62px 1fr 56px 38px"><span>' + pin + r.id + '</span><div>' + mk + '<div class="trk"><i' + cls + ' style="width:' + w + '%"></i></div></div><span' + col + '>' + ms + '</span>' + tag + '</div>';
  }
  function bestOf(rows) {
    var b = null; rows.forEach(function (r) { if (r.st === 'ok' && (!b || r.ms < b.ms)) b = r; }); return b ? b.id : null;
  }
  function rowsHTML() {
    var rows = S.speed.rows || S.lastRows, best = bestOf(rows);
    return rows.map(function (r) { return rowHTML(r, best); }).join('') + RULER + (S.speed.status === 'idle' ? LEG : '');
  }
  function speedPanel() {
    var st = S.speed.status, rows = S.speed.rows || S.lastRows;
    if (!S.tested && onList().length === 0 && st === 'idle') {
      return '<div class="panel" id="p-speed"><div class="ph"><span class="mono up" style="font-weight:700">测速</span><span class="lbl mono">未测</span></div><div class="empty mono">还没测过 · 点右上「测速」</div></div>';
    }
    var head;
    if (st === 'running') head = '<span class="mono up" style="font-weight:700">测速中…</span><span class="lbl mono">请稍候</span>';
    else if (st === 'done') head = '<span class="mono up" style="font-weight:700">测速 · 完成</span><button class="btn pri" style="padding:3px 10px;font-size:11px" data-act="fastest">切到最快 ' + S.speed.best + '</button>';
    else head = '<span class="mono up" style="font-weight:700">上次测速</span><span class="lbl mono">' + lastTime + '</span>';
    return '<div class="panel" id="p-speed"><div class="ph" id="speed-head">' + head + '</div><div class="inst">' + gaugeSVG(rows) +
      '<div class="rows" id="rows" style="gap:' + (rows.length > 3 ? 6 : 9) + 'px">' + rowsHTML() + '</div></div></div>';
  }
  function usagePanel() {
    var on = onList(), R = S.range === 'week' || S.range === 'month' ? S.range : 'today';
    var head = function (t) { return '<div class="ph"><span class="mono up" style="font-weight:700">' + t + '</span><span class="rng mono">' + ['today', 'week', 'month'].map(function (k) { return '<button data-act="range" data-v="' + k + '" class="' + (R === k ? 'on' : '') + '">' + { today: '今日', week: '7天', month: '30天' }[k] + '</button>'; }).join('') + '</span></div>'; };
    if (!on.length && R === 'today') return '<div class="panel" id="p-usage"><div class="ph"><span class="mono up" style="font-weight:700">今日用量</span></div><div class="empty mono">接入后显示</div></div>';
    var A = agg(R), T = A.total, lim = UL[R], pct = Math.min(100, pctOf(T.cents, lim));
    var ticks = { today: [0, 4, 8, 12, 16, '$20'], week: [0, 28, 56, 84, 112, '$140'], month: [0, 120, 240, 360, 480, '$600'] }[R];
    var mini = A.byTool.map(function (t) {
      return '<div class="minibar mono"><span>' + t.t.name.toUpperCase() + '</span><div class="trk"><i style="width:' + pctOf(t.cents, T.cents).toFixed(1) + '%"></i></div><span>' + (t.cents ? yuan(t.cents) : '$0') + '</span></div>';
    }).join('');
    return '<div class="panel" id="p-usage">' + head(URANGE[R] + '用量') +
      '<div class="inst col"><div class="uhead"><span class="mono" style="font-size:30px;font-weight:600">' + yuan(T.cents) + '</span><span class="lbl mono">/ ' + yuan(lim) + ' · ' + Math.round(pct) + '%</span><a class="more mono" data-act="usage">明细 →</a></div>' +
      '<div><div class="seg2"><i style="width:' + pct.toFixed(1) + '%"></i></div><div class="uruler mono" style="margin-top:3px">' + ticks.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div></div>' +
      '<div class="rows" style="gap:8px">' + mini + '</div></div></div>';
  }

  /* ---------- 用量页 ---------- */
  function rngBtns() {
    return '<span class="rng mono">' + ['today', 'week', 'month'].map(function (k) {
      return '<button data-act="range" data-v="' + k + '" class="' + (S.range === k ? 'on' : '') + '">' + { today: '今日', week: '7天', month: '30天' }[k] + '</button>';
    }).join('') + '</span>';
  }
  function usageView() {
    var R = S.range === 'week' || S.range === 'month' ? S.range : 'today', A = agg(R), T = A.total, lim = UL[R];
    var inTok = T.tok - Math.round(T.tok * 0.18), outTok = Math.round(T.tok * 0.18), pct = Math.min(100, pctOf(T.cents, lim));
    var avgLat = A.byNode.reduce(function (a, n) { return a + n.lat * n.req; }, 0) / (T.req || 1);
    var kpis = '<div class="kpis">' +
      '<div class="kpi"><div class="lbl mono up">总花费</div><div class="kv mono">' + yuan(T.cents) + '</div><div class="ks mono">' + URANGE[R] + ' · 组织钱包扣费</div></div>' +
      '<div class="kpi"><div class="lbl mono up">Token</div><div class="kv mono">' + fmtTok(T.tok) + '</div><div class="ks mono">输入 ' + fmtTok(inTok) + ' · 输出 ' + fmtTok(outTok) + '</div></div>' +
      '<div class="kpi"><div class="lbl mono up">请求数</div><div class="kv mono">' + fmtNum(T.req) + '</div><div class="ks mono">平均 ' + fmtTok(Math.round(T.tok / (T.req || 1))) + ' tok / 次 · 均延迟 ' + Math.round(avgLat) + 'ms</div></div>' +
      '<div class="kpi"><div class="lbl mono up">额度占用</div><div class="kv mono">' + Math.round(pct) + '<small>%</small></div><div class="seg2" style="margin:6px 0 4px"><i style="width:' + pct.toFixed(1) + '%"></i></div><div class="ks mono">' + yuan(T.cents) + ' / ' + yuan(lim) + (R === 'today' ? ' 日额度' : R === 'week' ? ' 周额度' : ' 月额度') + '</div></div>' +
      '</div>';
    // 趋势
    var tr = trend(R, T.cents), mx = Math.max.apply(null, tr.vals) || 1;
    var bars = tr.vals.map(function (v, i) {
      var cur = i === tr.active - 1 && R !== 'today' ? false : (R === 'today' && i === tr.active - 1);
      var peak = v === mx && v > 0;
      return '<div class="bar' + (peak ? ' pk' : '') + (i >= tr.active ? ' fut' : '') + '" title="' + tr.labels[i] + (R === 'today' ? ':00' : '') + ' · ' + yuan(v) + '"><i style="height:' + (v / mx * 100).toFixed(1) + '%"></i></div>';
    }).join('');
    var step = R === 'today' ? 3 : R === 'week' ? 1 : 5, lab = tr.labels.map(function (l, i) { return '<span>' + (i % step === 0 ? l : '') + '</span>'; }).join('');
    var trendP = '<div class="panel"><div class="ph"><span class="mono up" style="font-weight:700">花费趋势</span><span class="lbl mono">' + (R === 'today' ? '按小时' : '按天') + ' · 峰值 ' + yuan(mx) + '</span></div>' +
      '<div class="trend"><div class="bars">' + bars + '</div><div class="blabs mono">' + lab + '</div></div></div>';
    // 按模型
    var topC = A.byModel[0] ? A.byModel[0].cents : 1;
    var mrows = A.byModel.map(function (m, i) {
      var parts = m.id.split('/');
      return '<div class="trow mono mrow"><span class="nm2"><i class="sw" style="background:' + m.m.c + '"></i><em>' + parts[0] + '/</em><b>' + parts[1] + '</b></span><span class="r">' + fmtNum(m.req) + '</span><span class="r">' + fmtTok(m.tok - Math.round(m.tok * 0.18)) + '</span><span class="r">' + fmtTok(Math.round(m.tok * 0.18)) + '</span><span class="r b">' + yuan(m.cents) + '</span>' +
        '<span class="bw"><span class="trk"><i' + (i === 0 ? ' class="acid"' : '') + ' style="width:' + (m.cents / topC * 100).toFixed(1) + '%"></i></span><u>' + pctOf(m.cents, T.cents).toFixed(1) + '%</u></span></div>';
    }).join('');
    var modelP = '<div class="panel"><div class="ph"><span class="mono up" style="font-weight:700">按模型</span><span class="lbl mono">' + A.byModel.length + ' 个模型 · 按花费降序</span></div>' +
      '<div class="utable"><div class="trow mono th"><span>模型</span><span class="r">请求</span><span class="r">输入 tok</span><span class="r">输出 tok</span><span class="r">花费</span><span>占比</span></div>' + mrows +
      '<div class="trow mono tf"><span>合计</span><span class="r">' + fmtNum(T.req) + '</span><span class="r">' + fmtTok(inTok) + '</span><span class="r">' + fmtTok(outTok) + '</span><span class="r b">' + yuan(T.cents) + '</span><span class="bw"><u>100%</u></span></div></div></div>';
    // 按渠道
    var topN = Math.max.apply(null, A.byNode.map(function (n) { return n.cents; })) || 1;
    var nrows = A.byNode.map(function (n) {
      var share = pctOf(n.cents, T.cents);
      return '<div class="nrow"><div class="nl"><span class="mono"><i class="led"></i><b>' + n.id + '</b> <em>' + n.meta.url + '</em></span><span class="mono b">' + yuan(n.cents) + '</span></div>' +
        '<div class="bw"><span class="trk"><i' + (n.cents === topN ? ' class="acid"' : '') + ' style="width:' + (n.cents / topN * 100).toFixed(1) + '%"></i></span><u class="mono">' + share.toFixed(1) + '%</u></div>' +
        '<div class="ns mono"><span>请求 ' + fmtNum(n.req) + '</span><span>' + fmtTok(n.tok) + ' tok</span><span>延迟 ' + n.lat + 'ms</span><span>成功率 ' + n.meta.ok.toFixed(2) + '%</span></div></div>';
    }).join('');
    var nodeP = '<div class="panel"><div class="ph"><span class="mono up" style="font-weight:700">按渠道 / 网关节点</span><span class="lbl mono">3 个节点</span></div><div class="ulist">' + nrows + '</div></div>';
    // 按工具
    var toolRows = A.byTool.map(function (t) {
      var share = pctOf(t.cents, T.cents);
      var seg = t.models.map(function (x) { return '<i title="' + x.m.id + ' ' + yuan(x.cents) + '" style="width:' + (x.cents / (t.cents || 1) * 100).toFixed(2) + '%;background:' + x.m.c + '"></i>'; }).join('');
      var off = !t.cents;
      return '<div class="nrow' + (off ? ' off' : '') + '"><div class="nl"><span class="nmw">' + logo(t.id) + '<b style="font-size:14px">' + t.t.name + '</b></span><span class="mono b">' + (off ? '—' : yuan(t.cents)) + '</span></div>' +
        (off ? '<div class="ns mono"><span>' + (R === 'today' ? '今日未接入 · 无调用' : '无调用') + '</span></div>' :
          '<div class="bw"><span class="stk">' + seg + '</span><u class="mono">' + share.toFixed(1) + '%</u></div>' +
          '<div class="ns mono"><span>请求 ' + fmtNum(t.req) + '</span><span>' + fmtTok(t.tok) + ' tok</span><span>' + t.models.length + ' 个模型</span></div>') + '</div>';
    }).join('');
    var legend = A.byModel.map(function (m) { return '<span><i class="sw" style="background:' + m.m.c + '"></i>' + m.id.split('/')[1] + '</span>'; }).join('');
    var toolP = '<div class="panel"><div class="ph"><span class="mono up" style="font-weight:700">按工具</span><span class="lbl mono">条内为模型构成</span></div><div class="ulist">' + toolRows + '</div><div class="legend mono wraplg">' + legend + '</div></div>';
    return '<div class="win uwin">' + title(true) +
      '<div class="uphead"><button class="btn" data-act="back">← 返回主界面</button><div class="mono ut"><span class="up" style="font-weight:700">用量 · USAGE</span><em>' + URANGE[R] + ' · 网关账单（假数据）</em></div>' + rngBtns() + '<button class="btn" data-act="export">导出 CSV</button></div>' +
      '<div class="ubody">' + kpis + trendP + modelP + '<div class="u2">' + nodeP + toolP + '</div></div>' +
      '<div class="foot mono up"><span>demo · 假数据 · 数据按「工具×模型」生成，各维度合计一致</span><span class="foot-links"><a data-act="back">▸ 返回主界面</a></span><span>账单 / 充值 → 官网</span></div></div>';
  }


  /* ---------- 模型库页 ---------- */
  function moneyM(n) { return n == null ? '—' : '$' + (Number(n).toFixed(n < 1 && n > 0 ? 2 : (n % 1 ? 2 : 0))); }
  function moneyCache(n) {
    if (n == null) return '—';
    var need3 = n > 0 && n < 0.1 && Math.round(n * 100) !== n * 100;
    return '$' + Number(n).toFixed(need3 ? 3 : 2);
  }
  function modalityText(m) {
    if (!m || m.auto) return '视候选而定';
    var ins = (m.ins && m.ins.length) ? m.ins : ['文本'];
    return ins.join(' + ') + ' → ' + (m.out || '文本');
  }
  function modalityFlow(m) {
    if (m.auto) {
      return '<div class="mflow"><span class="lbl mono up">模态</span><span class="mflow-note">视候选而定</span></div>';
    }
    var ins = (m.ins && m.ins.length) ? m.ins : ['文本'];
    var inH = ins.map(function (x) { return '<span class="pill">' + esc(x) + '</span>'; }).join('<span class="plus">+</span>');
    return '<div class="mflow">' +
      '<span class="lbl mono up">输入</span>' + inH +
      '<span class="arrow" aria-hidden="true">→</span>' +
      '<span class="lbl mono up">输出</span>' +
      '<span class="pill solid">' + esc(m.out || '文本') + '</span></div>';
  }
  function reasonDefault(m) {
    if (!m || !m.reason) return null;
    var hit = m.reason.filter(function (r) { return r.isDefault; })[0];
    return hit ? hit.label : null;
  }
  function reasonLabel(m) {
    if (!m || m.auto) return '视候选而定';
    if (!m.reason || !m.reason.length) return '无';
    var d = reasonDefault(m);
    return d ? '有 · 默认 ' + d : '有 · ' + m.reason.length + ' 档';
  }
  function relatedModels(m) {
    if (!m || m.auto) return [];
    var same = CATALOG.filter(function (x) { return !x.auto && x.id !== m.id && x.prov === m.prov; });
    var rest = CATALOG.filter(function (x) { return !x.auto && x.id !== m.id && x.prov !== m.prov; });
    rest.sort(function (a, b) {
      function score(x) {
        var n = 0;
        (m.tags || []).forEach(function (tag) { if (x.tags.indexOf(tag) >= 0) n += 1; });
        return n;
      }
      return score(b) - score(a);
    });
    return same.concat(rest).slice(0, 3);
  }
  function currentCatalogModel() {
    var gm = globalModel();
    if (!gm || String(gm).indexOf('混合') === 0) return null;
    return catalogOf(gm);
  }
  function priceBlock(m) {
    var body;
    if (m.auto) {
      body = '<p class="dabout">价格由实际落到的候选决定</p>';
    } else {
      var rows = [['输入', moneyM(m.inP), ''], ['输出', moneyM(m.outP), '']];
      var h = rows.map(function (r) {
        return '<div class="pline"><span class="lbl mono up">' + r[0] + '</span><b class="mono">' + r[1] + '</b><em> / 百万 token</em></div>';
      }).join('');
      if (m.cacheP != null) {
        h += '<div class="pline cache"><span class="lbl mono up">缓存</span><b class="mono">' + moneyCache(m.cacheP) + '</b><em> / 百万 token · 约输入价的 10%，展示用</em></div>';
      }
      body = '<div class="plines">' + h + '</div>';
    }
    var cap = m.auto ? '' : '<span class="lbl mono">美元 · 每百万 token</span>';
    return '<div class="dsec"><div class="ph"><span class="mono up" style="font-weight:700">价格</span>' + cap + '</div>' + body + '</div>';
  }
  function reasonScale(m) {
    var levels = m.reason;
    if (!levels || !levels.length) return '';
    var def = reasonDefault(m);
    var cells = levels.map(function (l, i) {
      var last = i === levels.length - 1 && !l.isDefault;
      var cls = 'rlevel' + (l.isDefault ? ' is-default' : '') + (last ? ' is-max' : '');
      return '<div class="' + cls + '">' + l.label + (l.isDefault ? '<div>默认</div>' : '') + '</div>';
    }).join('');
    return '<div class="dsec"><div class="ph"><span class="mono up" style="font-weight:700">推理档位</span>' +
      (def ? '<span class="lbl mono">默认 ' + def + '</span>' : '') + '</div>' +
      '<div class="rwrap"><div class="rscale" style="grid-template-columns:repeat(' + levels.length + ',minmax(72px,1fr))">' + cells + '</div>' +
      '<div class="rends"><span>更快</span><span>更难</span></div></div></div>';
  }
  function compareBlock(m) {
    var cur = currentCatalogModel();
    var gm = globalModel();
    var head = '<div class="ph"><span class="mono up" style="font-weight:700">和当前模型比</span><span class="lbl mono">当前 = 已接入工具正在用的模型</span></div>';
    var inner;
    if (!onList().length) {
      inner = '<p class="dabout">还没有接入的工具，没有当前模型可对比。</p>';
    } else if (gm && String(gm).indexOf('混合') === 0) {
      inner = '<p class="dabout">已接入的工具当前不是同一个模型，无法并排对比。</p>';
    } else if (cur && cur.id === m.id) {
      inner = '<p class="dabout">这就是当前模型，已在已接入的工具里使用。</p>';
    } else if (cur) {
      function row(label, a, b) {
        return '<div class="crow' + (a !== b ? ' diff' : '') + '"><span class="lbl mono up">' + label + '</span><span class="mono">' + a + '</span><span class="mono">' + b + '</span></div>';
      }
      function ctxOf(x) { return x.auto ? '由候选决定' : x.ctx; }
      function inOf(x) { return x.auto ? '由候选决定' : moneyM(x.inP) + ' / 百万'; }
      function outOf(x) { return x.auto ? '由候选决定' : moneyM(x.outP) + ' / 百万'; }
      inner = '<div class="cmp">' +
        '<div class="crow hd"><span></span><span class="mono">本模型</span><span class="mono">当前 · ' + esc(cur.id) + '</span></div>' +
        row('上下文', ctxOf(m), ctxOf(cur)) +
        row('输入价', inOf(m), inOf(cur)) +
        row('输出价', outOf(m), outOf(cur)) +
        row('模态', modalityText(m), modalityText(cur)) +
        row('推理', reasonLabel(m), reasonLabel(cur)) +
        '</div>';
    } else {
      inner = '<p class="dabout">没有当前模型可对比。</p>';
    }
    return '<div class="dsec">' + head + inner + '</div>';
  }
  function relatedBlock(m) {
    var list = relatedModels(m);
    if (!list.length) return '';
    var cards = list.map(function (x) {
      return '<button type="button" class="rel" data-act="open-model" data-v="' + modelSlug(x) + '">' +
        '<span class="vendor mono up">' + esc(x.vendor) + '</span>' +
        '<b class="mono">' + esc(x.id) + '</b>' +
        '<span class="lbl">' + esc(modalityText(x)) + (x.reason && x.reason.length ? ' · 有推理' : '') + '</span></button>';
    }).join('');
    return '<div class="dsec"><div class="ph"><span class="mono up" style="font-weight:700">相关模型</span><span class="lbl mono">同系列优先</span></div>' +
      '<div class="rels">' + cards + '</div></div>';
  }
  function modelCard(m) {
    var use = modelUse(m.short), slug = modelSlug(m);
    var tags = m.tags.map(function (t) { return '<i>' + t + '</i>'; }).join('');
    var price = m.auto ? '<span class="mp">价格由实际落到的候选决定</span>' :
      '<span class="mp mono"><b>' + moneyM(m.inP) + '</b> / <b>' + moneyM(m.outP) + '</b> <em>in / out · 每百万 token</em></span>';
    var badge = use === 'all' ? '<span class="mbad cur">当前使用中</span>' : (use === 'some' ? '<span class="mbad some">部分工具</span>' : '');
    if (m.auto) badge = '<span class="mbad auto">自动路由</span>' + badge;
    var act = use === 'all'
      ? '<button class="btn" disabled>当前使用中</button>'
      : '<button class="btn pri" data-act="use-model" data-v="' + m.short + '">设为当前模型</button>';
    return '<div class="mcata' + (use === 'all' ? ' on' : '') + (m.auto ? ' auto' : '') + '">' +
      '<div class="mh" data-act="open-model" data-v="' + slug + '">' +
      '<div class="mid"><span class="vendor mono up">' + m.vendor + '</span><span class="fid mono"><b data-act="open-model" data-v="' + slug + '">' + m.id + '</b><button class="cbtn" data-act="copy" data-v="' + m.id + '" title="复制模型名">复制</button></span></div>' +
      badge + '</div>' +
      '<div class="tags mono">' + tags + '</div>' + price +
      '<div class="mact">' + act + '<button class="btn" data-act="open-model" data-v="' + slug + '">详情 →</button></div>' +
      '</div>';
  }
  function modelGrid() {
    var list = filteredCatalog();
    if (!list.length) return '<div class="empty mono" style="min-height:160px">没有匹配「' + esc(S.q || S.vendor) + '」的模型</div>';
    return list.map(modelCard).join('');
  }

  function toolHow(m) {
    var rows = [];
    rows.push({ tool: 'Cursor', id: 'cursor', name: m.id, note: m.auto ? '在 Cursor 里把模型名设为 vectoree/auto。' : '在 Cursor 的模型名处填写完整模型名。' });
    if (m.auto || m.prov === 'anthropic') {
      rows.push({ tool: 'Claude Code', id: 'claude', name: m.id, note: m.auto ? '在 Claude Code 里把模型名设为 vectoree/auto。' : '在 Claude Code 里使用这条 Anthropic 格式的模型名。' });
    }
    if (m.auto || m.prov === 'openai') {
      rows.push({ tool: 'Codex', id: 'codex', name: m.id, note: m.auto ? '在 Codex 里把模型名设为 vectoree/auto。' : '在 Codex 里使用这条 OpenAI 格式的模型名。' });
    }
    return rows.map(function (r) {
      return '<div class="how">' +
        '<div class="nl"><span class="nmw">' + logo(r.id) + '<b>' + r.tool + '</b></span>' +
        '<button class="cbtn" data-act="copy" data-v="' + r.name + '">复制</button></div>' +
        '<div class="howid mono"><code>' + r.name + '</code></div>' +
        '<div class="note">' + r.note + '</div></div>';
    }).join('');
  }
  function modelDetailView() {
    var slug = decodeURIComponent((location.hash || '').replace(/^#\/models\//, ''));
    var m = catalogBySlug(slug);
    if (!m) {
      return '<div class="win uwin">' + title(true) +
        '<div class="uphead"><button class="btn" data-act="back-models">← 返回模型库</button>' +
        '<div class="mono ut"><span class="up" style="font-weight:700">模型详情</span><em>未找到该模型</em></div></div>' +
        '<div class="ubody"><div class="empty mono" style="min-height:200px">没有「' + esc(slug) + '」这个模型。请从模型库重新进入。</div></div>' +
        '<div class="foot mono up"><span>demo · 假数据</span><span class="foot-links"><a data-act="back-models">▸ 返回模型库</a></span></div></div>';
    }
    var use = modelUse(m.short);
    var tags = m.tags.map(function (x) { return '<i>' + x + '</i>'; }).join('');
    var act = use === 'all'
      ? '<button class="btn pri" disabled>当前使用中</button>'
      : '<button class="btn pri" data-act="use-model" data-v="' + m.short + '">设为当前模型</button>';
    var badge = use === 'all' ? '<span class="mbad cur">当前使用中</span>' : (use === 'some' ? '<span class="mbad some">部分工具使用中</span>' : '');
    if (m.auto) badge = '<span class="mbad auto">自动路由</span>' + badge;
    var defLv = reasonDefault(m);
    var specs = m.auto
      ? [['上下文长度', '由候选决定'], ['最大输出', '由候选决定'], ['输入价', '由候选决定'], ['输出价', '由候选决定']]
      : [['上下文长度', m.ctx], ['最大输出', m.maxOut], ['输入价', moneyM(m.inP) + ' / 百万 token'], ['输出价', moneyM(m.outP) + ' / 百万 token']];
    if (!m.auto && m.reason && m.reason.length) {
      specs.push(['推理档位', m.reason.length + ' 档' + (defLv ? ' · 默认 ' + defLv : '')]);
    }
    var specH = specs.map(function (x) {
      return '<div class="kpi sk"><div class="lbl mono up">' + x[0] + '</div><div class="kv mono kv2">' + x[1] + '</div></div>';
    }).join('');
    var railPrice = m.auto
      ? '<p class="rail-note">由实际落到的候选决定</p>'
      : '<p class="rail-price"><span class="mono">' + moneyM(m.inP) + '</span> <em>输入 / 百万 token</em></p>' +
        '<p class="rail-sub mono">输出 ' + moneyM(m.outP) + (m.cacheP != null ? ' · 缓存 ' + moneyCache(m.cacheP) : '') + '</p>';
    var nCol = specs.length;
    return '<div class="win uwin dwin">' + title(true) +
      '<div class="uphead"><button class="btn" data-act="back-models">← 返回模型库</button>' +
      '<div class="mono ut"><span class="up" style="font-weight:700">模型详情 · MODEL</span><em>' + m.vendor + (m.auto ? ' · 自动路由' : '') + '</em></div></div>' +
      '<div class="ubody dbody">' +
      '<div class="dhero' + (use === 'all' ? ' on' : '') + (m.auto ? ' auto' : '') + '">' +
      '<div class="dh-top"><span class="vendor mono up">' + m.vendor + '</span>' + badge + '</div>' +
      '<div class="dtitle mono"><b>' + m.id + '</b><button class="btn" data-act="copy" data-v="' + m.id + '">复制模型名</button></div>' +
      '<div class="tags mono">' + tags + '</div>' +
      modalityFlow(m) +
      '</div>' +
      '<div class="dsplit">' +
      '<div class="dmain">' +
      '<div class="dsec"><div class="ph"><span class="mono up" style="font-weight:700">简介</span></div>' +
      '<p class="dabout">' + esc(m.about || m.blurb) + '</p></div>' +
      '<div class="dsec"><div class="ph"><span class="mono up" style="font-weight:700">关键参数</span><span class="lbl mono">展示用假数据 · 与模型库 / 用量页量级一致</span></div>' +
      '<div class="kpis dspecs cols-' + nCol + '">' + specH + '</div></div>' +
      priceBlock(m) +
      reasonScale(m) +
      '<div class="dsec"><div class="ph"><span class="mono up" style="font-weight:700">怎么用这个模型</span><span class="lbl mono">只列出适用的工具 · 名称可复制</span></div>' +
      '<div class="hows">' + toolHow(m) + '</div></div>' +
      compareBlock(m) +
      relatedBlock(m) +
      '</div>' +
      '<aside class="drail">' +
      '<div class="rail-block"><span class="lbl mono up">模型 ID</span><p class="rail-id mono">' + esc(m.id) + '</p>' +
      '<button class="btn" data-act="copy" data-v="' + m.id + '">复制模型名</button></div>' +
      '<div class="rail-block"><span class="lbl mono up">价格</span>' + railPrice + '</div>' +
      '<div class="rail-block rail-act">' + act +
      '<p class="rail-note">写入已接入工具的当前模型，与主界面下拉同步。</p></div>' +
      '</aside>' +
      '</div></div>' +
      '<div class="foot mono up"><span>demo · 假数据</span><span class="foot-links"><a data-act="back-models">▸ 返回模型库</a><a data-act="back">▸ 主界面</a></span><span>账号 / Key / 席位 / 计费 → 官网</span></div></div>';
  }

  function modelsView() {
    var list = filteredCatalog(), n = list.length;
    var chips = VENDORS.map(function (v) {
      return '<button type="button" class="chip' + (S.vendor === v.id ? ' on' : '') + '" data-act="vendor" data-v="' + v.id + '">' + v.name + '</button>';
    }).join('');
    return '<div class="win uwin">' + title(true) +
      '<div class="uphead"><button class="btn" data-act="back">← 返回主界面</button>' +
      '<div class="mono ut"><span class="up" style="font-weight:700">模型库 · MODELS</span><em id="mcnt">' + n + ' / ' + CATALOG.length + ' 个模型 · 完整名可复制，用作模型名</em></div>' +
      '<div class="msearch"><input id="mq" class="mono" type="search" placeholder="搜索模型名 / 厂商 / 能力" value="' + esc(S.q || '') + '" autocomplete="off" spellcheck="false"></div></div>' +
      '<div class="ubody mbody"><div class="chips mono">' + chips + '</div>' +
      '<div class="mgrid" id="mgrid">' + modelGrid() + '</div></div>' +
      '<div class="foot mono up"><span>demo · 假数据 · 价格为展示用档位，与用量页混合价量级自洽</span><span class="foot-links"><a data-act="back">▸ 返回主界面</a></span><span>账号 / Key / 席位 / 计费 → 官网</span></div></div>';
  }

  function mainView() {
    var none = onList().length === 0;
    return '<div class="win">' + title(true) + statusStrip() +
      '<div class="body"><div class="sect mono"><span class="up" style="font-weight:700">工具</span><span class="lbl">' + (none ? '还没接入任何工具' : '开关 = 写入 / 还原网关配置') + '</span></div>' +
      '<div class="cards">' + TOOLS.map(card).join('') +
      (none ? '<div class="hint mono" style="left:150px;top:calc(100% + 8px)">点这里一键接入 Cursor</div>' : '') + '</div>' +
      '<div class="panels">' + speedPanel() + usagePanel() + '</div></div>' +
      '<div class="foot mono up"><span>demo · 假数据 · 不写文件</span><span class="foot-links"><a data-act="reset-empty">▸ 看首次空态</a><a data-act="reset">▸ 重置</a></span><span>账号 / Key / 席位 / 计费 → 官网</span></div></div>';
  }
  function gateView() {
    return '<div class="win gate">' + title(false) +
      '<div style="padding:40px 48px;display:flex;flex-direction:column;gap:16px">' +
      '<div class="lbl mono up">入口门 · 仅首次 / 登出后</div>' +
      '<div style="font-size:34px;font-weight:800;line-height:1.2;margin-top:6px">贴上 Key，<br>进入网关</div>' +
      '<div class="note">Key 在官网「控制台 → API Key」生成。进入后直接落到主界面。</div>' +
      '<div class="fpanel"><div class="lbl mono up">API Key</div>' +
      '<div class="input mono"><input id="key" type="text" placeholder="sk-vectoree-················" autocomplete="off" spellcheck="false"><button class="btn" style="padding:3px 10px;font-size:11px" data-act="paste">粘贴</button></div>' +
      '<div class="lbl mono up" style="margin-top:6px">网关</div><div class="sel mono" style="min-width:0;width:100%;cursor:default;pointer-events:none">' + GW[0].url + '</div></div>' +
      '<div style="margin-top:8px"><button class="btn pri" style="width:100%;justify-content:center;font-size:14px;padding:13px" data-act="enter">进入 →</button></div>' +
      '<div class="row" style="margin-top:14px"><span class="note">没有 Key？去官网领取</span><a class="mono" href="https://vectoree.ai" target="_blank" rel="noopener" style="font-size:11px;border-bottom:1px solid var(--ink);color:inherit;text-decoration:none">打开官网 ↗</a></div>' +
      '<div class="lbl mono up" style="font-size:9px;margin-top:10px">demo：贴 Key（随便填，留空也行）· 正式版：官网账号登录</div></div>' +
      '<div class="foot mono up"><span>demo · 假数据</span><span>账号 / Key / 席位 / 计费 → 官网</span></div></div>';
  }
  function render() {
    $('#app').innerHTML = S.screen === 'gate' ? gateView() : S.screen === 'usage' ? usageView() : S.screen === 'models' ? modelsView() : S.screen === 'model' ? modelDetailView() : mainView();
    if (S.screen === 'models') { var mq = $('#mq'); if (mq) { mq.value = S.q || ''; } }
    if (S.screen === 'gate') { var k = $('#key'); if (k) k.focus(); }
  }

  /* ---------- 测速（假） ---------- */
  var running = false;
  async function runSpeed() {
    if (running) return; running = true;
    var j = function (n) { return n + Math.round((Math.random() - 0.5) * 16); };
    var final = [
      { id: 'hk-1', ms: j(176) }, { id: 'sg-1', ms: j(248) }, { id: 'us-1', ms: j(427) }, { id: 'eu-1', ms: j(318) }, { id: 'cn-1', ms: 0, to: true }
    ];
    S.speed = { status: 'running', best: 'hk-1', rows: final.map(function (r) { return { id: r.id, ms: 0, st: 'wait' }; }) };
    S.menu = null; render();
    var panel = $('#p-speed'); if (panel) panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    for (var i = 0; i < final.length; i++) {
      S.speed.rows[i].st = 'meas'; var rs = $('#rows'); if (rs) rs.innerHTML = rowsHTML();
      await sleep(i === 4 ? 900 : 480);
      var f = final[i];
      if (f.to) S.speed.rows[i] = { id: f.id, ms: 0, st: 'timeout' };
      else { S.speed.rows[i] = { id: f.id, ms: f.ms, st: 'ok' }; setNeedle(f.ms); }
      rs = $('#rows'); if (rs) rs.innerHTML = rowsHTML();
      var pins = $('#pins'); if (pins) pins.innerHTML = pinsSVG(S.speed.rows.map(function (r) { return { id: r.id, ms: r.ms, st: r.st, best: r.id === bestOf(S.speed.rows) }; }));
    }
    var best = bestOf(S.speed.rows);
    S.speed.rows.slice(0, 3).forEach(function (r) { GW.forEach(function (g) { if (g.id === r.id) g.lat = r.ms; }); });
    S.speed.status = 'done'; S.speed.best = best; S.tested = true; S.lastRows = S.speed.rows.slice(0, 3); lastTime = nowStr();
    running = false; render();
    setNeedle(curLat());
    toast('测速完成 · 最快 ' + best + '（假数据）');
  }


  /* ---------- 工具卡「测试连接」（假）：测的是「该工具 + 当前模型」这条链路，和顶部测速（网关节点）区分 ---------- */
  var TOOL_OFF = { cursor: 4, claude: 18, codex: 26 };
  var MODEL_OFF = { 'claude-sonnet-4.5': 0, 'claude-opus-4.5': 64, 'claude-haiku-4.5': -8, 'gpt-5': 22, 'gpt-5-mini': 8, 'gemini-2.5-pro': 14, 'gemini-2.5-flash': -4, 'deepseek-v3.2': 46, 'deepseek-r1': 38, 'kimi-k2': 20, 'vectoree/auto': 10 };
  function resetProbes(only) { TOOLS.forEach(function (t) { if ((!only || only === t.id) && S.probe[t.id].st !== 'loading') S.probe[t.id] = { st: 'idle' }; }); }
  function probeTool(id) {
    var t = TOOLS.filter(function (x) { return x.id === id; })[0], st = S.tools[id];
    if (S.probe[id].st === 'loading') return;
    S.menu = null;
    S.probe[id] = { st: 'loading' }; render();
    var wait = 600 + Math.random() * 400;
    setTimeout(function () {
      if (!st.on) {
        S.probe[id] = { st: 'fail', msg: '请先接入' }; render(); toast('请先接入 ' + t.name + ' 再测试连接'); return;
      }
      var ms = Math.round(curLat() + (MODEL_OFF[st.model] || 0) + TOOL_OFF[id] + (Math.random() - 0.5) * 24);
      S.probe[id] = { st: 'ok', ms: ms, model: st.model }; render();
      toast(t.name + ' · ' + st.model + ' 已连通（' + ms + ' ms，假数据）');
    }, wait);
  }

  /* ---------- 交互 ---------- */
  function writeTool(id, on) {
    var t = TOOLS.filter(function (x) { return x.id === id; })[0];
    S.tools[id].on = on;
    if (on && !globalHasModel()) S.tools[id].model = S.tools[id].model;
    toast(on ? '已写入 ' + t.path + ' · 网关 ' + GW[S.gw].url + '（演示，未真实写文件）' : '已还原 ' + t.path + '（演示）');
  }
  function globalHasModel() { return true; }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'), act = el && el.getAttribute('data-act');
    if (!act) { if (S.menu) { S.menu = null; render(); } return; }
    var t = el.getAttribute('data-t'), v = el.getAttribute('data-v');
    switch (act) {
      case 'paste': var k = $('#key'); k.value = 'sk-vectoree-demo-7c1e9a3f'; k.focus(); break;
      case 'enter': var kv = ($('#key').value || '').trim(); S.keyTail = kv.length >= 4 ? kv.slice(-4) : 'a3f9';
        sessionStorage.setItem('vg-in', '1'); sessionStorage.setItem('vg-key', S.keyTail);
        var next = sessionStorage.getItem('vg-next') || ''; sessionStorage.removeItem('vg-next');
        go(next.indexOf('#/models') === 0 || next === '#/usage' || next === '#/app' ? next : '#/app'); break;
      case 'logout': sessionStorage.removeItem('vg-in'); go('#/login'); break;
      case 'menu': var m = el.getAttribute('data-m'); S.menu = S.menu === m ? null : m; render(); e.stopPropagation(); break;
      case 'pick-gw':
        if (v === 'custom') { S.menu = null; render(); toast('演示：自定义网关地址暂未接入'); break; }
        S.gw = +v; S.menu = null; resetProbes(); render(); setNeedle(curLat()); toast('已切到 ' + GW[S.gw].id + ' · ' + GW[S.gw].url); break;
      case 'pick-model':
        var kind = el.getAttribute('data-k');
        if (kind === 'all') onList().forEach(function (x) { S.tools[x.id].model = v; });
        else S.tools[kind].model = v;
        resetProbes(kind === 'all' ? null : kind);
        S.menu = null; render(); toast((kind === 'all' ? '全部已接入工具' : TOOLS.filter(function (x) { return x.id === kind; })[0].name) + ' 已切换模型 → ' + v); break;
      case 'probe': probeTool(t); break;
      case 'toggle': writeTool(t, !S.tools[t].on); resetProbes(t); render(); setNeedle(curLat()); break;
      case 'connect': writeTool(t, true); resetProbes(t); render(); setNeedle(curLat()); break;
      case 'speed': if (location.hash !== '#/speed') history.pushState(null, '', '#/speed'); runSpeed(); break;
      case 'usage': go('#/usage'); break;
      case 'models': go('#/models'); break;
      case 'back': go('#/app'); break;
      case 'home': if (loggedIn()) go('#/app'); break;
      case 'range': S.range = v; render(); break;
      case 'export': toast('演示：导出 CSV（假数据，未生成文件）'); break;
      case 'vendor': S.vendor = v || ''; S.openM = null; render(); var mq2 = $('#mq'); if (mq2) { mq2.focus(); mq2.setSelectionRange((mq2.value || '').length, (mq2.value || '').length); } break;
      case 'open-model': go('#/models/' + v); break;
      case 'back-models': go('#/models'); break;
      case 'copy':
        var name = el.getAttribute('data-v') || '';
        function ok() { toast('已复制 ' + name); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(name).then(ok, ok); else ok();
        e.stopPropagation(); break;
      case 'use-model':
        TOOLS.forEach(function (x) { S.tools[x.id].model = v; });
        resetProbes(); S.menu = null; render();
        toast('已设为当前模型 · ' + (catalogOf(v) ? catalogOf(v).id : v));
        break;
      case 'fastest':
        var bi = GW.map(function (g) { return g.id; }).indexOf(S.speed.best);
        if (bi === S.gw) toast('当前已经是最快网关 ' + S.speed.best); else { S.gw = bi; render(); setNeedle(curLat()); toast('已切到最快网关 ' + S.speed.best); }
        break;
      case 'reset-empty': S = freshState(true); S.screen = 'main'; history.replaceState(null, '', '#/app'); needleV = curLat(); render(); break;
      case 'reset': S = freshState(false); S.screen = 'main'; history.replaceState(null, '', '#/app'); needleV = curLat(); render(); break;
    }
  });

  document.addEventListener('input', function (e) {
    if (!e.target || e.target.id !== 'mq') return;
    S.q = e.target.value;
    var g = $('#mgrid'), c = $('#mcnt');
    if (g) g.innerHTML = modelGrid();
    if (c) c.textContent = filteredCatalog().length + ' / ' + CATALOG.length + ' 个模型 · 完整名可复制，用作模型名';
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && S.menu) { S.menu = null; render(); }
    if (e.key === 'Enter' && S.screen === 'gate') { var b = $('[data-act="enter"]'); if (b) b.click(); }
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.classList.contains('sel') && document.activeElement.getAttribute('data-act')) { e.preventDefault(); document.activeElement.click(); }
  });

  route();
})();
