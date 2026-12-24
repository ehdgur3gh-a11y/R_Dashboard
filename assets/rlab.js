/* =========================================================
   R 실행기(webR) + 통계 실험 위젯
   - R 코드는 브라우저 안에서 실행됩니다 (서버로 보내지 않음)
   - 미리 저장한 결과: assets/data/outputs.js (코드가 바뀌면 자동으로 숨김)
   ========================================================= */
(function () {
  'use strict';
  var W = window.AIW, WEBR = 'https://webr.r-wasm.org/v0.6.0/';
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function qsa(s, r) { return [].slice.call(r.querySelectorAll(s)); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function f(v, d) { return v.toFixed(d == null ? 2 : d); }
  function rng(seed) { return function () { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function norm(R) { return Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R()); }
  function mean(a) { return a.reduce(function (s, x) { return s + x; }, 0) / a.length; }

  /* ---------- R 실행 엔진 ---------- */
  var boot = null, inst = null;
  function start() {
    if (!boot) boot = import(WEBR + 'webr.mjs').then(async function (m) {
      var w = new m.WebR({ baseUrl: WEBR });
      inst = w;
      await w.init();
      var files = window.R_FILES || {};
      for (var k in files) await w.FS.writeFile('/home/web_user/' + k, new TextEncoder().encode(files[k]));
      await w.evalRVoid('options(width = 62, digits = 5)');
      return w;
    }).catch(function (e) { boot = null; throw e; });
    return boot;
  }
  function kill() { if (inst) try { inst.close(); } catch (e) { } inst = null; boot = null; }
  async function runR(code, say, clean) {
    say('R을 준비하고 있어요… 처음 한 번은 내려받느라 시간이 걸려요.');
    var w = await start();
    var pk = {}; code.replace(/^[^#\n]*?library\((\w+)\)/gm, function (_, p) { pk[p] = 1; });
    pk = Object.keys(pk);
    if (pk.length) {
      var s0 = await new w.Shelter();
      try {
        var need = [];
        for (var i = 0; i < pk.length; i++) if (!await w.evalRBoolean('nzchar(system.file(package = "' + pk[i] + '"))')) need.push(pk[i]);
        if (need.length) { say('패키지 설치 중: ' + need.join(', ') + ' (처음 한 번)'); await w.installPackages(need, { quiet: true }); }
        for (i = 0; i < pk.length; i++) await w.evalRVoid('suppressWarnings(suppressPackageStartupMessages(library(' + pk[i] + ')))');   // 안내 문구가 결과를 가리지 않게 미리 부름
      } finally { s0.purge(); }
    }
    say('실행 중…');
    if (clean) await w.evalRVoid('rm(list = ls(all.names = TRUE), envir = globalenv())');
    var sh = await new w.Shelter();
    try {
      var r = await sh.captureR(code, { withAutoprint: true, captureStreams: true, captureConditions: false, captureGraphics: { width: 460, height: 312, pointsize: 12 } });
      return { text: r.output.filter(function (o) { return o.type === 'stdout' || o.type === 'stderr'; }).map(function (o) { return o.data; }).join('\n'), images: r.images };
    } finally { sh.purge(); }
  }
  window.RLAB = { run: runR, hash: hash, kill: kill };

  function paint(code) {
    var re = /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(function|if|else|for|while|repeat|break|next|in|TRUE|FALSE|NA|NULL)\b|\b([A-Za-z][\w.]*)(?=\()|\b(\d+(?:\.\d+)?(?:e-?\d+)?)\b/g, o = '', p = 0, m;
    while ((m = re.exec(code))) { o += esc(code.slice(p, m.index)) + '<span class="' + (m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : m[4] ? 'f' : 'n') + '">' + esc(m[0]) + '</span>'; p = re.lastIndex; }
    return o + esc(code.slice(p)) + '\n';
  }

  W.r = function (w) {
    var box = el('div', 'w w-r' + (w.wide === false ? '' : ' wide'));
    box.innerHTML = '<div class="rc-bar"><span class="rc-name">' + (w.title || 'R') + '</span>' +
      (w.local ? '<span>💻 RStudio에서 실행</span>' : '<button type="button" class="run" data-tap="' + (w.sol ? '빈칸 채우고 실행' : '실행 (고쳐서 다시 해도 돼요)') + '">▶ 실행</button>') +
      (w.sol ? '<button type="button" data-a="sol">정답</button>' : '') + '<button type="button" data-a="copy">복사</button><button type="button" data-a="reset" title="처음 코드로">↺</button></div>' +
      (w.task ? '<div class="rc-task">✏️ ' + w.task + '</div>' : '') +
      '<div class="rc-grid"><div class="rc-code"><div class="rc-in"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="R 코드"></textarea></div></div><div class="rc-out" aria-live="polite"></div><div class="rc-fig"></div></div>';
    var ta = box.querySelector('textarea'), pre = box.querySelector('pre'), out = box.querySelector('.rc-out'), fig = box.querySelector('.rc-fig'), grid = box.querySelector('.rc-grid'), btn = box.querySelector('.run'), busy = 0;
    function sync() { pre.innerHTML = paint(ta.value); }
    // 글 결과가 코드보다 길면 그래프를 코드 아래 빈자리(PC)로 보냄
    function place(text) {
      var n = text ? text.split('\n').length : 0, m = ta.value.split('\n').length, both = n && n >= m;
      grid.classList.toggle('tight', (both ? m : n) > 10); fig.innerHTML = ''; grid.classList.toggle('both', !!both); return both ? fig : out; }
    function preview() {
      place(false);
      var o = (window.R_OUT || {})[hash(ta.value)];
      if (w.local && !o) { out.innerHTML = '<div class="rc-lab">안내</div><div class="small">' + (w.note || '이 코드는 내 컴퓨터의 RStudio에서 실행하세요.') + '</div>'; return; }
      if (!o) { out.innerHTML = '<div class="rc-lab">결과</div><p class="muted small" style="margin:0">' + (w.sol ? '<code>___</code> 자리를 채우고 ▶ 실행을 누르세요.' : '▶ 실행을 누르면 결과가 나와요.') + '</p>'; return; }
      out.innerHTML = '<div class="rc-lab">저장된 결과</div>' + (o.t ? '<pre></pre>' : '');
      var at = place(o.i && o.t); (o.i || []).forEach(function (u) { var g = el('img'); g.alt = 'R 그래프 결과'; g.src = 'assets/plots/' + u; at.appendChild(g); });
      if (o.t) out.querySelector('pre').textContent = o.t;
    }
    function set(v) { ta.value = v; sync(); preview(); }
    ta.addEventListener('input', sync);
    async function go() {
      if (busy) { kill(); return; }
      if (ta.value.indexOf('___') >= 0) { place(false); out.innerHTML = '<div class="rc-lab err">✏️ 빈칸이 남아 있어요</div><p class="small" style="margin:0"><code>___</code> 자리를 모두 채운 뒤 다시 실행하세요. 막히면 <b>정답</b>을 눌러 비교해 보세요.</p>'; return; }
      var id = busy = Date.now(); btn.textContent = '■ 멈춤'; btn.classList.add('stop');
      var stopped = new Promise(function (_, no) { var t = setInterval(function () { if (busy !== id) clearInterval(t); else if (!inst && !boot) { clearInterval(t); no(new Error('실행을 멈췄어요. 다시 실행하면 R을 새로 시작해요.')); } }, 300); });
      try {
        var r = await Promise.race([runR(ta.value, function (s) { place(false); out.innerHTML = '<div class="rc-lab">⏳ ' + s + '</div>'; }), stopped]);
        out.innerHTML = /^Error/m.test(r.text) ? '<div class="rc-lab err">⚠ 오류가 났어요. 메시지를 읽고 고쳐 보세요.</div>' : '<div class="rc-lab live">✔ 방금 실행한 결과</div>';
        if (r.text) { var p = el('pre'); p.textContent = r.text; out.appendChild(p); }
        var at = place(r.images.length && r.text);
        r.images.forEach(function (im) { var c = el('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); at.appendChild(c); });
        if (!r.text && !r.images.length) out.appendChild(el('p', 'muted small', '오류 없이 실행됐어요. 화면에 출력하는 명령이 없었어요.'));
      } catch (e) {
        var net = /import|fetch|network|load/i.test(e.message) && !inst;
        out.innerHTML = '<div class="rc-lab err">⚠ 오류</div>';
        var q = el('pre', 'err'); q.textContent = net ? 'R을 내려받지 못했어요. 인터넷 연결을 확인하거나 RStudio에서 실행하세요.' : e.message; out.appendChild(q);
      }
      busy = 0; btn.textContent = '▶ 실행'; btn.classList.remove('stop');
      box.dispatchEvent(new CustomEvent('r-done', { bubbles: true }));
    }
    if (btn) btn.addEventListener('click', go);
    ta.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && btn) { e.preventDefault(); if (!busy) go(); }
    });
    qsa('[data-a]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.a === 'reset') set(w.code);
        else if (b.dataset.a === 'sol') set(w.sol);
        else {
          var done = function (ok) { b.textContent = ok ? '✔ 복사됨' : '복사 실패'; setTimeout(function () { b.textContent = '복사'; }, 1500); };
          try { navigator.clipboard.writeText(ta.value).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
        }
      });
    });
    set(w.code);
    return box;
  };

  W.files = function (w) {
    return el('div', 'w', '<div class="w-title">📥 실습 파일</div><div class="btn-row">' + w.items.map(function (x) { return '<a class="btn" download href="data/' + x[0] + '" data-tap="' + x[0] + ' 받기">' + x[0] + '</a><span class="small muted">' + x[1] + '</span>'; }).join('') + '</div>');
  };

  /* ---------- 그림 도우미 ---------- */
  var VW = 480, VH = 270, M = { l: 40, r: 12, t: 12, b: 34 };
  function scale(d0, d1, r0, r1) { return function (v) { return r0 + (v - d0) / (d1 - d0) * (r1 - r0); }; }
  function frame(xd, yd, xl, yl, body, hideY) {
    var X = scale(xd[0], xd[1], M.l, VW - M.r), Y = scale(yd[0], yd[1], VH - M.b, M.t), s = '', i, v;
    for (i = 0; i <= 5; i++) { v = xd[0] + (xd[1] - xd[0]) * i / 5; s += '<text x="' + X(v) + '" y="' + (VH - 18) + '" text-anchor="middle" style="font-size:11px">' + (+v.toFixed(1)) + '</text>'; }
    if (!hideY) for (i = 0; i <= 4; i++) { v = yd[0] + (yd[1] - yd[0]) * i / 4; s += '<line x1="' + M.l + '" x2="' + (VW - M.r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#edf0f6"/><text x="' + (M.l - 5) + '" y="' + (Y(v) + 4) + '" text-anchor="end" style="font-size:11px">' + (+v.toFixed(1)) + '</text>'; }
    return s + '<line x1="' + M.l + '" x2="' + (VW - M.r) + '" y1="' + (VH - M.b) + '" y2="' + (VH - M.b) + '" stroke="#9aa5bd"/>' + body(X, Y) + '<text x="' + (VW / 2) + '" y="' + (VH - 3) + '" text-anchor="middle">' + xl + '</text>' + (yl ? '<text x="' + (M.l + 4) + '" y="' + (M.t + 10) + '">' + yl + '</text>' : '');
  }
  function lab(title, sliders, tap) {
    var box = el('div', 'w'), v = {};
    box.innerHTML = '<div class="w-title">' + title + '</div><svg class="lab-svg" viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="' + title.replace(/<[^>]+>/g, '') + '"></svg><div class="lab-read"></div>' +
      (sliders.length ? '<div class="lab-ctl" data-tap="' + (tap || '막대를 움직여 보기') + '">' + sliders.map(function (s) { v[s[0]] = s[5]; return '<label><span>' + s[1] + '</span><input type="range" data-k="' + s[0] + '" min="' + s[2] + '" max="' + s[3] + '" step="' + s[4] + '" value="' + s[5] + '"><output>' + s[5] + '</output></label>'; }).join('') + '</div>' : '') +
      '<div class="btn-row"></div><div class="lab-verdict" hidden></div>';
    var L = {
      box: box, v: v, svg: box.querySelector('svg'), btns: box.querySelector('.btn-row'), draw: function () { },
      read: function (a) { box.querySelector('.lab-read').innerHTML = a.map(function (x) { return '<span>' + x[0] + ' <b>' + x[1] + '</b></span>'; }).join(''); },
      say: function (t) { var d = box.querySelector('.lab-verdict'); d.hidden = !t; d.innerHTML = t || ''; },
      set: function (k, x) { v[k] = x; var i = box.querySelector('[data-k=' + k + ']'); i.value = x; i.nextSibling.textContent = x; },
      btn: function (t, fn, ghost, tapT) { var b = el('button', 'btn sm' + (ghost ? ' ghost' : ''), t); b.type = 'button'; if (tapT) b.setAttribute('data-tap', tapT); b.addEventListener('click', fn); L.btns.appendChild(b); return b; }
    };
    qsa('input[type=range]', box).forEach(function (i) { i.addEventListener('input', function () { v[i.dataset.k] = +i.value; i.nextSibling.textContent = i.value; L.draw(); }); });
    return L;
  }

  /* 벡터 조건 고르기 */
  W.vec = function (w) {
    var box = el('div', 'w');
    box.innerHTML = '<div class="w-title">' + w.title + '</div><div class="btn-row" data-tap="조건 고르기">' + w.conds.map(function (c, i) { return '<button type="button" class="chip-btn" data-i="' + i + '"><code>' + esc(c[0]) + '</code></button>'; }).join('') + '</div><div class="vec">' + w.x.map(function (x, i) { return '<span><small>[' + (i + 1) + ']</small>' + x + '</span>'; }).join('') + '</div><div class="lab-verdict"></div>';
    function pick(i) {
      var c = w.conds[i], n = 0;
      qsa('.vec span', box).forEach(function (s, j) { var ok = c[1](w.x[j], j); s.classList.toggle('on', ok); if (ok) n++; });
      qsa('.chip-btn', box).forEach(function (b, j) { b.classList.toggle('on', i === j); });
      box.querySelector('.lab-verdict').innerHTML = '선택된 원소 <b>' + n + '개</b> — ' + c[2];
    }
    qsa('.chip-btn', box).forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
    pick(0); return box;
  };

  /* 반복문 따라가기 */
  W.loop = function (w) {
    var box = el('div', 'w'), i = -1, hot = 0;
    box.innerHTML = '<div class="w-title">🔁 for 문을 한 바퀴씩: tmax[i] >= ' + w.cut + ' 이면 hot에 1 더하기</div><div class="vec">' + w.x.map(function (x, j) { return '<span><small>i=' + (j + 1) + '</small>' + x + '</span>'; }).join('') + '</div><div class="lab-verdict"></div><div class="btn-row"><button type="button" class="btn" data-tap="한 바퀴 돌리기">한 바퀴 ▶</button><button type="button" class="btn ghost">처음부터</button></div>';
    var b = qsa('button', box), sp = qsa('.vec span', box), d = box.querySelector('.lab-verdict');
    function show() {
      sp.forEach(function (s, j) { s.className = j === i ? 'cur' : j < i && w.x[j] >= w.cut ? 'on' : ''; });
      d.innerHTML = i < 0 ? '시작: <code>hot &lt;- 0</code>' : 'i = ' + (i + 1) + ', tmax[i] = ' + w.x[i] + ' → ' + (w.x[i] >= w.cut ? '<b>TRUE</b>, hot에 1을 더함' : '<b>FALSE</b>, 그대로 둠') + ' → hot = <b>' + hot + '</b>' + (i === w.x.length - 1 ? ' (끝)' : '');
      b[0].disabled = i >= w.x.length - 1;
    }
    b[0].addEventListener('click', function () { i++; if (w.x[i] >= w.cut) hot++; show(); });
    b[1].addEventListener('click', function () { i = -1; hot = 0; show(); });
    show(); return box;
  };

  /* 이상값과 평균·중앙값 */
  W.outlier = function () {
    var base = [21, 22, 22, 23, 24, 24, 25], L = lab('이상값 하나가 평균과 중앙값에 주는 영향', [['x', '여덟 번째 값', 20, 60, 1, 25]]);
    L.draw = function () {
      var a = base.concat(L.v.x), s = a.slice().sort(function (p, q) { return p - q; }), m = mean(a), md = (s[3] + s[4]) / 2;
      var sd = Math.sqrt(a.reduce(function (t, x) { return t + (x - m) * (x - m); }, 0) / 7), seen = {};
      L.svg.innerHTML = frame([15, 65], [0, 5], '기온 (℃)', '', function (X, Y) {
        return a.map(function (x, i) { seen[x] = (seen[x] || 0) + 1; return '<circle cx="' + X(x) + '" cy="' + Y(seen[x] * .5) + '" r="8" fill="' + (i === 7 ? '#e0265e' : '#2b59e8') + '"/>'; }).join('') +
          '<line x1="' + X(m) + '" x2="' + X(m) + '" y1="' + Y(3.4) + '" y2="' + Y(0) + '" stroke="#c4500e" stroke-width="2.5"/><text x="' + (X(m) + 5) + '" y="' + Y(3.3) + '" style="fill:#c4500e;font-weight:700">평균</text><line x1="' + X(md) + '" x2="' + X(md) + '" y1="' + Y(4.4) + '" y2="' + Y(0) + '" stroke="#087f7c" stroke-width="2.5" stroke-dasharray="5 3"/><text x="' + (X(md) + 5) + '" y="' + Y(4.3) + '" style="fill:#087f7c;font-weight:700">중앙값</text>';
      }, true);
      L.read([['평균', f(m)], ['중앙값', f(md)], ['표준편차', f(sd)]]);
      L.say(L.v.x > 35 ? '평균과 표준편차는 크게 끌려가지만 중앙값은 거의 그대로예요.' : '값이 고르게 모여 있으면 평균과 중앙값이 비슷해요.');
    };
    L.draw(); return L.box;
  };

  /* 히스토그램 구간 수 */
  W.bins = function (w) {
    var L = lab(w.title || '구간 수에 따라 달라지는 히스토그램', [['k', '구간 수', 2, 40, 1, 10]]), a = w.x, lo = Math.min.apply(0, a), hi = Math.max.apply(0, a);
    L.draw = function () {
      var k = L.v.k, c = new Array(k).fill(0), mx;
      a.forEach(function (x) { c[Math.min(k - 1, Math.floor((x - lo) / (hi - lo) * k))]++; });
      mx = Math.max.apply(0, c);
      L.svg.innerHTML = frame([lo, hi], [0, Math.ceil(mx * 1.05 / 4) * 4], w.xl, '빈도', function (X, Y) { return c.map(function (n, i) { var x0 = X(lo + (hi - lo) * i / k), x1 = X(lo + (hi - lo) * (i + 1) / k); return '<rect x="' + x0 + '" y="' + Y(n) + '" width="' + Math.max(1, x1 - x0 - 1) + '" height="' + (Y(0) - Y(n)) + '" fill="#2b59e8" opacity=".8"/>'; }).join(''); });
      L.read([['자료 수', a.length], ['구간 폭', f((hi - lo) / k, 1)]]);
      L.say(k < 5 ? '구간이 너무 적으면 분포의 모양이 뭉개져요.' : k > 25 ? '구간이 너무 많으면 우연한 들쭉날쭉함이 두드러져요.' : '전체 모양이 잘 드러나는 구간 수예요.');
    };
    L.draw(); return L.box;
  };

  /* 표본평균의 분포 */
  W.clt = function () {
    var R = rng(11), ms = [], L = lab('치우친 모집단(하루 강수량)에서 표본평균 모으기', [['n', '표본 크기 n', 2, 60, 1, 5]]);
    function add(t) { for (var i = 0; i < t; i++) { var s = 0; for (var j = 0; j < L.v.n; j++) s += -10 * Math.log(1 - R()); ms.push(s / L.v.n); } show(); }
    function show() {
      var c = new Array(30).fill(0); ms.forEach(function (m) { c[Math.min(29, Math.floor(m))]++; });
      var mx = Math.max(5, Math.max.apply(0, c));
      L.svg.innerHTML = frame([0, 30], [0, Math.ceil(mx * 1.05 / 4) * 4], '표본평균 (mm)', '횟수', function (X, Y) { return c.map(function (n, i) { return '<rect x="' + X(i) + '" y="' + Y(n) + '" width="' + (X(1) - X(0) - 1) + '" height="' + (Y(0) - Y(n)) + '" fill="#087f7c" opacity=".8"/>'; }).join('') + '<line x1="' + X(10) + '" x2="' + X(10) + '" y1="' + Y(0) + '" y2="' + M.t + '" stroke="#e0265e" stroke-width="2"/><text x="' + (X(10) + 5) + '" y="24" style="fill:#e0265e">모평균 10</text>'; });
      var m = ms.length ? mean(ms) : 0, sd = ms.length > 1 ? Math.sqrt(ms.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / (ms.length - 1)) : 0;
      L.read([['뽑은 횟수', ms.length], ['표본평균들의 평균', f(m)], ['표본평균들의 표준편차', f(sd)], ['이론값 10/√n', f(10 / Math.sqrt(L.v.n))]]);
      L.say('n을 키우면 분포가 좁아지고 종 모양에 가까워져요.');
    }
    L.draw = function () { ms = []; add(300); };
    L.btn('표본 300번 더 뽑기', function () { add(300); }, false, '더 뽑기'); L.draw(); return L.box;
  };

  /* t 분포 확률 */
  function lg(x) { var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .1208650973866179e-2, -.5395239384953e-5], y = x, t = x + 5.5, s = 1.000000000190015; t -= (x + .5) * Math.log(t); c.forEach(function (k) { s += k / ++y; }); return -t + Math.log(2.5066282746310005 * s / x); }
  function ib(x, a, b) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    if (x > (a + 1) / (a + b + 2)) return 1 - ib(1 - x, b, a);
    var bt = Math.exp(lg(a + b) - lg(a) - lg(b) + a * Math.log(x) + b * Math.log(1 - x)), c = 1, d = 1 / (1 - (a + b) * x / (a + 1)), h = d;
    for (var m = 1; m < 200; m++) { var m2 = 2 * m, aa = m * (b - m) * x / ((a - 1 + m2) * (a + m2)); d = 1 / (1 + aa * d); c = 1 + aa / c; h *= d * c; aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + 1 + m2)); d = 1 / (1 + aa * d); c = 1 + aa / c; var de = d * c; h *= de; if (Math.abs(de - 1) < 1e-10) break; }
    return bt * h / a;
  }
  function pt2(t, df) { return ib(df / (df + t * t), df / 2, .5); }

  W.ttest = function () {
    var L = lab('차이·흩어짐·표본 크기와 p값', [['d', '평균 차이 (kg/10a)', 0, 40, 1, 12], ['s', '표준편차 (kg/10a)', 5, 50, 1, 25], ['n', '집단별 표본 수', 3, 100, 1, 15]]);
    L.draw = function () {
      var d = L.v.d, s = L.v.s, n = L.v.n, t = d / (s * Math.sqrt(2 / n)), p = pt2(t, 2 * n - 2), a = 500, b = 500 + d;
      function curve(X, Y, m, c) { var q = ''; for (var x = 380; x <= 660; x += 3) q += (q ? 'L' : 'M') + X(x) + ' ' + Y(Math.exp(-(x - m) * (x - m) / 2 / s / s) * 5 / s); return '<path d="' + q + '" fill="' + c + '" fill-opacity=".15" stroke="' + c + '" stroke-width="2.5"/><line x1="' + X(m) + '" x2="' + X(m) + '" y1="' + Y(0) + '" y2="' + Y(5 / s) + '" stroke="' + c + '" stroke-dasharray="4 3"/>'; }
      L.svg.innerHTML = frame([380, 660], [0, 5.4 / s], '수량 (kg/10a)', '', function (X, Y) { return curve(X, Y, a, '#2b59e8') + curve(X, Y, b, '#c4500e') + '<text x="50" y="26" style="fill:#2b59e8;font-weight:700">● 관행</text><text x="50" y="44" style="fill:#c4500e;font-weight:700">● 스마트</text>'; }, true);
      L.read([['t', f(t)], ['자유도', 2 * n - 2], ['p값', p < .001 ? '< 0.001' : f(p, 3)], ['효과크기 d', f(d / s)]]);
      L.say(p < .05 ? 'p < 0.05 → 차이가 없다는 귀무가설을 기각해요.' : 'p ≥ 0.05 → 귀무가설을 기각할 근거가 부족해요. ‘차이가 없다’가 증명된 것은 아니에요.');
    };
    L.draw(); return L.box;
  };

  /* 상관계수 */
  W.corr = function () {
    var R = rng(5), z = [], i; for (i = 0; i < 80; i++) z.push([norm(R), norm(R)]);
    // 두 축을 표준화하고 서로 무관하게 만들어, 그려진 점의 r이 막대의 값과 정확히 같게 함
    function std(v) { var m = mean(v), s = Math.sqrt(mean(v.map(function (x) { return (x - m) * (x - m); }))); return v.map(function (x) { return (x - m) / s; }); }
    var za = std(z.map(function (p) { return p[0]; })), zb = std(z.map(function (p) { return p[1]; })), zc = mean(za.map(function (x, k) { return x * zb[k]; }));
    zb = std(zb.map(function (y, k) { return y - zc * za[k]; })); z = za.map(function (x, k) { return [x, zb[k]]; });
    var L = lab('상관계수 r과 점들의 모양', [['r', '상관계수 r', -1, 1, .05, .6]]);
    L.draw = function () {
      var r = L.v.r, A = Math.abs(r);
      L.svg.innerHTML = frame([-3.5, 3.5], [-3.5, 3.5], 'x (표준화한 값)', '', function (X, Y) { return z.map(function (p) { return '<circle cx="' + X(p[0]) + '" cy="' + Y(r * p[0] + Math.sqrt(1 - r * r) * p[1]) + '" r="4" fill="#087f7c" opacity=".7"/>'; }).join(''); });
      L.read([['r', f(r)], ['r² (설명되는 비율)', f(r * r)]]);
      L.say((A < .1 ? '직선 관계가 거의 없어요.' : A < .4 ? '약한 직선 관계예요.' : A < .7 ? '중간 정도의 직선 관계예요.' : '강한 직선 관계예요.') + (A >= .1 ? (r > 0 ? ' 함께 커져요.' : ' 하나가 커지면 다른 하나는 작아져요.') : '') + ' 구분 기준은 분야마다 달라요.');
    };
    L.draw(); return L.box;
  };

  /* 회귀선 맞추기 */
  W.line = function (w) {
    var P = w.pts, n = P.length, mx = mean(P.map(function (p) { return p[0]; })), my = mean(P.map(function (p) { return p[1]; })), sxy = 0, sxx = 0;
    P.forEach(function (p) { sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) * (p[0] - mx); });
    var B = sxy / sxx, A = my - B * mx, L = lab('직선을 움직여 오차제곱합(SSE)을 줄여 보세요', [['a', 'y절편 a', 0, 60, .5, 25.5], ['b', '기울기 b', 0, 2, .01, .8]]);
    function sse(a, b) { return P.reduce(function (s, p) { var e = p[1] - a - b * p[0]; return s + e * e; }, 0); }
    L.draw = function () {
      var a = L.v.a, b = L.v.b;
      L.svg.innerHTML = frame(w.xd, w.yd, w.xl, w.yl, function (X, Y) { return P.map(function (p) { return '<line x1="' + X(p[0]) + '" x2="' + X(p[0]) + '" y1="' + Y(p[1]) + '" y2="' + Y(a + b * p[0]) + '" stroke="#e0265e" stroke-width="2" opacity=".6"/><circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="5" fill="#2b59e8"/>'; }).join('') + '<line x1="' + X(w.xd[0]) + '" x2="' + X(w.xd[1]) + '" y1="' + Y(a + b * w.xd[0]) + '" y2="' + Y(a + b * w.xd[1]) + '" stroke="#172033" stroke-width="2.5"/>'; });
      var s = sse(a, b), best = sse(A, B);
      L.read([['ŷ =', f(a, 1) + ' + ' + f(b) + 'x'], ['SSE', f(s, 1)], ['최소 SSE', f(best, 1)]]);
      L.say(s < best * 1.03 ? '거의 최소제곱 직선이에요!' : '빨간 선(잔차)의 제곱을 모두 더한 값이 SSE예요.');
    };
    L.btn('최소제곱 직선 보기', function () { L.set('a', +A.toFixed(2)); L.set('b', +B.toFixed(3)); L.v.a = A; L.v.b = B; L.draw(); }, false, '정답과 비교'); L.draw(); return L.box;
  };

  var COL = ['#2b59e8', '#c4500e', '#087f7c', '#7a4dff', '#b8860b'];
  function blobs(seed, cs, n, sd) { var R = rng(seed), o = []; cs.forEach(function (c, g) { for (var i = 0; i < n; i++) o.push([c[0] + norm(R) * sd, c[1] + norm(R) * sd, g]); }); return o; }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

  /* K-최근접 이웃 */
  W.knn = function () {
    var P = blobs(21, [[3.2, 3.5], [6.4, 6.2]], 18, 1.25), q = [4.9, 5], L = lab('그림을 눌러 새 점을 놓고, 가까운 이웃의 다수결을 보세요', [['k', '이웃 수 k', 1, 15, 2, 3]], 'k 바꾸기'), names = ['가뭄 주의', '정상'], X, Y;
    L.draw = function () {
      var nb = P.map(function (p, i) { return [dist(p, q), i]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, L.v.k), c = [0, 0];
      nb.forEach(function (x) { c[P[x[1]][2]]++; });
      var g = c[0] > c[1] ? 0 : 1;
      L.svg.innerHTML = frame([0, 10], [0, 10], '토양수분 (0~10 척도)', '강수', function (x, y) {
        X = x; Y = y;
        return nb.map(function (k) { var p = P[k[1]]; return '<line x1="' + x(q[0]) + '" y1="' + y(q[1]) + '" x2="' + x(p[0]) + '" y2="' + y(p[1]) + '" stroke="#9aa5bd"/>'; }).join('') + P.map(function (p) { return p[2] ? '<circle cx="' + x(p[0]) + '" cy="' + y(p[1]) + '" r="5.5" fill="' + COL[0] + '"/>' : '<rect x="' + (x(p[0]) - 5) + '" y="' + (y(p[1]) - 5) + '" width="10" height="10" fill="' + COL[1] + '"/>'; }).join('') + '<path d="M' + x(q[0]) + ' ' + (y(q[1]) - 10) + 'l9 17h-18z" fill="' + (g ? COL[0] : COL[1]) + '" stroke="#172033" stroke-width="2"/>';
      });
      L.read([['■ 가뭄 주의', c[0] + '표'], ['● 정상', c[1] + '표']]); L.say('새 점(▲)의 분류: <b>' + names[g] + '</b>');
    };
    L.svg.style.cursor = 'crosshair';
    L.svg.addEventListener('click', function (e) { var r = L.svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * VW, py = (e.clientY - r.top) / r.height * VH; q = [Math.max(0, Math.min(10, (px - M.l) / (VW - M.l - M.r) * 10)), Math.max(0, Math.min(10, (VH - M.b - py) / (VH - M.b - M.t) * 10))]; L.draw(); });
    L.draw(); return L.box;
  };

  /* 의사결정나무의 첫 가지 */
  W.split = function () {
    var P = blobs(8, [[23.4, 5], [27.2, 5]], 25, 1.35), L = lab('기온 기준을 움직여 두 집단을 나눠 보세요', [['c', '기준 기온 (℃)', 20, 31, .1, 22]]);
    function gini(a) { if (!a.length) return 0; var p = a.filter(function (x) { return x[2]; }).length / a.length; return 2 * p * (1 - p); }
    function calc(c) { var l = P.filter(function (p) { return p[0] < c; }), r = P.filter(function (p) { return p[0] >= c; }); return { l: l, r: r, g: (l.length * gini(l) + r.length * gini(r)) / P.length }; }
    L.draw = function () {
      var c = L.v.c, z = calc(c), ok = z.l.filter(function (p) { return !p[2]; }).length + z.r.filter(function (p) { return p[2]; }).length;
      L.svg.innerHTML = frame([19, 32], [0, 10], '등숙기 평균기온 (℃)', '', function (X, Y) { return '<rect x="' + X(19) + '" y="' + M.t + '" width="' + (X(c) - X(19)) + '" height="' + (VH - M.b - M.t) + '" fill="#e7edff"/><rect x="' + X(c) + '" y="' + M.t + '" width="' + (X(32) - X(c)) + '" height="' + (VH - M.b - M.t) + '" fill="#fdeee4"/>' + P.map(function (p) { return p[2] ? '<rect x="' + (X(p[0]) - 5) + '" y="' + (Y(p[1]) - 5) + '" width="10" height="10" fill="' + COL[1] + '"/>' : '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="5.5" fill="' + COL[0] + '"/>'; }).join('') + '<line x1="' + X(c) + '" x2="' + X(c) + '" y1="' + M.t + '" y2="' + (VH - M.b) + '" stroke="#172033" stroke-width="2.5"/>'; }, true);
      L.read([['● 품질 정상 / ■ 품질 저하', ''], ['정확도', Math.round(ok / P.length * 100) + '%'], ['지니 불순도', f(z.g, 3)]]);
      L.say('나무는 불순도가 가장 작아지는 기준을 스스로 찾아요.');
    };
    L.btn('가장 좋은 기준 찾기', function () { var b = 9, k = 0; for (var c = 20; c <= 31; c += .1) { var g = calc(c).g; if (g < b - 1e-9) { b = g; k = c; } } L.set('c', +k.toFixed(1)); L.draw(); }, false, '자동으로 찾기'); L.draw(); return L.box;
  };

  /* K-평균 */
  W.kmeans = function () {
    var P = blobs(33, [[2.6, 7], [7.2, 7.4], [5, 2.6]], 16, .95), C, g, step, R = rng(4), L = lab('K-평균: 배정 → 중심 이동을 반복', [['k', '군집 수 k', 2, 5, 1, 3]], 'k 바꾸기');
    function init() { C = []; while (C.length < L.v.k) { var p = P[Math.floor(R() * P.length)]; if (!C.some(function (c) { return c[0] === p[0]; })) C.push([p[0], p[1]]); } g = P.map(function () { return -1; }); step = 0; L.say('중심(✚)을 자료 중에서 무작위로 골랐어요.'); show(); }
    function show() {
      var w = P.reduce(function (s, p, i) { return s + (g[i] < 0 ? 0 : Math.pow(dist(p, C[g[i]]), 2)); }, 0);
      L.svg.innerHTML = frame([0, 10], [0, 10], 'x₁', 'x₂', function (X, Y) { return P.map(function (p, i) { return '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="5" fill="' + (g[i] < 0 ? '#aab3c6' : COL[g[i]]) + '"/>'; }).join('') + C.map(function (c, i) { return '<path d="M' + (X(c[0]) - 9) + ' ' + Y(c[1]) + 'h18M' + X(c[0]) + ' ' + (Y(c[1]) - 9) + 'v18" stroke="#fff" stroke-width="9"/><path d="M' + (X(c[0]) - 9) + ' ' + Y(c[1]) + 'h18M' + X(c[0]) + ' ' + (Y(c[1]) - 9) + 'v18" stroke="' + COL[i] + '" stroke-width="5"/>'; }).join(''); });
      L.read([['단계', step], ['군집 내 제곱합', g[0] < 0 ? '-' : f(w, 1)]]);
    }
    function next() {
      if (step % 2 === 0) { var o = g.join(); g = P.map(function (p) { var b = 0; C.forEach(function (c, j) { if (dist(p, c) < dist(p, C[b])) b = j; }); return b; }); L.say(o === g.join() ? '✔ 배정이 더는 바뀌지 않아요. 끝!' : '① 각 점을 가장 가까운 중심에 배정했어요.'); if (o === g.join()) { show(); return; } }
      else { C = C.map(function (c, j) { var a = P.filter(function (_, i) { return g[i] === j; }); return a.length ? [mean(a.map(function (p) { return p[0]; })), mean(a.map(function (p) { return p[1]; }))] : c; }); L.say('② 중심을 군집의 평균 위치로 옮겼어요.'); }
      step++; show();
    }
    L.btn('다음 단계 ▶', next, false, '한 단계씩'); L.btn('중심 다시 뽑기', init, true); L.draw = init; init(); return L.box;
  };

  /* 연관규칙 계산기 */
  W.basket = function (w) {
    var all = []; w.rows.forEach(function (r) { r.forEach(function (x) { if (all.indexOf(x) < 0) all.push(x); }); });
    var A = all[0], B = all[1], box = el('div', 'w');
    function sel(id) { return '<select data-s="' + id + '" class="chip-btn">' + all.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select>'; }
    box.innerHTML = '<div class="w-title">🧺 규칙 고르기: 왼쪽을 했으면 오른쪽도 했을까?</div><div class="btn-row" data-tap="항목 두 개 고르기">' + sel('a') + ' ⇒ ' + sel('b') + '</div><table class="simple"></table><div class="lab-read"></div><div class="lab-verdict"></div>';
    var s = qsa('select', box); s[1].selectedIndex = 1;
    function draw() {
      A = s[0].value; B = s[1].value; var n = w.rows.length, a = 0, b = 0, ab = 0;
      box.querySelector('table').innerHTML = w.rows.map(function (r, i) { var x = r.indexOf(A) >= 0, y = r.indexOf(B) >= 0; a += x; b += y; ab += x && y; return '<tr' + (x && y ? ' style="background:var(--ok-soft)"' : '') + '><td>농가 ' + (i + 1) + '</td><td>' + r.map(function (t) { return t === A || t === B ? '<b>' + t + '</b>' : t; }).join(', ') + '</td></tr>'; }).join('');
      var lift = ab / n / (a / n * b / n);
      box.querySelector('.lab-read').innerHTML = '<span>지지도 <b>' + ab + '/' + n + ' = ' + f(ab / n) + '</b></span><span>신뢰도 <b>' + ab + '/' + a + ' = ' + f(ab / a) + '</b></span><span>향상도 <b>' + f(lift) + '</b></span>';
      box.querySelector('.lab-verdict').innerHTML = A === B ? '서로 다른 두 항목을 골라 주세요.' : lift > 1.05 ? '향상도 > 1 → 함께 나타나는 경향이 있어요.' : lift < .95 ? '향상도 < 1 → 함께 나타나는 일이 기대보다 적어요.' : '향상도 ≈ 1 → 서로 관련이 거의 없어요.';
    }
    s.forEach(function (x) { x.addEventListener('change', draw); }); draw(); return box;
  };

  /* 감성 점수 */
  W.senti = function (w) {
    var box = el('div', 'w');
    box.innerHTML = '<div class="w-title">😊 감성 사전으로 점수 매기기</div><textarea class="lab-text" data-tap="문장 바꿔 보기" aria-label="의견 문장"></textarea><div class="small" data-o="m"></div><div class="lab-verdict"></div>';
    var ta = box.querySelector('textarea'); if (!ta.parentNode) return box;
    ta.value = w.text;
    function draw() {
      var p = 0, n = 0, h = esc(ta.value).replace(new RegExp('(' + w.pos.join('|') + ')|(' + w.neg.join('|') + ')', 'g'), function (m, a) { if (a) p++; else n++; return '<mark class="' + (a ? 'pos' : 'neg') + '">' + m + '</mark>'; });
      box.querySelector('[data-o=m]').innerHTML = h;
      box.querySelector('.lab-verdict').innerHTML = '긍정 ' + p + ' − 부정 ' + n + ' = <b>' + (p - n) + '</b> → ' + (p > n ? '긍정' : p < n ? '부정' : '중립');
    }
    ta.addEventListener('input', draw); draw(); return box;
  };
})();
