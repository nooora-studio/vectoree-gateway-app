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
    ['claude-sonnet-4.5', ''], ['claude-opus-4.5', '贵'], ['gpt-5', ''],
    ['gemini-2.5-pro', ''], ['deepseek-v3.2', '省']
  ];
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
      tested: false,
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
    return 'main';
  }
  function go(h) { if (location.hash === h) { route(); } else { location.hash = h; } }
  function route() {
    var h = location.hash || '';
    if (!loggedIn() && h && h !== '#/login') { history.replaceState(null, '', '#/login'); h = '#/login'; }
    if (loggedIn() && (!h || h === '#/login' && false)) { history.replaceState(null, '', '#/app'); h = '#/app'; }
    if (S.speed.status === 'done' && h !== '#/speed') { S.speed = { status: 'idle', rows: null, best: S.speed.best }; }
    S.screen = routeFromHash(); S.menu = null; render();
    if (S.screen === 'main' && h === '#/speed') {
      var p = $('#p-speed'); if (p) { p.scrollIntoView({ block: 'nearest' }); p.classList.add('flash'); }
    }
    if (S.screen === 'main' && h === '#/usage') {
      var u = $('#p-usage'); if (u) { u.scrollIntoView({ block: 'nearest' }); u.classList.add('flash'); }
    }
  }
  window.addEventListener('hashchange', route);
  var needleV = GW[0].lat;
  var lastTime = '12-03 14:52';
  function nowStr() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }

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
      MODELS.forEach(function (m) {
        items += '<div data-act="pick-model" data-k="' + kind + '" data-v="' + m[0] + '"' + (m[0] === cur ? ' class="s"' : '') + '><span>' + m[0] + '</span>' +
          (m[1] ? '<small>' + m[1] + '</small>' : (m[0] === cur ? '<small>✓</small>' : '')) + '</div>';
      });
    }
    return '<div class="menu mono" role="listbox">' + items + '</div>';
  }
  function globalModel() {
    var on = onList(); if (!on.length) return null;
    var m = S.tools[on[0].id].model;
    return on.every(function (t) { return S.tools[t.id].model === m; }) ? m : '混合 · ' + on.length + ' 个工具';
  }
  function title(acct) {
    return '<div class="title mono"><div class="wm up"><i></i>VECTOREE GATEWAY <span>v0.1</span></div><div class="acct">' +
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
      '<div class="cell"><div class="lbl mono up">模型</div><div class="dd"><div class="sel mono' + (S.menu === 'model' ? ' open' : '') + (off ? ' dim' : '') + '" data-act="menu" data-m="model" tabindex="0" style="min-width:190px">' + (gm || '— 未选择 —') + '</div>' + (S.menu === 'model' ? ddMenu('all', gm) : '') + '</div></div>' +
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
    return '<div class="card' + (on ? ' on' : '') + '">' +
      '<div class="nm"><span class="nmw">' + logo(t.id) + t.name + '</span><button class="tog' + (on ? ' on' : '') + '" data-act="toggle" data-t="' + t.id + '" aria-label="' + t.name + ' 接入开关" aria-pressed="' + on + '"></button></div>' +
      '<div class="path mono">' + t.path + '</div><div class="grow"></div>' +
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
    var on = onList();
    if (!on.length) return '<div class="panel" id="p-usage"><div class="ph"><span class="mono up" style="font-weight:700">今日用量</span></div><div class="empty mono">接入后显示</div></div>';
    var week = S.range === 'week', k = week ? WEEK_K : 1, lim = week ? LIMIT_WEEK : LIMIT_DAY;
    var total = on.reduce(function (a, t) { return a + USE[t.id]; }, 0) * k, pct = Math.min(100, total / lim * 100);
    var ticks = week ? [0, 70, 140, 210, 280, '¥350'] : [0, 10, 20, 30, 40, '¥50'];
    var mini = TOOLS.map(function (t) {
      var v = S.tools[t.id].on ? USE[t.id] * k : 0;
      return '<div class="minibar mono"><span>' + t.name.toUpperCase() + '</span><div class="trk"><i style="width:' + (total ? v / total * 100 : 0) + '%"></i></div><span>¥' + (v ? v.toFixed(1) : '0') + '</span></div>';
    }).join('');
    return '<div class="panel" id="p-usage"><div class="ph"><span class="mono up" style="font-weight:700">' + (week ? '近 7 天用量' : '今日用量') + '</span>' +
      '<span class="rng mono"><button data-act="range" data-v="today" class="' + (week ? '' : 'on') + '">今日</button><button data-act="range" data-v="week" class="' + (week ? 'on' : '') + '">7天</button></span></div>' +
      '<div class="inst col"><div class="uhead"><span class="mono" style="font-size:30px;font-weight:600">¥' + total.toFixed(2) + '</span><span class="lbl mono">/ ¥' + lim + '.00 · ' + Math.round(pct) + '%</span></div>' +
      '<div><div class="seg2"><i style="width:' + pct.toFixed(1) + '%"></i></div><div class="uruler mono" style="margin-top:3px">' + ticks.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div></div>' +
      '<div class="rows" style="gap:8px">' + mini + '</div></div></div>';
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
    $('#app').innerHTML = S.screen === 'gate' ? gateView() : mainView();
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
        sessionStorage.setItem('vg-in', '1'); sessionStorage.setItem('vg-key', S.keyTail); go('#/app'); break;
      case 'logout': sessionStorage.removeItem('vg-in'); go('#/login'); break;
      case 'menu': var m = el.getAttribute('data-m'); S.menu = S.menu === m ? null : m; render(); e.stopPropagation(); break;
      case 'pick-gw':
        if (v === 'custom') { S.menu = null; render(); toast('演示：自定义网关地址暂未接入'); break; }
        S.gw = +v; S.menu = null; render(); setNeedle(curLat()); toast('已切到 ' + GW[S.gw].id + ' · ' + GW[S.gw].url); break;
      case 'pick-model':
        var kind = el.getAttribute('data-k');
        if (kind === 'all') onList().forEach(function (x) { S.tools[x.id].model = v; });
        else S.tools[kind].model = v;
        S.menu = null; render(); toast((kind === 'all' ? '全部已接入工具' : TOOLS.filter(function (x) { return x.id === kind; })[0].name) + ' 已切换模型 → ' + v); break;
      case 'toggle': writeTool(t, !S.tools[t].on); render(); setNeedle(curLat()); break;
      case 'connect': writeTool(t, true); render(); setNeedle(curLat()); break;
      case 'speed': if (location.hash !== '#/speed') history.pushState(null, '', '#/speed'); runSpeed(); break;
      case 'usage':
        if (location.hash !== '#/usage') history.pushState(null, '', '#/usage');
        var up = $('#p-usage'); if (up) { up.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); up.classList.remove('flash'); void up.offsetWidth; up.classList.add('flash'); }
        break;
      case 'range': S.range = v; render(); break;
      case 'fastest':
        var bi = GW.map(function (g) { return g.id; }).indexOf(S.speed.best);
        if (bi === S.gw) toast('当前已经是最快网关 ' + S.speed.best); else { S.gw = bi; render(); setNeedle(curLat()); toast('已切到最快网关 ' + S.speed.best); }
        break;
      case 'reset-empty': S = freshState(true); S.screen = 'main'; history.replaceState(null, '', '#/app'); needleV = curLat(); render(); break;
      case 'reset': S = freshState(false); S.screen = 'main'; history.replaceState(null, '', '#/app'); needleV = curLat(); render(); break;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && S.menu) { S.menu = null; render(); }
    if (e.key === 'Enter' && S.screen === 'gate') { var b = $('[data-act="enter"]'); if (b) b.click(); }
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.classList.contains('sel') && document.activeElement.getAttribute('data-act')) { e.preventDefault(); document.activeElement.click(); }
  });

  route();
})();
