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
  var boot = null, inst = null, ready = false;
  // 브라우저에서 멈추거나 R을 꺼뜨리는 명령은 안내 문장으로 바꿈 (attach라서 사용자의 ls()에는 보이지 않음)
  var PAGE = 'local({ say <- function(m) function(...) { cat(m, "\\n", sep = ""); invisible(NULL) }\n' +
    'h <- say("도움말은 RStudio에서 열려요. RStudio 콘솔에 같은 명령을 써 보세요.")\n' +
    'q <- say("이 페이지에서는 R을 끄지 않아도 돼요. RStudio에서 쓰는 명령이에요.")\n' +
    'e <- list(help = h, help.search = h, help.start = h, example = h, q = q, quit = q,\n' +
    'install.packages = say("이 페이지에서는 설치하지 않아도 돼요. library()만 쓰면 자동으로 준비돼요. 설치는 RStudio에서 하세요."),\n' +
    'View = function(x, ...) { cat("표 창은 RStudio에서 열려요. 여기서는 앞 6줄만 보여 드려요.\\n"); print(utils::head(x)) })\n' +
    'e[["?"]] <- h; attach(e, name = "page", warn.conflicts = FALSE) })';
  function start() {
    if (!boot) boot = import(WEBR + 'webr.mjs').then(async function (m) {
      var w = new m.WebR({ baseUrl: WEBR });
      inst = w;
      await w.init();
      var files = window.R_FILES || {};
      for (var k in files) await w.FS.writeFile('/home/web_user/' + k, new TextEncoder().encode(files[k]));
      await w.evalRVoid('options(width = 62, digits = 5)');
      await w.evalRVoid(PAGE);
      ready = true;
      return w;
    }).catch(function (e) { boot = null; throw e; });
    return boot;
  }
  function kill() { if (inst) try { inst.close(); } catch (e) { } inst = null; boot = null; ready = false; }
  async function runR(code, say, clean, apart) {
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
      var env = apart ? { env: await sh.evalR('new.env(parent = globalenv())') } : {};   // 함수 찾기의 예시가 학생이 만든 x, fit 등을 덮어쓰지 않게 따로 실행
      var r = await sh.captureR(code, Object.assign(env, { withAutoprint: true, captureStreams: true, captureConditions: false, captureGraphics: { width: 460, height: 312, pointsize: 12 } }));
      // 진짜 오류는 실행을 끝내므로 맨 뒤의 stderr에만 있음 (정상 결과에도 'Error: …' 제목이 나올 수 있음: aov의 Error 항)
      var tail = [], k = r.output.length;
      while (k-- && r.output[k].type === 'stderr') { tail.unshift(r.output[k].data); if (/^Error/.test(r.output[k].data)) break; }
      return { err: /^Error/.test(tail[0] || '') ? tail.join('\n') : '', text: r.output.filter(function (o) { return o.type === 'stdout' || o.type === 'stderr'; }).map(function (o) { return o.data; }).join('\n'), images: r.images };
    } finally { sh.purge(); }
  }
  window.RLAB = { run: runR, hash: hash, kill: kill };

  /* ---------- 자주 나는 오류의 한국어 도움말 (위에서부터 처음 맞는 것 하나) ---------- */
  var TIPS = [
    [/object '(.+?)' not found/, '<b>$1</b> 이름을 찾지 못했어요. 철자와 대소문자를 확인하세요. 글자라면 따옴표로 감싸고, 직접 만든 이름이라면 만드는 줄부터 실행하세요.'],
    [/could not find function "(.+?)"/, '<b>$1()</b> 함수를 찾지 못했어요. 철자와 대소문자를 확인하세요. 패키지 함수라면 <code>library()</code> 줄이 필요해요.'],
    [/there is no package called .(.+?)[’'"]/, '<b>$1</b> 패키지를 찾지 못했어요. 이름의 철자를 확인하세요. 철자가 맞다면 인터넷 연결을 확인하세요.'],
    [/unexpected end of input/, '코드가 끝나지 않았어요. 닫는 괄호 <code>)</code> <code>}</code> 가 빠졌거나, 마지막이 <code>+</code> <code>,</code> 로 끝났는지 보세요.'],
    [/INCOMPLETE_STRING/, '따옴표가 닫히지 않았어요. 여는 따옴표와 닫는 따옴표가 짝이 맞는지 보세요.'],
    [/unexpected input/, 'R이 모르는 기호가 있어요. 둥근 따옴표(“ ”)를 곧은 따옴표(")로 바꾸고, 한글 입력 상태로 쓴 기호가 있는지 보세요.'],
    [/unexpected 'else'/, '<code>else</code> 는 닫는 중괄호 <code>}</code> 와 같은 줄에 쓰세요.'],
    [/unexpected '([)\]}])'/, '닫는 괄호 <code>$1</code> 가 하나 더 있거나, 여는 괄호가 빠졌어요.'],
    [/unexpected (symbol|numeric constant|string constant)/, '바로 앞에 쉼표나 <code>+</code> 같은 기호가 빠졌는지 보세요. 줄의 첫 글자에서 났다면 윗줄의 괄호를 닫았는지 보세요.'],
    [/unexpected/, '그 자리에 올 수 없는 기호가 있어요. 바로 앞의 괄호·쉼표·따옴표를 확인하세요.'],
    [/undefined columns selected/, '그런 이름의 열이 없어요. <code>names(자료)</code> 로 열 이름을 확인하세요.'],
    [/Problem while computing aesthetics/, '<code>aes()</code> 안의 열 이름을 확인하세요. <code>names(자료)</code> 로 볼 수 있어요.'],
    [/In argument:/, '괄호 안의 열 이름과 식을 확인하세요. 열 이름은 <code>names(자료)</code> 로 볼 수 있어요.'],
    [/We detected a named input/, '같은지 비교할 때는 <code>=</code> 가 아니라 <code>==</code> 를 써요.'],
    [/Cannot use .\+. with a single argument/, '<code>+</code> 는 줄의 맨 앞이 아니라 앞줄의 맨 끝에 쓰세요.'],
    [/subscript out of bounds/, '없는 위치나 이름을 골랐어요. 자료의 크기와 이름을 확인하세요.'],
    [/cannot open (file|the connection)/, '파일을 찾지 못했어요. 파일 이름을 확인하세요. <code>list.files()</code> 로 폴더 안의 파일을 볼 수 있어요.'],
    [/non-numeric argument/, '숫자가 아닌 값으로 계산했어요. 따옴표로 감싼 숫자나 글자 열이 섞였는지 보세요.'],
    [/differing number of rows|same length|variable lengths differ|replacement has/, '함께 쓰는 자료의 길이가 서로 달라요. 개수를 <code>length()</code> 로 확인하고, <code>$</code> 뒤의 열 이름에 틀린 글자가 없는지도 보세요.'],
    [/missing value where TRUE\/FALSE needed/, '<code>if</code> 의 조건에 빈 값(NA)이 들어갔어요. <code>is.na()</code> 로 먼저 확인하세요.'],
    [/condition has length > 1/, '<code>if</code> 는 값 하나만 판단해요. 여러 값은 <code>ifelse()</code> 를 쓰세요.'],
    [/argument "(.+?)" is missing/, '함수에 꼭 필요한 재료가 빠졌어요(<b>$1</b>). 괄호 안을 채우세요.'],
    [/unused argument/, '이 함수에 없는 재료를 넣었어요. 재료 이름의 철자와 쉼표를 확인하세요.'],
    [/exactly 2 levels/, 't-검정은 두 집단만 비교해요. 집단이 셋 이상이면 분산분석 <code>aov()</code> 를 쓰세요.'],
    [/'closure' is not subsettable/, '함수 이름을 자료처럼 썼어요. 자료 이름이 맞는지, 자료를 먼저 만들었는지 보세요.'],
    [/\$ operator is invalid/, '<code>$</code> 는 데이터프레임이나 리스트에만 써요. 벡터는 <code>[ ]</code> 로 골라요.'],
    [/argument is not numeric or logical: returning NA/, '숫자가 아닌 자료의 평균을 구해 <code>NA</code>가 나왔어요. <code>$</code> 뒤의 열 이름이 맞는지 <code>names(자료)</code> 로 확인하세요.']   // 오류가 아니라 경고
  ];
  function tip(msg) {
    for (var i = 0; i < TIPS.length; i++) {
      var m = msg.match(TIPS[i][0]); if (!m) continue;
      var ln = /unexpected/.test(m[0]) && !/end of input/.test(m[0]) && msg.match(/<text>:(\d+):/);
      return el('p', 'rc-tip', '💡 ' + (ln ? '<b>' + ln[1] + '번째 줄</b>: ' : '') + TIPS[i][1].replace('$1', function () { return esc(m[1]); }));
    }
    return null;
  }

  function paint(code) {
    var re = /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(function|if|else|for|while|repeat|break|next|in|TRUE|FALSE|NA|NULL)\b|\b([A-Za-z][\w.]*)(?=\()|\b(\d+(?:\.\d+)?(?:e-?\d+)?)\b/g, o = '', p = 0, m;
    while ((m = re.exec(code))) { o += esc(code.slice(p, m.index)) + '<span class="' + (m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : m[4] ? 'f' : 'n') + '">' + esc(m[0]) + '</span>'; p = re.lastIndex; }
    return o + esc(code.slice(p)) + '\n';
  }

  /* ---------- 고친 코드 자동 저장 (이 기기의 브라우저에만, 서버로 보내지 않음) ---------- */
  var SAVE = 'r-code:', LESSON = new URLSearchParams(location.search).get('n') || '1';
  function saved() { try { return Object.keys(localStorage).filter(function (k) { return k.indexOf(SAVE) === 0; }); } catch (e) { return []; } }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  // v가 null이면 지움. 저장하지 못하면 false (저장 공간이 막히거나 가득 찬 경우)
  function keep(k, v) {
    var ok = true;
    try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { ok = false; }
    document.dispatchEvent(new CustomEvent('r-save'));
    return ok;
  }
  /* 저장된 코드 개수와 지우기 버튼 (저장된 것이 없으면 숨김) */
  W.saved = function () {
    var box = el('div', 'save-bar'), sure = false, was = null, t;
    box.innerHTML = '<p>💾 이 기기에 저장된 내 코드 <b></b><small>함께 쓰는 컴퓨터라면 수업이 끝난 뒤 지우세요.</small></p><button type="button" class="btn ghost sm"></button>';
    var b = box.querySelector('button');
    function ask(on) { clearTimeout(t); sure = on; b.textContent = on ? '정말 지우기' : '모두 지우기'; b.classList.toggle('sure', on); if (on) t = setTimeout(function () { ask(false); }, 5000); }
    function show() {
      var n = saved().length; if (n === was) return;
      was = n; box.hidden = !n; box.querySelector('b').textContent = n + '개';
      box.dispatchEvent(new CustomEvent('r-done', { bubbles: true }));
    }
    b.addEventListener('click', function () {
      if (!sure) { ask(true); return; }
      ask(false);
      saved().forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { } });
      document.dispatchEvent(new CustomEvent('r-clear')); document.dispatchEvent(new CustomEvent('r-save'));
    });
    document.addEventListener('r-save', show);
    // 다른 탭에서 모두 지웠거나 뒤로 가기로 돌아온 경우: 이 화면에 남은 코드도 처음으로
    function again() { if (was && !saved().length) document.dispatchEvent(new CustomEvent('r-clear')); show(); }
    window.addEventListener('storage', again); window.addEventListener('pageshow', again);
    ask(false); show();
    return box;
  };

  W.r = function (w) {
    var box = el('div', 'w w-r' + (w.wide === false ? '' : ' wide'));
    box.innerHTML = '<div class="rc-bar"><span class="rc-name">' + (w.title || 'R') + '<small class="rc-save" hidden></small></span>' +
      (w.local ? '<span>💻 RStudio에서 실행</span>' : '<button type="button" class="run" data-tap="' + (w.sol ? '빈칸 채우고 실행' : '실행 (고쳐서 다시 해도 돼요)') + '">▶ 실행</button>') +
      (w.sol ? '<button type="button" data-a="sol">정답</button>' : '') + '<button type="button" data-a="copy">복사</button><button type="button" data-a="reset" title="처음 코드로">↺</button></div>' +
      (w.task ? '<div class="rc-task">✏️ ' + w.task + '</div>' : '') +
      '<div class="rc-grid"><div class="rc-code"><div class="rc-in"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="R 코드"></textarea></div></div><div class="rc-out" aria-live="polite"></div><div class="rc-fig"></div></div>';
    var ta = box.querySelector('textarea'), pre = box.querySelector('pre'), out = box.querySelector('.rc-out'), fig = box.querySelector('.rc-fig'), grid = box.querySelector('.rc-grid'), btn = box.querySelector('.run'), busy = 0, shown = '';
    var key = SAVE + LESSON + ':' + hash(w.code), mark = box.querySelector('.rc-save'), bSol = box.querySelector('[data-a=sol]'), bReset = box.querySelector('[data-a=reset]'), mine = null, undo = null;
    // 처음 코드와 다를 때만 저장. 원래 코드가 바뀌면 key도 바뀌어 옛 저장본이 섞이지 않음
    function save() {
      if (w.apart) return;   // 함수 찾기의 예시는 저장하지 않음
      var changed = ta.value !== w.code, ok = keep(key, changed ? ta.value : null);
      mark.hidden = !changed; mark.classList.toggle('bad', !ok);
      mark.innerHTML = ok ? '💾<span> 저장됨</span>' : '⚠<span> 저장 안 됨</span>'; mark.title = ok ? '이 기기에 저장됐어요' : '이 브라우저에서는 저장할 수 없어요. 복사해 두세요';
    }
    // 정답 ↔ 내 코드, ↺ ↔ 되돌리기
    function flip(m, u) {
      mine = m; undo = u;
      if (bSol) bSol.textContent = m === null ? '정답' : '내 코드';
      bReset.textContent = u === null ? '↺' : '↩ 되돌리기'; bReset.title = u === null ? '처음 코드로' : '방금 지운 내 코드 되살리기';
    }
    // 코드를 고치면 화면의 결과가 옛것임을 알림
    function stale() { box.classList.toggle('stale', ta.value !== shown && !!grid.querySelector('.rc-out pre, .rc-out img, .rc-out canvas')); }
    function sync() { pre.innerHTML = paint(ta.value); }
    // 글 결과가 코드보다 길면 그래프를 코드 아래 빈자리(PC)로 보냄
    function place(text) {
      var n = text ? text.split('\n').length : 0, m = ta.value.split('\n').length, both = n && n >= m;
      grid.classList.toggle('tight', (both ? m : n) > 10); fig.innerHTML = ''; grid.classList.toggle('both', !!both); return both ? fig : out; }
    function preview() {
      place(false);
      var o = (window.R_OUT || {})[hash(ta.value)];
      if (w.local && !o) { out.innerHTML = '<div class="rc-lab">안내</div><div class="small">' + (w.note || '이 코드는 내 컴퓨터의 RStudio에서 실행하세요.') + '</div>'; return; }
      if (!o) { out.innerHTML = '<div class="rc-lab">결과</div><p class="muted small" style="margin:0">' + (ta.value.indexOf('___') >= 0 ? '<code>___</code> 자리를 채우고 ▶ 실행을 누르세요.' : '▶ 실행을 누르면 결과가 나와요.') + '</p>'; return; }
      out.innerHTML = '<div class="rc-lab">저장된 결과</div>' + (o.t ? '<pre></pre>' : '');
      var at = place(o.i && o.t); (o.i || []).forEach(function (u) { var g = el('img'); g.alt = 'R 그래프 결과'; g.src = 'assets/plots/' + u; at.appendChild(g); });
      if (o.t) out.querySelector('pre').textContent = o.t;
    }
    function set(v) { ta.value = shown = v; sync(); preview(); stale(); }
    var rows = 0;
    ta.addEventListener('input', function () {
      flip(mine, null); sync(); stale(); save();   // 정답을 고쳐도 ‘내 코드’로 돌아갈 수 있음
      var n = ta.value.split('\n').length; if (n !== rows) { rows = n; box.dispatchEvent(new CustomEvent('r-done', { bubbles: true })); }   // 줄이 늘면 화면에 다시 맞춤
    });
    async function go() {
      if (busy) { kill(); return; }
      if (ta.value.indexOf('___') >= 0) { place(false); out.innerHTML = '<div class="rc-lab err">✏️ 빈칸이 남아 있어요</div><p class="small" style="margin:0"><code>___</code> 자리를 모두 채운 뒤 다시 실행하세요. 막히면 <b>정답</b>을 눌러 비교해 보세요.</p>'; return; }
      shown = ta.value; stale();
      var id = busy = Date.now(); btn.textContent = '■ 멈춤'; btn.classList.add('stop');
      var stopped = new Promise(function (_, no) { var t = setInterval(function () { if (busy !== id) clearInterval(t); else if (!inst && !boot) { clearInterval(t); no(new Error('실행을 멈췄어요. 다시 실행하면 R을 새로 시작해요.')); } }, 300); });
      try {
        var r = await Promise.race([runR(ta.value, function (s) { place(false); out.innerHTML = '<div class="rc-lab">⏳ ' + s + '</div>'; }, false, w.apart), stopped]);
        out.innerHTML = r.err ? '<div class="rc-lab err">⚠ 오류가 났어요. 메시지를 읽고 고쳐 보세요.</div>' : '<div class="rc-lab live">✔ 방금 실행한 결과</div>';
        var h = tip(r.err || (r.text.match(/^.*returning NA$/m) || [''])[0]); if (h) out.appendChild(h);
        if (r.text) { var p = el('pre'); p.textContent = r.text; out.appendChild(p); }
        var at = place(r.images.length && r.text);
        r.images.forEach(function (im) { var c = el('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); at.appendChild(c); });
        if (!r.text && !r.images.length) out.appendChild(el('p', 'muted small', '오류 없이 실행됐어요. 화면에 출력하는 명령이 없었어요.'));
      } catch (e) {
        var net = /import|fetch|network|load/i.test(e.message) && !ready;
        if (!e.message || net) kill();   // R 자체가 꺼진 경우: 다음 실행에서 새로 시작
        out.innerHTML = '<div class="rc-lab err">⚠ 오류</div>';
        var hint = !net && e.message && tip(e.message); if (hint) out.appendChild(hint);
        var q = el('pre', 'err'); q.textContent = net ? 'R을 내려받지 못했어요. 인터넷 연결을 확인하거나 RStudio에서 실행하세요.' : e.message || 'R이 멈췄어요. ▶ 실행을 다시 누르면 새로 시작해요.'; out.appendChild(q);
      }
      stale(); busy = 0; btn.textContent = '▶ 실행'; btn.classList.remove('stop');
      box.dispatchEvent(new CustomEvent('r-done', { bubbles: true }));
    }
    if (btn) btn.addEventListener('click', go);
    ta.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && btn) { e.preventDefault(); if (!busy) go(); }
    });
    qsa('[data-a]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.a === 'reset') {
          if (undo !== null) { set(undo); flip(null, null); save(); return; }
          var old = mine !== null ? mine : ta.value; set(w.code); save(); flip(null, old === w.code ? null : old);
        } else if (b.dataset.a === 'sol') {   // 정답을 봐도 내가 쓴 코드는 남음
          if (mine !== null) { set(mine); flip(null, null); save(); } else { var m = ta.value; set(w.sol); flip(m === w.sol || m === w.code ? null : m, undo); }
        }
        else {
          var done = function (ok) { b.textContent = ok ? '✔ 복사됨' : '복사 실패'; setTimeout(function () { b.textContent = '복사'; }, 1500); };
          try { navigator.clipboard.writeText(ta.value).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
        }
      });
    });
    document.addEventListener('r-clear', function () { set(w.code); flip(null, null); mark.hidden = true; });
    var had = w.apart ? null : load(key); set(had === null ? w.code : had); if (had !== null) save();
    return box;
  };

  W.files = function (w) {
    return el('div', 'w', '<div class="w-title">📥 실습 파일</div>' + w.items.map(function (x) { return '<div class="btn-row" style="margin-top:.6em"><a class="btn" download href="data/' + x[0] + '" data-tap="' + x[0] + ' 받기">' + x[0] + '</a><span class="small muted">' + x[1] + '</span></div>'; }).join(''));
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
      L.say((A < .1 ? '직선 관계가 거의 없어요.' : A < .4 ? '약한 직선 관계예요.' : A < .7 ? '중간 정도의 직선 관계예요.' : '강한 직선 관계예요.') + (A >= .1 ? (r > 0 ? ' 함께 커져요.' : ' 반대로 움직여요.') : '') + ' (기준은 분야마다 달라요)');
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

  /* 3D 그림 공통: 끌어서 돌리기 (stop: 움직이던 시점을 멈추는 함수) */
  function spin3d(L, stop) {
    var drag = null, v = L.v;
    // 마우스는 위아래로도 기울이고, 손가락은 세로 스크롤을 살리려고 좌우만 돌림
    L.svg.classList.add('lab-3d');
    L.svg.addEventListener('pointerdown', function (e) { stop(); drag = [e.clientX, e.clientY, v.yaw, v.tilt]; try { L.svg.setPointerCapture(e.pointerId); } catch (err) { } });
    L.svg.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var y = drag[2] - (e.clientX - drag[0]) * .5, top = Math.max(L.tiltMax || 25, drag[3]);
      L.set('yaw', Math.round(L.yawMax ? Math.max(-L.yawMax, Math.min(L.yawMax, y)) : ((y + 180) % 360 + 360) % 360 - 180));
      if (e.pointerType === 'mouse') v.tilt = Math.max(0, Math.min(top, drag[3] + (e.clientY - drag[1]) * .3));
      else if (drag[3] < 12) v.tilt = Math.min(12, drag[3] + Math.abs(e.clientX - drag[0]) * .2);
      L.draw();
    });
    ['pointerup', 'pointercancel'].forEach(function (k) { L.svg.addEventListener(k, function () { drag = null; }); });
    qsa('input[type=range]', L.box).forEach(function (i) { i.addEventListener('pointerdown', function () { stop(); }); });
  }

  /* 3D 그림 공통: 단계 버튼, 부드러운 시점 이동, 끌어서 돌리기 (stepKey 막대는 only번째 단계에서만 보임, -1이면 늘 보임) */
  function turn3d(L, STEP, stepKey, only, tap) {
    var timer = 0, v = L.v;
    function put(k, x, end) { if (L.box.querySelector('[data-k=' + k + ']')) L.set(k, end && k === 'yaw' ? x : +x.toFixed(k === 'yaw' ? 0 : 2)); v[k] = x; }
    function go(i, now) {
      clearTimeout(timer); L.step = i;
      qsa('button', L.btns).forEach(function (b, j) { b.classList.toggle('ghost', j !== i); b.setAttribute('aria-pressed', j === i); });
      L.box.querySelector('[data-k=' + stepKey + ']').parentNode.style.visibility = only < 0 || i === only ? '' : 'hidden';
      if (STEP[i].say) L.say(STEP[i].say);
      var from = {}, n = 0, N = now || matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 45;
      Object.keys(STEP[i].v).forEach(function (k) { from[k] = v[k] == null ? STEP[i].v[k] : v[k]; });
      (function tick() {
        n++; var e = n / N; e = e * e * (3 - 2 * e);
        Object.keys(from).forEach(function (k) { put(k, n === N ? STEP[i].v[k] : from[k] + (STEP[i].v[k] - from[k]) * e, n === N); });
        L.draw(); if (n < N) timer = setTimeout(tick, 20);
      })();
    }
    STEP.forEach(function (x, i) { L.btn(x.t, function () { go(i); }, true); });
    L.btns.setAttribute('data-tap', tap);
    L.box.insertBefore(L.btns, L.svg); L.btns.classList.add('plane-steps');
    spin3d(L, function () { clearTimeout(timer); });
    go(0, true);
  }

  /* 다중회귀: 돌려 보는 회귀평면 (라이브러리 없이 SVG로 그린 3D) */
  W.plane = function () {
    // farm.csv에서 기온·일사량·수량을 읽어 R의 lm()과 같은 최소제곱해를 구함
    var T = window.R_FILES['farm.csv'].trim().split(/\r?\n/).map(function (r) { return r.replace(/"/g, '').split(','); }), H = T.shift();
    var P = T.map(function (r) { return [+r[H.indexOf('temp')], +r[H.indexOf('solar')], +r[H.indexOf('yield')]]; });
    var m = [0, 1, 2].map(function (k) { return mean(P.map(function (p) { return p[k]; })); });
    function S(i, j) { return P.reduce(function (s, p) { return s + (p[i] - m[i]) * (p[j] - m[j]); }, 0); }
    var D = S(0, 0) * S(1, 1) - S(0, 1) * S(0, 1), B1 = (S(0, 2) * S(1, 1) - S(1, 2) * S(0, 1)) / D, B2 = (S(1, 2) * S(0, 0) - S(0, 2) * S(0, 1)) / D, B0 = m[2] - B1 * m[0] - B2 * m[1], B = S(0, 2) / S(0, 0);
    function hat(t, s) { return B0 + B1 * t + B2 * s; }
    function sg(v) { return (v < 0 ? '−' : '+') + Math.abs(v).toFixed(2); }

    var L = lab('🧊 그림을 끌어서 돌려 보세요', [['sol', '일사량 (MJ/㎡/일)', 13, 17, .5, 15], ['yaw', '돌리기 (°)', -180, 180, 5, 0]], '막대로 자르고 돌리기');
    var CX = VW / 2, CY = 130, K = 94, RX = [21, 27], RZ = [11, 20], RY = [430, 620];
    var nx = scale(RX[0], RX[1], -1, 1), nz = scale(RZ[0], RZ[1], -1, 1), ny = scale(RY[0], RY[1], -.88, .88);
    var STEP = [
      { t: '① 앞에서 보기', v: { yaw: 0, tilt: 0 }, say: '기온만 보면 <b>오른쪽이 조금 높아요</b>. 그런데 오른쪽에는 일사량이 많은 <b>진한 점</b>이 더 많아요.' },
      { t: '② 돌려서 평면 보기', v: { yaw: 35, tilt: 20 }, say: '<b>평면</b>은 일사량이 많은 쪽으로 높아져요. 분홍 선은 점과 평면의 차이(잔차)예요.' },
      { t: '③ 일사량이 같은 곳만', v: { yaw: 15, tilt: 14 }, say: '일사량이 같으면 기온이 높을수록 <b>낮아져요</b>. 빨간 선의 기울기가 기온 계수예요.' }];

    L.svg.setAttribute('viewBox', '0 0 ' + VW + ' 300');
    L.draw = function () {
      var step = L.step, tilt = L.v.tilt, a = L.v.yaw * Math.PI / 180, b = tilt * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), pk = .16 * Math.min(1, tilt / 12);
      function pr(x, y, z) { var d = z * ca - x * sa, e = d * cb - y * sb, k = 1 / (1 + pk * e); return [CX + (x * ca + z * sa) * K * 1.5 * k, CY - (y * cb + d * sb) * K * k, k]; }
      function at(t, s, y) { return pr(nx(t), ny(y), nz(s)); }
      function pts(q) { return q.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
      function poly(q, c) { return '<polygon points="' + pts(q) + '" ' + c + '/>'; }
      function ln(p, q, c) { return '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" ' + c + '/>'; }
      function tx(p, t, c) { return '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" text-anchor="middle" ' + (c || 'style="font-size:11px"') + '>' + t + '</text>'; }
      var fz = ca >= 0 ? 1 : -1, fx = sa >= 0 ? -1 : 1, s = '', i, v, G = 'stroke="#d5dbe8"', wall = 'fill="#f6f8fc" stroke="#d5dbe8"';
      // 바닥과 뒤쪽 두 벽
      s += poly([pr(-1, -1, -1), pr(1, -1, -1), pr(1, -1, 1), pr(-1, -1, 1)], 'fill="#eaeef7" stroke="#c3cbdc"') + poly([pr(-1, -1, fz), pr(1, -1, fz), pr(1, 1, fz), pr(-1, 1, fz)], wall) + poly([pr(fx, -1, -1), pr(fx, -1, 1), pr(fx, 1, 1), pr(fx, 1, -1)], wall);
      // 눈금: 납작하게 접혀 보이는 축의 글자는 숨김
      var showX = Math.abs(ca) > .3, showZ = Math.abs(sa) > .3, c4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (c) { return [pr(c[0], 0, c[1])[0], c]; }).sort(function (p, q) { return p[0] - q[0]; })[0][1];
      for (i = 0; i < 4; i++) { v = 450 + i * 50; s += ln(pr(-1, ny(v), fz), pr(1, ny(v), fz), G) + ln(pr(fx, ny(v), -1), pr(fx, ny(v), 1), G); var q = pr(c4[0], ny(v), c4[1]); s += '<text x="' + (q[0] - 6).toFixed(1) + '" y="' + (q[1] + 4).toFixed(1) + '" text-anchor="end" style="font-size:11px">' + v + '</text>'; }
      // 축 글자는 모서리에서 바깥쪽으로 밀어 눈금과 이름이 겹치지 않게
      function out(e0, e1) { var c = pr(0, -1, 0), ux = e0[1] - e1[1], uy = e1[0] - e0[0], n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n; var o = ux * (e0[0] - c[0]) + uy * (e0[1] - c[1]); if (o < 0 || (Math.abs(o) < 1 && uy < 0)) { ux = -ux; uy = -uy; } return function (p, d, w) { d += (w || 0) * Math.abs(ux); return [p[0] + ux * d, p[1] + uy * d + 4]; }; }
      var ox = out(pr(-1, -1, -fz), pr(1, -1, -fz)), oz = out(pr(-fx, -1, -1), pr(-fx, -1, 1));
      if (showX) { [22, 24, 26].forEach(function (t) { s += ln(pr(nx(t), -1, -1), pr(nx(t), -1, 1), G) + tx(ox(pr(nx(t), -1, -fz), 11, 3), t); }); s += tx(ox(pr(0, -1, -fz), 26, 24), '기온 (℃)', 'style="font-weight:700"'); }
      if (showZ) { [12, 14, 16, 18].forEach(function (t) { s += ln(pr(-1, -1, nz(t)), pr(1, -1, nz(t)), G) + (showX && t === 12 ? '' : tx(oz(pr(-fx, -1, nz(t)), 11, 3), t)); }); s += tx(oz(pr(-fx, -1, 0), 26, 18), '일사량', 'style="font-weight:700"'); }
      s += '<text x="8" y="16" style="font-weight:700">수량 (kg/10a)</text>';

      // 평면: 보는 쪽에서 평면 뒤에 있는 점 → 평면 → 앞에 있는 점 순서로 그림
      var plane = '', gy1 = ny(hat(1, 0)) - ny(hat(0, 0)), gy2 = ny(hat(0, 1)) - ny(hat(0, 0)), dx = nx(1) - nx(0), dz = nz(1) - nz(0);
      var above = sb - gy1 / dx * sa * cb + gy2 / dz * ca * cb > 0;   // 눈이 평면 위쪽에 있는가
      if (step > 0) {
        var t0 = 21.2, t1 = 26.6, s0 = 11.4, s1 = 19.4;
        plane = poly([at(t0, s0, hat(t0, s0)), at(t1, s0, hat(t1, s0)), at(t1, s1, hat(t1, s1)), at(t0, s1, hat(t0, s1))], 'fill="#2b59e8" fill-opacity=".2" stroke="#2b59e8" stroke-width="1.5"');
        for (i = 1; i < 6; i++) { v = t0 + (t1 - t0) * i / 6; plane += ln(at(v, s0, hat(v, s0)), at(v, s1, hat(v, s1)), 'stroke="#2b59e8" stroke-opacity=".28"'); v = s0 + (s1 - s0) * i / 6; plane += ln(at(t0, v, hat(t0, v)), at(t1, v, hat(t1, v)), 'stroke="#2b59e8" stroke-opacity=".28"'); }
      }
      var back = '', front = '', near = 0;
      P.map(function (p) { return { p: p, q: at(p[0], p[1], p[2]), r: p[2] - hat(p[0], p[1]) }; }).sort(function (u, w) { return u.q[2] - w.q[2]; }).forEach(function (o) {
        var on = step < 2 || Math.abs(o.p[1] - L.v.sol) <= .5, k = Math.max(0, Math.min(1, (o.p[1] - 12) / 6.5)), h = '';
        if (step === 2 && on) near++;
        if (step === 1 || (step === 2 && on)) h += ln(o.q, at(o.p[0], o.p[1], hat(o.p[0], o.p[1])), 'stroke="#e0265e" stroke-opacity=".4"');
        h += '<circle cx="' + o.q[0].toFixed(1) + '" cy="' + o.q[1].toFixed(1) + '" r="' + ((step === 2 && on ? 5 : 4) * o.q[2]).toFixed(1) + '" fill="hsl(24,' + Math.round(70 + 20 * k) + '%,' + Math.round(76 - 46 * k) + '%)" stroke="' + (step === 2 && on ? '#172033' : '#fff') + '" stroke-width="' + (step === 2 && on ? 1.4 : .7) + '" opacity="' + (on ? 1 : .22) + '"/>';
        if ((o.r > 0) === above) front += h; else back += h;
      });
      s += back + plane + front;
      if (step === 0) { var l0 = m[2] + B * (21.3 - m[0]), l1 = m[2] + B * (26.5 - m[0]); s += ln(at(21.3, m[1], l0), at(26.5, m[1], l1), 'stroke="#172033" stroke-width="3"'); }
      if (step === 2) s += ln(at(21.2, L.v.sol, hat(21.2, L.v.sol)), at(26.6, L.v.sol, hat(26.6, L.v.sol)), 'stroke="#e0265e" stroke-width="3.5" stroke-linecap="round"');
      L.svg.innerHTML = s;
      L.read(step === 0 ? [['기온만 넣었을 때 기울기', sg(B)], ['점 색', '진할수록 일사량 많음']] : step === 1 ? [['기온 계수', sg(B1)], ['일사량 계수', sg(B2)]] : [['기온만', sg(B)], ['일사량이 같을 때', sg(B1)], ['비슷한 농가', near + '곳']]);
    };

    turn3d(L, STEP, 'sol', 2, '①②③ 차례로 누르기');
    return L.box;
  };

  /* SVM: 평면에서 섞인 점을 위로 띄워 판으로 나누기 */
  W.lift = function () {
    // 가상 자료: 가운데(알맞은 조건)에 있으면 잘 자라고, 벗어나면 잘 자라지 못함. 높이 h = x² + y²
    var R = rng(12), P = [], i, r, t;
    for (i = 0; i < 72; i++) { t = 2 * Math.PI * R(); r = i < 32 ? .98 * Math.sqrt(R()) : 1.36 + .74 * R(); P.push([r * Math.cos(t), r * Math.sin(t), i < 32 ? 0 : 1]); }
    P.forEach(function (p) { p[0] = +p[0].toFixed(2); p[1] = +p[1].toFixed(2); p[3] = p[0] * p[0] + p[1] * p[1]; });
    var lo = Math.max.apply(0, P.map(function (p) { return p[2] ? 0 : p[3]; })), hi = Math.min.apply(0, P.map(function (p) { return p[2] ? p[3] : 9; })), best = (lo + hi) / 2;
    // 직선 하나로 나눌 때 가장 높은 정확도 (방향 180개 × 모든 틈)
    var line = { ok: 0 };
    for (var a = 0; a < 180; a++) {
      var cx = Math.cos(a * Math.PI / 180), sx = Math.sin(a * Math.PI / 180), q = P.map(function (p) { return [p[0] * cx + p[1] * sx, p[2]]; }).sort(function (u, w) { return u[0] - w[0]; }), n1 = 0;
      for (i = 0; i < q.length - 1; i++) { n1 += q[i][1]; var ok = Math.max(i + 1 - n1 + (40 - n1), n1 + 32 - (i + 1 - n1)); if (ok > line.ok) line = { ok: ok, c: cx, s: sx, d: (q[i][0] + q[i + 1][0]) / 2 }; }
    }
    var L = lab('🧊 버튼을 차례로 누르고, 끌어서 돌려 보세요', [['c', '판 높이', .2, 4, .05, 1], ['yaw', '돌리기 (°)', -180, 180, 5, 0]], '막대로 판을 움직이고 돌리기');
    var K0 = 106, CX = VW / 2, CY = 141, E = 2.2, C = ['#2b59e8', '#c4500e'];
    L.svg.setAttribute('viewBox', '0 0 ' + VW + ' 300');
    L.svg.setAttribute('aria-label', '평면에서 섞인 두 집단을 위로 띄워 판으로 나누는 3D 그림');
    var STEP = [
      { t: '① 평면에서', v: { yaw: 0, tilt: 90, lift: 0 }, say: '가운데 모인 점을 <b>직선 하나로는</b> 갈라낼 수 없어요. 점선이 가장 나은 직선이에요.' },
      { t: '② 위로 띄우기', v: { yaw: 30, tilt: 18, lift: 1 }, say: '가운데에서 <b>멀수록 높이</b> 띄웠더니 두 집단이 위아래로 갈라졌어요.' },
      { t: '③ 판으로 나누기', v: { yaw: 30, tilt: 10, lift: 1, c: best } },
      { t: '④ 다시 위에서', v: { yaw: 0, tilt: 90, lift: 1, c: best }, say: '판이 지나간 자리를 위에서 보면 <b>동그란 경계</b>예요. 이렇게 굽은 경계가 생겨요.' }];

    L.draw = function () {
      var v = L.v, a = v.yaw * Math.PI / 180, b = v.tilt * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), pk = .14 * Math.min(1, v.tilt / 12) * Math.min(1, cb * 2), s = '', i, K = K0 * (1 - .08 * sb * Math.abs(Math.sin(2 * a)));   // 위에서 비스듬히 볼 때 바닥 모서리가 잘리지 않게
      function pr(x, y, z) { x /= E; z /= E; y = -.8 + y * .37; var d = z * ca - x * sa, k = 1 / (1 + pk * (d * cb - y * sb)); return [CX + (x * ca + z * sa) * K * k, CY - (y * cb + d * sb) * K * k, k]; }
      function pts(q) { return q.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
      function poly(q, c) { return '<polygon points="' + pts(q) + '" ' + c + '/>'; }
      function ln(p, q, c) { return '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" ' + c + '/>'; }
      function plate(h, c) { return poly([pr(-E, h, -E), pr(E, h, -E), pr(E, h, E), pr(-E, h, E)], c); }
      function ring(r, h, c) { var q = []; for (var j = 0; j < 48; j++) q.push(pr(r * Math.cos(j * Math.PI / 24), h, r * Math.sin(j * Math.PI / 24))); return poly(q, c); }
      var fz = ca >= 0 ? 1 : -1, fx = sa >= 0 ? -1 : 1, G = 'stroke="#d5dbe8"', step = L.step;
      s += plate(0, 'fill="#eaeef7" stroke="#c3cbdc"');
      [-1, 0, 1].forEach(function (g) { s += ln(pr(g, 0, -E), pr(g, 0, E), G) + ln(pr(-E, 0, g), pr(E, 0, g), G); });
      function name(x, z, t) { var c = pr(0, 0, 0), p = pr(x, 0, z), dx = p[0] - c[0], dy = p[1] - c[1], n = Math.hypot(dx, dy); if (n < 25) return ''; return '<text x="' + (p[0] + dx / n * (16 + 22 * Math.abs(dx / n))).toFixed(1) + '" y="' + (p[1] + dy / n * 16 + 5).toFixed(1) + '" text-anchor="middle" style="font-weight:700">' + t + '</text>'; }
      s += name(0, -fz * E, '기온') + name(-fx * E, 0, '토양수분');
      s += '<text x="8" y="18" style="fill:' + C[0] + ';font-weight:700">● 잘 자람</text><text x="8" y="36" style="fill:' + C[1] + ';font-weight:700">■ 잘 못 자람</text>';
      if (step === 0) s += ln(pr(line.c * line.d - line.s * tEnd(1), 0, line.s * line.d + line.c * tEnd(1)), pr(line.c * line.d + line.s * tEnd(-1), 0, line.s * line.d - line.c * tEnd(-1)), 'stroke="#172033" stroke-width="2.5" stroke-dasharray="7 5"');
      if (step === 3) s += ring(Math.sqrt(v.c), 0, 'fill="#2b59e8" fill-opacity=".13" stroke="#e0265e" stroke-width="3"');
      // 그릇 모양 안내선
      if (v.lift > .05 && step !== 3) [.7, 1.4, 2.1].forEach(function (r) { s += ring(r, r * r * v.lift, 'fill="none" stroke="#9aa5bd" stroke-opacity=".5" stroke-dasharray="3 4"'); });
      var low = '', high = '';
      P.map(function (p) { return { p: p, q: pr(p[0], p[3] * v.lift, p[1]) }; }).sort(function (u, w) { return u.q[2] - w.q[2]; }).forEach(function (o) {
        var p = o.p, q = o.q, h = v.lift > .05 && step !== 3 ? ln(pr(p[0], 0, p[1]), q, 'stroke="' + C[p[2]] + '" stroke-opacity=".18"') : '', z = 4.6 * q[2];
        if (step === 2 && (p[3] < v.c) !== !p[2]) h += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="9" fill="none" stroke="#e0265e" stroke-width="2"/>';
        h += p[2] ? '<rect x="' + (q[0] - z * .9).toFixed(1) + '" y="' + (q[1] - z * .9).toFixed(1) + '" width="' + (z * 1.8).toFixed(1) + '" height="' + (z * 1.8).toFixed(1) + '" fill="' + C[1] + '" stroke="#fff" stroke-width=".7"/>' : '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + z.toFixed(1) + '" fill="' + C[0] + '" stroke="#fff" stroke-width=".7"/>';
        if (p[3] < v.c) low += h; else high += h;
      });
      var w = 2 * Math.min(v.c - lo, hi - v.c), mid = '', okc = P.filter(function (p) { return (p[3] >= v.c) === !!p[2]; }).length;
      if (step === 2) {
        if (w > 0) mid += plate(v.c - w / 2, 'fill="#2fae74" fill-opacity=".14" stroke="#2fae74" stroke-dasharray="4 3"');
        mid += plate(v.c, 'fill="#172033" fill-opacity=".16" stroke="#172033" stroke-width="1.5"') + ring(Math.sqrt(v.c), v.c, 'fill="none" stroke="#e0265e" stroke-width="2.5"');
        if (w > 0) mid += plate(v.c + w / 2, 'fill="#2fae74" fill-opacity=".14" stroke="#2fae74" stroke-dasharray="4 3"');
      }
      L.svg.innerHTML = s + low + mid + high;
      function pc(n) { return Math.round(n / P.length * 100) + '%'; }
      L.read(step === 0 ? [['가장 나은 직선의 정확도', pc(line.ok)]] : step === 1 ? [['높이', '기온² + 토양수분²']] : [['정확도', pc(okc)], ['길의 폭', w > 0 ? f(w) : '없음']]);
      if (step === 2) L.say(w <= 0 ? '분홍 동그라미 친 점은 <b>잘못 나뉜</b> 점이에요. 판 높이를 바꿔 보세요.' : w > (hi - lo) * .85 ? '두 집단이 나뉘고 <b>길이 가장 넓어요</b>. SVM은 이런 판을 찾아요.' : '나뉘었지만 길이 좁아요. 판을 옮겨 <b>길을 넓혀</b> 보세요.');
    };
    // 점선이 바닥을 벗어나지 않는 길이
    function tEnd(sign) { var lim = 9; [[line.c * line.d, -line.s * sign], [line.s * line.d, line.c * sign]].forEach(function (u) { if (Math.abs(u[1]) > 1e-9) lim = Math.min(lim, ((u[1] > 0 ? E : -E) - u[0]) / u[1]); }); return lim; }
    L.pts = P; L.box.lift = { pts: P, best: best, line: line.ok };
    turn3d(L, STEP, 'c', 2, '①②③④ 차례로 누르기');
    return L.box;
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

  /* K-평균 3D: 변수 셋(기온·일사량·강수량)에서 배정과 중심 이동 보기 */
  W.kmeans3 = function () {
    // 가상 지점 60곳: 세 유형이 기온·일사량에서 갈리고, 강수량은 유형 안에서 크게 흩어짐
    var r0 = rng(7), P = [], R = rng(28), NAME = ['기온 (℃)', '일사량', '강수량 (mm)'];
    [[11, 12.2, 1420], [13.4, 15.8, 1300], [16.6, 14.4, 1480]].forEach(function (c) { for (var i = 0; i < 20; i++) P.push([+(c[0] + norm(r0) * .6).toFixed(1), +(c[1] + norm(r0) * .6).toFixed(1), Math.round(c[2] + norm(r0) * 170)]); });
    var N = P.length, m = [0, 1, 2].map(function (d) { return mean(P.map(function (p) { return p[d]; })); }), sd = m.map(function (u, d) { return Math.sqrt(P.reduce(function (s, p) { return s + (p[d] - u) * (p[d] - u); }, 0) / (N - 1)); });
    var RG = [0, 1, 2].map(function (d) { var a = P.map(function (p) { return p[d]; }), lo = Math.min.apply(0, a), hi = Math.max.apply(0, a), g = (hi - lo) * .07; return [lo - g, hi + g]; });
    var std = true, X, C, prev, g, done, count, best, timer = 0, glide = 1, auto = false;
    var L = lab('🧊 변수가 셋일 때의 K-평균: 끌어서 돌려 보세요', [['k', '군집 수 k', 2, 5, 1, 3], ['yaw', '돌리기 (°)', -180, 180, 5, 30]], 'k를 바꾸고 돌리기');
    L.v.tilt = 18;
    var K = 100, CX = VW / 2, CY = 129;
    L.svg.setAttribute('viewBox', '0 0 ' + VW + ' 300');
    function d2(a, b) { return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2]); }
    function assign(c) { return X.map(function (p) { var b = 0; c.forEach(function (q, j) { if (d2(p, q) < d2(p, c[b])) b = j; }); return b; }); }
    function move(c, h) { return c.map(function (q, j) { var a = X.filter(function (_, i) { return h[i] === j; }); return a.length ? [0, 1, 2].map(function (d) { return mean(a.map(function (p) { return p[d]; })); }) : q; }); }
    function wss(c, h) { return X.reduce(function (s, p, i) { return s + d2(p, c[h[i]]); }, 0); }
    function pick(rand) { var id = []; while (id.length < L.v.k) { var i = Math.floor(rand() * N); if (id.indexOf(i) < 0) id.push(i); } return id; }
    function solve(c) { var h = assign(c), o; do { o = h.join(); c = move(c, h); h = assign(c); } while (h.join() !== o); return wss(c, h); }
    function big(v) { return std ? f(v, 1) : Math.round(v).toLocaleString('en-US'); }

    function init() {
      clearTimeout(timer); auto = false; glide = 1; done = false; count = 0; g = null; prev = null;
      X = P.map(function (p) { return std ? p.map(function (x, d) { return (x - m[d]) / sd[d]; }) : p.slice(); });
      var t = rng(99); best = Infinity; for (var i = 0; i < 60; i++) best = Math.min(best, solve(pick(t).map(function (j) { return X[j]; })));
      L.start = pick(R); C = L.start.map(function (i) { return X[i].slice(); });
      L.say('중심(◆) ' + L.v.k + '개를 자료 중에서 무작위로 골랐어요.'); L.draw();
    }
    // 배정 → 이동을 한 단계씩. 더 바뀌지 않으면 끝
    function next() {
      if (done) { auto = false; return; }
      clearTimeout(timer); glide = 1;
      if (count % 2 === 0) {
        var h = assign(C);
        if (g && h.join() === g.join()) {
          done = true; auto = false; var w = wss(C, g);
          L.say(!std ? '⚠ 표준화하지 않으니 숫자가 큰 <b>강수량</b>이 거리를 좌우해서, 위아래로만 잘렸어요.' : w > best * 1.01 ? '끝났지만 더 좋은 묶음이 있어요(제곱합 ' + f(best, 1) + '). <b>중심을 다시 뽑아</b> 보세요.' : '✔ 배정이 더는 바뀌지 않아요. <b>가장 좋은 묶음</b>' + (w > best + .05 ? '(제곱합 ' + f(best, 1) + ')과 거의 같아요!' : '이에요!'));
          L.draw(); return;
        }
        g = h; count++; L.say('① 각 점을 <b>가장 가까운 중심</b>에 배정했어요.'); L.draw(); if (auto) timer = setTimeout(next, 750); return;
      }
      prev = C; C = move(C, g); count++; L.say('② 중심을 묶음의 <b>평균 위치</b>로 옮겼어요.');
      var n = 0, T = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 28;
      (function tick() { n++; var e = n / T; glide = e * e * (3 - 2 * e); L.draw(); timer = n < T ? setTimeout(tick, 20) : auto ? setTimeout(next, 450) : 0; })();
    }

    L.draw = function () {
      var v = L.v, a = v.yaw * Math.PI / 180, b = v.tilt * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), pk = .15 * Math.min(1, v.tilt / 12), s = '', i;
      function pr(x, y, z) { var d = z * ca - x * sa, k = 1 / (1 + pk * (d * cb - y * sb)); return [CX + (x * ca + z * sa) * K * 1.35 * k, CY - (y * cb * .95 + d * sb) * K * k, k]; }
      function n1(d, x) { return -1 + 2 * (x - RG[d][0]) / (RG[d][1] - RG[d][0]); }
      function at(p, floor) { return pr(n1(0, p[0]), floor ? -1 : n1(2, p[2]), n1(1, p[1])); }
      function raw(c) { return std ? c.map(function (x, d) { return x * sd[d] + m[d]; }) : c; }
      function poly(q, c) { return '<polygon points="' + q.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" ' + c + '/>'; }
      function ln(p, q, c) { return '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" ' + c + '/>'; }
      function tx(p, t, c) { return '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" text-anchor="middle" style="' + (c || 'font-size:11px') + '">' + t + '</text>'; }
      var fz = ca >= 0 ? 1 : -1, fx = sa >= 0 ? -1 : 1, G = 'stroke="#d5dbe8"', wall = 'fill="#f6f8fc" stroke="#d5dbe8"';
      s += poly([pr(-1, -1, -1), pr(1, -1, -1), pr(1, -1, 1), pr(-1, -1, 1)], 'fill="#eaeef7" stroke="#c3cbdc"') + poly([pr(-1, -1, fz), pr(1, -1, fz), pr(1, 1, fz), pr(-1, 1, fz)], wall) + poly([pr(fx, -1, -1), pr(fx, -1, 1), pr(fx, 1, 1), pr(fx, 1, -1)], wall);
      function out(e0, e1) { var c = pr(0, -1, 0), ux = e0[1] - e1[1], uy = e1[0] - e0[0], n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n; var o = ux * (e0[0] - c[0]) + uy * (e0[1] - c[1]); if (o < 0 || (Math.abs(o) < 1 && uy < 0)) { ux = -ux; uy = -uy; } return function (p, d, w) { d += w * Math.abs(ux); return [p[0] + ux * d, p[1] + uy * d + 4]; }; }
      var ox = out(pr(-1, -1, -fz), pr(1, -1, -fz)), oz = out(pr(-fx, -1, -1), pr(-fx, -1, 1)), c4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].sort(function (p, q) { return pr(p[0], 0, p[1])[0] - pr(q[0], 0, q[1])[0]; })[0];
      [1000, 1200, 1400, 1600, 1800].forEach(function (t) { var y = n1(2, t); if (y < -1 || y > 1) return; var q = pr(c4[0], y, c4[1]); s += ln(pr(-1, y, fz), pr(1, y, fz), G) + ln(pr(fx, y, -1), pr(fx, y, 1), G) + '<text x="' + (q[0] - 5).toFixed(1) + '" y="' + (q[1] + 4).toFixed(1) + '" text-anchor="end" style="font-size:11px">' + t + '</text>'; });
      if (Math.abs(ca) > .3) { [12, 14, 16].forEach(function (t) { var x = n1(0, t); s += ln(pr(x, -1, -1), pr(x, -1, 1), G) + tx(ox(pr(x, -1, -fz), 11, 3), t); }); s += tx(ox(pr(0, -1, -fz), 26, 24), NAME[0], 'font-weight:700'); }
      if (Math.abs(sa) > .3) { [12, 14, 16].forEach(function (t) { var z = n1(1, t); s += ln(pr(-1, -1, z), pr(1, -1, z), G) + tx(oz(pr(-fx, -1, z), 11, 3), t); }); s += tx(oz(pr(-fx, -1, 0), 26, 18), NAME[1], 'font-weight:700'); }
      s += '<text x="8" y="16" style="font-weight:700">' + NAME[2] + '</text>';

      var now = C.map(raw);
      if (prev && glide < 1) now = C.map(function (c, j) { return raw(c.map(function (x, d) { return prev[j][d] + (x - prev[j][d]) * glide; })); });
      // 바닥 그림자로 깊이를 알기 쉽게
      P.forEach(function (p) { var q = at(p, true); s += '<ellipse cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" rx="3.4" ry="' + Math.max(.8, 3.4 * sb).toFixed(1) + '" fill="#172033" opacity=".1"/>'; });
      var it = P.map(function (p, i) {
        var q = at(p), c = g ? COL[g[i]] : '#9aa5bd';
        return { k: q[2], h: '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + (4.6 * q[2]).toFixed(1) + '" fill="' + c + '" stroke="#fff" stroke-width=".8"/>', l: g ? ln(q, at(now[g[i]]), 'stroke="' + c + '" stroke-opacity=".28"') : '' };
      });
      s += it.map(function (o) { return o.l; }).join('');
      now.forEach(function (c, j) {
        var q = at(c), z = 11 * q[2], w = z * .72, X0 = q[0], Y0 = q[1], o = '', col = COL[j];
        if (prev && !done && count % 2 === 0) o += ln(at(raw(prev[j])), q, 'stroke="' + col + '" stroke-width="2.5" stroke-dasharray="4 3"');
        o += ln(q, at(c, true), 'stroke="' + col + '" stroke-width="1.5" stroke-dasharray="2 3"') +
          poly([[X0, Y0 - z], [X0 + w, Y0], [X0, Y0 + z], [X0 - w, Y0]], 'fill="' + col + '" stroke="#172033" stroke-width="2" stroke-linejoin="round"') + poly([[X0, Y0 - z], [X0, Y0 + z], [X0 - w, Y0]], 'fill="#fff" fill-opacity=".38"');
        it.push({ k: q[2] + .02, h: o });
      });
      L.svg.innerHTML = s + it.sort(function (u, w) { return u.k - w.k; }).map(function (o) { return o.h; }).join('');
      L.read([['단계', count], ['묶음 크기', g ? C.map(function (_, j) { return g.filter(function (x) { return x === j; }).length; }).join(' · ') : '-'], ['군집 내 제곱합', g ? big(wss(C, g)) : '-']]);
    };
    L.btn('다음 단계 ▶', function () { auto = false; next(); }, false, '한 단계씩 누르기');
    L.btn('끝까지', function () { if (done) init(); auto = true; next(); }, true);
    L.btn('중심 다시 뽑기', init, true);
    var sb = L.btn('표준화 끄기', function () { std = !std; sb.textContent = std ? '표준화 끄기' : '표준화 켜기'; sb.setAttribute('aria-pressed', !std); init(); }, true, '표준화 꺼 보기');
    L.box.insertBefore(L.btns, L.svg); L.btns.classList.add('plane-steps');
    spin3d(L, function () { });
    var rk = L.box.querySelector('[data-k=k]'); rk.addEventListener('input', init);
    L.info = function () { return { pts: P, start: L.start, g: g, w: g ? wss(C, g) : null, best: best, count: count, done: done, std: std }; }; L.box.info = L.info;
    init(); return L.box;
  };

  /* ggplot2의 층: 떠 있던 판이 겹쳐 그래프 하나가 됨 (원근이 없어 판마다 행렬 하나로 기울임) */
  W.layers = function () {
    var T = window.R_FILES['farm.csv'].trim().split(/\r?\n/).map(function (r) { return r.replace(/"/g, '').split(','); }), H = T.shift();
    var P = T.map(function (r) { return [+r[H.indexOf('temp')], +r[H.indexOf('yield')], r[H.indexOf('region')]]; }), REG = ['산간', '평야', '해안'], HUE = ['#F8766D', '#00BA38', '#619CFF'], EDGE = ['#6b778f', '#2b59e8', '#c4500e', '#087f7c'];
    function rg(d) { var a = P.map(function (p) { return p[d]; }), lo = Math.min.apply(0, a), hi = Math.max.apply(0, a), g = (hi - lo) * .05; return [lo - g, hi + g]; }
    var rx = rg(0), ry = rg(1), X = scale(rx[0], rx[1], -112, 94), Y = scale(ry[0], ry[1], 70, -76);
    // 각 집단의 lm 직선(자료가 있는 구간만), geom_smooth(method = "lm", se = FALSE)와 같음
    function fit(a) { var mx = mean(a.map(function (p) { return p[0]; })), my = mean(a.map(function (p) { return p[1]; })), b = a.reduce(function (s, p) { return s + (p[0] - mx) * (p[1] - my); }, 0) / a.reduce(function (s, p) { return s + (p[0] - mx) * (p[0] - mx); }, 0), x = a.map(function (p) { return p[0]; }), lo = Math.min.apply(0, x), hi = Math.max.apply(0, x); return [lo, my + b * (lo - mx), hi, my + b * (hi - mx)]; }
    var FITS = REG.map(function (r) { return fit(P.filter(function (p) { return p[2] === r; })); });

    var L = lab('🧊 버튼을 차례로 누르고, 끌어서 돌려 보세요', [['gap', '층 사이', 0, 1, .05, 1], ['yaw', '돌리기 (°)', -60, 60, 5, 38]], '층 사이를 벌리고 돌리기');
    L.svg.setAttribute('viewBox', '0 0 ' + VW + ' 300');
    L.svg.setAttribute('aria-label', 'ggplot2 그래프의 층이 겹쳐지는 3D 그림');
    L.yawMax = 60; L.tiltMax = 10;
    var code = el('pre', 'layer-code'); L.box.insertBefore(code, L.box.querySelector('.lab-read'));
    function open(mid) { return { yaw: 38, tilt: 9, gap: 1, zoom: 1.08, mid: mid }; }   // mid: 보이는 층들의 가운데
    L.svg.classList.add('low');
    var STEP = [
      { t: '① 연결', v: open(0), say: '<b>temp</b>를 가로축, <b>yield</b>를 세로축에 연결했어요. 아직 빈 도화지예요.' },
      { t: '② 점', v: open(0.5), say: '<b>+</b> 로 점 층을 올렸어요. 점 하나가 농가 한 곳이에요.' },
      { t: '③ 색', v: open(0.5), say: '층은 그대로이고 <b>연결만 하나</b> 늘었어요. 범례는 저절로 생겨요.' },
      { t: '④ 추세선', v: open(1), say: '모양은 여러 층을 겹칠 수 있어요. 색을 연결해서 <b>지역마다</b> 선이 하나씩 생겨요.' },
      { t: '⑤ 이름', v: open(1.5), say: '열 이름이던 축 제목이 <b>단위가 있는 이름</b>으로 바뀌었어요.' },
      { t: '⑥ 겹치기', v: { yaw: 0, tilt: 0, gap: 0, zoom: 1.24, mid: 1.5 }, say: '층을 모두 겹치면 <b>그래프 하나</b>가 완성돼요!' }];

    L.draw = function () {
      var v = L.v, st = L.step, a = v.yaw * Math.PI / 180, b = v.tilt * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), z = v.zoom, col = st >= 2, named = st >= 4, on = [true, st >= 1, st >= 3, named], n = on.filter(Boolean).length, s = '', i;
      function t(x, y, w, c) { return '<text x="' + x + '" y="' + y + '" style="' + (c || 'font-size:9.5px') + '" text-anchor="middle">' + w + '</text>'; }
      function axis(x, y, w) { return t(x, y, w[0], 'font-size:10.5px') + '<g transform="translate(-141 -3) rotate(-90)">' + t(0, 0, w[1], 'font-size:10.5px') + '</g>'; }
      var body = [
        function () {
          var o = '<rect x="-112" y="-76" width="206" height="146" fill="#fff"/>';
          [22, 23, 24, 25, 26].forEach(function (g) { o += '<line x1="' + X(g) + '" x2="' + X(g) + '" y1="-76" y2="70" stroke="#e3e7ef"/>' + t(X(g), 82, g); });
          [450, 500, 550, 600].forEach(function (g) { o += '<line x1="-112" x2="94" y1="' + Y(g) + '" y2="' + Y(g) + '" stroke="#e3e7ef"/>' + '<text x="-116" y="' + (Y(g) + 3) + '" text-anchor="end" style="font-size:9.5px">' + g + '</text>'; });
          return o + (named ? '' : axis(-9, 95, ['temp', 'yield']));
        },
        function () {
          var o = P.map(function (p) { return '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="2.3" fill="' + (col ? HUE[REG.indexOf(p[2])] : '#172033') + '"/>'; }).join('');
          if (col) { REG.forEach(function (r, k) { o += '<circle cx="106" cy="' + (-14 + k * 15) + '" r="3.2" fill="' + HUE[k] + '"/><text x="113" y="' + (-10.5 + k * 15) + '" style="font-size:10px">' + r + '</text>'; }); if (!named) o += '<text x="101" y="-27" style="font-size:10px">region</text>'; }
          return o;
        },
        function () { return FITS.map(function (q, k) { return '<line x1="' + X(q[0]) + '" y1="' + Y(q[1]) + '" x2="' + X(q[2]) + '" y2="' + Y(q[3]) + '" stroke="' + HUE[k] + '" stroke-width="2.6"/>'; }).join(''); },
        function () { return '<text x="-112" y="-85" style="font-size:12px;font-weight:700">생육기 평균기온과 벼 수량</text>' + axis(-9, 95, ['평균기온 (℃)', '수량 (kg/10a)']) + '<text x="101" y="-27" style="font-size:10px">지역</text>'; }];
      for (i = 0; i < 4; i++) {
        if (!on[i]) continue;
        var d = (v.mid - i) * 84 * v.gap * z, e = Math.min(1, v.gap * 3);   // 뒤(도화지)에서 앞(이름) 순서
        s += '<g transform="matrix(' + [ca * z, sa * sb * z, 0, cb * z, VW / 2 + d * sa, 150 - d * ca * sb].map(function (x) { return x.toFixed(4); }).join(' ') + ')">' +
          '<rect x="-152" y="-100" width="304" height="200" rx="4" fill="' + (i ? '#fff' : '#fbfcfe') + '" fill-opacity="' + (i ? .2 * e : 1) + '" stroke="' + EDGE[i] + '" stroke-width="1.6" stroke-opacity="' + e + '"/>' +
          body[i]() + '<g opacity="' + e + '"><circle cx="-140" cy="88" r="8" fill="' + EDGE[i] + '"/><text x="-140" y="91.8" text-anchor="middle" style="font-size:11px;font-weight:700;fill:#fff">' + (i + 1) + '</text></g></g>';
      }
      L.svg.innerHTML = s;
      function line(k, h, last) { return '<span class="ly" style="border-color:' + EDGE[k] + '"><i style="background:' + EDGE[k] + '">' + (k + 1) + '</i>' + h + (last ? '' : ' +') + '</span>'; }
      function hot(k, h) { return st === k ? '<b>' + h + '</b>' : h; }
      code.innerHTML = line(0, 'ggplot(farm, ' + hot(0, 'aes(x = temp, y = yield') + (col ? hot(2, ', color = region') : '') + hot(0, ')') + ')', n === 1) + (on[1] ? line(1, '  ' + hot(1, 'geom_point()'), !on[2]) : '') + (on[2] ? line(2, '  ' + hot(3, 'geom_smooth(method = "lm", se = FALSE)'), !on[3]) : '') + (on[3] ? line(3, '  ' + hot(4, 'labs(title = "…", x = "평균기온 (℃)", …)'), true) : '');
    };
    L.box.info = function () { return { fits: FITS, rx: rx, ry: ry }; };
    turn3d(L, STEP, 'gap', -1, '①~⑥ 차례로 누르기');
    return L.box;
  };

  /* 새 3D 그림들이 함께 쓰는 투영과 도형 */
  function cam(v, CX, CY, KX, KY, pk) {
    var a = v.yaw * Math.PI / 180, b = v.tilt * Math.PI / 180, c = { ca: Math.cos(a), sa: Math.sin(a), cb: Math.cos(b), sb: Math.sin(b) };
    c.pr = function (x, y, z) { var d = z * c.ca - x * c.sa, e = d * c.cb - y * c.sb, k = 1 / (1 + (pk || 0) * e); return [CX + (x * c.ca + z * c.sa) * KX * k, CY - (y * c.cb + d * c.sb) * KY * k, k, e]; };
    c.pts = function (q) { return q.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); };
    c.poly = function (q, s) { return '<polygon points="' + c.pts(q) + '" ' + s + '/>'; };
    c.path = function (q, s) { return '<polyline points="' + c.pts(q) + '" fill="none" ' + s + '/>'; };
    // 바닥 상자의 앞쪽 모서리에서 바깥으로 밀어낸 글자
    c.edge = function (alongX, t, d, txt, bold) {
      var o = alongX ? (c.ca >= 0 ? -1 : 1) : (c.sa >= 0 ? 1 : -1), p = alongX ? c.pr(t, -1, o) : c.pr(o, -1, t), q0 = alongX ? c.pr(-1, -1, o) : c.pr(o, -1, -1), q1 = alongX ? c.pr(1, -1, o) : c.pr(o, -1, 1), m = c.pr(0, -1, 0);
      if (Math.abs(alongX ? c.ca : c.sa) < .3) return '';
      var ux = q0[1] - q1[1], uy = q1[0] - q0[0], n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n;
      var o2 = ux * (q0[0] - m[0]) + uy * (q0[1] - m[1]); if (o2 < 0 || (Math.abs(o2) < 1 && uy < 0)) { ux = -ux; uy = -uy; }
      d += (bold ? 16 : 3) * Math.abs(ux);
      return '<text x="' + (p[0] + ux * d).toFixed(1) + '" y="' + (p[1] + uy * d + 4).toFixed(1) + '" text-anchor="middle" style="' + (bold ? 'font-weight:700' : 'font-size:11px') + '">' + txt + '</text>';
    };
    return c;
  }

  /* 자료 그릇 네 가지: 벡터·행렬·리스트·데이터프레임을 블록으로 */
  W.boxes = function () {
    var L = lab('🧊 버튼을 차례로 누르고, 끌어서 돌려 보세요', [['gap', '벌리기', 0, 1, .05, .3], ['yaw', '돌리기 (°)', -50, 50, 5, 28]], '벌리고 돌려 보기');
    L.svg.setAttribute('viewBox', '0 0 ' + VW + ' 236'); L.svg.setAttribute('aria-label', 'R의 자료 그릇 네 가지를 블록으로 나타낸 3D 그림'); L.svg.classList.add('low');
    L.yawMax = 50; L.tiltMax = 28;
    var code = el('pre', 'layer-code'); code.style.minHeight = '3.7em'; L.box.insertBefore(code, L.box.querySelector('.lab-read'));
    function at(gap, pull) { return { yaw: 28, tilt: 18, gap: gap, pull: pull }; }
    var STEP = [
      { t: '① 벡터', v: at(.3, 0), c: 'tmax &lt;- c(31.2, 33.5, 34.1)', say: '블록을 <b>한 줄</b>로 이었어요. 색이 모두 같아요 = 자료형이 하나예요.' },
      { t: '② 행렬', v: at(.1, 0), c: 'm &lt;- matrix(c(31.2, 33.5, 34.1,\n              22.4, 24.0, 25.1), nrow = 3)', say: '<b>가로세로</b>로 쌓았어요. 여전히 한 가지 색(자료형)만 들어가요.' },
      { t: '③ 리스트', v: at(.6, 0), c: 's &lt;- list(site = "A지점", tmax = tmax,\n          m = m)', say: '칸마다 <b>종류도 크기도 달라도</b> 되는 서랍장이에요.' },
      { t: '④ 데이터프레임', v: at(.3, 0), c: 'wx &lt;- data.frame(day = c("월", "화", "수"),\n  tmax = c(31.2, 33.5, 34.1),\n  rain = c(0, 0, 12.5))', say: '<b>길이가 같은 벡터</b>를 옆으로 세웠어요. 열마다 색은 달라도 되고, 한 열 안은 같은 색이에요.' },
      { t: '⑤ 열 꺼내기', v: at(.3, 1), c: 'wx$tmax\n[1] 31.2 33.5 34.1', say: '<b>$</b> 로 열 하나를 뽑으면 다시 <b>벡터</b>가 돼요.' },
      { t: '⑥ 행 꺼내기', v: at(.1, 1), c: 'wx[2, ]\n  day tmax rain\n2  화 33.5    0', say: '쉼표 <b>앞</b>에 번호를 쓰면 행이 나와요. 여러 색이 섞여서 여전히 <b>데이터프레임</b>이에요.' }];
    var NUM = ['#ffb35c', '#e8903a', '#ffd19b'], CHR = ['#86a8ff', '#5c80e0', '#b5caff'], H = 34, D = 34;
    L.draw = function () {
      var v = L.v, st = L.step || 0, g = v.gap, B = [], T = [], W0 = 62, i, j;
      function b(x, y, t, col, w, z, dim) { B.push({ x: x, y: y, z: z || 0, w: w || W0, t: t, c: col, dim: dim }); }
      function lb(x, y, t, z, end, dim) { T.push([x, y, t, z || 0, end, dim]); }
      var A = ['31.2', '33.5', '34.1'], M = [A, ['22.4', '24.0', '25.1']];
      if (st === 0) A.forEach(function (t, k) { var x = (k - 1) * (W0 + g * 40); b(x, 0, t, NUM); lb(x, -36, '[' + (k + 1) + ']'); });
      if (st === 1) { for (i = 0; i < 3; i++) for (j = 0; j < 2; j++) b((j - .5) * (W0 + g * 40), (1 - i) * (H + g * 22), M[j][i], NUM); for (i = 0; i < 3; i++) lb(-W0 - g * 20 - 8, (1 - i) * (H + g * 22) - 4, '[' + (i + 1) + ', ]', 0, 1); for (j = 0; j < 2; j++) lb((j - .5) * (W0 + g * 40), 1.5 * H + g * 22 + 22, '[ ,' + (j + 1) + ']'); }
      if (st === 2) {
        var h2 = H + g * 17, y0 = 1.5 * h2 - 9;
        b(-46, y0, 'A지점', CHR, 96); A.forEach(function (t, k) { b(-64 + k * W0, y0 - h2, t, NUM); });
        for (i = 0; i < 3; i++) for (j = 0; j < 2; j++) b(-64 + j * W0 + 0, y0 - 2 * h2 - i * 24, M[j][i], NUM, 0, 0);
        B.slice(4).forEach(function (o) { o.h = 24; });
        ['$site', '$tmax', '$m'].forEach(function (t, k) { lb(-106, y0 - k * h2 - (k === 2 ? 28 : 4), t, 0, 1); });
      }
      if (st > 2) {
        var C = [['월', '화', '수'], A, ['0', '0', '12.5']], N = ['day', 'tmax', 'rain'], sx = W0 + g * 44;
        for (j = 0; j < 3; j++) {
          var cp = st === 4 && j === 1 ? v.pull : 0, cd = st === 4 && j !== 1;
          for (i = 0; i < 3; i++) { var rp = st === 5 && i === 1 ? v.pull : 0; b((j - 1) * sx, (1 - i) * H + cp * 22 - 8, C[j][i], j ? NUM : CHR, 0, -(cp + rp) * 60, cd || (st === 5 && i !== 1)); }
          lb((j - 1) * sx, 1.5 * H + 14 + cp * 22, N[j], -cp * 60, 0, cd);
        }
        for (i = 0; i < 3; i++) if (st !== 5 || i === 1) lb(-sx - 40, (1 - i) * H - 12, String(i + 1), st === 5 ? -60 * v.pull : 0, 1, st === 4);
      }
      var c = cam(v, VW / 2 + (st === 4 || st === 5 ? 18 * v.pull : st === 2 ? 14 : 0), st === 2 ? 116 : 118, st === 2 ? 1 : 1.12, st === 2 ? 1 : 1.12), K = st === 2 ? 1 : 1.12, side = c.sa >= 0 ? 1 : -1, s = '';
      B.sort(function (p, q) { return q.z - p.z || p.y - q.y || (p.x - q.x) * side; });
      B.forEach(function (o) {
        var w = o.w / 2, h = (o.h || H) / 2, d = D / 2, x = o.x, y = o.y, z = o.z, p = c.pr, e = 'stroke="#fff" stroke-width="1.2" stroke-linejoin="round"', q = p(x, y, z - d);
        s += '<g opacity="' + (o.dim ? 1 - .72 * v.pull : 1) + '">' + c.poly([p(x - w, y + h, z - d), p(x + w, y + h, z - d), p(x + w, y + h, z + d), p(x - w, y + h, z + d)], 'fill="' + o.c[2] + '" ' + e) +
          c.poly([p(x + side * w, y - h, z - d), p(x + side * w, y + h, z - d), p(x + side * w, y + h, z + d), p(x + side * w, y - h, z + d)], 'fill="' + o.c[1] + '" ' + e) +
          c.poly([p(x - w, y - h, z - d), p(x + w, y - h, z - d), p(x + w, y + h, z - d), p(x - w, y + h, z - d)], 'fill="' + o.c[0] + '" ' + e) +
          '<text transform="matrix(' + [c.ca * K, c.sa * c.sb * K, 0, c.cb * K, q[0], q[1]].map(function (n) { return n.toFixed(3); }).join(' ') + ')" y="5" text-anchor="middle" style="font-size:14px;font-weight:700;fill:#172033">' + o.t + '</text></g>';
      });
      T.forEach(function (o) { var q = c.pr(o[0], o[1], o[3] - D / 2); s += '<text x="' + q[0].toFixed(1) + '" y="' + q[1].toFixed(1) + '" text-anchor="' + (o[4] ? 'end' : 'middle') + '" opacity="' + (o[5] ? 1 - .72 * v.pull : 1) + '" style="font-size:13px;font-weight:700;fill:#53617d">' + o[2] + '</text>'; });
      s += '<rect x="8" y="8" width="13" height="13" rx="3" fill="' + NUM[0] + '"/><text x="26" y="19">숫자형</text><rect x="74" y="8" width="13" height="13" rx="3" fill="' + CHR[0] + '"/><text x="92" y="19">문자형</text>';
      L.svg.innerHTML = s; code.innerHTML = STEP[st].c;
    };
    turn3d(L, STEP, 'gap', -1, '①~⑥ 차례로 누르기');
    return L.box;
  };

  /* 최소제곱: 직선마다 SSE를 높이로 세운 골짜기 */
  W.valley = function (w) {
    var P = w.pts, n = P.length, mx = mean(P.map(function (p) { return p[0]; })), my = mean(P.map(function (p) { return p[1]; })), sxy = 0, sxx = 0;
    P.forEach(function (p) { sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) * (p[0] - mx); });
    var B = sxy / sxx, A = my - B * mx;
    function sse(a, b) { return P.reduce(function (s, p) { var e = p[1] - a - b * p[0]; return s + e * e; }, 0); }
    var A0 = 8, B0 = .7, BS = P.reduce(function (s, p) { return s + p[0] * (p[1] - A0); }, 0) / P.reduce(function (s, p) { return s + p[0] * p[0]; }, 0);   // a = 8일 때 가장 좋은 기울기
    var RA = [0, 52], RB = [.6, 1.6], TOP = 32000, nx = scale(RA[0], RA[1], -1, 1), nz = scale(RB[0], RB[1], -1, 1), ny = scale(0, TOP, -.85, 1);
    var L = lab('🧊 버튼을 차례로 누르고, 끌어서 돌려 보세요', [['a', '절편 a', 0, 52, .5, A0], ['b', '기울기 b', .6, 1.6, .01, B0], ['yaw', '돌리기 (°)', -180, 180, 5, 30]], '막대로 공 굴리고 돌리기');
    L.svg.setAttribute('viewBox', '0 0 ' + VW + ' 262'); L.svg.setAttribute('aria-label', '절편과 기울기에 따른 오차제곱합을 높이로 나타낸 3D 골짜기'); L.tiltMax = 32;
    var STEP = [
      { t: '① 아무 직선', v: { a: A0, b: B0, yaw: 30, tilt: 30 }, say: '오른쪽 <b>직선 하나</b>가 왼쪽의 <b>공 하나</b>예요. 잘 안 맞는 직선이라 공이 높은 곳에 있어요.' },
      { t: '② 기울기만 맞추기', v: { a: A0, b: BS, yaw: 62, tilt: 24 }, say: '절편은 두고 <b>기울기만</b> 바꿔 내려갔어요. 하지만 아직 가장 낮은 바닥은 아니에요.' },
      { t: '③ 바닥까지 가기', v: { a: A, b: B, yaw: 45, tilt: 32 }, say: '절편과 기울기를 <b>함께</b> 바꿔 가장 낮은 곳에 왔어요. 여기가 <b>최소제곱 직선</b>이에요!' }];
    var free = false;
    L.box.addEventListener('input', function (e) { if (/^[ab]$/.test(e.target.dataset.k)) { free = true; L.say(sse(L.v.a, L.v.b) < sse(A, B) * 1.2 ? '바닥에 거의 다 왔어요!' : '공을 굴려 <b>가장 낮은 곳</b>을 찾아보세요.'); L.draw(); } });
    L.btns.addEventListener('click', function () { free = false; }, true);
    L.draw = function () {
      var v = L.v, c = cam(v, 158, 121, 92, 77, .1), s = '', Q = [], N = 16, i, j, st = L.step || 0;
      function at(a, b, up) { return c.pr(nx(a), ny(sse(a, b)) + (up || 0), nz(b)); }
      function seg(a0, b0, a1, b1) { var q = []; for (var k = 0; k <= 24; k++) q.push(at(a0 + (a1 - a0) * k / 24, b0 + (b1 - b0) * k / 24, .015)); return q; }
      s += c.poly([c.pr(-1, -1, -1), c.pr(1, -1, -1), c.pr(1, -1, 1), c.pr(-1, -1, 1)], 'fill="#eaeef7" stroke="#c3cbdc"');
      function ga(k) { return RA[0] + (RA[1] - RA[0]) * k / N; } function gb(k) { return RB[0] + (RB[1] - RB[0]) * k / N; }
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
        var q = [at(ga(i), gb(j)), at(ga(i + 1), gb(j)), at(ga(i + 1), gb(j + 1)), at(ga(i), gb(j + 1))], h = Math.min(1, Math.sqrt(sse(ga(i + .5), gb(j + .5)) / TOP));
        Q.push([(q[0][3] + q[1][3] + q[2][3] + q[3][3]) / 4, c.poly(q, 'fill="hsl(' + Math.round(170 + 60 * h) + ',' + Math.round(55 + 15 * h) + '%,' + Math.round(84 - 34 * h) + '%)" fill-opacity=".82" stroke="#fff" stroke-width=".6"')]);
      }
      s += Q.sort(function (p, q) { return q[0] - p[0]; }).map(function (p) { return p[1]; }).join('');
      if (st === 1 && !free) s += c.path(seg(A0, RB[0], A0, RB[1]), 'stroke="#172033" stroke-width="1.6" stroke-dasharray="4 3"');
      if (st > 0 && !free) s += c.path(seg(A0, B0, A0, st === 1 ? v.b : BS), 'stroke="#e0265e" stroke-width="3" stroke-linecap="round"');
      if (st === 2 && !free) s += c.path(seg(A0, BS, v.a, v.b), 'stroke="#e0265e" stroke-width="3" stroke-linecap="round"');
      var o = at(v.a, v.b, .05), g = c.pr(nx(v.a), -1, nz(v.b)), S = sse(v.a, v.b);
      s += '<circle cx="' + o[0].toFixed(1) + '" cy="' + o[1].toFixed(1) + '" r="7.5" fill="#ff5a36" stroke="#fff" stroke-width="2"/>';
      s += c.edge(true, 0, 14, '절편 a', true) + c.edge(false, 0, 14, '기울기 b', true) + '<text x="8" y="15" style="font-weight:700">높이 = SSE</text>';
      // 오른쪽: 같은 a, b로 그린 직선
      var X = scale(0, 105, 326, 468), Y = scale(0, 160, 196, 46), y1 = v.a, y2 = v.a + v.b * 105, cx2 = y2 > 160 ? (160 - v.a) / v.b : 105;
      s += '<text x="397" y="36" text-anchor="middle" style="font-weight:700">이 공의 직선</text><rect x="326" y="46" width="142" height="150" fill="#fff" stroke="#d5dbe8"/>';
      s += P.map(function (p) { return '<line x1="' + X(p[0]) + '" x2="' + X(p[0]) + '" y1="' + Y(p[1]) + '" y2="' + Math.max(46, Y(v.a + v.b * p[0])) + '" stroke="#e0265e" stroke-width="1.8" opacity=".6"/><circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="3.6" fill="#2b59e8"/>'; }).join('') + '<line x1="326" x2="' + X(cx2) + '" y1="' + Y(y1) + '" y2="' + Y(v.a + v.b * cx2) + '" stroke="#172033" stroke-width="2.2"/><text x="397" y="212" text-anchor="middle" style="font-size:11px">x</text>';
      L.svg.innerHTML = s;
      L.read([['ŷ =', f(v.a, 1) + ' + ' + f(v.b) + 'x'], ['SSE', Math.round(S).toLocaleString()], ['최소', Math.round(sse(A, B)).toLocaleString()]]);
    };
    L.box.info = function () { return { a: A, b: B, sse: sse(A, B), bs: BS, start: sse(A0, B0), mid: sse(A0, BS) }; };
    turn3d(L, STEP, 'yaw', -1, '①②③ 차례로 누르기');
    return L.box;
  };

  /* 회귀나무: 질문할 때마다 늘어나는 계단 (rpart의 minsplit = 20, minbucket = 7, cp = 0과 같은 규칙) */
  W.stairs = function () {
    var T = window.R_FILES['farm.csv'].trim().split(/\r?\n/).map(function (r) { return r.replace(/"/g, '').split(','); }), H = T.shift();
    var P = T.map(function (r) { return [+r[H.indexOf('temp')], +r[H.indexOf('solar')], +r[H.indexOf('yield')]]; });
    function grow(p, d) {
      var m = mean(p.map(function (q) { return q[2]; })), t = { m: m, n: p.length, p: p }, best = 1e-9;
      if (!d || p.length < 20) return t;
      [0, 1].forEach(function (k) {
        var q = p.slice().sort(function (u, w) { return u[k] - w[k]; }), sl = 0;
        for (var i = 1; i < q.length; i++) {
          sl += q[i - 1][2] - m; if (i < 7 || q.length - i < 7 || q[i][k] === q[i - 1][k]) continue;
          var g = sl * sl / i + sl * sl / (q.length - i); if (g > best + 1e-9) { best = g; t.k = k; t.c = (q[i][k] + q[i - 1][k]) / 2; }
        }
      });
      if (t.c != null) { t.l = grow(p.filter(function (q) { return q[t.k] < t.c; }), d - 1); t.r = grow(p.filter(function (q) { return q[t.k] >= t.c; }), d - 1); }
      return t;
    }
    function hat(t, q) { while (t.l) t = q[t.k] < t.c ? t.l : t.r; return t.m; }
    function leaves(t) { return t.l ? leaves(t.l) + leaves(t.r) : 1; }
    function rmse(e) { return Math.sqrt(mean(e.map(function (x) { return x * x; }))); }
    var FIT = [0, 1, 2, 3, 4, 5].map(function (d) {
      var t = grow(P, d);
      return { t: t, n: leaves(t), train: rmse(P.map(function (q) { return q[2] - hat(t, q); })), loo: rmse(P.map(function (q, i) { return q[2] - hat(grow(P.filter(function (_, j) { return j !== i; }), d), q); })) };
    });
    var L = lab('🧊 버튼을 차례로 누르고, 끌어서 돌려 보세요', [['depth', '질문 단계', 0, 5, 1, 0], ['yaw', '돌리기 (°)', -180, 180, 5, 35]], '질문을 늘리고 돌리기');
    L.svg.setAttribute('viewBox', '0 0 ' + VW + ' 290'); L.svg.setAttribute('aria-label', '회귀나무의 예측값을 계단 높이로 나타낸 3D 그림'); L.tiltMax = 34;
    var V = { yaw: 35, tilt: 26 }, GO = [0, 1, 2, 5], STEP = [{ t: '① 평균 하나', v: V }, { t: '② 질문 1번', v: V }, { t: '③ 질문 2단계', v: V }, { t: '④ 질문 5단계', v: V }];
    var SAY = ['질문이 없으면 모든 농가를 <b>평균 하나</b>로 예측해요. 평평한 바닥이에요.', '“일사량이 16.15보다 적은가?” 질문 하나로 <b>계단 두 칸</b>이 됐어요.', '안 본 농가의 오차가 <b>가장 작아요</b>. 여기서 멈추는 편이 좋아요.', '배운 자료의 오차는 줄었지만 안 본 농가의 오차는 <b>다시 커졌어요</b>.'];
    var RX = [21, 27], RZ = [11, 20], nx = scale(21, 27, -1, 1), nz = scale(11, 20, -1, 1), ny = scale(430, 620, -1, .95);
    L.draw = function () {
      var v = L.v, dp = Math.round(v.depth), F = FIT[dp], c = cam(v, VW / 2 + 6, 124, 138, 90, .12), s = c.poly([c.pr(-1, -1, -1), c.pr(1, -1, -1), c.pr(1, -1, 1), c.pr(-1, -1, 1)], 'fill="#eaeef7" stroke="#c3cbdc"');
      (function walk(t, x0, x1, z0, z1) {
        if (t.l) {   // 먼 쪽 칸부터 그려서 가까운 칸이 앞을 가리게 함
          var cut = t.k ? nz(t.c) : nx(t.c), a = t.k ? [t.l, x0, x1, z0, cut] : [t.l, x0, cut, z0, z1], b = t.k ? [t.r, x0, x1, cut, z1] : [t.r, cut, x1, z0, z1];
          var lowNear = t.k ? c.ca >= 0 : c.sa < 0;
          (lowNear ? [b, a] : [a, b]).forEach(function (q) { walk.apply(null, q); }); return;
        }
        var y = ny(t.m), h = Math.max(0, Math.min(1, (t.m - 475) / 80)), hue = 'hsl(222,', e = 'stroke="#fff" stroke-width="1" stroke-linejoin="round"', zf = c.ca >= 0 ? z0 : z1, xf = c.sa >= 0 ? x1 : x0, li = 82 - 34 * h, p = c.pr;
        s += c.poly([p(x0, -1, zf), p(x1, -1, zf), p(x1, y, zf), p(x0, y, zf)], 'fill="' + hue + '45%,' + (li - 8).toFixed(0) + '%)" fill-opacity=".9" ' + e) + c.poly([p(xf, -1, z0), p(xf, -1, z1), p(xf, y, z1), p(xf, y, z0)], 'fill="' + hue + '40%,' + (li - 16).toFixed(0) + '%)" fill-opacity=".9" ' + e) + c.poly([p(x0, y, z0), p(x1, y, z0), p(x1, y, z1), p(x0, y, z1)], 'fill="' + hue + '75%,' + li.toFixed(0) + '%)" fill-opacity=".92" ' + e);
        t.p.map(function (q) { return [p(nx(q[0]), ny(q[2]), nz(q[1])), q[2] >= t.m, p(nx(q[0]), y, nz(q[1]))]; }).sort(function (u, w) { return w[0][3] - u[0][3]; }).forEach(function (q) {
          if (q[1]) s += c.path([q[0], q[2]], 'stroke="#e0265e" stroke-opacity=".45"');
          s += '<circle cx="' + q[0][0].toFixed(1) + '" cy="' + q[0][1].toFixed(1) + '" r="3.4" fill="#ff7a3d" stroke="#fff" stroke-width=".7" opacity="' + (q[1] ? 1 : .3) + '"/>';
        });
      })(F.t, -1, 1, -1, 1);
      [22, 24, 26].forEach(function (t) { s += c.edge(true, nx(t), 11, t); }); [12, 14, 16, 18].forEach(function (t) { s += c.edge(false, nz(t), 11, t); });
      s += c.edge(true, 0, 27, '기온 (℃)', true) + c.edge(false, 0, 27, '일사량', true) + '<text x="8" y="16" style="font-weight:700">높이 = 예측 수량</text>';
      L.svg.innerHTML = s;
      L.read([['계단(잎)', F.n + '칸'], ['배운 자료 오차', f(F.train, 1)], ['안 본 농가 오차', f(F.loo, 1)]]);
      L.say(SAY[Math.min(3, dp)]);
    };
    L.box.info = function () { return FIT.map(function (x) { return [x.n, +x.train.toFixed(3), +x.loo.toFixed(3)]; }); };
    turn3d(L, STEP, 'depth', -1, '①~④ 차례로 누르기');
    L.btns.addEventListener('click', function () { L.set('depth', GO[L.step]); L.draw(); });
    return L.box;
  };

  /* 카이제곱: 실제 빈도와 기대빈도를 막대로 세워 차이 보기 (farm.csv의 지역 × 보험 가입) */
  W.expect = function () {
    var T = window.R_FILES['farm.csv'].trim().split(/\r?\n/).map(function (r) { return r.replace(/"/g, '').split(','); }), H = T.shift(), ir = H.indexOf('region'), ii = H.indexOf('insurance');
    var RG = ['산간', '평야', '해안'], IN = ['아니오', '예'], N = T.length, C = [];
    RG.forEach(function (g, i) {
      IN.forEach(function (a, j) {
        function n(k) { return T.filter(k).length; }
        C.push({ i: i, j: j, o: n(function (r) { return r[ir] === g && r[ii] === a; }), e: n(function (r) { return r[ir] === g; }) * n(function (r) { return r[ii] === a; }) / N });
      });
    });
    var L = lab('🧊 버튼을 차례로 누르고, 끌어서 돌려 보세요', [['t', '차이의 크기 (%)', 0, 150, 10, 100], ['yaw', '돌리기 (°)', -180, 180, 5, 35]], '차이를 바꾸고 돌리기');
    L.svg.setAttribute('viewBox', '0 0 ' + VW + ' 290'); L.svg.setAttribute('aria-label', '지역과 보험 가입의 실제 빈도와 기대빈도를 막대로 나타낸 3D 그림'); L.tiltMax = 50;
    var STEP = [{ t: '① 실제 농가 수', v: { yaw: 35, tilt: 38, t: 100 } }, { t: '② 관련이 없다면', v: { yaw: 35, tilt: 38, t: 0 } }, { t: '③ 차이 겹쳐 보기', v: { yaw: 35, tilt: 38, t: 100 } }];
    var ny = scale(0, 40, -1, 1), X = [-.46, .46], Z = [-.66, 0, .66], hx = .27, hz = .2;
    function chi() { return C.reduce(function (s, c) { var d = (c.o - c.e) * L.v.t / 100; return s + d * d / c.e; }, 0); }
    L.draw = function () {
      var v = L.v, c = cam(v, VW / 2, 124, 128, 80, .1), p = c.pr, s = c.poly([p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1)], 'fill="#eaeef7" stroke="#c3cbdc"'), txt = '';
      function box(q, y0, y1, hue, sat, li, op, line) {
        var x0 = X[q.j] - hx, x1 = X[q.j] + hx, z0 = Z[q.i] - hz, z1 = Z[q.i] + hz, zf = c.ca >= 0 ? z0 : z1, xf = c.sa >= 0 ? x1 : x0, e = '" fill-opacity="' + op + '" ' + line;
        function col(k) { return 'fill="hsl(' + hue + ',' + sat + '%,' + (li - k) + '%)'; }
        return c.poly([p(x0, y0, zf), p(x1, y0, zf), p(x1, y1, zf), p(x0, y1, zf)], col(8) + e) + c.poly([p(xf, y0, z0), p(xf, y0, z1), p(xf, y1, z1), p(xf, y1, z0)], col(16) + e) + c.poly([p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1)], col(0) + e);
      }
      var W1 = 'stroke="#fff" stroke-width="1" stroke-linejoin="round"', D1 = 'stroke="#d01a52" stroke-width="1.4" stroke-dasharray="4 3" stroke-linejoin="round"';
      C.map(function (q) { return [q, p(X[q.j], 0, Z[q.i])[3]]; }).sort(function (a, b) { return b[1] - a[1]; }).forEach(function (a) {
        var q = a[0], d = (q.o - q.e) * v.t / 100, o = q.e + d, lo = Math.min(o, q.e), top = p(X[q.j], ny(L.step === 2 ? Math.max(o, q.e) : o), Z[q.i]);
        if (L.step === 2 && Math.abs(d) > .05) s += box(q, -1, ny(lo), 222, 70, 70, .95, W1) + (d > 0 ? box(q, ny(lo), ny(o), 341, 75, 66, .95, W1) : box(q, ny(lo), ny(q.e), 341, 75, 78, .16, D1));
        else s += box(q, -1, ny(o), 222, 70, 70, .95, W1);
        txt += '<text x="' + top[0].toFixed(1) + '" y="' + (top[1] + 4).toFixed(1) + '" text-anchor="middle" style="font-weight:700;font-size:12.5px;fill:#172033;stroke:#fff;stroke-width:3px;paint-order:stroke">' + (L.step === 2 ? (d < -.05 ? '−' : d > .05 ? '+' : '') + Math.abs(d).toFixed(1) : +o.toFixed(1)) + '</text>';
      });
      s += txt;
      RG.forEach(function (g, i) { s += c.edge(false, Z[i], 13, g); }); s += c.edge(true, X[0], 13, '미가입') + c.edge(true, X[1], 13, '가입') + c.edge(true, 0, 28, '보험', true) + c.edge(false, 0, 28, '지역', true);
      L.svg.innerHTML = s + '<text x="8" y="16" style="font-weight:700">' + (L.step === 2 ? '숫자 = 실제 − 기대' : '높이 = 농가 수') + '</text>';
      var x2 = chi(), pv = Math.exp(-x2 / 2);   // 자유도 2일 때 카이제곱 분포의 오른쪽 넓이
      L.read(L.step === 2 ? [['χ²', x2.toFixed(2)], ['p값', pv < .001 ? '< 0.001' : pv.toFixed(3)], ['', v.t === 100 ? '실제 자료' : '차이를 ' + Math.round(v.t) + '%로 바꾼 값']] : [['농가', N + '곳'], ['지역마다', N / 3 + '곳']]);
      L.say(L.step === 0 ? '산간은 <b>가입</b>한 농가가, 평야는 <b>가입하지 않은</b> 농가가 더 많아요.' : L.step === 1 ? '지역과 가입이 관련이 없다면 <b>세 지역의 높이가 같아요</b>. 이 높이가 기대빈도예요.' :
        x2 < .005 ? '차이가 없으면 χ²는 <b>0</b>이에요.' : pv < .05 ? 'p값이 0.05보다 작아요. 차이가 이만큼 크면 <b>관련이 있다</b>고 볼 수 있어요.' : '분홍 부분이 차이예요. p값이 0.05보다 커서 관련이 있다고 말할 <b>근거가 부족해요</b>.');
    };
    L.box.info = function () { return [C, chi()]; };
    turn3d(L, STEP, 't', 2, '①②③ 차례로 누르기');
    return L.box;
  };

  /* 이산화탄소: 연도 × 달 × 농도 곡면. 옆에서 보면 추세, 앞에서 보면 계절 */
  W.co2 = function () {
    // R에 들어 있는 co2 (1959년 1월~1997년 12월, ppm × 100을 다섯 자리씩 이어 붙임)
    var RAW = '315423163131650317563181331800316393146531368313183146631543316273168131742318873198731943318013157431400313683148431603316733175431838319313204231961318423166331483315163159431685317783184031953320423208532045319453172531611315273165331753318583189231970321223220832131319583176131605315833169131820319413200732074321403220632173320273185431654316713175331855319273202832073321973220032171321053187131766317143187031925320463214332223323543239132359322243202031848317943196332087322173223432288324253248332393322383207631910319243205632180322403229932373324863254032520323983219532018320093211632274323833242632547326503272132654325723235032222321623226932395324893258232677327973279132750326183245332293322903238532496326013265132701327623287632840327203252732320323403246332585326603274732758329563299032892327883261632468325043263432739328373294033014331333323133190330703291532735327023279932848329183305533132332483329233208331013292332727327213282932941330233312533187333143338033343331733299032840328173293233059331583323933333334413347133417332893307732914328783301433152332753332433453335903365733610334763325933142330983322433368334803352233647337593378433772336373345133260332383337533478336053365933779338713393033912337563359233375333703351233656337843381933991340603412934100339393374333572335843369333804339063403034121342333427434208340323382633652336683381933944340573414434253343393439634318341883396533781337693390934032341203423534293344773455834514343813422133969339823409834282343523443334511346883472534662345223431134090341183428034404344793458234725348173487434807346383445134292342623440634538346113467834768349373500334937347763457334468343993454834672347843482934923350803516635107349333479234627346183476434878350253515435205353413540435362352223502734855348723499135118352603529235353355263555235497353753515234964349833511435237353503545535523356043570035607354673527635082351043526935407354593556335703358483592235812356063539235205352113536435489355883566335772359073595835917356943549235294353233540935533356633571035832359413602335955357533554835367353953553035678358343588935995361253616736094359553574935584356003575935905359983610336166363483638236330361943595035811357803596136074362093632936406364763654536501363703615435951359653608036238363233640636461366403668436568364523625736024360833624936434', Y = RAW.match(/.{5}/g).map(function (x) { return x / 100; }), NY = Y.length / 12;
    var SE = [-.061, .595, 1.329, 2.469, 2.957, 2.318, .822, -1.227, -3.032, -3.217, -2.030, -.923];   // stl(co2, s.window = "periodic")의 계절 성분
    var AN = []; for (var i = 0; i < NY; i++) AN.push(mean(Y.slice(i * 12, i * 12 + 12)));
    var L = lab('🧊 버튼을 차례로 누르고, 끌어서 돌려 보세요', [['k', '계절 빼기 (%)', 0, 100, 5, 0], ['yaw', '돌리기 (°)', -180, 180, 5, 90]], '계절을 빼고 돌리기');
    L.svg.setAttribute('viewBox', '0 0 ' + VW + ' 290'); L.svg.setAttribute('aria-label', '연도와 달에 따른 이산화탄소 농도를 곡면으로 나타낸 3D 그림'); L.tiltMax = 34;
    var STEP = [{ t: '① 옆에서: 추세', v: { yaw: 90, tilt: 0, k: 0 } }, { t: '② 돌려 보기', v: { yaw: 48, tilt: 24, k: 0 } }, { t: '③ 앞에서: 계절', v: { yaw: 0, tilt: 0, k: 0 } }, { t: '④ 계절 빼기', v: { yaw: 48, tilt: 24, k: 100 } }];
    var SAY = ['해마다 <b>올라가는 방향</b>이 추세예요. 띠의 두께는 한 해 안의 오르내림이에요.', '연도 쪽으로는 <b>오르막</b>, 달 쪽으로는 <b>물결</b>이에요. 두 가지가 겹쳐 있어요.', '어느 해든 <b>5월 무렵 높고 9~10월에 낮아요</b>. 해마다 되풀이되는 이 모양이 계절이에요.', '계절을 빼면 <b>물결이 펴지고 오르막만</b> 남아요. 작은 굴곡은 한 해 동안 오른 만큼과 나머지예요.'];
    var nx = scale(0, 11, -1, 1), nz = scale(0, NY - 1, -1, 1), ny = scale(310, 370, -1, 1);
    function val(y, m) { return Y[y * 12 + m] - SE[m] * L.v.k / 100; }
    function wave() { var s = 0; for (var y = 0; y < NY; y++) { var r = SE.map(function (_, m) { return val(y, m); }); s += Math.max.apply(0, r) - Math.min.apply(0, r); } return s / NY; }
    L.draw = function () {
      var v = L.v, c = cam(v, VW / 2 + 8, 126, 136, 88, .12 * Math.min(1, v.tilt / 12)), p = c.pr, fz = c.ca >= 0 ? 1 : -1, fx = c.sa >= 0 ? -1 : 1, G = 'stroke="#d5dbe8"', wall = 'fill="#f6f8fc" stroke="#d5dbe8"', y, m, j, q;
      var s = c.poly([p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1)], 'fill="#eaeef7" stroke="#c3cbdc"') + c.poly([p(-1, -1, fz), p(1, -1, fz), p(1, 1, fz), p(-1, 1, fz)], wall) + c.poly([p(fx, -1, -1), p(fx, -1, 1), p(fx, 1, 1), p(fx, 1, -1)], wall);
      var c4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (o) { return [p(o[0], 0, o[1])[0], o]; }).sort(function (a, b) { return a[0] - b[0]; })[0][1];
      [320, 330, 340, 350, 360].forEach(function (t) { q = p(c4[0], ny(t), c4[1]); s += c.path([p(-1, ny(t), fz), p(1, ny(t), fz)], G) + c.path([p(fx, ny(t), -1), p(fx, ny(t), 1)], G) + '<text x="' + (q[0] - 6).toFixed(1) + '" y="' + (q[1] + 4).toFixed(1) + '" text-anchor="end" style="font-size:11px">' + t + '</text>'; });
      // 먼 칸부터 그림. 색은 계절 성분: 주황 = 평소보다 높은 달, 파랑 = 낮은 달
      for (y = 0; y < NY - 1; y++) {
        var a = c.ca >= 0 ? NY - 2 - y : y;
        for (m = 0; m < 11; m++) {
          j = c.sa >= 0 ? m : 10 - m;
          var h = (SE[j] + SE[j + 1]) / 2 / 3.2 * (1 - v.k / 100), F = 'hsl(' + (h > 0 ? '24,88%,' : '222,70%,') + (87 - 33 * Math.abs(h)).toFixed(0) + '%)';
          s += c.poly([p(nx(j), ny(val(a, j)), nz(a)), p(nx(j + 1), ny(val(a, j + 1)), nz(a)), p(nx(j + 1), ny(val(a + 1, j + 1)), nz(a + 1)), p(nx(j), ny(val(a + 1, j)), nz(a + 1))], 'fill="' + F + '" stroke="#5e677c" stroke-opacity=".28" stroke-width=".5"');
        }
      }
      if (L.step === 0) s += c.path(AN.map(function (t, i) { return p(0, ny(t), nz(i)); }), 'stroke="#d01a52" stroke-width="3" stroke-linecap="round"');
      if (L.step === 2) [0, NY - 1].forEach(function (y) { s += c.path(SE.map(function (_, m) { return p(nx(m), ny(val(y, m)), nz(y)); }), 'stroke="#d01a52" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'); if (c.ca < .6) return; q = p(-1, ny(val(y, 0)), nz(y)); s += '<text x="' + (q[0] + 16).toFixed(1) + '" y="' + (q[1] - 9).toFixed(1) + '" style="font-weight:700;stroke:#fff;stroke-width:3px;paint-order:stroke">' + (1959 + y) + '년</text>'; });
      [2, 4, 6, 8, 10].forEach(function (t) { s += c.edge(true, nx(t - 1), 11, t + '월'); }); [1960, 1970, 1980, 1990].forEach(function (t) { s += c.edge(false, nz(t - 1959), 12, t); });
      L.svg.innerHTML = s + c.edge(true, 0, 27, '달', true) + c.edge(false, 0, 28, '연도', true) + '<text x="8" y="16" style="font-weight:700">CO₂ (ppm)</text>';
      L.read(L.step === 0 ? [['1959년 평균', AN[0].toFixed(1)], ['1997년 평균', AN[NY - 1].toFixed(1)], ['38년 동안', '+' + (AN[NY - 1] - AN[0]).toFixed(1)]] : L.step === 2 ? [['가장 높은 달', '5월 (+3.0)'], ['가장 낮은 달', '10월 (−3.2)']] : [['한 해 안의 높낮이', '평균 ' + wave().toFixed(1) + ' ppm']]);
      L.say(SAY[L.step]);
    };
    L.box.info = function () { return [Y.length, Y.reduce(function (a, b) { return a + b; }, 0), AN[0], AN[NY - 1], wave()]; };
    turn3d(L, STEP, 'k', 3, '①~④ 차례로 누르기');
    return L.box;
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
