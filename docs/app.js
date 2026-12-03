(function () {
  var URL_ = 'https://vectoree.ai/api/v1', MODEL = 'vectoree/auto';
  var STEPS = [
    { id: 'login', t: '登录', s: '01 // LOGIN' },
    { id: 'tool', t: '选工具', s: '02 // TOOL' },
    { id: 'connect', t: '一键接入', s: '03 // CONNECT' },
    { id: 'switch', t: '切网关 / 模型', s: '04 // SWITCH' },
    { id: 'speed', t: '测速', s: '05 // SPEED' },
    { id: 'end', t: '收尾', s: '06 // DONE' }
  ];
  var TOOLS = { cursor: 'Cursor', claude: 'Claude Code', codex: 'Codex' };
  var NODES = [
    { id: 'main', name: '主网关', host: 'gw-main.vectoree.ai', ms: 42 },
    { id: 'backup', name: '备用网关', host: 'gw-backup.vectoree.ai', ms: 68 },
    { id: 'hk', name: '香港节点', host: 'gw-hk.vectoree.ai', ms: 55 }
  ];
  var MODELS = ['vectoree/auto', 'vectoree/fast', 'vectoree/pro'];
  var S = { step: 0, max: 0, tool: null, connected: false, node: 'main', model: MODEL, tested: false };

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function go(n) { S.step = n; if (n > S.max) S.max = n; render(); }

  function renderSteps() {
    $('steps').innerHTML = STEPS.map(function (x, i) {
      var cls = (i === S.step ? 'on ' : '') + (i < S.max || (i < S.step) ? 'done' : '');
      var dis = i > S.max ? ' disabled' : '';
      return '<button data-i="' + i + '" class="' + cls + '"' + dis + '>' + x.t + '<small>' + x.s + '</small></button>';
    }).join('');
    Array.prototype.forEach.call($('steps').querySelectorAll('button'), function (b) {
      b.onclick = function () { go(+b.dataset.i); };
    });
  }
  function nav(prev, nextLabel, nextOk) {
    return '<div class="nav">' + (prev ? '<button class="btn" id="prev">← 上一步</button>' : '<span></span>') +
      (nextLabel ? '<button class="btn pri" id="next"' + (nextOk === false ? ' disabled style="opacity:.4;cursor:not-allowed"' : '') + '>' + nextLabel + ' →</button>' : '') + '</div>';
  }
  function bindNav() {
    if ($('prev')) $('prev').onclick = function () { go(S.step - 1); };
    if ($('next')) $('next').onclick = function () { if (!$('next').disabled) go(S.step + 1); };
  }
  function copyBtn(v, b) {
    b.onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(v).catch(function () {});
      var o = b.textContent; b.textContent = '已复制 ✓'; setTimeout(function () { b.textContent = o; }, 1200);
    };
  }
  function toast(m) { var t = $('toast'); t.textContent = m; t.className = 'toast show'; }

  var V = {
    login: function () {
      return '<p class="lbl">&gt; STEP 01 // 简化登录（demo）</p><h1>登录 VECTOREE</h1>' +
        '<p class="sub">账号、发 Key、席位与账单都走官网；应用只做切换。Demo 中任意输入即可登录。</p>' +
        '<p class="lbl">// 控制台 KEY</p><input id="key" type="password" placeholder="粘贴控制台 Key（任意内容）" autocomplete="off">' +
        '<p class="hint">&gt; 假登录：不会发送请求，不保存任何内容。</p>' +
        '<div style="margin-top:16px"><button class="btn pri big" id="login">登录</button></div>';
    },
    tool: function () {
      var c = Object.keys(TOOLS).map(function (k) {
        return '<button class="card' + (S.tool === k ? ' sel' : '') + '" data-t="' + k + '"><span>&gt; ' + k.toUpperCase() + '</span><b>' + TOOLS[k] + '</b><span>// 点击进入接入</span></button>';
      }).join('');
      return '<p class="lbl">&gt; STEP 02 // 选择要接入的工具</p><h1>选工具</h1><p class="sub">Cursor、Claude Code、Codex 不用换，改个地址就能用上各家模型。</p><div class="cards">' + c + '</div>' + nav(true);
    },
    connect: function () {
      var rows = '<div class="row"><span class="k">&gt; Base URL</span><code>' + URL_ + '</code><button class="btn sm" data-c="' + URL_ + '">复制</button></div>' +
        '<div class="row"><span class="k">&gt; 模型名</span><code>' + MODEL + '</code><button class="btn sm" data-c="' + MODEL + '">复制</button></div>';
      if (S.tool !== 'cursor') {
        rows = '<div class="row"><span class="k">&gt; Base URL</span><code>' + URL_ + '</code><button class="btn sm" data-c="' + URL_ + '">复制</button></div>';
      }
      var note = S.tool === 'cursor' ? '// Cursor：Base URL 与模型名分别填入两处，各自复制' : '// ' + TOOLS[S.tool] + '：仅需写入一项 Base URL（模型名在下一步切换）';
      return '<p class="lbl">&gt; STEP 03 // ' + TOOLS[S.tool].toUpperCase() + '</p><h1>一键接入</h1><p class="sub">将写入的配置如下。Demo 不会真的写文件。</p>' +
        '<p class="lbl">' + note + '</p><div class="cfg">' + rows + '</div>' +
        '<button class="btn big ' + (S.connected ? 'ok' : 'pri') + '" id="conn">' + (S.connected ? '✓ 已接入 ' + TOOLS[S.tool] : '一键接入') + '</button>' +
        nav(true, '下一步：切换', S.connected);
    },
    'switch': function () {
      var n = NODES.map(function (x) { return '<option value="' + x.id + '"' + (x.id === S.node ? ' selected' : '') + '>' + x.name + ' · ' + x.host + '</option>'; }).join('');
      var m = MODELS.map(function (x) { return '<option' + (x === S.model ? ' selected' : '') + '>' + x + '</option>'; }).join('');
      return '<p class="lbl">&gt; STEP 04 // 切换</p><h1>切网关 / 切模型</h1><p class="sub">一个 Key 调多家模型，换模型只改模型名。</p>' +
        '<div class="fields"><div><p class="lbl">// 网关节点</p><select id="node">' + n + '</select></div>' +
        '<div><p class="lbl">// 模型</p><select id="model">' + m + '</select></div></div>' +
        '<div class="toast" id="toast"></div>' + nav(true, '下一步：测速');
    },
    speed: function () {
      var cards = NODES.map(function (x) {
        return '<div class="node" data-n="' + x.id + '"><span class="pill">' + (x.id === S.node ? '当前' : '备选') + '</span><h3>' + x.name + '</h3><span class="hint">' + x.host + '</span>' +
          '<div class="ms" data-ms>— ms</div><div class="bar"><i></i></div><p class="hint" data-st>&gt; 未测速</p></div>';
      }).join('');
      return '<p class="lbl">&gt; STEP 05 // 测速</p><h1>测速</h1><p class="sub">对比各网关节点连通性与延迟（假数据）。</p>' +
        '<button class="btn pri" id="test">▶ 开始测速</button><div class="nodes">' + cards + '</div>' + nav(true, '下一步：收尾');
    },
    end: function () {
      var nd = NODES.filter(function (x) { return x.id === S.node; })[0];
      return '<p class="lbl">&gt; STEP 06 // 完成</p><h1>已就绪</h1>' +
        '<div class="done-box"><p class="lbl">// 当前状态</p><b>' + TOOLS[S.tool] + '</b> → ' + nd.name + ' → <b>' + S.model + '</b></div>' +
        '<p class="sub" style="margin-top:22px">用量与按模型拆分的账单在网站查看。 <a href="https://vectoree.ai" target="_blank" rel="noopener">打开控制台账单 ↗</a></p>' +
        nav(true) + '<div class="nav" style="padding-top:0"><span></span><button class="btn" id="again">↺ 重新演示</button></div>';
    }
  };

  function bind() {
    var id = STEPS[S.step].id;
    if (id === 'login') {
      var go1 = function () { go(1); };
      $('login').onclick = go1;
      $('key').onkeydown = function (e) { if (e.key === 'Enter') go1(); };
    }
    if (id === 'tool') Array.prototype.forEach.call(document.querySelectorAll('.card'), function (b) {
      b.onclick = function () { if (S.tool !== b.dataset.t) { S.connected = false; } S.tool = b.dataset.t; go(2); };
    });
    if (id === 'connect') {
      Array.prototype.forEach.call(document.querySelectorAll('[data-c]'), function (b) { copyBtn(b.dataset.c, b); });
      $('conn').onclick = function () { S.connected = true; render(); };
    }
    if (id === 'switch') {
      $('node').onchange = function () { S.node = this.value; S.tested = false; toast('✓ 已切换网关：' + NODES.filter(function (x) { return x.id === S.node; })[0].name); };
      $('model').onchange = function () { S.model = this.value; toast('✓ 已切换模型：' + S.model); };
    }
    if (id === 'speed') $('test').onclick = function () {
      var btn = this; btn.textContent = '测速中…';
      Array.prototype.forEach.call(document.querySelectorAll('.node'), function (el, i) {
        var n = NODES[i];
        setTimeout(function () {
          el.querySelector('[data-ms]').textContent = n.ms + ' ms';
          el.querySelector('.bar i').style.width = Math.max(10, 100 - n.ms) + '%';
          el.querySelector('[data-st]').textContent = '> 已连通，延迟 ' + n.ms + ' ms' + (n.ms === 42 ? '（最快）' : '');
          if (n.ms === 42) el.querySelector('.pill').className = 'pill good';
          if (i === NODES.length - 1) btn.textContent = '↻ 重新测速';
        }, 500 + i * 450);
      });
    };
    if (id === 'end' && $('again')) $('again').onclick = function () { S = { step: 0, max: 0, tool: null, connected: false, node: 'main', model: MODEL, tested: false }; render(); };
    bindNav();
  }
  function render() { renderSteps(); $('stage').innerHTML = V[STEPS[S.step].id](); bind(); }
  render();
})();
